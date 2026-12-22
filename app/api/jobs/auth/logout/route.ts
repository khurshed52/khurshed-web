import { NextResponse } from 'next/server'
import { assertSameOrigin, JOB_SESSION_COOKIE } from '@/lib/jobs/auth'

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 })
  const response = NextResponse.json({ ok: true }); response.cookies.set(JOB_SESSION_COOKIE, '', { expires: new Date(0), path: '/' }); return response
}

