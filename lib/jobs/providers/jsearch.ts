import { TARGET_ROLES } from '@/lib/jobs/constants'
import { cleanText, safeExternalUrl, validateProviderJob } from '@/lib/jobs/validation'
import type { ProviderJob } from '@/types/job-intelligence'
import type { JobDiscoveryContext, JobProvider, ProviderDiscoveryResult } from './types'

const SEARCHES = ['Dubai, UAE', 'Abu Dhabi, UAE', 'Sharjah, UAE', 'remote UAE'] as const

export function normalizeJSearchRecords(records: Array<Record<string, unknown>>) {
  return records.map((item) => {
    const url = safeExternalUrl(item.job_apply_link) ?? safeExternalUrl(item.job_google_link)
    const rawLocation = cleanText(item.job_city, 80) || cleanText(item.job_location, 160)
    const city = /أبو\s*ظبي/i.test(rawLocation) ? 'Abu Dhabi' : /دبي/i.test(rawLocation) ? 'Dubai' : /الشارقة/i.test(rawLocation) ? 'Sharjah' : rawLocation
    const country = cleanText(item.job_country, 80)
    return validateProviderJob({
      externalId: item.job_id, company: item.employer_name, title: item.job_title,
      descriptionSummary: item.job_description, city, location: [city, country].filter(Boolean).join(', '),
      workplaceType: item.job_is_remote ? 'remote' : 'unknown', employmentType: item.job_employment_type,
      source: 'JSearch', sourceUrl: url, originalApplicationUrl: url, publishedAt: item.job_posted_at_datetime_utc,
      salaryMin: item.job_min_salary, salaryMax: item.job_max_salary, salaryCurrency: item.job_salary_currency,
      salaryPeriod: item.job_salary_period, vacancyStatus: 'active',
    })
  }).filter((job): job is ProviderJob => Boolean(job))
}

export class JSearchProvider implements JobProvider {
  name = 'JSearch'
  async discover(_: JobDiscoveryContext): Promise<ProviderDiscoveryResult> {
    const apiKey = process.env.JSEARCH_API_KEY
    if (!apiKey) return { jobs: [], configured: false, companiesSearched: [], queriesExecuted: [], rawRetrieved: 0, normalised: 0 }
    const host = process.env.JSEARCH_API_HOST ?? 'jsearch.p.rapidapi.com'
    const jobs: ProviderJob[] = []; const errors: string[] = []; let rawRetrieved = 0
    const keywords = `${TARGET_ROLES.slice(0, 3).join(' OR ')} OR Senior Software Engineer`
    for (const location of SEARCHES) {
      try {
        const params = new URLSearchParams({ query: `${keywords} in ${location}`, country: 'ae', language: 'en', num_pages: '1', date_posted: 'week' })
        if (location === 'remote UAE') params.set('work_from_home', 'true')
        const response = await fetch(`https://${host}/search-v2?${params}`, { cache: 'no-store', headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': host }, signal: AbortSignal.timeout(20_000) })
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${cleanText(await response.text(), 180)}`)
        const body = await response.json() as { data?: { jobs?: Array<Record<string, unknown>> } | Array<Record<string, unknown>> }
        const records = Array.isArray(body.data) ? body.data : body.data?.jobs ?? []
        rawRetrieved += records.length
        jobs.push(...normalizeJSearchRecords(records))
      } catch (error) { errors.push(`JSearch ${location}: ${error instanceof Error ? error.message : 'request failed'}`) }
    }
    return { jobs, configured: true, companiesSearched: Array.from(new Set(jobs.map((job) => job.company))), queriesExecuted: SEARCHES.map((location) => `JSearch: ${location}`), rawRetrieved, normalised: jobs.length, errors }
  }
}
