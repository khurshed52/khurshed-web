import {
  resumeData,
  type ResumeData,
  type ResumeExperience,
  type ResumeProject,
  type ResumeSkillGroup,
} from '@/data/resume-data'
import {
  resumeTargets,
  type ResumeTarget,
} from '@/data/resume-targets'

export type ResolvedResumeData = Omit<
  ResumeData,
  'profile' | 'summary' | 'skillGroups' | 'softSkills' | 'experience' | 'projects'
> & {
  profile: Omit<ResumeData['profile'], 'role'> & {
    role: string
  }
  summary: string
  skillGroups: readonly ResumeSkillGroup[]
  softSkills: readonly string[]
  experience: readonly ResumeExperience[]
  projects: readonly ResumeProject[]
}

export function getResumeData(
  target: ResumeTarget = 'default',
): ResolvedResumeData {
  if (target === 'default') {
    return resumeData
  }

  if (target === 'senior-frontend' || target === 'senior-fullstack') {
    const isFrontend = target === 'senior-frontend'
    const config = resumeTargets[target]
    const frontendSkills: ResumeSkillGroup[] = [
      { title: 'Frontend Technologies', skills: ['React.js', 'Next.js', 'Angular 19', 'TypeScript', 'JavaScript (ES6+)', 'Vue.js', 'Nuxt.js', 'HTML5', 'CSS3'] },
      { title: 'State Management & UI', skills: ['Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Pinia', 'Tailwind CSS', 'Angular Material', 'Ant Design'] },
      { title: 'Visualization & Media', skills: ['Highcharts', 'Recharts', 'Chart.js', 'Mapbox', 'Video.js'] },
      { title: 'AI Integration', skills: ['Google Gemini API', 'LLM Integration', 'Secure Function Calling', 'RAG', 'PostgreSQL/pgvector'] },
      { title: 'Backend & API Development', skills: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'Prisma ORM', 'Postman'] },
      { title: 'FinTech & Integrations', skills: ['Stripe', 'Veriff KYC', 'PSP integrations', 'Authentication', 'Live Market Data APIs'] },
      { title: 'Quality, Performance & Security', skills: ['Playwright', 'Performance Optimisation', 'Responsive Design', 'Cross-Browser Testing', 'WCAG 2.1 AA', 'UAE TDRA', 'Arabic RTL/LTR', 'i18n', 'CSP', 'XSS/CSRF Mitigation'] },
    ]

    const fullStackSkills: ResumeSkillGroup[] = [
      { title: 'Frontend & UI', skills: ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'Angular 19', 'Vue.js', 'Nuxt.js', 'Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'Ant Design'] },
      { title: 'Backend & API Development', skills: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ'] },
      { title: 'AI Integration', skills: ['Google Gemini API', 'LLM Integration', 'Secure Function Calling', 'RAG', 'PostgreSQL/pgvector', 'Document Embeddings', 'Hybrid Search'] },
      { title: 'FinTech & Security', skills: ['Stripe', 'Veriff KYC', 'PSP Integrations', 'JWT', 'Authentication', 'Authorisation', 'RBAC', 'Zod', 'Financial Transaction Modelling', 'Transaction Idempotency', 'Payment Provider Abstraction', 'CSP', 'XSS/CSRF Mitigation'] },
      { title: 'Quality & Performance', skills: ['Playwright', 'Vitest', 'Performance Optimisation', 'Responsive Design', 'Cross-Browser Compatibility', 'WCAG 2.1 AA', 'Arabic RTL/LTR', 'i18n'] },
    ]

    const frontendSummary = 'Senior Frontend Developer with 9+ years of experience delivering scalable FinTech, Forex/CFD, enterprise, and UAE government applications. Strong expertise in React.js, Next.js, Angular, TypeScript, frontend architecture, reusable components, state management, real-time trading dashboards, and performance optimisation. Hands-on experience with Node.js, Express.js, PostgreSQL, and Prisma, including AI integration using Google Gemini, secure LLM function calling, and Retrieval-Augmented Generation (RAG) with PostgreSQL/pgvector. Experienced in technical leadership, mentoring, multilingual Arabic RTL / English LTR applications, WCAG 2.1 AA accessibility, and UAE TDRA-aligned delivery.'
    const fullStackSummary = 'Senior Full-Stack Developer with 9+ years of software development experience across FinTech, Forex/CFD, enterprise, and UAE government applications. Strong professional frontend expertise in React.js, Next.js, Angular, and TypeScript, complemented by hands-on backend development using Node.js, Express.js, PostgreSQL, and Prisma. Experienced in REST APIs, WebSockets, authentication, relational database modelling, and financial transaction workflows. Hands-on experience building AI-powered applications using Google Gemini, secure LLM function calling, and Retrieval-Augmented Generation (RAG) with PostgreSQL/pgvector. Skilled in application architecture, performance optimisation, technical leadership, mentoring, multilingual Arabic RTL / English LTR applications, WCAG 2.1 AA accessibility, and UAE TDRA-aligned delivery.'

    const targetedTradePro: ResumeProject = {
      ...resumeData.projects[0],
      responsibilities: [
        'Architected a full-stack financial platform using Next.js, React.js, TypeScript, Node.js, Express.js, Prisma ORM, and PostgreSQL with reusable components and type-safe REST API services.',
        'Integrated Google Gemini API using secure function calling, enabling conversational access to account balances, transaction history, and withdrawal statuses through authenticated, authorised backend functions without direct LLM access to the database.',
        'Built a Retrieval-Augmented Generation (RAG) pipeline using PostgreSQL/pgvector, document embeddings, and hybrid search to ground AI responses in approved TradePro knowledge documents with source citations.',
        'Implemented authentication, Veriff KYC, multi-currency deposits, withdrawals, transfers, Stripe payments, live market data, portfolio management, and transaction history workflows.',
        'Delivered responsive financial dashboards with server-side pagination, reusable React hooks, performance-conscious data loading, and Playwright testing.',
      ],
    }

    const tradeStackProject: ResumeProject = {
      name: 'TradeStack API — FinTech Backend Platform',
      role: 'Independent Backend Project | Financial Systems & API Architecture',
      software: ['Node.js', 'Express.js', 'TypeScript', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ', 'Stripe', 'JWT', 'WebSockets', 'Zod', 'Vitest'],
      responsibilities: [
        'Architected a modular FinTech backend using Node.js, Express.js, TypeScript, PostgreSQL, and Prisma ORM.',
        'Modelled customer onboarding, KYC, trading accounts, deposits, withdrawals, transfers, decimal financial precision, and transaction idempotency.',
        'Implemented JWT authentication, role-based authorisation, Zod validation, and payment-provider abstraction with Stripe integration.',
        'Integrated Redis, BullMQ, and WebSockets for queue infrastructure and real-time communication, with Vitest configured for automated testing.',
      ],
      visitLink: false,
      githubLink: 'https://github.com/khurshed52/tradestack-api',
    }

    const projects = isFrontend
      ? [targetedTradePro, resumeData.projects[1], resumeData.projects[2]]
      : [targetedTradePro, tradeStackProject, resumeData.projects[1]]

    const targetedAchievements: readonly (readonly string[])[] = [
      [
        'Led React.js, Next.js, and TypeScript development for Forex/CFD account and trading workflows integrated with REST APIs.',
        'Delivered Angular 19, TypeScript, and NgRx client portal features for authentication, KYC, account management, and payments.',
        'Built real-time trading dashboards using WebSockets for live market data.',
        'Reduced page load time by 40% through code-splitting, lazy loading, and bundle optimisation.',
        'Architected 20+ reusable UI components, accelerating feature development.',
        'Led technical decisions, code reviews, and architecture improvements for a team of 3–5 developers.',
      ],
      [
        'Engineered and maintained global trading platforms using React.js, Next.js, Vue.js, and TypeScript.',
        'Built real-time dashboards, GIS maps, and video interfaces using Highcharts, Mapbox, and Video.js.',
        'Delivered multilingual Arabic and English applications using i18n for global and regional markets.',
        'Integrated REST APIs, WebSockets, and financial systems for live prices and account workflows.',
        'Built reusable UI components, mentored junior developers, and partnered with UX and backend teams to improve delivery speed and code quality.',
      ],
      [
        'Built responsive, accessible government applications using Angular, TypeScript, JavaScript, HTML5, and CSS3.',
        'Built reusable Angular components and multilingual Arabic (RTL) and English (LTR) interfaces with consistent layouts and user experience.',
        'Delivered accessible WCAG 2.1 AA and UAE TDRA-aligned government interfaces.',
        'Integrated REST APIs, applied CSP and XSS/CSRF mitigation, and optimised performance and cross-browser compatibility.',
      ],
    ]

    const experience = resumeData.experience.map((item, index) => ({
      ...item,
      achievements: [...targetedAchievements[index]],
    }))

    return {
      ...resumeData,
      profile: { ...resumeData.profile, role: config.role },
      summary: isFrontend ? frontendSummary : fullStackSummary,
      skillGroups: isFrontend ? frontendSkills : fullStackSkills,
      softSkills: isFrontend
        ? ['Frontend Architecture', 'System Design', 'Reusable Component Architecture', 'Technical Decision-Making', 'Code Reviews', 'CI/CD', 'Git/GitHub', 'Agile/Scrum']
        : ['System Design', 'Full-Stack Architecture', 'Frontend Architecture', 'Relational Database Design', 'Technical Decision-Making', 'Code Reviews', 'Mentorship', 'CI/CD', 'Git/GitHub', 'Agile/Scrum'],
      experience,
      projects,
    }
  }

  if (target === 'angular-frontend') {
    const config = resumeTargets[target]
    const groupsByTitle = new Map(
      resumeData.skillGroups.map((group) => [group.title, group]),
    )

    const skillGroups = config.skillGroupOrder.map((title) => {
      const group = groupsByTitle.get(title)

      if (!group) {
        throw new Error(`Unknown resume skill group: ${title}`)
      }

      const replacement =
        config.skillReplacements[
          title as keyof typeof config.skillReplacements
        ]

      return {
        title: group.title,
        skills: replacement ? [...replacement] : [...group.skills],
      }
    })

    const experience = resumeData.experience.map((item) => {
      const override =
        config.experienceOverrides[
          item.company as keyof typeof config.experienceOverrides
        ]

      if (!override) return item

      return {
        ...item,
        role: override.role,
        achievements: item.achievements.map(
          (achievement, index) =>
            override.achievementReplacements[
              index as keyof typeof override.achievementReplacements
            ] ?? achievement,
        ),
        highlights: [...item.highlights, ...override.highlights],
      }
    })

    const projectsByName = new Map(
      resumeData.projects.map((project) => [project.name, project]),
    )

    const projects = config.projectOrder.map((name) => {
      const project = projectsByName.get(name)

      if (!project) {
        throw new Error(`Unknown resume project: ${name}`)
      }

      const override =
        config.projectOverrides[
          name as keyof typeof config.projectOverrides
        ]

      return override
        ? {
            ...project,
            ...override,
            software: [...override.software],
            responsibilities: [...override.responsibilities],
          }
        : project
    })

    return {
      ...resumeData,
      profile: {
        ...resumeData.profile,
        role: config.role,
      },
      summary: config.summary,
      skillGroups,
      experience,
      projects,
    }
  }

  const config = resumeTargets[target]
  const groupsByTitle = new Map(
    resumeData.skillGroups.map((group) => [group.title, group]),
  )

  const skillGroups = config.skillGroupOrder.map((title) => {
    const group = groupsByTitle.get(title)

    if (!group) {
      throw new Error(`Unknown resume skill group: ${title}`)
    }

    const additions =
      config.skillAdditions[
        title as keyof typeof config.skillAdditions
      ] ?? []

    return {
      title: group.title,
      skills: [...group.skills, ...additions],
    }
  })

  const experience = resumeData.experience.map((item) => {
    const override =
      config.experienceOverrides[
        item.company as keyof typeof config.experienceOverrides
      ]

    if (!override) return item

    const achievements = item.achievements.map(
      (achievement, index) =>
        override.achievementReplacements[
          index as keyof typeof override.achievementReplacements
        ] ?? achievement,
    )

    return {
      ...item,
      role: override.role,
      achievements,
      highlights: [...item.highlights, ...override.highlights],
    }
  })

  return {
    ...resumeData,
    profile: {
      ...resumeData.profile,
      role: config.role,
    },
    summary: config.summary,
    skillGroups,
    experience,
  }
}
