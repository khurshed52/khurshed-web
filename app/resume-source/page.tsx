import type { Metadata } from 'next'

import { ResumeDocument } from '@/components/resume/ResumeDocument'
import { parseResumeTarget } from '@/data/resume-targets'
import { getResumeData } from '@/lib/resume/getResumeData'

import './resume.css'
import { ibmPlexSans, inter } from '@/app/fonts'

export const metadata: Metadata = {
  title: 'Khurshed Khan Resume',
  robots: {
    index: false,
    follow: false,
  },
}

export default function ResumeSourcePage({
  searchParams,
}: {
  searchParams: { target?: string }
}) {
  const target = parseResumeTarget(searchParams.target)
  const data = getResumeData(target)
  const designTarget = target === 'senior-fullstack-ai' || target === 'senior-fullstack'
    ? 'senior-frontend'
    : target

  return (
    <main
      className={`${ibmPlexSans.variable} ${inter.variable} resume-source-page`}
      data-resume-target={designTarget}
      data-resume-variant={target}
    >
      <ResumeDocument data={data} target={target} />
    </main>
  )
}
