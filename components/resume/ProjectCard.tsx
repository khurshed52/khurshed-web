import {
  ExternalLink,
  Github,
  Globe2,
} from 'lucide-react'

import type { ResumeProject } from '@/data/resume-data'

function ProjectCard({
  project,
  index,
  approvedFrontend = false,
  protectEndToEnd = false,
}: {
  project: ResumeProject
  index: number
  approvedFrontend?: boolean
  protectEndToEnd?: boolean
}) {
  const hasLinks = Boolean(
    project.visitLink || project.githubLink
  )

  const renderResponsibility = (responsibility: string) => {
    const phrase = 'end-to-end'
    const index = responsibility.indexOf(phrase)

    if (!protectEndToEnd || index === -1) return responsibility

    return (
      <>
        {responsibility.slice(0, index)}
        <span className="resume-nowrap-text">{phrase}</span>
        {responsibility.slice(index + phrase.length)}
      </>
    )
  }

  return (
    <article
      className={`resume-project-card${index === 0 ? ' resume-project-card-featured' : ''}`}
    >
      <header className="resume-project-card-header">
        <div className="resume-project-identity">
          <span className="resume-project-number">
            {String(index + 1).padStart(2, '0')}
          </span>

          <div className="resume-project-heading">
            <h2>{project.name}</h2>
            <p>{project.role}</p>
          </div>
        </div>

        {hasLinks && (
          <nav
            className="resume-project-links"
            aria-label={`${project.name} links`}
          >
            {project.visitLink && (
              <a
                href={project.visitLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe2 aria-hidden="true" />
                <span>{approvedFrontend ? 'Live demo' : 'Live Demo'}</span>
                <ExternalLink
                  className="resume-project-external-icon"
                  aria-hidden="true"
                />
              </a>
            )}

            {project.githubLink && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github aria-hidden="true" />
                <span>{approvedFrontend ? 'Source code' : 'Source Code'}</span>
              </a>
            )}
          </nav>
        )}
      </header>

      <section className="resume-project-section">
        {!approvedFrontend && (
          <h3 className="resume-project-section-title">
            Responsibilities
          </h3>
        )}

        <ul className="resume-project-responsibility-list">
          {project.responsibilities.map(
            (responsibility) => (
              <li key={responsibility}>
                {renderResponsibility(responsibility)}
              </li>
            ),
          )}
        </ul>
      </section>

      <section className="resume-project-section resume-project-stack-section">
        {!approvedFrontend && (
          <h3 className="resume-project-section-title">
            Tech Stack
          </h3>
        )}

        {approvedFrontend ? (
          <p className="resume-approved-tech-stack">
            <strong>TECH STACK:</strong> {project.software.join(', ')}
          </p>
        ) : project.stackGroups ? (
          <div className="resume-project-stack-groups">
            {project.stackGroups.map((group) => (
              <div key={group.label}>
                <strong>{group.label}:</strong>
                <span>{group.technologies.join(', ')}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="resume-project-stack">
            {project.software.map((technology) => (
              <span key={technology}>
                {technology}
              </span>
            ))}
          </div>
        )}
      </section>
    </article>
  )
}

export default ProjectCard
