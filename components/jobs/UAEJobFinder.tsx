'use client'

import { ArrowUpRight, BriefcaseBusiness, Building2, CheckCircle2, Clock3, Copy, ExternalLink, LoaderCircle, Mail, MapPin, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CV_LABELS } from '@/lib/jobs/constants'
import type { JobSettings, JobVacancy, MatchClassification, SyncRun } from '@/types/job-intelligence'

type DashboardResponse = { jobs: JobVacancy[]; sync: SyncRun | null; settings: JobSettings }
const locationLabels = ['Abu Dhabi', 'Dubai', 'Sharjah', 'UAE Remote'] as const

export function UAEJobFinder() {
  const [data, setData] = useState<DashboardResponse>({ jobs: [], sync: null, settings: { syncInterval: '1h', lastScheduledSync: null } })
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/jobs?t=${Date.now()}`, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      const next = await response.json() as DashboardResponse & { error?: string }
      if (!response.ok) throw new Error(next.error ?? 'Unable to load stored vacancies.')
      setData(next); setError('')
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to load stored vacancies.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])

  async function sync(mode: 'latest' | 'deep', provider?: string) {
    setSyncing(provider ?? mode); setError('')
    try {
      const response = await fetch('/api/jobs/sync', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' }, body: JSON.stringify({ mode, provider }) })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error ?? 'Discovery failed.')
      await load()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Discovery failed.') }
    finally { setSyncing(null) }
  }

  const visibleJobs = useMemo(() => data.jobs.filter((job) => job.matchClassification !== 'excluded' && locationLabels.some((label) => matchesLocation(job, label)) && freshnessTime(job) >= Date.now() - 7 * 86_400_000), [data.jobs])
  const locationCounts = useMemo(() => Object.fromEntries(locationLabels.map((label) => [label, visibleJobs.filter((job) => matchesLocation(job, label)).length])), [visibleJobs])

  const jobs = useMemo(() => visibleJobs.filter((job) => selectedLocation === 'all' || matchesLocation(job, selectedLocation)).sort((a, b) => freshnessRank(b) - freshnessRank(a) || b.matchScore - a.matchScore || freshnessTime(b) - freshnessTime(a)), [visibleJobs, selectedLocation])

  const recommendations = useMemo(() => jobs.slice(0, 3), [jobs])

  return <main className="uae-jobs-page min-h-screen text-slate-100">
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" aria-label="Khurshed Khan portfolio" className="font-display text-lg font-bold tracking-tight">KHURSHED <span className="text-teal-300">KHAN.</span></a>
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-slate-500">Direct-access personal search</p>
      </div>
    </header>

    <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:pt-16">
      <section className="grid gap-8 border-b border-white/10 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div><p className="font-mono text-xs uppercase tracking-[.2em] text-teal-300">AI-powered UAE opportunity intelligence</p><h1 className="font-display mt-4 text-4xl font-semibold tracking-[-.04em] sm:text-6xl">UAE Job Finder</h1><p className="mt-5 max-w-3xl text-base leading-7 text-slate-400">Genuine vacancies matched against Khurshed Khan&apos;s Senior Frontend, Full-Stack and Full-Stack AI Engineer CVs. Dubai and Abu Dhabi receive equal search priority.</p></div>
        <div className="flex flex-wrap gap-2">
          <ActionButton active={Boolean(syncing) || data.sync?.status === 'running'} onClick={() => void sync('latest')} icon={<RefreshCw size={16} />}>Sync Latest Jobs</ActionButton>
          <ActionButton secondary active={loading} onClick={() => void load()} icon={<RefreshCw size={16} />}>Refresh</ActionButton>
        </div>
      </section>

      {error && <div role="alert" className="mt-6 flex gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-4 text-sm text-amber-100"><TriangleAlert className="shrink-0 text-amber-300" size={18} /><span>{error}</span></div>}

      <section aria-label="Location vacancy summary" className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {locationLabels.map((label) => <button key={label} aria-pressed={selectedLocation === label} onClick={() => setSelectedLocation((current) => current === label ? 'all' : label)} className={`job-stat-card text-left ${selectedLocation === label ? '!border-teal-300/60 bg-teal-300/[.06]' : ''}`}><span className="font-display text-2xl font-semibold text-white">{locationCounts[label]}</span><span className="mt-1 block font-mono text-[11px] uppercase tracking-wider text-slate-500">{label}</span></button>)}
      </section>

      <SyncSummary sync={data.sync} />

      {/* Filter controls intentionally removed; location cards provide filtering. */}
      {/* <section className="mt-8 rounded-2xl border border-white/10 bg-white/[.025] p-4 sm:p-5">
        <div className="relative"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} /><input value={filters.query} onChange={(event) => setFilters((state) => ({ ...state, query: event.target.value }))} className="job-public-input w-full pl-10" placeholder="Search job title, company or technical skill" aria-label="Search vacancies" /></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select label="Location" value={filters.location} onChange={(value) => setFilters((s) => ({ ...s, location: value }))} options={[['all', 'All locations'], ...locationLabels.map((x) => [x, x])]} />
          <Select label="Recommended CV" value={filters.cv} onChange={(value) => setFilters((s) => ({ ...s, cv: value }))} options={[['all', 'All CV profiles'], ...Object.entries(CV_LABELS)]} />
          <Select label="Match" value={filters.match} onChange={(value) => setFilters((s) => ({ ...s, match: value }))} options={[['all', 'All qualified matches'], ['excellent', 'Excellent match'], ['strong', 'Strong match'], ['stretch', 'Stretch match']]} />
          <Select label="Freshness" value={filters.freshness} onChange={(value) => setFilters((s) => ({ ...s, freshness: value }))} options={[['1h', 'Last hour'], ['6h', 'Last 6 hours'], ['1d', 'Last 24 hours'], ['3d', 'Last 3 days'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days'], ['all', 'Any date']]} />
          <Select label="Technology" value={filters.technology} onChange={(value) => setFilters((s) => ({ ...s, technology: value }))} options={[['all', 'All technologies'], ...options.technologies.map((x) => [x, x])]} />
          <Select label="Industry" value={filters.industry} onChange={(value) => setFilters((s) => ({ ...s, industry: value }))} options={[['all', 'All industries'], ...options.industries.map((x) => [x, x])]} />
          <Select label="Work mode" value={filters.workMode} onChange={(value) => setFilters((s) => ({ ...s, workMode: value }))} options={[['all', 'All work modes'], ['on-site', 'On-site'], ['hybrid', 'Hybrid'], ['remote', 'Remote']]} />
          <Select label="Salary" value={filters.salary} onChange={(value) => setFilters((s) => ({ ...s, salary: value }))} options={[['all', 'Any / not published'], ['published', 'Published salary only'], ['16000', 'AED 16,000+ monthly'], ['20000', 'AED 20,000+ monthly']]} />
          <Select label="Source" value={filters.source} onChange={(value) => setFilters((s) => ({ ...s, source: value }))} options={[['all', 'All sources'], ...options.sources.map((x) => [x, x])]} />
        </div>
      </section> */}

      {recommendations.length > 0 && <section className="mt-12"><SectionHeading eyebrow="Prioritised recommendations" title="Apply to these first" /><div className="mt-5 grid gap-3 lg:grid-cols-3">{recommendations.map((job, index) => <Recommendation key={job.id} job={job} rank={index + 1} />)}</div></section>}

      <section className="mt-14"><div className="flex flex-wrap items-end justify-between gap-3"><SectionHeading eyebrow="Verified opportunity list" title="Matching vacancies" /><p className="font-mono text-xs text-slate-500">{jobs.length} qualified result{jobs.length === 1 ? '' : 's'}</p></div>
        <div className="mt-6 space-y-5">{loading ? <LoadingCards /> : jobs.length ? jobs.map((job) => <DetailedJobCard key={job.id} job={job} />) : <EmptyState hasStoredJobs={data.jobs.length > 0} selectedLocation={selectedLocation} onSync={() => void sync('latest')} />}</div>
      </section>
    </div>

    <footer className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-7 font-mono text-[10px] uppercase tracking-wider text-slate-600 sm:flex-row sm:justify-between sm:px-8"><span>Khurshed Khan · Dubai, UAE</span><span>Vacancy facts remain subject to employer confirmation</span></div></footer>
  </main>
}

function DetailedJobCard({ job }: { job: JobVacancy }) {
  const [email, setEmail] = useState(''); const [drafting, setDrafting] = useState(false); const [copied, setCopied] = useState(false)
  async function generateEmail() { setDrafting(true); const response = await fetch('/api/jobs/recruiter-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: job.id }) }); const result = await response.json() as { email?: string; error?: string }; setEmail(result.email ?? result.error ?? 'Unable to create a draft.'); setDrafting(false) }
  const aed = monthlyAed(job)
  return <article id={`job-${job.id}`} className="job-public-card scroll-mt-6">
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div><div className="flex flex-wrap items-center gap-2"><MatchBadge classification={job.matchClassification} score={job.matchScore} />{isNewJob(job) && <span className="job-skill-tag">New</span>}<span className="job-meta-pill">{job.vacancyStatus}</span><span className="job-meta-pill">{job.source}</span></div><p className="mt-5 font-mono text-xs uppercase tracking-[.14em] text-teal-300">{job.company}</p><h3 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{job.title}</h3><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400"><span className="flex items-center gap-1.5"><MapPin size={15} />{job.location ?? job.city ?? 'Location not published'}</span><span className="flex items-center gap-1.5"><Building2 size={15} />{job.workplaceType} · {job.industry ?? 'Industry not published'}</span></div></div>
      <div className="lg:text-right"><p className="font-display text-lg font-semibold">{salaryLabel(job)}</p>{aed > 0 && <p className="mt-1 text-sm text-teal-300">Approx. AED {Math.round(aed).toLocaleString()}/month</p>}<p className="mt-3 text-xs leading-5 text-slate-500">Published: {formatDate(job.publishedAt, false)}<br />{job.source === 'Jooble' ? 'Jooble-reported update' : 'Updated'}: {formatDate(job.updatedAt, false)}</p></div>
    </div>
    <div className="mt-7 grid gap-x-8 gap-y-6 border-y border-white/10 py-6 lg:grid-cols-2">
      <Detail title="Matching technical skills"><Tags items={job.matchedSkills} positive /></Detail>
      <Detail title="Why this job matches"><p>{job.matchExplanation}</p></Detail>
      <Detail title="Mandatory gaps"><Gap items={job.missingMandatorySkills} empty={hasDetailedRequirements(job) ? 'No material mandatory gap identified from the published information.' : 'The available summary is too brief to verify all mandatory requirements. Review the original vacancy.'} /></Detail>
      <Detail title="Optional gaps"><Gap items={job.missingOptionalSkills} empty="No optional gaps identified from the published information." /></Detail>
      <Detail title="Recommended CV"><p className="font-medium text-white">{CV_LABELS[job.recommendedCV]}</p></Detail>
      <Detail title="Candidate eligibility"><p>{eligibility(job)}</p></Detail>
      <Detail title="CV tailoring"> <ul className="list-disc space-y-1 pl-5">{job.tailoringSuggestions.map((item) => <li key={item}>{item}</li>)}</ul></Detail>
      <Detail title="Verification"><p>{verificationLabel(job)} · Last verified {formatDate(job.lastVerifiedAt)}.</p></Detail>
    </div>
    <Detail title="Vacancy summary" className="mt-6"><p>{job.descriptionSummary || 'The source did not provide a reliable summary. Review the original vacancy for complete details.'}</p></Detail>
    {job.verifiedRecruiterEmail && <p className="mt-5 text-sm text-slate-400">Published recruitment email: <a className="text-teal-300 underline" href={`mailto:${job.verifiedRecruiterEmail}`}>{job.verifiedRecruiterEmail}</a></p>}
    <div className="mt-7 flex flex-wrap gap-3"><a href={job.originalApplicationUrl} target="_blank" rel="noopener noreferrer" className="job-apply-button">Apply Directly <ArrowUpRight size={16} /></a><button onClick={() => void generateEmail()} disabled={drafting} className="job-outline-button">{drafting ? <LoaderCircle className="animate-spin" size={16} /> : <Mail size={16} />} Generate Email</button></div>
    {email && <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4"><div className="flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Recruiter email draft</p><button onClick={() => { void navigator.clipboard.writeText(email); setCopied(true) }} className="flex items-center gap-1.5 text-xs text-teal-300"><Copy size={14} />{copied ? 'Copied' : 'Copy'}</button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{email}</p></div>}
    <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-500">Sources:{job.sourceReferences.map((reference) => <a key={reference.url} href={reference.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-teal-300">{reference.source}<ExternalLink size={12} /></a>)}</div>
  </article>
}

function SyncSummary({ sync }: { sync: SyncRun | null }) { return <section className="mt-4 rounded-xl border border-white/10 bg-black/15 px-4 py-3 text-xs text-slate-500"><div className="flex flex-wrap gap-x-5 gap-y-2"><span className="flex items-center gap-1.5"><Clock3 size={14} />Last successful sync: {formatDate(sync?.lastSuccessfulSync)}</span><span>Status: <strong className="font-medium text-slate-300">{sync?.status ?? 'Not run'}</strong></span>{sync && <span>{sync.newJobs} new · {sync.updatedJobs} updated · {sync.duplicates} duplicates · {sync.rejected} rejected</span>}</div></section> }
function Recommendation({ job, rank }: { job: JobVacancy; rank: number }) { return <a href={`#job-${job.id}`} className="group rounded-xl border border-white/10 bg-white/[.025] p-5 transition hover:border-teal-300/40"><p className="font-mono text-[10px] uppercase tracking-widest text-teal-300">Priority 0{rank}</p><h3 className="mt-3 font-display text-lg font-semibold group-hover:text-teal-200">{job.title}</h3><p className="mt-1 text-sm text-slate-400">{job.company} · {job.matchScore}% match</p><p className="mt-4 text-sm leading-6 text-slate-500">{job.tailoringSuggestions[0]}</p></a> }
function ActionButton({ children, icon, active, secondary, onClick }: { children: React.ReactNode; icon: React.ReactNode; active?: boolean; secondary?: boolean; onClick: () => void }) { return <button disabled={active} onClick={onClick} className={secondary ? 'job-outline-button' : 'job-apply-button'}>{active ? <LoaderCircle className="animate-spin" size={16} /> : icon}{children}</button> }
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[][] }) { return <label><span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-500">{label}</span><select className="job-public-input w-full" value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}</select></label> }
function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) { return <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-teal-300">{eyebrow}</p><h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl">{title}</h2></div> }
function Detail({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) { return <div className={className}><h4 className="font-mono text-[10px] uppercase tracking-[.16em] text-slate-500">{title}</h4><div className="mt-2 text-sm leading-6 text-slate-300">{children}</div></div> }
function Tags({ items, positive }: { items: string[]; positive?: boolean }) { return items.length ? <div className="flex flex-wrap gap-1.5">{items.map((item) => <span key={item} className={positive ? 'job-skill-tag' : 'job-meta-pill'}>{item}</span>)}</div> : <p>Not specified.</p> }
function Gap({ items, empty }: { items: string[]; empty: string }) { return items.length ? <ul className="list-disc space-y-1 pl-5 text-amber-100">{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="flex gap-2 text-slate-400"><CheckCircle2 className="mt-1 shrink-0 text-teal-300" size={14} />{empty}</p> }
function MatchBadge({ classification, score }: { classification: MatchClassification; score: number }) { return <span className={`job-match-badge job-match-${classification}`}><Sparkles size={13} />{score}% {classification} match</span> }
function LoadingCards() { return <>{[1, 2, 3].map((item) => <div key={item} className="h-96 animate-pulse rounded-2xl border border-white/10 bg-white/[.025]" />)}</> }
function EmptyState({ hasStoredJobs, selectedLocation, onSync }: { hasStoredJobs: boolean; selectedLocation: string; onSync: () => void }) { return <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center"><BriefcaseBusiness className="mx-auto text-slate-600" /><h3 className="font-display mt-4 text-xl font-semibold">{hasStoredJobs ? `No qualified vacancies in ${selectedLocation}` : 'No verified vacancies stored yet'}</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">{hasStoredJobs ? 'Select the active location card again to show all stored vacancies.' : 'Run genuine external discovery. This page never pads results with fictional vacancies.'}</p>{!hasStoredJobs && <button className="job-apply-button mx-auto mt-5" onClick={onSync}>Sync Latest Jobs</button>}</div> }

function jobLocationGroup(job: JobVacancy) { const value = `${job.city ?? ''} ${job.location ?? ''}`.toLowerCase(); if (job.workplaceType === 'remote' && (value.includes('uae') || value.includes('emirates') || value.includes('remote') || !value)) return 'UAE Remote'; return locationLabels.find((label) => label !== 'UAE Remote' && value.includes(label.toLowerCase())) ?? null }
function matchesLocation(job: JobVacancy, label: string) { return jobLocationGroup(job) === label }
function unique(values: string[]) { return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b)) }
function freshnessCutoff(value: string) { const amount: Record<string, number> = { '1h': 1, '6h': 6, '1d': 24, '3d': 72, '7d': 168, '30d': 720 }; return amount[value] ? Date.now() - amount[value] * 3_600_000 : 0 }
function formatDate(value?: string | null, includeTime = true) { if (!value) return 'Not published'; const date = new Date(value); if (Number.isNaN(date.getTime())) return 'Unknown'; return new Intl.DateTimeFormat('en-AE', includeTime ? { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai' } : { dateStyle: 'medium', timeZone: 'Asia/Dubai' }).format(date) }
function salaryLabel(job: JobVacancy) { if (!job.salaryMin && !job.salaryMax) return 'Salary not published'; const range = [job.salaryMin, job.salaryMax].filter(Boolean).map((n) => n!.toLocaleString()).join('–'); return `${job.salaryCurrency ?? ''} ${range} ${job.salaryPeriod ?? ''}`.trim() }
function monthlyAed(job: JobVacancy) { const value = job.salaryMax ?? job.salaryMin ?? 0; if (!value) return 0; const currency = (job.salaryCurrency ?? 'AED').toUpperCase(); const rates: Record<string, number> = { AED: 1, USD: 3.6725, GBP: 4.65, EUR: 4.02 }; const monthly = (job.salaryPeriod ?? '').toLowerCase().includes('year') ? value / 12 : (job.salaryPeriod ?? '').toLowerCase().includes('day') ? value * 22 : value; return monthly * (rates[currency] ?? 0) }
function eligibility(job: JobVacancy) { const text = `${job.location ?? ''} ${job.descriptionSummary}`.toLowerCase(); if (job.workplaceType === 'remote') return text.includes('worldwide') ? 'Worldwide remote is stated by the source; confirm UAE employment arrangements.' : 'Remote work is stated; UAE eligibility or hiring arrangements must be confirmed with the employer.'; return (job.city || job.location) ? `Location aligns with a UAE-based search. Work authorisation and employer requirements must be confirmed from the original vacancy.` : 'Eligibility was not explicitly published; confirm with the employer.' }
function verificationLabel(job: JobVacancy) { if (job.source === 'Jooble' && job.vacancyStatus === 'active') return 'Jooble reported the vacancy as active; employer status is not independently verified'; return job.vacancyStatus === 'active' ? 'Source reported the vacancy as active' : job.vacancyStatus === 'expired' || job.vacancyStatus === 'closed' ? `Source reported it ${job.vacancyStatus}` : 'Vacancy remains unverified' }
function freshnessTime(job: JobVacancy) { const value = job.publishedAt ?? (job.source === 'Jooble' ? job.updatedAt : null) ?? job.firstDiscoveredAt; const parsed = Date.parse(value); return Number.isFinite(parsed) ? parsed : 0 }
function freshnessRank(job: JobVacancy) { const age = Date.now() - freshnessTime(job); return age <= 86_400_000 ? 2 : age <= 7 * 86_400_000 ? 1 : 0 }
function hasDetailedRequirements(job: JobVacancy) { return job.requiredSkills.length > 0 || job.descriptionSummary.length >= 500 }
function isNewJob(job: JobVacancy) { return Date.now() - Date.parse(job.firstDiscoveredAt) <= 24 * 60 * 60_000 }
function statusLabel(value: SyncRun['sources'][number]['status']) { return ({ 'not-configured': 'Not configured', running: 'Running', completed: 'Completed', 'no-vacancies': 'No vacancies found', rejected: 'Vacancies found but rejected', 'rate-limited': 'Rate limited', failed: 'Failed' } as const)[value] }

