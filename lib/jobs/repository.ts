import { Redis } from '@upstash/redis'
import type { JobSettings, JobVacancy, SyncRun } from '@/types/job-intelligence'

const JOB_INDEX = 'jobs:v1:index'
const JOB_PREFIX = 'jobs:v1:item:'
const SYNC_STATUS = 'jobs:v1:sync:status'
const SETTINGS_KEY = 'jobs:v1:settings'
const LOCK_KEY = 'jobs:v1:sync:lock'
const PENDING_NOTIFICATIONS = 'jobs:v1:notifications:pending'

export interface JobRepository {
  list(): Promise<JobVacancy[]>
  get(id: string): Promise<JobVacancy | null>
  save(job: JobVacancy): Promise<'created' | 'updated'>
  remove(id: string): Promise<void>
  patch(id: string, patch: Partial<JobVacancy>): Promise<JobVacancy | null>
  getSyncRun(): Promise<SyncRun | null>
  setSyncRun(run: SyncRun): Promise<void>
  getSettings(): Promise<JobSettings>
  setSettings(settings: JobSettings): Promise<void>
  acquireLock(owner: string): Promise<boolean>
  releaseLock(owner: string): Promise<void>
  allowPublicSync(visitor: string, mode: 'latest' | 'deep'): Promise<{ allowed: boolean; reason: string; retryAfter: number }>
  finishPublicSync(visitor: string, mode: 'latest' | 'deep', successful: boolean): Promise<void>
  claimDailyProviderQuota(provider: string, requests: number, limit: number): Promise<boolean>
  claimProviderQuota(provider: string, requests: number, dailyLimit: number, monthlyLimit: number): Promise<boolean>
  claimNotification(jobId: string): Promise<boolean>
  releaseNotification(jobId: string): Promise<void>
  queueNotification(jobId: string): Promise<void>
  listPendingNotifications(): Promise<string[]>
  clearPendingNotification(jobId: string): Promise<void>
  allowPublicEmail(visitor: string): Promise<boolean>
}

function redisClient() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Upstash Redis is not configured')
  return new Redis({ url, token })
}

class RedisJobRepository implements JobRepository {
  private redis = redisClient()
  async list() {
    const ids = await this.redis.zrange<string[]>(JOB_INDEX, 0, -1, { rev: true })
    if (!ids.length) return []
    const values = await this.redis.mget<(JobVacancy | null)[]>(...ids.map((id) => `${JOB_PREFIX}${id}`))
    return values.filter((job): job is JobVacancy => Boolean(job))
  }
  async get(id: string) { return this.redis.get<JobVacancy>(`${JOB_PREFIX}${id}`) }
  async save(job: JobVacancy) {
    const exists = Boolean(await this.get(job.id))
    await Promise.all([
      this.redis.set(`${JOB_PREFIX}${job.id}`, job),
      this.redis.zadd(JOB_INDEX, { score: Date.parse(job.firstDiscoveredAt), member: job.id }),
    ])
    return exists ? 'updated' : 'created'
  }
  async remove(id: string) { await Promise.all([this.redis.del(`${JOB_PREFIX}${id}`), this.redis.zrem(JOB_INDEX, id)]) }
  async patch(id: string, patch: Partial<JobVacancy>) {
    const current = await this.get(id)
    if (!current) return null
    const next = { ...current, ...patch, id: current.id }
    await this.redis.set(`${JOB_PREFIX}${id}`, next)
    return next
  }
  async getSyncRun() {
    const run = await this.redis.get<SyncRun>(SYNC_STATUS)
    if (run?.status === 'running' && Date.now() - Date.parse(run.startedAt) > 6 * 60_000) {
      const failed: SyncRun = { ...run, status: 'failed', completedAt: new Date().toISOString(), error: 'Synchronisation timed out before completion.' }
      await Promise.all([this.redis.set(SYNC_STATUS, failed), this.redis.del(LOCK_KEY)])
      return failed
    }
    return run
  }
  async setSyncRun(run: SyncRun) { await this.redis.set(SYNC_STATUS, run) }
  async getSettings() { return await this.redis.get<JobSettings>(SETTINGS_KEY) ?? { syncInterval: '1h', lastScheduledSync: null } }
  async setSettings(settings: JobSettings) { await this.redis.set(SETTINGS_KEY, settings) }
  async acquireLock(owner: string) { return (await this.redis.set(LOCK_KEY, owner, { nx: true, ex: 600 })) === 'OK' }
  async releaseLock(owner: string) {
    const current = await this.redis.get<string>(LOCK_KEY)
    if (current === owner) await this.redis.del(LOCK_KEY)
  }
  async allowPublicSync(visitor: string, mode: 'latest' | 'deep') {
    const visitorKey = `jobs:v1:public-sync:${mode}:${visitor}`
    const globalKey = `jobs:v1:public-sync:global:${new Date().toISOString().slice(0, 10)}`
    const claimed = await this.redis.set(visitorKey, 'running', { nx: true, ex: 600 })
    if (claimed !== 'OK') {
      const retryAfter = Math.max(1, await this.redis.ttl(visitorKey))
      return { allowed: false, reason: `Sync is cooling down. Retry in ${retryAfter} seconds.`, retryAfter }
    }
    const count = await this.redis.incr(globalKey)
    if (count === 1) await this.redis.expire(globalKey, 86_400)
    const limit = Number(process.env.PUBLIC_JOB_SYNC_DAILY_LIMIT ?? 40)
    if (count > limit) {
      await this.redis.del(visitorKey)
      return { allowed: false, reason: 'The daily public discovery quota has been reached. Stored vacancies remain available.', retryAfter: 3600 }
    }
    return { allowed: true, reason: '', retryAfter: 0 }
  }
  async finishPublicSync(visitor: string, mode: 'latest' | 'deep', successful: boolean) {
    const visitorKey = `jobs:v1:public-sync:${mode}:${visitor}`
    const cooldown = successful ? (mode === 'deep' ? 60 * 60 : 15 * 60) : Number(process.env.PUBLIC_JOB_SYNC_FAILURE_BACKOFF ?? 30)
    await Promise.all([this.redis.set(visitorKey, successful ? 'completed' : 'failed', { ex: cooldown }), this.redis.expire(visitorKey, cooldown)])
  }
  async claimDailyProviderQuota(provider: string, requests: number, limit: number) {
    const key = `jobs:v1:provider-quota:${provider}:${new Date().toISOString().slice(0, 10)}`
    const used = await this.redis.incrby(key, requests)
    if (used === requests) await this.redis.expire(key, 86_400)
    return used <= limit
  }
  async claimProviderQuota(provider: string, requests: number, dailyLimit: number, monthlyLimit: number) {
    const now = new Date()
    const dayKey = `jobs:v2:provider-quota:${provider}:day:${now.toISOString().slice(0, 10)}`
    const monthKey = `jobs:v2:provider-quota:${provider}:month:${now.toISOString().slice(0, 7)}`
    const dayUsed = await this.redis.incrby(dayKey, requests)
    if (dayUsed === requests) await this.redis.expire(dayKey, 2 * 86_400)
    if (dayUsed > dailyLimit) { await this.redis.decrby(dayKey, requests); return false }
    const monthUsed = await this.redis.incrby(monthKey, requests)
    if (monthUsed === requests) await this.redis.expire(monthKey, 32 * 86_400)
    if (monthUsed > monthlyLimit) {
      await Promise.all([this.redis.decrby(dayKey, requests), this.redis.decrby(monthKey, requests)])
      return false
    }
    return true
  }
  async claimNotification(jobId: string) { return (await this.redis.set(`jobs:v1:notified:${jobId}`, new Date().toISOString(), { nx: true })) === 'OK' }
  async releaseNotification(jobId: string) { await this.redis.del(`jobs:v1:notified:${jobId}`) }
  async queueNotification(jobId: string) { await this.redis.sadd(PENDING_NOTIFICATIONS, jobId) }
  async listPendingNotifications() { return this.redis.smembers<string[]>(PENDING_NOTIFICATIONS) }
  async clearPendingNotification(jobId: string) { await this.redis.srem(PENDING_NOTIFICATIONS, jobId) }
  async allowPublicEmail(visitor: string) {
    const key = `jobs:v1:public-email:${visitor}:${new Date().toISOString().slice(0, 13)}`
    const count = await this.redis.incr(key)
    if (count === 1) await this.redis.expire(key, 3_600)
    return count <= Number(process.env.PUBLIC_JOB_EMAIL_HOURLY_LIMIT ?? 8)
  }
}

export function createJobRepository(): JobRepository { return new RedisJobRepository() }

