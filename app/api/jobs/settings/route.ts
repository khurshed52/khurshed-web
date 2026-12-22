import { assertSameOrigin, isJobDashboardAuthenticated } from '@/lib/jobs/auth'
import { createJobRepository } from '@/lib/jobs/repository'
import { isSyncInterval } from '@/lib/jobs/validation'

export async function PATCH(request: Request) {
  if (!isJobDashboardAuthenticated()) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  if (!assertSameOrigin(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  const body = await request.json().catch(() => null) as { syncInterval?: unknown } | null
  if (!isSyncInterval(body?.syncInterval)) return Response.json({ error: 'Invalid sync interval.' }, { status: 400 })
  const repository = createJobRepository(); const current = await repository.getSettings()
  const settings = { ...current, syncInterval: body.syncInterval }; await repository.setSettings(settings)
  return Response.json({ settings })
}

