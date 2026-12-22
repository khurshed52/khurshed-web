import { APPLICATION_STATUSES } from '@/lib/jobs/constants'
import type { ApplicationStatus, ProviderJob, SyncInterval, WorkplaceType } from '@/types/job-intelligence'

const SAFE_URL_PROTOCOLS = new Set(['https:'])
const SYNC_INTERVALS = new Set<SyncInterval>(['15m', '30m', '1h', '3h', '6h', 'daily', 'paused'])

export function cleanText(value: unknown, max = 4_000): string {
  if (typeof value !== 'string') return ''
  const decoded = value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] === '#') {
      const radix = code[1]?.toLowerCase() === 'x' ? 16 : 10
      const point = Number.parseInt(code.slice(radix === 16 ? 2 : 1), radix)
      return Number.isFinite(point) ? String.fromCodePoint(point) : entity
    }
    return ({ nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" } as Record<string, string>)[code.toLowerCase()] ?? entity
  })
  return decoded.replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
}

export function safeExternalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (!SAFE_URL_PROTOCOLS.has(url.protocol) || url.username || url.password) return null
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname.endsWith('.local')) return null
    return url.toString()
  } catch { return null }
}

export function nullableDate(value: unknown): string | null {
  if (!value || typeof value !== 'string') return null
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null
}

function stringList(value: unknown, limit = 30): string[] {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.map((item) => cleanText(item, 80)).filter(Boolean))).slice(0, limit)
}

export function validateProviderJob(input: unknown): ProviderJob | null {
  if (!input || typeof input !== 'object') return null
  const item = input as Record<string, unknown>
  const company = cleanText(item.company, 160)
  const title = cleanText(item.title, 180)
  const source = cleanText(item.source, 80)
  const sourceUrl = safeExternalUrl(item.sourceUrl)
  const applicationUrl = safeExternalUrl(item.originalApplicationUrl) ?? sourceUrl
  if (!company || !title || !source || !sourceUrl || !applicationUrl) return null
  const workplace = cleanText(item.workplaceType, 30).toLowerCase()
  const workplaceType: WorkplaceType = ['on-site', 'hybrid', 'remote'].includes(workplace) ? workplace as WorkplaceType : 'unknown'
  return {
    externalId: cleanText(item.externalId, 200) || null,
    company, title,
    descriptionSummary: cleanText(item.descriptionSummary, 3_000),
    location: cleanText(item.location, 160) || null,
    city: cleanText(item.city, 80) || null,
    workplaceType,
    employmentType: cleanText(item.employmentType, 80) || null,
    seniority: cleanText(item.seniority, 80) || null,
    industry: cleanText(item.industry, 100) || null,
    requiredSkills: stringList(item.requiredSkills),
    preferredSkills: stringList(item.preferredSkills),
    requiredExperience: cleanText(item.requiredExperience, 240) || null,
    salaryMin: typeof item.salaryMin === 'number' ? item.salaryMin : null,
    salaryMax: typeof item.salaryMax === 'number' ? item.salaryMax : null,
    salaryCurrency: cleanText(item.salaryCurrency, 10) || null,
    salaryPeriod: cleanText(item.salaryPeriod, 40) || null,
    source, sourceUrl, originalApplicationUrl: applicationUrl,
    publishedAt: nullableDate(item.publishedAt),
    updatedAt: nullableDate(item.updatedAt),
    closingDate: nullableDate(item.closingDate),
    vacancyStatus: ['active', 'expired', 'closed'].includes(String(item.vacancyStatus)) ? item.vacancyStatus as ProviderJob['vacancyStatus'] : 'unverified',
    evidence: [{ field: 'vacancy', url: sourceUrl }],
  }
}

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === 'string' && (APPLICATION_STATUSES as readonly string[]).includes(value)
}

export function isSyncInterval(value: unknown): value is SyncInterval {
  return typeof value === 'string' && SYNC_INTERVALS.has(value as SyncInterval)
}

