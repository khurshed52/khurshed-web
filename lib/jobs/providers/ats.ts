import { cleanText, safeExternalUrl, validateProviderJob } from '@/lib/jobs/validation'
import type { ProviderJob } from '@/types/job-intelligence'
import type { JobDiscoveryContext, JobProvider, ProviderDiscoveryResult } from './types'

function configuredBoards(name: string, verifiedDefaults: string[] = []) { return Array.from(new Set([...(process.env[name] ?? '').split(','), ...verifiedDefaults].map((v) => v.trim()).filter(Boolean))) }

async function fetchBoard(url: string, label: string) {
  let lastError = ''
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })
      if (response.ok) return response.json() as Promise<unknown>
      lastError = `${label}: HTTP ${response.status}`
      if (response.status < 500) break
    } catch (error) { lastError = `${label}: ${error instanceof Error ? error.message : 'request failed'}` }
  }
  throw new Error(lastError || `${label}: request failed`)
}

export class GreenhouseProvider implements JobProvider {
  name = 'Greenhouse'
  async discover(_: JobDiscoveryContext) {
    const jobs: ProviderJob[] = []
    const boards = configuredBoards('GREENHOUSE_BOARD_TOKENS', ['careem'])
    let rawRetrieved = 0
    const errors: string[] = []
    for (const board of boards) {
      try {
      const data = await fetchBoard(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`, `Greenhouse ${board}`) as { jobs?: Array<Record<string, unknown>> }
      rawRetrieved += data.jobs?.length ?? 0
      for (const item of data.jobs ?? []) {
        const url = safeExternalUrl(item.absolute_url)
        const location = cleanText((item.location as { name?: unknown } | undefined)?.name, 160)
        const job = validateProviderJob({ externalId: String(item.id ?? ''), company: board, title: item.title, descriptionSummary: item.content, location, city: location, source: 'Greenhouse', sourceUrl: url, originalApplicationUrl: url, updatedAt: item.updated_at, vacancyStatus: 'active' })
        if (job) jobs.push(job)
      }
      } catch (error) { errors.push(error instanceof Error ? error.message : `Greenhouse ${board}: request failed`) }
    }
    return { jobs, configured: boards.length > 0, companiesSearched: boards, queriesExecuted: boards.map((board) => `Greenhouse board: ${board}`), rawRetrieved, normalised: jobs.length, errors } satisfies ProviderDiscoveryResult
  }
}

export class LeverProvider implements JobProvider {
  name = 'Lever'
  async discover(_: JobDiscoveryContext) {
    const jobs: ProviderJob[] = []
    const companies = configuredBoards('LEVER_COMPANY_SLUGS', ['binance'])
    let rawRetrieved = 0
    const errors: string[] = []
    for (const company of companies) {
      try {
      const data = await fetchBoard(`https://api.lever.co/v0/postings/${encodeURIComponent(company)}?mode=json`, `Lever ${company}`) as Array<Record<string, unknown>>
      rawRetrieved += data.length
      for (const item of data) {
        const url = safeExternalUrl(item.hostedUrl) ?? safeExternalUrl(item.applyUrl)
        const categories = item.categories as Record<string, unknown> | undefined
        const location = cleanText(categories?.location, 160)
        const job = validateProviderJob({ externalId: item.id, company, title: item.text, descriptionSummary: item.descriptionPlain, location, city: location, workplaceType: item.workplaceType, employmentType: categories?.commitment, source: 'Lever', sourceUrl: url, originalApplicationUrl: safeExternalUrl(item.applyUrl) ?? url, publishedAt: typeof item.createdAt === 'number' ? new Date(item.createdAt).toISOString() : null, vacancyStatus: 'active' })
        if (job) jobs.push(job)
      }
      } catch (error) { errors.push(error instanceof Error ? error.message : `Lever ${company}: request failed`) }
    }
    return { jobs, configured: companies.length > 0, companiesSearched: companies, queriesExecuted: companies.map((company) => `Lever board: ${company}`), rawRetrieved, normalised: jobs.length, errors } satisfies ProviderDiscoveryResult
  }
}

export class AshbyProvider implements JobProvider {
  name = 'Ashby'
  async discover(_: JobDiscoveryContext) {
    const jobs: ProviderJob[] = []
    const boards = configuredBoards('ASHBY_BOARD_NAMES', ['analog', 'aleroy', 'rain'])
    let rawRetrieved = 0
    const errors: string[] = []
    for (const board of boards) {
      try {
      const data = await fetchBoard(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board)}`, `Ashby ${board}`) as { jobs?: Array<Record<string, unknown>> }
      rawRetrieved += data.jobs?.length ?? 0
      for (const item of data.jobs ?? []) {
        const url = safeExternalUrl(item.jobUrl) ?? safeExternalUrl(item.applyUrl)
        const location = cleanText(item.location, 160)
        const job = validateProviderJob({ externalId: item.id, company: board, title: item.title, descriptionSummary: item.descriptionPlain, location, city: location, workplaceType: item.isRemote ? 'remote' : 'unknown', employmentType: item.employmentType, source: 'Ashby', sourceUrl: url, originalApplicationUrl: safeExternalUrl(item.applyUrl) ?? url, publishedAt: item.publishedAt, vacancyStatus: 'active' })
        if (job) jobs.push(job)
      }
      } catch (error) { errors.push(error instanceof Error ? error.message : `Ashby ${board}: request failed`) }
    }
    return { jobs, configured: boards.length > 0, companiesSearched: boards, queriesExecuted: boards.map((board) => `Ashby board: ${board}`), rawRetrieved, normalised: jobs.length, errors } satisfies ProviderDiscoveryResult
  }
}

