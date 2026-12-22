import { CV_LABELS } from '@/lib/jobs/constants'
import { cleanText } from '@/lib/jobs/validation'
import type { JobVacancy } from '@/types/job-intelligence'

export function telegramAlertsConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)
}

export function isTelegramAlertEligible(job: JobVacancy, now = Date.now()) {
  if (job.publishedAt) return isWithin24Hours(job.publishedAt, now)
  return Boolean(job.updatedAt && isWithin24Hours(job.updatedAt, now))
}

export function formatTelegramJobAlert(jobs: JobVacancy[]) {
  return jobs.map((job) => [
    `${job.publishedAt ? 'New Job' : 'Recently Updated - Posting Date Unverified'}: ${cleanText(job.company, 160)}`,
    cleanText(job.title, 180), cleanText(job.location, 160) || 'Location not published',
    `Published: ${sourceDateText(job.publishedAt)}`,
    `Source updated: ${sourceDateText(job.updatedAt)}`,
    `Matching skills: ${job.matchedSkills.length ? job.matchedSkills.join(', ') : 'Not specified'}`,
    `Salary: ${salaryText(job)}`, `CV: ${CV_LABELS[job.recommendedCV]}`, job.originalApplicationUrl,
  ].join('\n')).join('\n\n') + '\n\nDashboard: https://www.khurshedkhan.dev/uae-jobs'
}

export async function sendNewJobAlert(jobs: JobVacancy[]) {
  const eligibleJobs = jobs.filter((job) => isTelegramAlertEligible(job))
  const skippedJobIds = jobs.filter((job) => !isTelegramAlertEligible(job)).map((job) => job.id)
  if (!eligibleJobs.length) return { sent: 0, failedJobIds: [] as string[], skippedJobIds, reason: 'no-fresh-jobs' }
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return { sent: 0, failedJobIds: eligibleJobs.map((job) => job.id), skippedJobIds, reason: 'not-configured' }
  const failedJobIds: string[] = []
  let sent = 0
  for (const job of eligibleJobs) {
    if (await sendTelegramMessage(token, chatId, formatTelegramJobAlert([job]))) sent += 1
    else failedJobIds.push(job.id)
  }
  return { sent, failedJobIds, skippedJobIds, reason: failedJobIds.length ? 'partially-failed' : 'sent' }
}

async function sendTelegramMessage(token: string, chatId: string, text: string) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4_000), disable_web_page_preview: true }),
      })
      if (response.ok) return true
      const payload = await response.json().catch(() => null) as { parameters?: { retry_after?: number } } | null
      if (attempt < 2) await wait(Math.min((payload?.parameters?.retry_after ?? attempt + 1) * 1_000, 10_000))
    } catch {
      if (attempt < 2) await wait((attempt + 1) * 1_000)
    }
  }
  return false
}

function wait(milliseconds: number) { return new Promise((resolve) => setTimeout(resolve, milliseconds)) }

function isWithin24Hours(value: string, now: number) {
  const timestamp = Date.parse(value)
  const age = now - timestamp
  return Number.isFinite(timestamp) && age >= 0 && age <= 24 * 60 * 60 * 1_000
}

function sourceDateText(value: string | null) {
  if (!value) return 'Not published'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not published' : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function salaryText(job: JobVacancy) {
  if (!job.salaryMin && !job.salaryMax) return 'Not disclosed'
  const range = [job.salaryMin, job.salaryMax].filter((value): value is number => Boolean(value)).map((value) => value.toLocaleString('en-US')).join('–')
  return `${job.salaryCurrency ?? ''} ${range} ${job.salaryPeriod ?? ''}`.trim()
}
