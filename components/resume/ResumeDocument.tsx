import type { ReactNode } from 'react'
import {
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Globe2,
  Github,
  Languages,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Settings,
  Trophy,
  UserRound,
} from 'lucide-react'

import type { ResolvedResumeData } from '@/lib/resume/getResumeData'
import type { ResumeTarget } from '@/data/resume-targets'
import ProjectCard from './ProjectCard'

function FirstPageSectionTitle({
  children,
  icon,
}: {
  children: ReactNode
  icon: ReactNode
}) {
  return (
    <div className="resume-first-section-title">
      <span className="resume-first-section-icon">
        {icon}
      </span>
      <h2>{children}</h2>
      <span className="resume-first-section-line" aria-hidden="true" />
      <span className="resume-first-section-dot" aria-hidden="true" />
    </div>
  )
}

function ResumeHeader({
  profile,
  nationality,
  approvedFrontend = false,
  approvedDesignation,
  approvedMajorSkills,
}: {
  profile: ResolvedResumeData['profile']
  nationality?: string
  approvedFrontend?: boolean
  approvedDesignation?: string
  approvedMajorSkills?: string
}) {

  const [designation, majorSkills] = approvedFrontend
    ? [
        approvedDesignation ?? 'Senior Frontend Developer',
        approvedMajorSkills ?? 'React.js, Next.js, Angular, TypeScript | FinTech & AI Integration',
      ]
    : [profile.role, '']

  return (
    <header className="resume-header">
      <div className="resume-header-panel">
        <h1>{profile.name}</h1>
        <p className="resume-role"><span>{designation}</span></p>
        {approvedFrontend && (
          <p className="resume-major-skills">{majorSkills}</p>
        )}

        {approvedFrontend ? (
          <div className="resume-approved-contact">
            <div className="resume-contact-row">
              <span className="resume-contact-item"><MapPin size={12} /><span>{profile.location}</span></span>
              <span className="resume-contact-item resume-header-nationality"><Globe2 size={11} /><span>Nationality: {nationality}</span></span>
              <a href={`tel:${profile.phone}`}><Phone size={11} /><span>{profile.phone}</span></a>
              <a href={`mailto:${profile.email}`}><Mail size={11} /><span>{profile.email}</span></a>
            </div>
            <div className="resume-contact-row">
              <a href={profile.website.url} target="_blank" rel="noreferrer"><Globe2 size={11} /><span>{profile.website.label}</span></a>
              <a href={profile.linkedin.url} target="_blank" rel="noreferrer"><Linkedin size={11} /><span>{profile.linkedin.label}</span></a>
              <a href={profile.github.url} target="_blank" rel="noreferrer"><Github size={11} /><span>{profile.github.label}</span></a>
            </div>
          </div>
        ) : (
          <div className="resume-contact-row">
            <span className="resume-contact-item"><MapPin size={12} /><span>{profile.location}</span></span>
            {nationality && <span className="resume-contact-item resume-header-nationality"><Globe2 size={11} /><span>Nationality: {nationality}</span></span>}
            <a href={`tel:${profile.phone}`}><Phone size={11} /><span>{profile.phone}</span></a>
            <a href={`mailto:${profile.email}`}><Mail size={11} /><span>{profile.email}</span></a>
            <a href={profile.website.url} target="_blank" rel="noreferrer"><Globe2 size={11} /><span>{profile.website.label}</span></a>
            <a href={profile.linkedin.url} target="_blank" rel="noreferrer"><Linkedin size={11} /><span>{profile.linkedin.label}</span></a>
            <a href={profile.github.url} target="_blank" rel="noreferrer"><Github size={11} /><span>{profile.github.label}</span></a>
          </div>
        )}

      </div>
    </header>
  )
}

function SkillsTable({
  skillGroups,
  softSkills,
}: {
  skillGroups: ResolvedResumeData['skillGroups']
  softSkills: ResolvedResumeData['softSkills']
}) {
  const rows = [
    ...skillGroups,
    ...(softSkills.length > 0
      ? [{
          title: 'Architecture & Delivery',
          skills: softSkills,
        }]
      : []),
  ]

  return (
    <div className="resume-skills-table">
      {rows.map((group) => (
        <div className="resume-skill-row" key={group.title}>
          <h3>{group.title}</h3>
          <p>{group.skills.join(', ')}</p>
        </div>
      ))}
    </div>
  )
}

function EmploymentHistory({
  experience,
}: {
  experience: ResolvedResumeData['experience']
}) {
  const renderHighlightedText = (
    text: string,
    highlights: string[]
  ) => {
    const matchingHighlights = highlights
      .filter((highlight) => text.includes(highlight))
      .sort((a, b) => text.indexOf(a) - text.indexOf(b))

    if (matchingHighlights.length === 0) return text

    const nodes: ReactNode[] = []
    let cursor = 0

    matchingHighlights.forEach((highlight) => {
      const start = text.indexOf(highlight, cursor)

      if (start === -1) return
      if (start > cursor) nodes.push(text.slice(cursor, start))

      nodes.push(
        <span
          className={highlight === 'cross-browser compatibility'
            ? 'resume-nowrap-text'
            : 'resume-experience-emphasis'}
          key={`${highlight}-${start}`}
        >
          {highlight}
        </span>
      )
      cursor = start + highlight.length
    })

    if (cursor < text.length) nodes.push(text.slice(cursor))

    return nodes
  }

  return (
    <div className="resume-experience-list">
      {experience.map((experience) => (
        <article
          key={`${experience.company}-${experience.period}`}
          className="resume-experience"
        >
          <span className="resume-timeline-dot" aria-hidden="true" />

          <div className="resume-experience-body">
            <div className="resume-experience-header">
              <h3>{experience.role}</h3>
              <span className="resume-experience-separator" aria-hidden="true">|</span>
              <p>
                {experience.company}, {experience.location}
              </p>
              <strong>{experience.period}</strong>
            </div>

            <ul>
              {experience.achievements.map((achievement) => (
                <li key={achievement}>
                  {renderHighlightedText(
                    achievement,
                    experience.highlights
                  )}
                </li>
              ))}
            </ul>

            {experience.keyAchievements.length > 0 && (
              <div className="resume-key-achievements">
                <span className="resume-achievement-icon">
                  <Trophy size={15} />
                </span>

                <div>
                  <h4>Key Achievements</h4>

                  <ul>
                    {experience.keyAchievements.map(
                      (achievement) => (
                        <li key={achievement}>
                          {achievement}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

function ResumeFooterDetails({
  education,
  languages,
  nationality,
}: {
  education: ResolvedResumeData['education']
  languages: ResolvedResumeData['languages']
  nationality: ResolvedResumeData['nationality']
}) {
  return (
    <footer className="resume-first-footer">
      <section className="resume-education-panel">
        <span className="resume-footer-icon">
          <GraduationCap size={16} />
        </span>

        <div>
          <h2>Education</h2>
          {education.map((item) => (
            <article key={`${item.degree}-${item.period}`}>
              <h3>{item.degree}</h3>
              <p>{item.specialization}</p>
              <p className="resume-education-school">
                {item.institution}, {item.location}
              </p>
              <strong>{item.period}</strong>
            </article>
          ))}
        </div>
      </section>

      <div className="resume-personal-details resume-language-details">
        <div>
          <Languages size={15} />
          <h3>Languages</h3>
          <p>{languages.join(', ')}</p>
        </div>
        <div>
          <Globe2 size={15} />
          <h3>Nationality</h3>
          <p>{nationality}</p>
        </div>
      </div>
    </footer>
  )
}

function FirstPage({
  data,
  showHeaderNationality = false,
  approvedFrontend = false,
  approvedDesignation,
  approvedMajorSkills,
}: {
  data: ResolvedResumeData
  showHeaderNationality?: boolean
  approvedFrontend?: boolean
  approvedDesignation?: string
  approvedMajorSkills?: string
}) {
  return (
    <section className="resume-page resume-page-one">
      <ResumeHeader
        profile={data.profile}
        nationality={showHeaderNationality ? data.nationality : undefined}
        approvedFrontend={approvedFrontend}
        approvedDesignation={approvedDesignation}
        approvedMajorSkills={approvedMajorSkills}
      />

      <main className="resume-first-page-content">
        <section className="resume-first-section resume-summary-section">
          <FirstPageSectionTitle icon={<UserRound size={16} />}>
            Professional Summary
          </FirstPageSectionTitle>

          <p className="resume-summary">
            {data.summary}
          </p>
        </section>

        <section className="resume-first-section resume-skills-section">
          <FirstPageSectionTitle icon={<Settings size={16} />}>
            Technical Skills
          </FirstPageSectionTitle>

          <SkillsTable
            skillGroups={data.skillGroups}
            softSkills={data.softSkills}
          />
        </section>

        <section className="resume-first-section resume-employment-section">
          <FirstPageSectionTitle icon={<BriefcaseBusiness size={16} />}>
            Professional Experience
          </FirstPageSectionTitle>

          <EmploymentHistory experience={data.experience} />
        </section>
      </main>
      {approvedFrontend && <span className="resume-page-number">1 / 2</span>}
    </section>
  )
}

function ProjectMeta({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="resume-project-meta">
      <span>{label}</span>
      <strong>:</strong>
      <p>{value}</p>
    </div>
  )
}

function ProjectList({
  data,
  approvedFrontend = false,
  protectEndToEnd = false,
}: {
  data: ResolvedResumeData
  approvedFrontend?: boolean
  protectEndToEnd?: boolean
}) {
  return (
    <>
      <header className="resume-project-page-header">
        <div>
          {approvedFrontend && (
            <span className="resume-project-page-icon" aria-hidden="true">
              <Code2 size={15} />
            </span>
          )}
          <h1>Selected Projects</h1>
          <span aria-hidden="true" />
        </div>
      </header>

      <div className="resume-project-card-list">
        {data.projects.map((project, index) => (
          <ProjectCard
            key={project.name}
            project={project}
            index={index}
            approvedFrontend={approvedFrontend}
            protectEndToEnd={protectEndToEnd}
          />
        ))}
      </div>
    </>
  )
}

function UaeFrontendFooter({
  education,
  languages,
  approvedFrontend = false,
}: {
  education: ResolvedResumeData['education']
  languages: ResolvedResumeData['languages']
  approvedFrontend?: boolean
}) {
  return (
    <footer className="resume-uae-footer">
      <section>
        <span className="resume-footer-icon" aria-hidden="true">
          <GraduationCap size={16} />
        </span>
        <div>
          <h2>Education</h2>
          {education.map((item) => (
            <article key={`${item.degree}-${item.period}`}>
              {approvedFrontend ? (
                <>
                  <h3>{item.degree} - {item.specialization}</h3>
                  <p>{item.institution}, {item.location} | {item.period}</p>
                </>
              ) : (
                <>
                  <h3>{item.degree}</h3>
                  <p>{item.specialization}</p>
                  <p>{item.institution}, {item.location}</p>
                  <strong>{item.period}</strong>
                </>
              )}
            </article>
          ))}
        </div>
      </section>

      <section>
        <span className="resume-footer-icon" aria-hidden="true">
          <Languages size={16} />
        </span>
        <div>
          <h2>Languages</h2>
          <p>{languages.join(', ')}</p>
        </div>
      </section>
    </footer>
  )
}

function SecondPage({
  data,
  projectsFirst = false,
  approvedFrontend = false,
  protectEndToEnd = false,
}: {
  data: ResolvedResumeData
  projectsFirst?: boolean
  approvedFrontend?: boolean
  protectEndToEnd?: boolean
}) {
  if (projectsFirst) {
    return (
      <section className="resume-page resume-page-two resume-page-two-projects-first">
        <ProjectList
          data={data}
          approvedFrontend={approvedFrontend}
          protectEndToEnd={protectEndToEnd}
        />
        <UaeFrontendFooter
          education={data.education}
          languages={data.languages}
          approvedFrontend={approvedFrontend}
        />
        {approvedFrontend && <span className="resume-page-number">2 / 2</span>}
      </section>
    )
  }

  return (
    <section className="resume-page resume-page-two">
      <div className="resume-second-page-education">
        <ResumeFooterDetails
          education={data.education}
          languages={data.languages}
          nationality={data.nationality}
        />
      </div>
      <ProjectList data={data} />
    </section>
  )
}

export function ResumeDocument({
  data,
  target = 'default',
}: {
  data: ResolvedResumeData
  target?: ResumeTarget
}) {
  const isUaeFrontend = target === 'senior-frontend-uae'
  const isApprovedFrontend = target === 'senior-frontend'
  const isApprovedFullStack = target === 'senior-fullstack'
  const isApprovedFullStackAi = target === 'senior-fullstack-ai'
  const usesApprovedDesign = isApprovedFrontend || isApprovedFullStack || isApprovedFullStackAi

  return (
    <div
      className="resume-document"
      data-resume-ready="true"
    >
      <FirstPage
        data={data}
        showHeaderNationality={isUaeFrontend || usesApprovedDesign}
        approvedFrontend={usesApprovedDesign}
        approvedDesignation={isApprovedFullStackAi
          ? 'Senior Full-Stack AI Engineer'
          : isApprovedFullStack
            ? 'Senior Full-Stack Developer'
            : undefined}
        approvedMajorSkills={isApprovedFullStackAi
          ? 'React.js, Next.js, Node.js, TypeScript, PostgreSQL | Generative AI & Agentic AI'
          : isApprovedFullStack
            ? 'React.js, Next.js, Node.js, TypeScript, PostgreSQL | FinTech & AI Integration'
            : undefined}
      />
      <SecondPage
        data={data}
        projectsFirst={isUaeFrontend || usesApprovedDesign}
        approvedFrontend={usesApprovedDesign}
        protectEndToEnd={isApprovedFullStack}
      />
    </div>
  )
}
