import type { CvProfile } from '@/types/job-intelligence'

export const TARGET_CITIES = ['Abu Dhabi', 'Dubai', 'Sharjah'] as const

export const TARGET_ROLES = [
  'Senior Frontend Developer', 'Senior Frontend Engineer', 'Frontend Lead',
  'Frontend Architect', 'UI Architect', 'Senior UI Engineer', 'Senior React Developer',
  'Senior Next.js Developer', 'Senior Angular Developer', 'Senior Vue Developer',
  'Senior TypeScript Engineer', 'Senior Software Engineer', 'Senior Full Stack Developer',
  'Full Stack AI Engineer', 'AI Application Engineer', 'AI Product Engineer',
  'Technical Lead', 'Principal Frontend Engineer',
] as const

export const CANDIDATE_SKILLS = [
  'React.js', 'Next.js', 'Angular', 'Vue.js', 'Nuxt.js', 'TypeScript', 'JavaScript',
  'HTML5', 'CSS3', 'Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Pinia',
  'Tailwind CSS', 'Angular Material', 'Ant Design', 'Highcharts', 'Recharts',
  'Chart.js', 'Mapbox', 'Video.js', 'Node.js', 'Express.js', 'REST APIs',
  'WebSockets', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'JWT', 'RBAC',
  'Zod', 'Stripe', 'Veriff KYC', 'Google Gemini', 'RAG', 'pgvector',
  'Playwright', 'Vitest', 'WCAG 2.1 AA', 'i18n', 'Arabic RTL', 'CI/CD',
  'Docker', 'AWS',
] as const

export const CV_LABELS: Record<CvProfile, string> = {
  'senior-frontend': 'Senior Frontend Developer',
  'senior-fullstack': 'Senior Full-Stack Developer',
  'senior-fullstack-ai': 'Senior Full-Stack AI Engineer',
}

export const APPLICATION_STATUSES = [
  'new', 'saved', 'interested', 'applied', 'shortlisted', 'interview-scheduled',
  'offer-received', 'rejected', 'not-interested',
] as const

export const SYNC_INTERVAL_MS = {
  '15m': 15 * 60_000,
  '30m': 30 * 60_000,
  '1h': 60 * 60_000,
  '3h': 3 * 60 * 60_000,
  '6h': 6 * 60 * 60_000,
  daily: 24 * 60 * 60_000,
  paused: Number.POSITIVE_INFINITY,
} as const

