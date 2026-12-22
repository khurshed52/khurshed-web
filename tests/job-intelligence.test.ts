import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalJobKey, createJobId, deduplicateJobs } from '../lib/jobs/deduplication'
import { deterministicMatch, isRelevantVacancy } from '../lib/jobs/matching'
import { cleanText, nullableDate, safeExternalUrl, validateProviderJob } from '../lib/jobs/validation'
import { recruiterEmailFallback } from '../lib/jobs/recruiter-email'
import { formatTelegramJobAlert, isTelegramAlertEligible } from '../lib/jobs/alerts'
import type { JobVacancy, ProviderJob } from '../types/job-intelligence'

const base: ProviderJob = {
  externalId: 'UAE-123', company: 'Example Bank', title: 'Senior Frontend Developer',
  descriptionSummary: 'Lead React, Next.js and TypeScript FinTech dashboards in Abu Dhabi.',
  location: 'Abu Dhabi, UAE', city: 'Abu Dhabi', workplaceType: 'hybrid',
  requiredSkills: ['React.js', 'TypeScript'], preferredSkills: ['Angular'], source: 'Greenhouse',
  sourceUrl: 'https://example.com/jobs/123', originalApplicationUrl: 'https://example.com/jobs/123/apply',
}

test('normalises valid provider data and rejects unsafe URLs', () => {
  assert.equal(validateProviderJob(base)?.company, 'Example Bank')
  assert.equal(safeExternalUrl('http://127.0.0.1/private'), null)
  assert.equal(safeExternalUrl('javascript:alert(1)'), null)
  assert.equal(cleanText('<b>Senior</b>  Developer'), 'Senior Developer')
})

test('decodes HTML entities in provider summaries', () => {
  assert.equal(cleanText('Senior&nbsp;Frontend &amp; UI'), 'Senior Frontend & UI')
})

test('template recruiter email works without Gemini', () => {
  const email = recruiterEmailFallback({ company: 'Example', title: 'Senior Frontend Developer', matchedSkills: ['React.js'] })
  assert.match(email, /Example/)
  assert.match(email, /React\.js/)
  assert.match(email, /Khurshed Khan/)
})

test('Telegram new-job alert includes required vacancy details', () => {
  const now = new Date().toISOString()
  const vacancy: JobVacancy = { ...base, id: 'alert-1', externalId: null, location: base.location ?? null, city: 'Abu Dhabi', workplaceType: 'on-site', employmentType: null, seniority: null, industry: null, requiredSkills: [], preferredSkills: [], requiredExperience: null, salaryMin: 20_000, salaryMax: 25_000, salaryCurrency: 'AED', salaryPeriod: 'month', verifiedRecruiterEmail: null, publishedAt: '2026-12-21T10:00:00Z', updatedAt: null, firstDiscoveredAt: now, lastVerifiedAt: null, closingDate: null, lastSyncedAt: now, vacancyStatus: 'active', matchScore: 90, matchClassification: 'excellent', matchedSkills: ['React.js', 'TypeScript'], missingMandatorySkills: [], missingOptionalSkills: [], matchExplanation: '', recommendedCV: 'senior-frontend', tailoringSuggestions: [], applicationStatus: 'new', applicationNotes: '', appliedAt: null, followUpAt: null, isBookmarked: false, isRead: false, sourceReferences: [], evidence: [], createdAt: now }
  const message = formatTelegramJobAlert([vacancy])
  assert.match(message, /Example Bank/)
  assert.match(message, /New Job: Example Bank/)
  assert.match(message, /Abu Dhabi, UAE\nPublished: 21 Dec 2026\nSource updated: Not published/)
  assert.match(message, /React\.js, TypeScript/)
  assert.match(message, /AED 20,000–25,000 month/)
  assert.match(message, /Senior Frontend Developer/)
  assert.match(message, /khurshedkhan\.dev\/uae-jobs/)
  assert.match(formatTelegramJobAlert([{ ...vacancy, publishedAt: null, updatedAt: '2026-12-22T10:00:00Z' }]), /Recently Updated - Posting Date Unverified: Example Bank[\s\S]*Published: Not published[\s\S]*Source updated: 22 Dec 2026/)
})

test('Telegram freshness uses only source publication and update dates', () => {
  const now = Date.parse('2026-12-22T12:00:00Z')
  const vacancy = { publishedAt: '2026-12-22T00:01:00Z', updatedAt: null } as JobVacancy
  assert.equal(isTelegramAlertEligible(vacancy, now), true)
  assert.equal(isTelegramAlertEligible({ ...vacancy, publishedAt: '2026-08-22T12:00:00Z' }, now), false)
  assert.equal(isTelegramAlertEligible({ ...vacancy, publishedAt: '2026-08-22T12:00:00Z', updatedAt: '2026-12-22T11:59:00Z' }, now), false)
  assert.equal(isTelegramAlertEligible({ ...vacancy, publishedAt: null, updatedAt: '2026-12-22T11:59:00Z' }, now), true)
  assert.equal(isTelegramAlertEligible({ ...vacancy, publishedAt: null, updatedAt: '2026-08-22T12:00:00Z' }, now), false)
  assert.equal(isTelegramAlertEligible({ ...vacancy, publishedAt: null, updatedAt: null, firstDiscoveredAt: '2026-12-22T11:59:00Z', lastVerifiedAt: '2026-12-22T11:59:00Z', lastSyncedAt: '2026-12-22T11:59:00Z' }, now), false)
})

test('validates dates without inventing unavailable timestamps', () => {
  assert.equal(nullableDate('not a date'), null)
  assert.equal(nullableDate(undefined), null)
  assert.match(nullableDate('2026-12-21T10:00:00Z') ?? '', /^2026-12-21/)
})

test('produces deterministic identity and removes duplicates', () => {
  assert.equal(canonicalJobKey(base), 'greenhouse:uae 123')
  assert.equal(createJobId(base), createJobId({ ...base }))
  const result = deduplicateJobs([base, { ...base }])
  assert.equal(result.jobs.length, 1)
  assert.equal(result.duplicates, 1)
})

test('matches relevant senior frontend FinTech work', () => {
  const match = deterministicMatch(base)
  assert.ok(match.score >= 70)
  assert.equal(match.recommendedCV, 'senior-frontend')
  assert.ok(match.matchedSkills.includes('React.js'))
})

test('recommends AI CV for RAG and Gemini roles', () => {
  const match = deterministicMatch({ ...base, title: 'Full Stack AI Engineer', descriptionSummary: 'Build Gemini RAG applications with pgvector, Node.js and React.' })
  assert.equal(match.recommendedCV, 'senior-fullstack-ai')
})

test('mandatory unrelated role cannot receive a high score', () => {
  const match = deterministicMatch({ ...base, title: 'Senior Android Developer', descriptionSummary: 'Mandatory Kotlin Android stack. React exposure preferred.' })
  assert.ok(match.score < 50)
})

test('backend-heavy roles cannot be excellent matches from shared keywords alone', () => {
  const match = deterministicMatch({ ...base, title: 'Senior Backend API Engineer', descriptionSummary: 'Node.js PostgreSQL REST APIs Redis AWS architecture scalable FinTech payments' })
  assert.ok(match.score < 80)
  assert.notEqual(match.classification, 'excellent')
})

test('filters junior and unrelated vacancies', () => {
  assert.equal(isRelevantVacancy(base), true)
  assert.equal(isRelevantVacancy({ ...base, title: 'Junior React Internship' }), false)
  assert.equal(isRelevantVacancy({ ...base, title: 'Senior Frontend React Native Developer' }), false)
  assert.equal(isRelevantVacancy({ ...base, title: 'Senior Graphic Designer' }), false)
  assert.equal(isRelevantVacancy({ ...base, title: 'Personal Driver to the Founder' }), false)
})

test('keeps inaccessible data unverified instead of expired', () => {
  const validated = validateProviderJob({ ...base, vacancyStatus: 'unknown' })
  assert.equal(validated?.vacancyStatus, 'unverified')
})

