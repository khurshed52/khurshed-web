import { randomUUID } from 'node:crypto'
import { createJobId, deduplicateJobs } from '@/lib/jobs/deduplication'
import { deterministicMatch, hasMandatoryMismatch, hasRelevantRole, hasTargetLocation } from '@/lib/jobs/matching'
import { AshbyProvider, GreenhouseProvider, LeverProvider } from '@/lib/jobs/providers/ats'
import { GeminiSearchProvider } from '@/lib/jobs/providers/gemini'
import { JoobleProvider } from '@/lib/jobs/providers/jooble'
import { JSearchProvider } from '@/lib/jobs/providers/jsearch'
import type { JobProvider } from '@/lib/jobs/providers/types'
import { createJobRepository } from '@/lib/jobs/repository'
import { sendNewJobAlert, telegramAlertsConfigured } from '@/lib/jobs/alerts'
import type { JobVacancy, ProviderJob, SyncRun, SyncSourceResult } from '@/types/job-intelligence'

const providers: JobProvider[] = [new JoobleProvider(), new GreenhouseProvider(), new LeverProvider(), new AshbyProvider(), new JSearchProvider(), new GeminiSearchProvider()]

function toVacancy(job: ProviderJob, existing: JobVacancy | null, now: string): JobVacancy {
  const match = deterministicMatch(job)
  return {
    id: createJobId(job), externalId: job.externalId ?? null, company: job.company, title: job.title,
    descriptionSummary: job.descriptionSummary, location: job.location ?? null, city: job.city ?? null,
    workplaceType: job.workplaceType ?? 'unknown', employmentType: job.employmentType ?? null,
    seniority: job.seniority ?? null, industry: job.industry ?? null, requiredSkills: job.requiredSkills ?? [],
    preferredSkills: job.preferredSkills ?? [], requiredExperience: job.requiredExperience ?? null,
    salaryMin: job.salaryMin ?? null, salaryMax: job.salaryMax ?? null, salaryCurrency: job.salaryCurrency ?? null,
    salaryPeriod: job.salaryPeriod ?? null, source: job.source, sourceUrl: job.sourceUrl,
    originalApplicationUrl: job.originalApplicationUrl, verifiedRecruiterEmail: existing?.verifiedRecruiterEmail ?? null,
    publishedAt: job.publishedAt ?? null, updatedAt: job.updatedAt ?? null,
    firstDiscoveredAt: existing?.firstDiscoveredAt ?? now, lastVerifiedAt: now,
    closingDate: job.closingDate ?? null, lastSyncedAt: now, vacancyStatus: job.vacancyStatus ?? 'unverified',
    matchScore: match.score, matchClassification: match.classification, matchedSkills: match.matchedSkills,
    missingMandatorySkills: match.missingMandatorySkills, missingOptionalSkills: match.missingOptionalSkills,
    matchExplanation: match.explanation, recommendedCV: match.recommendedCV,
    tailoringSuggestions: match.tailoringSuggestions, applicationStatus: existing?.applicationStatus ?? 'new',
    applicationNotes: existing?.applicationNotes ?? '', appliedAt: existing?.appliedAt ?? null,
    followUpAt: existing?.followUpAt ?? null, isBookmarked: existing?.isBookmarked ?? false,
    isRead: existing?.isRead ?? false,
    sourceReferences: [...(existing?.sourceReferences ?? []), { source: job.source, url: job.sourceUrl }].filter((ref, index, all) => all.findIndex((item) => item.url === ref.url) === index),
    evidence: job.evidence ?? [{ field: 'vacancy', url: job.sourceUrl }], createdAt: existing?.createdAt ?? now,
  }
}

export async function runJobSync(mode: SyncRun['mode'], onlyProvider?: string) {
  const repository = createJobRepository()
  const owner = randomUUID()
  if (!await repository.acquireLock(owner)) throw new Error('A synchronisation is already running')
  const now = new Date().toISOString()
  const previous = await repository.getSyncRun()
  const run: SyncRun = { id: owner, mode, status: 'running', startedAt: now, completedAt: null, lastSuccessfulSync: previous?.lastSuccessfulSync ?? null, nextScheduledSync: null, newJobs: 0, updatedJobs: 0, duplicates: 0, rejected: 0, sources: [], error: null }
  await repository.setSyncRun(run)
  try {
    const discovered: ProviderJob[] = []
    let activeProviders = providers.filter((provider) => provider.name !== 'Gemini Google Search')
    if (process.env.ENABLE_GEMINI_JOB_SEARCH === 'true' && mode === 'deep') activeProviders.push(providers.find((provider) => provider.name === 'Gemini Google Search')!)
    if (onlyProvider === 'Gemini Google Search') activeProviders = [providers.find((provider) => provider.name === 'Gemini Google Search')!]
    if (mode === 'scheduled' && new Date(now).getUTCHours() % 3 !== 0) activeProviders = activeProviders.filter((provider) => provider.name !== 'Jooble')
    if (onlyProvider) activeProviders = activeProviders.filter((provider) => provider.name === onlyProvider)
    if (!activeProviders.length) throw new Error('Unknown provider')
    for (const provider of activeProviders) {
      const source: SyncSourceResult = { source: provider.name, status: 'running', discovered: 0, rawRetrieved: 0, normalised: 0, accepted: 0, rejected: 0, rejectedByLocation: 0, rejectedByRequirements: 0, rejectedByScore: 0, duplicates: 0, companiesSearched: [], queriesExecuted: [] }
      run.sources.push(source); await repository.setSyncRun(run)
      try {
        if (provider.name === 'Jooble' && !await repository.claimDailyProviderQuota('jooble', 4, Number(process.env.JOOBLE_DAILY_REQUEST_LIMIT ?? 100))) throw new Error('Jooble daily API quota reserved for later synchronisations')
        if (provider.name === 'JSearch' && process.env.JSEARCH_API_KEY && !await repository.claimProviderQuota('jsearch', 4, 6, 180)) throw new Error('JSearch safety quota reached (6 requests/day or 180 requests/month)')
        const result = await provider.discover({ mode, now })
        source.rawRetrieved = result.rawRetrieved; source.normalised = result.normalised; source.discovered = result.jobs.length
        source.companiesSearched = result.companiesSearched; source.queriesExecuted = result.queriesExecuted
        if (result.errors?.length) source.error = result.errors.join(' | ')
        console.info('[job-sync:raw-jobs]', result.jobs.map((job) => ({ source: job.source, company: job.company, title: job.title, location: job.location, applicationUrl: job.originalApplicationUrl })))
        if (!result.configured) source.status = 'not-configured'
        else if (!result.jobs.length && result.errors?.length) source.status = 'failed'
        else if (!result.jobs.length) source.status = 'no-vacancies'
        else {
          const relevant: ProviderJob[] = []
          for (const job of result.jobs) {
            if (!hasTargetLocation(job)) { source.rejectedByLocation += 1; console.info('[job-sync:rejected]', { source: job.source, company: job.company, title: job.title, reason: 'location' }); await repository.remove(createJobId(job)); continue }
            if (hasMandatoryMismatch(job) || !hasRelevantRole(job)) { source.rejectedByRequirements += 1; console.info('[job-sync:rejected]', { source: job.source, company: job.company, title: job.title, reason: 'mandatory requirements or unrelated role' }); await repository.remove(createJobId(job)); continue }
            const match = deterministicMatch(job)
            if (match.classification === 'excluded') { source.rejectedByScore += 1; console.info('[job-sync:rejected]', { source: job.source, company: job.company, title: job.title, reason: 'match score', score: match.score }); await repository.remove(createJobId(job)); continue }
            console.info('[job-sync:accepted]', { source: job.source, company: job.company, title: job.title, score: match.score, applicationUrl: job.originalApplicationUrl })
            relevant.push(job)
          }
          const providerDeduped = deduplicateJobs(relevant)
          source.duplicates = providerDeduped.duplicates
          source.accepted = providerDeduped.jobs.length
          source.rejected = result.jobs.length - relevant.length
          source.status = providerDeduped.jobs.length ? 'completed' : 'rejected'
          discovered.push(...providerDeduped.jobs)
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown provider error'
        source.status = /429|quota|resource_exhausted/i.test(message) ? 'rate-limited' : 'failed'
        source.error = message
      }
      console.info('[job-sync:provider]', {
        source: source.source, status: source.status, companiesSearched: source.companiesSearched,
        queriesExecuted: source.queriesExecuted, rawRetrieved: source.rawRetrieved, normalised: source.normalised,
        rejectedByLocation: source.rejectedByLocation, rejectedByRequirements: source.rejectedByRequirements,
        rejectedByScore: source.rejectedByScore, accepted: source.accepted,
      })
      if (source.error) console.error('[job-sync:provider-error]', { source: source.source, error: source.error })
      await repository.setSyncRun(run)
    }
    const deduped = deduplicateJobs(discovered)
    run.duplicates = deduped.duplicates
    run.rejected = run.sources.reduce((sum, source) => sum + source.rejected, 0)
    for (const job of deduped.jobs) {
      const id = createJobId(job)
      const existing = await repository.get(id)
      const outcome = await repository.save(toVacancy(job, existing, now))
      if (outcome === 'created') {
        const vacancy = toVacancy(job, existing, now)
        run.newJobs += 1; await repository.queueNotification(vacancy.id)
      } else run.updatedJobs += 1
    }
    if (telegramAlertsConfigured()) {
      const alertJobs: JobVacancy[] = []
      for (const jobId of await repository.listPendingNotifications()) {
        const job = await repository.get(jobId)
        if (!job) { await repository.clearPendingNotification(jobId); continue }
        if (await repository.claimNotification(job.id)) alertJobs.push(job)
      }
      const alertResult = await sendNewJobAlert(alertJobs)
      const failed = new Set(alertResult.failedJobIds)
      await Promise.all(alertJobs.filter((job) => !failed.has(job.id)).map((job) => repository.clearPendingNotification(job.id)))
      await Promise.all(alertResult.failedJobIds.map((jobId) => repository.releaseNotification(jobId)))
      console.info('[job-sync:new-job-alert]', alertResult)
    }
    const failed = run.sources.filter((source) => ['failed', 'rate-limited'].includes(source.status)).length
    run.status = failed === run.sources.length ? 'failed' : failed ? 'partial' : 'completed'
    run.completedAt = new Date().toISOString()
    if (run.status !== 'failed') run.lastSuccessfulSync = run.completedAt
    await repository.setSyncRun(run)
    return run
  } catch (error) {
    run.status = 'failed'; run.completedAt = new Date().toISOString(); run.error = error instanceof Error ? error.message : 'Synchronisation failed'
    await repository.setSyncRun(run); throw error
  } finally { await repository.releaseLock(owner) }
}
