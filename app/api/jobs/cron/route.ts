import { SYNC_INTERVAL_MS } from '@/lib/jobs/constants'
import { createJobRepository } from '@/lib/jobs/repository'
import { runJobSync } from '@/lib/jobs/sync'

export const maxDuration = 300
export async function GET(request: Request) {
  const supplied = request.headers.get('authorization')
  if (!process.env.CRON_SECRET || supplied !== `Bearer ${process.env.CRON_SECRET}`) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const repository = createJobRepository(); const settings = await repository.getSettings()
  if (settings.syncInterval === 'paused') return Response.json({ skipped: true, reason: 'Automatic sync is paused.' })
  const last = settings.lastScheduledSync ? Date.parse(settings.lastScheduledSync) : 0
  if (Date.now() - last < SYNC_INTERVAL_MS[settings.syncInterval]) return Response.json({ skipped: true, reason: 'Configured interval is not due.' })
  const sync = await runJobSync('scheduled')
  await repository.setSettings({ ...settings, lastScheduledSync: new Date().toISOString() })
  return Response.json({ sync })
}

