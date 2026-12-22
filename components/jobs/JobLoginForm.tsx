'use client'

import { LockKeyhole, LoaderCircle } from 'lucide-react'
import { FormEvent, useState } from 'react'

export function JobLoginForm() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError('')
    const response = await fetch('/api/jobs/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
    if (response.ok) window.location.assign('/jobs')
    else { const data = await response.json().catch(() => ({})) as { error?: string }; setError(data.error ?? 'Unable to sign in.'); setLoading(false) }
  }
  return <section className="w-full max-w-md rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--panel-strong))] p-7 shadow-2xl">
    <div className="mb-6 flex size-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500"><LockKeyhole /></div>
    <p className="portfolio-label text-xs uppercase tracking-[0.18em] text-cyan-500">Private workspace</p>
    <h1 className="mt-2 text-2xl font-semibold">AI Job Intelligence</h1>
    <p className="mt-2 text-sm leading-6 text-[rgb(var(--text-muted))]">Sign in to access personal vacancy discovery and application tracking.</p>
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-sm font-medium" htmlFor="job-password">Dashboard password</label>
      <input id="job-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-11 w-full rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--panel))] px-3 outline-none focus:border-cyan-500" />
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60">{loading && <LoaderCircle className="animate-spin" size={17} />}Sign in</button>
    </form>
  </section>
}

