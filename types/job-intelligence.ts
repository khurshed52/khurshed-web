export type CvProfile = 'senior-frontend' | 'senior-fullstack' | 'senior-fullstack-ai'
export type VacancyStatus = 'active' | 'expired' | 'closed' | 'unverified'
export type ApplicationStatus = 'new' | 'saved' | 'interested' | 'applied' | 'shortlisted' | 'interview-scheduled' | 'offer-received' | 'rejected' | 'not-interested'
export type MatchClassification = 'excellent' | 'strong' | 'stretch' | 'excluded'
export type WorkplaceType = 'on-site' | 'hybrid' | 'remote' | 'unknown'

export interface JobEvidence {
  field: string
  url: string
  note?: string
}

export interface JobVacancy {
  id: string
  externalId: string | null
  company: string
  title: string
  descriptionSummary: string
  location: string | null
  city: string | null
  workplaceType: WorkplaceType
  employmentType: string | null
  seniority: string | null
  industry: string | null
  requiredSkills: string[]
  preferredSkills: string[]
  requiredExperience: string | null
  salaryMin: number | null
  salaryMax: number | null
  salaryCurrency: string | null
  salaryPeriod: string | null
  source: string
  sourceUrl: string
  originalApplicationUrl: string
  verifiedRecruiterEmail: string | null
  publishedAt: string | null
  updatedAt: string | null
  firstDiscoveredAt: string
  lastVerifiedAt: string | null
  closingDate: string | null
  lastSyncedAt: string
  vacancyStatus: VacancyStatus
  matchScore: number
  matchClassification: MatchClassification
  matchedSkills: string[]
  missingMandatorySkills: string[]
  missingOptionalSkills: string[]
  matchExplanation: string
  recommendedCV: CvProfile
  tailoringSuggestions: string[]
  applicationStatus: ApplicationStatus
  applicationNotes: string
  appliedAt: string | null
  followUpAt: string | null
  isBookmarked: boolean
  isRead: boolean
  sourceReferences: Array<{ source: string; url: string }>
  evidence: JobEvidence[]
  createdAt: string
}

export interface ProviderJob {
  externalId?: string | null
  company: string
  title: string
  descriptionSummary: string
  location?: string | null
  city?: string | null
  workplaceType?: WorkplaceType
  employmentType?: string | null
  seniority?: string | null
  industry?: string | null
  requiredSkills?: string[]
  preferredSkills?: string[]
  requiredExperience?: string | null
  salaryMin?: number | null
  salaryMax?: number | null
  salaryCurrency?: string | null
  salaryPeriod?: string | null
  source: string
  sourceUrl: string
  originalApplicationUrl: string
  publishedAt?: string | null
  updatedAt?: string | null
  closingDate?: string | null
  vacancyStatus?: VacancyStatus
  evidence?: JobEvidence[]
}

export interface SyncSourceResult {
  source: string
  status: 'not-configured' | 'running' | 'completed' | 'no-vacancies' | 'rejected' | 'rate-limited' | 'failed'
  discovered: number
  rawRetrieved: number
  normalised: number
  accepted: number
  rejected: number
  rejectedByLocation: number
  rejectedByRequirements: number
  rejectedByScore: number
  duplicates: number
  companiesSearched: string[]
  queriesExecuted: string[]
  error?: string
}

export interface SyncRun {
  id: string
  mode: 'latest' | 'deep' | 'scheduled'
  status: 'running' | 'completed' | 'failed' | 'partial'
  startedAt: string
  completedAt: string | null
  lastSuccessfulSync: string | null
  nextScheduledSync: string | null
  newJobs: number
  updatedJobs: number
  duplicates: number
  rejected: number
  sources: SyncSourceResult[]
  error: string | null
}

export type SyncInterval = '15m' | '30m' | '1h' | '3h' | '6h' | 'daily' | 'paused'

export interface JobSettings {
  syncInterval: SyncInterval
  lastScheduledSync: string | null
}

