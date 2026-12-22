import { CANDIDATE_SKILLS, TARGET_ROLES } from '@/lib/jobs/constants'
import { cleanText, safeExternalUrl, validateProviderJob } from '@/lib/jobs/validation'
import type { ProviderJob } from '@/types/job-intelligence'
import type { JobDiscoveryContext, JobProvider, ProviderDiscoveryResult } from './types'

const LOCATIONS = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Remote'] as const

type JoobleJob = { id?: string | number; title?: unknown; location?: unknown; snippet?: unknown; salary?: unknown; source?: unknown; type?: unknown; link?: unknown; company?: unknown; updated?: unknown }

function salaryParts(value: unknown) {
  const text = cleanText(value, 120)
  const values = text.match(/[\d,.]+/g)?.map((item) => Number(item.replace(/,/g, ''))).filter(Number.isFinite) ?? []
  const currency = /AED|د\.إ/i.test(text) ? 'AED' : /USD|\$/i.test(text) ? 'USD' : null
  const period = /year|annual|annum/i.test(text) ? 'year' : /day/i.test(text) ? 'day' : /hour/i.test(text) ? 'hour' : /month/i.test(text) ? 'month' : null
  return { salaryMin: values[0] ?? null, salaryMax: values[1] ?? values[0] ?? null, salaryCurrency: currency, salaryPeriod: period }
}

export class JoobleProvider implements JobProvider {
  name = 'Jooble'
  async discover(context: JobDiscoveryContext): Promise<ProviderDiscoveryResult> {
    const apiKey = process.env.JOOBLE_API_KEY
    if (!apiKey) return { jobs: [], configured: false, companiesSearched: [], queriesExecuted: [], rawRetrieved: 0, normalised: 0 }
    const roles = context.mode === 'deep' ? TARGET_ROLES : TARGET_ROLES.slice(0, 12)
    const skills = CANDIDATE_SKILLS.slice(0, 12)
    const keywords = [...roles, ...skills].join(', ')
    const jobs: ProviderJob[] = []
    const queriesExecuted: string[] = []
    let rawRetrieved = 0

    for (const location of LOCATIONS) {
      const queryKeywords = location === 'Remote' ? `${keywords}, remote, UAE` : keywords
      queriesExecuted.push(`Jooble: ${location}`)
      const response = await fetch(`https://ae.jooble.org/api/${encodeURIComponent(apiKey)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ keywords: queryKeywords, location, radius: '40', page: 1, ResultOnPage: 20, companysearch: false }),
      })
      if (!response.ok) throw new Error(`Jooble ${location}: ${response.status} ${cleanText(await response.text(), 300)}`)
      const data = await response.json() as { jobs?: JoobleJob[] }
      rawRetrieved += data.jobs?.length ?? 0
      for (const item of data.jobs ?? []) {
        const url = safeExternalUrl(item.link)
        const jobLocation = cleanText(item.location, 160)
        const salary = salaryParts(item.salary)
        const job = validateProviderJob({
          externalId: String(item.id ?? ''), company: cleanText(item.company, 160) || cleanText(item.source, 160) || 'Employer not published',
          title: item.title, descriptionSummary: item.snippet, location: jobLocation, city: jobLocation,
          workplaceType: /remote/i.test(`${jobLocation} ${cleanText(item.snippet, 500)}`) ? 'remote' : 'unknown', employmentType: item.type,
          source: 'Jooble', sourceUrl: url, originalApplicationUrl: url, updatedAt: item.updated, vacancyStatus: 'active', ...salary,
        })
        if (job) jobs.push(job)
      }
    }
    return { jobs, configured: true, companiesSearched: Array.from(new Set(jobs.map((job) => job.company))), queriesExecuted, rawRetrieved, normalised: jobs.length }
  }
}
