import { createHash } from 'node:crypto'
import { assertSameOrigin } from '@/lib/jobs/auth'
import { runJobSync } from '@/lib/jobs/sync'
import { createJobRepository } from '@/lib/jobs/repository'

export const maxDuration = 300
export const dynamic = 'force-dynamic'
export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  const body = await request.json().catch(() => ({})) as { mode?: unknown }
  const mode = body.mode === 'deep' ? 'deep' : 'latest'
  const provider = typeof (body as { provider?: unknown }).provider === 'string' ? (body as { provider: string }).provider : undefined
  const allowedProviders = new Set(['Greenhouse', 'Lever', 'Ashby', 'Jooble', 'JSearch', 'Gemini Google Search'])
  if (provider && !allowedProviders.has(provider)) return Response.json({ error: 'Unknown provider.' }, { status: 400 })
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  const visitor = createHash('sha256').update(address).digest('hex').slice(0, 20)
  const syncVisitor = provider ? `${visitor}:${provider}` : visitor
  const repository = createJobRepository()
  try {
    const allowance = await repository.allowPublicSync(syncVisitor, mode)
    if (!allowance.allowed) return Response.json({ error: allowance.reason, retryAfter: allowance.retryAfter }, { status: 429, headers: { 'Retry-After': String(allowance.retryAfter) } })
    const sync = await runJobSync(mode, provider)
    await repository.finishPublicSync(syncVisitor, mode, sync.status !== 'failed')
    const jobs = await repository.list()
    return Response.json({ sync, jobs }, { headers: { 'Cache-Control': 'no-store' } })
  }
  catch (error) {
    await repository.finishPublicSync(syncVisitor, mode, false).catch(() => undefined)
    return Response.json({ error: error instanceof Error ? error.message : 'Sync failed' }, { status: 409 })
  }
}

