'use client'

import { Bookmark, BriefcaseBusiness, CheckCircle2, ChevronRight, CircleAlert, Clock3, ExternalLink, FileText, LayoutDashboard, ListFilter, LoaderCircle, LogOut, Mail, MapPin, RefreshCw, Search, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { APPLICATION_STATUSES, CV_LABELS } from '@/lib/jobs/constants'
import type { ApplicationStatus, JobSettings, JobVacancy, SyncInterval, SyncRun } from '@/types/job-intelligence'

type DashboardResponse = { jobs: JobVacancy[]; sync: SyncRun | null; settings: JobSettings }
const syncOptions: Array<{ value: SyncInterval; label: string }> = [
  { value: '15m', label: 'Every 15 minutes' }, { value: '30m', label: 'Every 30 minutes' },
  { value: '1h', label: 'Every hour' }, { value: '3h', label: 'Every 3 hours' },
  { value: '6h', label: 'Every 6 hours' }, { value: 'daily', label: 'Daily' }, { value: 'paused', label: 'Paused' },
]

export function JobDashboard() {
  const [data, setData] = useState<DashboardResponse>({ jobs: [], sync: null, settings: { syncInterval: '1h', lastScheduledSync: null } })
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState<'latest' | 'deep' | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('all')
  const [score, setScore] = useState('70')
  const [dateRange, setDateRange] = useState('30')
  const [applicationStatus, setApplicationStatus] = useState('all')
  const [selected, setSelected] = useState<JobVacancy | null>(null)

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/jobs', { cache: 'no-store' })
      if (response.status === 401) return window.location.assign('/jobs/login')
      const next = await response.json() as DashboardResponse & { error?: string }
      if (!response.ok) throw new Error(next.error ?? 'Unable to load jobs.')
      setData(next); setSelected((current) => current ? next.jobs.find((job) => job.id === current.id) ?? null : null); setError('')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to load jobs.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  async function sync(mode: 'latest' | 'deep') {
    setSyncing(mode); setError('')
    try {
      const response = await fetch('/api/jobs/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode }) })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error ?? 'Sync failed.')
      await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Sync failed.') }
    finally { setSyncing(null) }
  }

  async function patchJob(id: string, patch: Record<string, unknown>) {
    const response = await fetch('/api/jobs', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...patch }) })
    if (response.ok) await load()
  }

  async function updateInterval(value: SyncInterval) {
    const response = await fetch('/api/jobs/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ syncInterval: value }) })
    if (response.ok) setData((current) => ({ ...current, settings: { ...current.settings, syncInterval: value } }))
  }

  const filtered = useMemo(() => {
    const cutoff = Date.now() - Number(dateRange) * 86_400_000
    return data.jobs.filter((job) => {
      const haystack = `${job.title} ${job.company} ${job.descriptionSummary} ${job.matchedSkills.join(' ')}`.toLowerCase()
      const date = Date.parse(job.publishedAt ?? job.firstDiscoveredAt)
      return (!query || haystack.includes(query.toLowerCase())) && (location === 'all' || (job.city ?? job.location ?? '').toLowerCase().includes(location)) && job.matchScore >= Number(score) && (applicationStatus === 'all' || job.applicationStatus === applicationStatus) && date >= cutoff && job.matchClassification !== 'excluded'
    })
  }, [applicationStatus, data.jobs, dateRange, location, query, score])

  const metrics = useMemo(() => ({
    new: data.jobs.filter((job) => job.applicationStatus === 'new').length,
    strong: data.jobs.filter((job) => ['excellent', 'strong'].includes(job.matchClassification)).length,
    stretch: data.jobs.filter((job) => job.matchClassification === 'stretch').length,
    saved: data.jobs.filter((job) => job.isBookmarked).length,
    applied: data.jobs.filter((job) => job.applicationStatus === 'applied').length,
    interviews: data.jobs.filter((job) => job.applicationStatus === 'interview-scheduled').length,
  }), [data.jobs])

  return <main className="min-h-screen bg-editor text-[rgb(var(--text-primary))]">
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--border))] bg-[rgb(var(--sidebar))]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500"><Sparkles size={20} /></div><div><p className="text-sm font-semibold">AI Job Intelligence</p><p className="text-xs text-[rgb(var(--text-muted))]">Private personalised dashboard</p></div></div>
        <button onClick={() => fetch('/api/jobs/auth/logout', { method: 'POST' }).then(() => window.location.assign('/jobs/login'))} className="flex items-center gap-2 rounded-lg border border-[rgb(var(--border))] px-3 py-2 text-sm hover:bg-[rgb(var(--panel))]"><LogOut size={16} /> <span className="hidden sm:inline">Sign out</span></button>
      </div>
    </header>

    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <section className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div><p className="portfolio-label text-xs uppercase tracking-[.18em] text-cyan-500">UAE opportunity radar</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Relevant roles, verified and ranked.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[rgb(var(--text-muted))]">Fresh vacancies from grounded web research and authorised employer feeds. Unknown facts stay unknown.</p></div>
        <div className="flex flex-wrap gap-2">
          <button disabled={Boolean(syncing)} onClick={() => void sync('latest')} className="job-primary-button">{syncing === 'latest' ? <LoaderCircle className="animate-spin" size={16} /> : <RefreshCw size={16} />} Sync Latest Jobs</button>
          <button disabled={Boolean(syncing)} onClick={() => void sync('deep')} className="job-secondary-button">{syncing === 'deep' ? <LoaderCircle className="animate-spin" size={16} /> : <Search size={16} />} Deep Search</button>
          <button onClick={() => void load()} className="job-secondary-button"><RefreshCw size={16} /> Refresh Dashboard</button>
        </div>
      </section>

      {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"><CircleAlert size={18} />{error}</div>}

      <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Object.entries(metrics).map(([label, value]) => <div key={label} className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs capitalize text-[rgb(var(--text-muted))]">{label}</p></div>)}
      </section>

      <section className="mt-5 grid gap-4 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[rgb(var(--text-muted))]">
          <span className="flex items-center gap-2"><Clock3 size={15} /> Last successful: {formatDate(data.sync?.lastSuccessfulSync)}</span>
          <span>Status: <strong className="text-[rgb(var(--text-primary))]">{data.sync?.status ?? 'Not run'}</strong></span>
          {data.sync && <span>{data.sync.newJobs} new · {data.sync.updatedJobs} updated · {data.sync.duplicates} duplicates · {data.sync.rejected} rejected</span>}
        </div>
        <label className="flex items-center gap-2 text-xs"><span>Automatic sync</span><select value={data.settings.syncInterval} onChange={(event) => void updateInterval(event.target.value as SyncInterval)} className="job-input"><>{syncOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</></select></label>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 font-semibold"><ListFilter size={17} /> Filters</h2>
          <div className="mt-4 space-y-4">
            <Filter label="Search"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Role, company, skill" className="job-input w-full" /></Filter>
            <Filter label="Location"><select value={location} onChange={(e) => setLocation(e.target.value)} className="job-input w-full"><option value="all">All UAE locations</option><option value="abu dhabi">Abu Dhabi</option><option value="dubai">Dubai</option><option value="sharjah">Sharjah</option><option value="remote">Remote</option></select></Filter>
            <Filter label="Minimum match"><select value={score} onChange={(e) => setScore(e.target.value)} className="job-input w-full"><option value="90">90+ Excellent</option><option value="80">80+ Strong</option><option value="70">70+ Stretch</option><option value="0">All including excluded</option></select></Filter>
            <Filter label="Date posted"><select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="job-input w-full"><option value="1">Last 24 hours</option><option value="3">Last 3 days</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></Filter>
            <Filter label="Application status"><select value={applicationStatus} onChange={(e) => setApplicationStatus(e.target.value)} className="job-input w-full"><option value="all">All statuses</option>{APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{formatStatus(status)}</option>)}</select></Filter>
          </div>
        </aside>

        <div>
          <div className="mb-3 flex items-center justify-between"><p className="text-sm text-[rgb(var(--text-muted))]">{filtered.length} relevant vacancies</p></div>
          {loading ? <JobSkeletons /> : filtered.length ? <div className="space-y-3">{filtered.map((job) => <JobCard key={job.id} job={job} onOpen={() => { setSelected(job); void patchJob(job.id, { isRead: true }) }} onBookmark={() => void patchJob(job.id, { isBookmarked: !job.isBookmarked, applicationStatus: !job.isBookmarked ? 'saved' : job.applicationStatus })} />)}</div> : <EmptyState hasJobs={Boolean(data.jobs.length)} onSync={() => void sync('latest')} />}
        </div>
      </section>
    </div>
    {selected && <JobDetails job={selected} onClose={() => setSelected(null)} onPatch={(patch) => patchJob(selected.id, patch)} />}
  </main>
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="mb-1.5 block text-xs font-medium text-[rgb(var(--text-muted))]">{label}</span>{children}</label> }

function JobCard({ job, onOpen, onBookmark }: { job: JobVacancy; onOpen: () => void; onBookmark: () => void }) {
  return <article className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-4 transition hover:border-cyan-500/40 sm:p-5">
    <div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-500">{job.matchScore}% {job.matchClassification}</span>{!job.isRead && <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[11px] text-amber-500">New</span>}<span className="text-xs text-[rgb(var(--text-muted))]">{job.vacancyStatus}</span></div><h2 className="mt-3 text-lg font-semibold">{job.title}</h2><p className="mt-1 text-sm text-[rgb(var(--text-secondary))]">{job.company}</p></div><button aria-label={job.isBookmarked ? 'Remove bookmark' : 'Save job'} onClick={onBookmark} className={`rounded-lg border p-2 ${job.isBookmarked ? 'border-cyan-500 bg-cyan-500/10 text-cyan-500' : 'border-[rgb(var(--border))]'}`}><Bookmark size={17} fill={job.isBookmarked ? 'currentColor' : 'none'} /></button></div>
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[rgb(var(--text-muted))]"><span className="flex items-center gap-1"><MapPin size={14} />{job.city ?? job.location ?? 'Location unknown'} · {job.workplaceType}</span><span>{job.publishedAt ? `Published ${formatDate(job.publishedAt)}` : `Verified ${formatDate(job.lastVerifiedAt)}`}</span><span>{job.source}</span></div>
    <div className="mt-3 flex flex-wrap gap-1.5">{job.matchedSkills.slice(0, 6).map((skill) => <span key={skill} className="rounded-md bg-[rgb(var(--panel))] px-2 py-1 text-[11px]">{skill}</span>)}</div>
    <div className="mt-4 flex items-center justify-between border-t border-[rgb(var(--border))] pt-3"><p className="text-xs text-[rgb(var(--text-muted))]">Use {CV_LABELS[job.recommendedCV]}</p><button onClick={onOpen} className="flex items-center gap-1 text-sm font-semibold text-cyan-500">View details <ChevronRight size={16} /></button></div>
  </article>
}

function JobDetails({ job, onClose, onPatch }: { job: JobVacancy; onClose: () => void; onPatch: (patch: Record<string, unknown>) => Promise<void> | void }) {
  const [email, setEmail] = useState(''); const [emailLoading, setEmailLoading] = useState(false)
  async function generateEmail() { setEmailLoading(true); const response = await fetch('/api/jobs/recruiter-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: job.id }) }); const data = await response.json() as { email?: string }; setEmail(data.email ?? 'Unable to generate email.'); setEmailLoading(false) }
  return <div className="fixed inset-0 z-50 flex justify-end bg-black/60" role="dialog" aria-modal="true" aria-label={`${job.title} details`}><div className="h-full w-full max-w-2xl overflow-y-auto bg-[rgb(var(--panel-strong))] p-5 shadow-2xl sm:p-7"><div className="flex justify-between gap-4"><div><p className="text-sm text-cyan-500">{job.matchScore}% {job.matchClassification} match</p><h2 className="mt-2 text-2xl font-semibold">{job.title}</h2><p className="mt-1 text-[rgb(var(--text-secondary))]">{job.company} · {job.city ?? job.location ?? 'Unknown location'}</p></div><button onClick={onClose} className="h-fit rounded-lg border border-[rgb(var(--border))] p-2"><X /></button></div>
    <div className="mt-5 flex flex-wrap gap-2"><a href={job.originalApplicationUrl} target="_blank" rel="noopener noreferrer" className="job-primary-button">Apply directly <ExternalLink size={15} /></a><button onClick={() => void onPatch({ isBookmarked: !job.isBookmarked, applicationStatus: !job.isBookmarked ? 'saved' : job.applicationStatus })} className="job-secondary-button"><Bookmark size={15} /> {job.isBookmarked ? 'Saved' : 'Save job'}</button><button onClick={() => void generateEmail()} className="job-secondary-button"><Mail size={15} /> Generate recruiter email</button></div>
    <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-[rgb(var(--panel))] p-4 text-sm"><Info label="Recommended CV" value={CV_LABELS[job.recommendedCV]} /><Info label="Source" value={job.source} /><Info label="Published" value={formatDate(job.publishedAt)} /><Info label="Last verified" value={formatDate(job.lastVerifiedAt)} /><Info label="Salary" value={job.salaryMin ? `${job.salaryCurrency ?? ''} ${job.salaryMin.toLocaleString()}${job.salaryMax ? `–${job.salaryMax.toLocaleString()}` : ''}` : 'Not published'} /><Info label="Work mode" value={job.workplaceType} /></dl>
    <Section title="Why it matches"><p>{job.matchExplanation}</p></Section>
    <Section title="Vacancy summary"><p>{job.descriptionSummary || 'No reliable summary was available. Open the original source for details.'}</p></Section>
    <Section title="Matched skills"><div className="flex flex-wrap gap-2">{job.matchedSkills.map((skill) => <span key={skill} className="rounded-md bg-cyan-500/10 px-2 py-1 text-xs text-cyan-500">{skill}</span>)}</div></Section>
    {job.missingMandatorySkills.length > 0 && <Section title="Missing mandatory skills"><ul className="list-disc space-y-1 pl-5">{job.missingMandatorySkills.map((skill) => <li key={skill}>{skill}</li>)}</ul></Section>}
    <Section title="Application tracking"><select value={job.applicationStatus} onChange={(e) => void onPatch({ applicationStatus: e.target.value })} className="job-input w-full">{APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{formatStatus(status)}</option>)}</select><textarea defaultValue={job.applicationNotes} onBlur={(e) => void onPatch({ applicationNotes: e.target.value })} className="job-input mt-3 min-h-24 w-full" placeholder="Private notes" /><label className="mt-3 block text-xs">Follow-up reminder<input type="datetime-local" defaultValue={job.followUpAt?.slice(0, 16) ?? ''} onBlur={(e) => void onPatch({ followUpAt: e.target.value || null })} className="job-input mt-1 w-full" /></label></Section>
    {email && <Section title="Recruiter email draft"><textarea readOnly value={email} className="job-input min-h-72 w-full whitespace-pre-wrap" /><button onClick={() => navigator.clipboard.writeText(email)} className="job-secondary-button mt-3"><FileText size={15} /> Copy email</button></Section>}
    {emailLoading && <p className="mt-4 flex items-center gap-2 text-sm"><LoaderCircle className="animate-spin" size={16} /> Drafting email…</p>}
    <p className="mt-6 text-xs text-[rgb(var(--text-muted))]">Opening the application link never changes your status automatically.</p></div></div>
}

function Info({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs text-[rgb(var(--text-muted))]">{label}</dt><dd className="mt-1 font-medium capitalize">{value}</dd></div> }
function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="mt-6"><h3 className="font-semibold">{title}</h3><div className="mt-2 text-sm leading-6 text-[rgb(var(--text-secondary))]">{children}</div></section> }
function JobSkeletons() { return <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-48 animate-pulse rounded-xl bg-[rgb(var(--panel))]" />)}</div> }
function EmptyState({ hasJobs, onSync }: { hasJobs: boolean; onSync: () => void }) { return <div className="rounded-xl border border-dashed border-[rgb(var(--border))] p-12 text-center"><BriefcaseBusiness className="mx-auto text-[rgb(var(--text-muted))]" /><h2 className="mt-3 font-semibold">{hasJobs ? 'No jobs match these filters' : 'No verified vacancies stored yet'}</h2><p className="mt-2 text-sm text-[rgb(var(--text-muted))]">{hasJobs ? 'Adjust the filters to broaden the view.' : 'Run a fresh external search. Fictional sample jobs are never added.'}</p>{!hasJobs && <button onClick={onSync} className="job-primary-button mx-auto mt-4">Sync latest jobs</button>}</div> }
function formatDate(value: string | null | undefined) { if (!value) return 'Unknown'; const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Unknown' : new Intl.DateTimeFormat('en-AE', { dateStyle: 'medium', timeStyle: 'short' }).format(date) }
function formatStatus(value: string) { return value.split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ') }

