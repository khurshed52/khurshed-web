import type { Metadata } from 'next'
import { UAEJobFinder } from '@/components/jobs/UAEJobFinder'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'UAE Job Finder | Khurshed Khan',
  description: 'Personalised UAE technology vacancy discovery and CV matching for Khurshed Khan.',
  robots: { index: false, follow: false, noarchive: true, nosnippet: true, noimageindex: true },
}

export default function UAEJobsPage() {
  return <UAEJobFinder />
}
