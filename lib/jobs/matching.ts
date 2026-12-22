import { CANDIDATE_SKILLS, TARGET_CITIES } from '@/lib/jobs/constants'
import type { CvProfile, MatchClassification, ProviderJob } from '@/types/job-intelligence'

const FRONTEND = ['react', 'next', 'angular', 'vue', 'nuxt', 'typescript', 'frontend', 'ui']
const BACKEND = ['node', 'express', 'postgres', 'prisma', 'redis', 'api', 'websocket', 'backend']
const AI = ['ai', 'gemini', 'llm', 'rag', 'pgvector', 'embedding', 'agentic']
const DOMAIN = ['fintech', 'forex', 'cfd', 'trading', 'bank', 'payment', 'kyc', 'government', 'enterprise']
const TARGET_ROLE_TITLES = ['frontend', 'front-end', 'full stack', 'full-stack', 'backend', 'back-end', 'web developer', 'software engineer', 'software developer', 'application developer', 'react developer', 'angular developer', 'next.js developer', 'node.js developer', 'ai engineer', 'artificial intelligence engineer', 'solutions architect', 'software architect']
const EXCLUDED = ['junior', 'intern', 'graduate', 'mid ', '.net', ' java ', 'react native', 'ios developer', 'android developer', 'mobile', 'ionic', 'outsystems', 'sitecore', 'data scientist', 'devops engineer', 'graphic designer', '3d artist', 'sports scientist', 'driver', 'strategy & operations', 'embedded', 'infrastructure engineer', 'robotics', 'research engineer', 'machine learning engineer']

function includesAny(text: string, terms: readonly string[]) { return terms.some((term) => text.includes(term)) }
function normalizedSkills(job: ProviderJob) { return `${job.title} ${job.descriptionSummary} ${(job.requiredSkills ?? []).join(' ')} ${(job.preferredSkills ?? []).join(' ')}`.toLowerCase() }
export function hasMandatoryMismatch(job: ProviderJob) { return includesAny(job.title.toLowerCase(), EXCLUDED) }
export function hasRelevantRole(job: ProviderJob) { return includesAny(job.title.toLowerCase(), TARGET_ROLE_TITLES) }
export function hasTargetLocation(job: ProviderJob) { const location = `${job.city ?? ''} ${job.location ?? ''}`.toLowerCase(); return TARGET_CITIES.some((city) => location.includes(city.toLowerCase())) || (job.workplaceType === 'remote' && (!location || includesAny(location, ['uae', 'united arab emirates', ' ae', 'ae ', 'worldwide', 'global', 'remote']))) }

export function deterministicMatch(job: ProviderJob) {
  const text = normalizedSkills(job)
  const mandatoryStackMismatch = hasMandatoryMismatch(job)
  const matchedSkills = CANDIDATE_SKILLS.filter((skill) => text.includes(skill.toLowerCase().replace('.js', '')))
  const missingMandatorySkills = (job.requiredSkills ?? []).filter((skill) => !CANDIDATE_SKILLS.some((candidate) => candidate.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(candidate.toLowerCase())))
  const missingOptionalSkills = (job.preferredSkills ?? []).filter((skill) => !CANDIDATE_SKILLS.some((candidate) => candidate.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(candidate.toLowerCase())))
  const roleBaseline = hasRelevantRole(job) ? (matchedSkills.length ? 20 : 8) : 0
  const technical = Math.min(40, matchedSkills.length * 4 + roleBaseline + (includesAny(text, BACKEND) && matchedSkills.length ? 4 : 0))
  const seniority = includesAny(text, ['senior', 'lead', 'principal', 'architect', '8 years', '9 years']) ? 20 : 10
  const domain = includesAny(text, DOMAIN) ? 15 : 5
  const responsibilities = includesAny(text, ['architecture', 'performance', 'real-time', 'dashboard', 'leadership', 'code review', 'scalable', 'responsive', 'application']) ? 15 : 10
  const locationText = `${job.city ?? ''} ${job.location ?? ''}`.toLowerCase()
  const location = TARGET_CITIES.some((city) => locationText.includes(city.toLowerCase())) || job.workplaceType === 'remote' ? 10 : 2
  const raw = Math.min(100, technical + seniority + domain + responsibilities + location)
  const title = job.title.toLowerCase()
  const backendHeavy = includesAny(title, ['backend', 'back-end', 'node.js developer', 'api engineer']) && !includesAny(title, FRONTEND)
  const score = mandatoryStackMismatch ? Math.min(raw, 49) : backendHeavy ? Math.min(raw, 79) : raw
  const classification: MatchClassification = score >= 90 ? 'excellent' : score >= 80 ? 'strong' : score >= 70 ? 'stretch' : 'excluded'
  const recommendedCV: CvProfile = includesAny(title, ['frontend', 'front-end', 'react', 'angular', 'next.js'])
    ? 'senior-frontend'
    : includesAny(title, ['ai engineer', 'artificial intelligence'])
      ? 'senior-fullstack-ai'
      : includesAny(title, ['backend', 'back-end', 'full stack', 'full-stack', 'software engineer', 'architect'])
        ? 'senior-fullstack'
        : includesAny(text, AI) ? 'senior-fullstack-ai' : 'senior-frontend'
  return {
    score, classification, matchedSkills: [...matchedSkills], missingMandatorySkills,
    missingOptionalSkills, recommendedCV,
    explanation: mandatoryStackMismatch
      ? 'Excluded because the core role or mandatory stack is materially outside the documented profile.'
      : backendHeavy
        ? `${matchedSkills.length} documented skills align, but the role is backend-heavy while the strongest professional experience is frontend engineering.`
        : `${matchedSkills.length} documented skills align with the role; seniority, domain and UAE location fit were scored independently.`,
    tailoringSuggestions: [`Lead with the ${recommendedCV === 'senior-frontend' ? 'frontend architecture and FinTech' : recommendedCV === 'senior-fullstack' ? 'full-stack FinTech and API' : 'AI-enabled full-stack and RAG'} experience most relevant to this vacancy.`],
  }
}

export function isRelevantVacancy(job: ProviderJob) {
  return !hasMandatoryMismatch(job) && hasRelevantRole(job)
}

