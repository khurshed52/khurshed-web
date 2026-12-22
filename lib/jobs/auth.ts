import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const JOB_SESSION_COOKIE = 'khurshed_jobs_session'
const SESSION_DURATION_SECONDS = 60 * 60 * 12

function secret() { return process.env.JOB_SESSION_SECRET ?? '' }
function signature(payload: string) { return createHmac('sha256', secret()).update(payload).digest('base64url') }

export function createJobSessionToken() {
  if (!secret()) throw new Error('JOB_SESSION_SECRET is not configured')
  const expires = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS
  const payload = `jobs:${expires}`
  return `${payload}.${signature(payload)}`
}

export function verifyJobSessionToken(token: string | undefined) {
  if (!token || !secret()) return false
  const separator = token.lastIndexOf('.')
  if (separator < 0) return false
  const payload = token.slice(0, separator)
  const supplied = token.slice(separator + 1)
  const expected = signature(payload)
  if (supplied.length !== expected.length || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) return false
  const [scope, expires] = payload.split(':')
  return scope === 'jobs' && Number(expires) > Math.floor(Date.now() / 1000)
}

export function isJobDashboardAuthenticated() {
  return verifyJobSessionToken(cookies().get(JOB_SESSION_COOKIE)?.value)
}

export function isValidDashboardPassword(value: unknown) {
  const expected = process.env.JOB_DASHBOARD_PASSWORD
  if (!expected || typeof value !== 'string' || value.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected))
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    const originHost = new URL(origin).host
    const requestHosts = [new URL(request.url).host, request.headers.get('host'), request.headers.get('x-forwarded-host')].filter(Boolean)
    return requestHosts.includes(originHost)
  } catch { return false }
}

export const JOB_SESSION_MAX_AGE = SESSION_DURATION_SECONDS

