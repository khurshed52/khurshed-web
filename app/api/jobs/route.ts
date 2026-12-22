import { NextRequest } from 'next/server'
import { assertSameOrigin, isJobDashboardAuthenticated } from '@/lib/jobs/auth'
import { createJobRepository } from '@/lib/jobs/repository'
import { isRelevantVacancy } from '@/lib/jobs/matching'
import { isApplicationStatus, cleanText, nullableDate } from '@/lib/jobs/validation'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const repository = createJobRepository()
    const [jobs, sync, settings] = await Promise.all([repository.list(), repository.getSyncRun(), repository.getSettings()])
    const publicJobs = jobs
      .filter(isRelevantVacancy)
      .map(({ applicationNotes: _notes, appliedAt: _applied, followUpAt: _followUp, applicationStatus: _status, isBookmarked: _bookmarked, isRead: _read, ...job }) => ({ ...job, descriptionSummary: cleanText(job.descriptionSummary, 3_000) }))
    return Response.json({ jobs: publicJobs, sync, settings }, { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0', Pragma: 'no-cache', Expires: '0' } })
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Storage unavailable' }, { status: 503 }) }
}

export async function PATCH(request: NextRequest) {
  if (!isJobDashboardAuthenticated()) return Response.json({ error: 'Private application tracking is not available publicly.' }, { status: 401 })
  if (!assertSameOrigin(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = cleanText(body?.id, 64)
  if (!id) return Response.json({ error: 'Job id is required.' }, { status: 400 })
  const patch: Record<string, unknown> = {}
  if (body && 'applicationStatus' in body) {
    if (!isApplicationStatus(body.applicationStatus)) return Response.json({ error: 'Invalid application status.' }, { status: 400 })
    patch.applicationStatus = body.applicationStatus
    if (body.applicationStatus === 'applied') patch.appliedAt = new Date().toISOString()
  }
  if (body && 'isBookmarked' in body) patch.isBookmarked = Boolean(body.isBookmarked)
  if (body && 'isRead' in body) patch.isRead = Boolean(body.isRead)
  if (body && 'applicationNotes' in body) patch.applicationNotes = cleanText(body.applicationNotes, 2_000)
  if (body && 'followUpAt' in body) patch.followUpAt = nullableDate(body.followUpAt)
  const updated = await createJobRepository().patch(id, patch)
  return updated ? Response.json({ job: updated }) : Response.json({ error: 'Job not found.' }, { status: 404 })
}

