import { NextResponse } from 'next/server'
import { assertSameOrigin, createJobSessionToken, isValidDashboardPassword, JOB_SESSION_COOKIE, JOB_SESSION_MAX_AGE } from '@/lib/jobs/auth'

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 })
  const body = await request.json().catch(() => null) as { password?: unknown } | null
  if (!body || !isValidDashboardPassword(body.password)) return NextResponse.json({ error: 'Invalid password.' }, { status: 401 })
  const response = NextResponse.json({ ok: true })
  response.cookies.set(JOB_SESSION_COOKIE, createJobSessionToken(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: JOB_SESSION_MAX_AGE, path: '/' })
  return response
}

