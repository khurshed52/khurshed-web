import { createHash } from 'node:crypto'
import type { ProviderJob } from '@/types/job-intelligence'

export function normalizeIdentity(value: string | null | undefined) {
  return (value ?? '').toLowerCase().replace(/https?:\/\/(www\.)?/, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

export function canonicalJobKey(job: ProviderJob) {
  if (job.externalId) return `${normalizeIdentity(job.source)}:${normalizeIdentity(job.externalId)}`
  try {
    const url = new URL(job.originalApplicationUrl)
    url.search = ''
    url.hash = ''
    return `url:${normalizeIdentity(url.toString())}`
  } catch {
    return `job:${normalizeIdentity(job.company)}:${normalizeIdentity(job.title)}:${normalizeIdentity(job.city ?? job.location)}`
  }
}

export function createJobId(job: ProviderJob) {
  return createHash('sha256').update(canonicalJobKey(job)).digest('hex').slice(0, 24)
}

export function deduplicateJobs(jobs: ProviderJob[]) {
  const unique = new Map<string, ProviderJob>()
  let duplicates = 0
  for (const job of jobs) {
    const key = canonicalJobKey(job)
    if (unique.has(key)) { duplicates += 1; continue }
    unique.set(key, job)
  }
  return { jobs: Array.from(unique.values()), duplicates }
}
