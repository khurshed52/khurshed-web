import type { ProviderJob } from '@/types/job-intelligence'

export interface JobDiscoveryContext { mode: 'latest' | 'deep' | 'scheduled'; now: string }
export interface ProviderDiscoveryResult { jobs: ProviderJob[]; configured: boolean; companiesSearched: string[]; queriesExecuted: string[]; rawRetrieved: number; normalised: number; errors?: string[] }
export interface JobProvider { name: string; discover(context: JobDiscoveryContext): Promise<ProviderDiscoveryResult> }

