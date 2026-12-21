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
  profile: Omit<ResumeData['profile'], 'name' | 'role' | 'phone'> & {
    name: string
    role: string
    phone: string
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

  if (target === 'senior-frontend-uae') {
    const config = resumeTargets[target]
    const skillGroups: ResumeSkillGroup[] = [
      {
        title: 'Frontend Engineering',
        skills: ['React.js', 'Next.js', 'Angular 19', 'TypeScript', 'JavaScript (ES6+)', 'Vue.js', 'Nuxt.js', 'HTML5', 'CSS3'],
      },
      {
        title: 'State Management & UI',
        skills: ['Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'Angular Material', 'Ant Design', 'Bootstrap', 'Highcharts', 'Recharts'],
      },
      {
        title: 'Backend & Integrations',
        skills: ['Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'REST APIs', 'WebSockets', 'Stripe', 'Veriff KYC', 'Payment Integrations'],
      },
      {
        title: 'AI Engineering',
        skills: ['Google Gemini', 'LLM Integration', 'Function Calling', 'RAG', 'pgvector', 'Agentic AI'],
      },
      {
        title: 'Architecture & Engineering Practices',
        skills: ['Frontend Architecture', 'System Design', 'Performance Optimisation', 'Web Security', 'Playwright', 'CI/CD', 'Git', 'Agile/Scrum', 'WCAG 2.1 AA', 'UAE TDRA', 'Arabic RTL / English LTR'],
      },
    ]

    const experience: ResumeExperience[] = [
      {
        ...resumeData.experience[0],
        achievements: [
          'Lead architecture and frontend delivery for enterprise Forex/CFD account and trading workflows using React.js, Next.js, TypeScript, and secure REST API integrations.',
          'Deliver Angular 19 client portal features using TypeScript and NgRx for authentication, KYC onboarding, account management, payments, deposits, withdrawals, and internal transfers.',
          'Build real-time financial dashboards and live market data interfaces using WebSockets.',
          'Optimised page-load performance by 40% through code splitting, lazy loading, and bundle optimisation.',
          'Architected a library of 20+ reusable UI components, accelerating feature delivery across trading workflows.',
          'Lead technical decisions, frontend architecture improvements, and code reviews for a team of 3–5 developers.',
        ],
        highlights: ['enterprise Forex/CFD', 'Angular 19 client portal', 'TypeScript and NgRx', 'KYC onboarding', 'real-time financial dashboards', '40%', '20+ reusable UI components', '3–5 developers'],
      },
      {
        ...resumeData.experience[1],
        achievements: [
          'Engineered and maintained global Forex/CFD trading platforms and financial applications using React.js, Next.js, Vue.js, and TypeScript.',
          'Built real-time market dashboards, GIS maps, and video interfaces using Highcharts, Mapbox, and Video.js.',
          'Integrated REST APIs, WebSockets, and financial systems for live pricing, account data, and complex client workflows.',
          'Delivered multilingual Arabic and English applications using i18n for international and regional markets.',
          'Built reusable UI components, mentored junior developers, and partnered with UI/UX and backend teams to improve performance, delivery speed, and code quality.',
        ],
        highlights: ['global Forex/CFD trading platforms', 'real-time market dashboards', 'REST APIs, WebSockets, and financial systems', 'multilingual Arabic and English applications', 'reusable UI components', 'mentored junior developers'],
      },
      {
        ...resumeData.experience[2],
        achievements: [
          'Developed responsive, accessible UAE government digital applications using Angular, TypeScript, JavaScript, HTML5, and CSS3.',
          'Built reusable Angular components and multilingual Arabic (RTL) / English (LTR) interfaces with consistent layouts and user experience.',
          'Delivered WCAG 2.1 AA accessible and UAE TDRA-aligned government interfaces.',
          'Integrated secure REST APIs, applied CSP and XSS/CSRF mitigation, and optimised performance and cross‑browser compatibility.',
        ],
        highlights: ['UAE government digital applications', 'Angular', 'Arabic (RTL) / English (LTR)', 'WCAG 2.1 AA', 'UAE TDRA-aligned', 'CSP and XSS/CSRF mitigation'],
      },
    ]

    const tradePro: ResumeProject = {
      ...resumeData.projects[0],
      responsibilities: [
        'Designed and developed TradePro, a full-stack financial platform powered by TradeStack API using Next.js, React.js, TypeScript, Node.js, Express.js, PostgreSQL, and Prisma.',
        'Built trading account management, KYC, deposits, withdrawals, internal transfers, transaction history, and real-time financial dashboard workflows.',
        'Integrated Google Gemini with secure multi-tool function calling for authenticated account balances, transaction history, and withdrawal status enquiries.',
        'Implemented RAG using PostgreSQL/pgvector, document embeddings, hybrid search, source citations, and evidence verification safeguards; a support-agent workflow remains in development.',
        'Delivered reusable React hooks, server-side pagination, authorised backend proxying, and Playwright end-to-end coverage for financial and AI-assisted workflows.',
      ],
      stackGroups: [
        {
          label: 'Frontend',
          technologies: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Ant Design', 'Recharts'],
        },
        {
          label: 'Backend & API',
          technologies: ['TradeStack API', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'REST APIs'],
        },
        {
          label: 'Financial Workflows',
          technologies: ['Authentication', 'Veriff KYC', 'Stripe', 'Deposits', 'Withdrawals', 'Transfers'],
        },
        {
          label: 'AI & Retrieval',
          technologies: ['Google Gemini', 'Function Calling', 'RAG', 'pgvector', 'Hybrid Search', 'Source Citations'],
        },
        {
          label: 'Quality',
          technologies: ['Playwright', 'Reusable React Hooks', 'Server-Side Pagination'],
        },
      ],
    }

    const triveClientPortal: ResumeProject = {
      ...resumeData.projects[1],
      responsibilities: [
        'Developed responsive client portal architecture using Angular 19, TypeScript, NgRx, and reusable UI components.',
        'Built secure customer onboarding, authentication, KYC, profile, and financial account management workflows.',
        'Integrated REST APIs for MT4/MT5 accounts, deposits, withdrawals, internal transfers, payment providers, and real-time account information.',
        'Delivered responsive financial interfaces and consistent application state across complex trading workflows.',
      ],
      software: ['Angular 19', 'TypeScript', 'NgRx', 'Ant Design', 'REST APIs', 'KYC', 'MT4/MT5', 'Payment Integrations'],
      stackGroups: [
        {
          label: 'Frontend & Integrations',
          technologies: ['Angular 19', 'TypeScript', 'NgRx', 'Ant Design', 'REST APIs', 'KYC', 'MT4/MT5', 'Payment Integrations'],
        },
      ],
    }

    const cptMarkets: ResumeProject = {
      ...resumeData.projects[2],
      responsibilities: [
        'Developed responsive, SEO-friendly customer-facing financial applications using Vue.js, Nuxt.js, and TypeScript.',
        'Built reusable UI architecture and managed application state using Pinia.',
        'Integrated REST APIs, Mapbox-powered mapping, and Video.js monitoring features for international interfaces.',
        'Delivered multilingual, cross-browser-compatible interfaces optimised for performance and technical SEO.',
      ],
      stackGroups: [
        {
          label: 'Frontend & Media',
          technologies: ['Vue.js', 'Nuxt.js', 'Mapbox', 'Video.js', 'Pinia'],
        },
      ],
    }

    return {
      ...resumeData,
      profile: {
        ...resumeData.profile,
        role: config.role,
      },
      summary: 'Senior Frontend Developer with 9+ years of experience delivering scalable FinTech, Forex/CFD, enterprise and UAE government applications. Strong expertise in React.js, Next.js, Angular, TypeScript, frontend architecture, real-time trading dashboards, KYC onboarding and financial transaction workflows. Experienced in performance optimisation, secure API integration, state management, technical leadership and mentoring. Hands-on experience with Node.js, Express.js, PostgreSQL and AI integration using Google Gemini, RAG, secure function calling and Agentic AI. Experienced in multilingual Arabic RTL / English LTR applications, WCAG 2.1 AA accessibility and UAE TDRA-aligned delivery.',
      skillGroups,
      softSkills: [],
      experience,
      projects: [tradePro, triveClientPortal, cptMarkets],
    }
  }

  if (target === 'senior-fullstack') {
    const config = resumeTargets[target]
    const skillGroups: ResumeSkillGroup[] = [
      {
        title: 'Frontend & UI',
        skills: ['React.js', 'Next.js', 'Angular 19', 'TypeScript', 'JavaScript (ES6+)', 'Vue.js', 'Nuxt.js', 'HTML5', 'CSS3', 'Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'Ant Design'],
      },
      {
        title: 'Backend & Data',
        skills: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ', 'Relational Database Design'],
      },
      {
        title: 'FinTech & Security',
        skills: ['Stripe', 'Veriff KYC', 'PSP Integrations', 'JWT', 'RBAC', 'Zod', 'Financial Transaction Modelling', 'Idempotency', 'Payment Provider Abstraction', 'CSP', 'XSS/CSRF'],
      },
      {
        title: 'AI Integration',
        skills: ['Google Gemini API', 'LLM Integration', 'Secure Multi-Tool Function Calling', 'RAG', 'PostgreSQL/pgvector', 'Embeddings', 'Hybrid Search'],
      },
      {
        title: 'Architecture & Quality',
        skills: ['Full-Stack Architecture', 'System Design', 'Playwright', 'Vitest', 'Performance Optimisation', 'CI/CD (GitHub Actions)', 'AWS (EC2, S3, IAM)', 'Docker', 'Git/GitHub', 'WCAG 2.1 AA', 'UAE TDRA', 'Arabic RTL / English LTR', 'i18n', 'Agile/Scrum'],
      },
    ]

    const targetedAchievements: readonly (readonly string[])[] = [
      [
        'Lead architecture and frontend delivery for enterprise Forex/CFD account and trading workflows using React.js, Next.js, TypeScript, and secure REST API integrations.',
        'Deliver Angular 19 client portal features using TypeScript and NgRx for authentication, KYC onboarding, account management, payments, deposits, withdrawals, and internal transfers.',
        'Build real-time financial dashboards and live market data interfaces using WebSockets.',
        'Optimised page-load performance by 40% through code splitting, lazy loading, and bundle optimisation.',
        'Architected a library of 20+ reusable UI components, accelerating feature delivery across trading workflows.',
        'Lead technical decisions, frontend architecture improvements, and code reviews for a team of 3–5 developers.',
      ],
      [
        'Engineered and maintained global Forex/CFD trading platforms and financial applications using React.js, Next.js, Vue.js, and TypeScript.',
        'Built real-time market dashboards, GIS maps, and video interfaces using Highcharts, Mapbox, and Video.js.',
        'Integrated REST APIs, WebSockets, and financial systems for live pricing, account data, and complex client workflows.',
        'Delivered multilingual Arabic and English applications using i18n for international and regional markets.',
        'Built reusable UI components, mentored junior developers, and partnered with UI/UX and backend teams to improve performance, delivery speed, and code quality.',
      ],
      [
        'Developed responsive, accessible UAE government digital applications using Angular, TypeScript, JavaScript, HTML5, and CSS3.',
        'Built reusable Angular components and multilingual Arabic (RTL) / English (LTR) interfaces with consistent layouts and user experience.',
        'Delivered WCAG 2.1 AA accessible and UAE TDRA-aligned government interfaces.',
        'Integrated secure REST APIs, applied CSP and XSS/CSRF mitigation, and optimised performance and cross-browser compatibility.',
      ],
    ]

    const experience = resumeData.experience.map((item, index) => ({
      ...item,
      achievements: [...targetedAchievements[index]],
      highlights: index === 0
        ? ['enterprise Forex/CFD', 'Angular 19 client portal', 'real-time financial dashboards', '40%', '20+ reusable UI components', '3–5 developers']
        : index === 1
          ? ['global Forex/CFD trading platforms', 'real-time market dashboards', 'REST APIs, WebSockets, and financial systems', 'multilingual Arabic and English applications', 'reusable UI components']
          : ['UAE government digital applications', 'Angular', 'Arabic (RTL) / English (LTR)', 'WCAG 2.1 AA', 'UAE TDRA-aligned', 'CSP and XSS/CSRF mitigation', 'cross-browser compatibility'],
    }))

    const tradePro: ResumeProject = {
      ...resumeData.projects[0],
      name: 'TradePro - AI-Powered Trading Platform',
      role: 'Independent full-stack project | FinTech & AI integration',
      responsibilities: [
        'Architected a full-stack financial platform powered by TradeStack API using Next.js, Node.js, Express.js, Prisma and PostgreSQL, with type-safe REST APIs, authentication, Veriff KYC and multi-currency transactions.',
        'Implemented Stripe payments, live market data, portfolio management and financial dashboards.',
        'Integrated Google Gemini with secure multi-tool function calling for authenticated account enquiries and built RAG with PostgreSQL/pgvector, embeddings, hybrid search and source citations grounded in platform knowledge.',
        'Delivered reusable React hooks, server-side pagination, authorised backend proxying and Playwright end-to-end testing for financial and AI-assisted workflows.',
        'Containerised and deployed Next.js on AWS EC2 using Docker, with automated GitHub Actions CI/CD, Nginx reverse proxy, HTTPS and deployment health checks.',
      ],
      software: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Ant Design', 'Recharts', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'Google Gemini', 'pgvector', 'Stripe', 'Veriff', 'Playwright', 'AWS EC2', 'Docker', 'GitHub Actions'],
      stackGroups: undefined,
    }

    const tradeStack: ResumeProject = {
      name: 'TradeStack API - FinTech Backend Platform',
      role: 'Independent backend project | Financial systems & API architecture',
      responsibilities: [
        'Architected a modular FinTech backend using Node.js, Express.js, TypeScript, PostgreSQL and Prisma ORM.',
        'Modelled customer onboarding, KYC, trading accounts, deposits, withdrawals and transfers, with decimal financial precision and transaction idempotency.',
        'Implemented JWT authentication, role-based authorisation, Zod validation and payment-provider abstraction with Stripe integration.',
        'Integrated Redis, BullMQ and WebSockets for queue infrastructure and real-time communication; configured Vitest for automated testing.',
      ],
      software: ['Node.js', 'Express.js', 'TypeScript', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ', 'Stripe', 'JWT', 'WebSockets', 'Zod', 'Vitest'],
      visitLink: false,
      githubLink: 'https://github.com/khurshed52/tradestack-api',
    }

    const triveClientPortal: ResumeProject = {
      ...resumeData.projects[1],
      name: 'Trive Client Portal',
      role: 'Professional project | Senior Frontend Developer',
      responsibilities: [
        'Developed responsive Angular 19 and TypeScript portal interfaces for registration, authentication, KYC, profiles and account management.',
        'Integrated REST APIs for MetaTrader 4 (MT4), MetaTrader 5 (MT5) and real-time account information.',
        'Integrated PSP services for wallet deposits, withdrawals, internal transfers and transaction processing.',
        'Managed customer sessions and trading workflows with NgRx, collaborating with backend and product teams to deliver secure client workflows.',
      ],
      software: ['Angular 19', 'TypeScript', 'NgRx', 'Ant Design', 'REST APIs', 'MT4/MT5', 'KYC', 'PSP Integrations'],
      stackGroups: undefined,
    }

    return {
      ...resumeData,
      profile: {
        ...resumeData.profile,
        name: 'KHURSHED KHAN',
        role: config.role,
      },
      summary: 'Senior Full-Stack Developer with 9+ years of software development experience across FinTech, Forex/CFD, enterprise and UAE government applications. Strong frontend expertise in React.js, Next.js, Angular and TypeScript, complemented by hands-on backend development with Node.js, Express.js, PostgreSQL and Prisma. Experienced in REST APIs, WebSockets, financial transaction workflows, secure authentication and AI integration with Gemini, function calling and RAG. Skilled in system design, technical leadership, Arabic RTL / English LTR, WCAG 2.1 AA and UAE TDRA-aligned delivery.',
      skillGroups,
      softSkills: [],
      experience,
      projects: [tradePro, tradeStack, triveClientPortal],
    }
  }

  if (target === 'senior-fullstack-ai') {
    const config = resumeTargets[target]
    const skillGroups: ResumeSkillGroup[] = [
      {
        title: 'Backend & Data',
        skills: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ', 'Relational Database Design'],
      },
      {
        title: 'Frontend & UI',
        skills: ['React.js', 'Next.js', 'Angular 19', 'TypeScript', 'JavaScript (ES6+)', 'Vue.js', 'Nuxt.js', 'HTML5', 'CSS3', 'Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'Ant Design'],
      },
      {
        title: 'AI Engineering',
        skills: ['Generative AI', 'Google Gemini API', 'LLM Integration', 'Agentic AI Workflows', 'Secure Multi-Tool Function Calling', 'RAG', 'Vector Embeddings', 'Hybrid Search', 'pgvector'],
      },
      {
        title: 'FinTech & Security',
        skills: ['JWT', 'RBAC', 'Zod', 'Authenticated Tool Execution', 'Stripe', 'Veriff KYC', 'PSP Integrations', 'Financial Transaction Idempotency', 'CSP', 'XSS/CSRF'],
      },
      {
        title: 'Architecture & Quality',
        skills: ['Full-Stack Architecture', 'System Design', 'Playwright', 'Vitest', 'Performance Optimisation', 'CI/CD (GitHub Actions)', 'AWS (EC2, S3, IAM)', 'Docker', 'Git/GitHub', 'WCAG 2.1 AA', 'UAE TDRA', 'Arabic RTL / English LTR', 'i18n', 'Agile/Scrum'],
      },
    ]

    const targetedAchievements: readonly (readonly string[])[] = [
      [
        'Lead architecture and frontend delivery for enterprise Forex/CFD account and trading workflows using React.js, Next.js, TypeScript, and secure REST API integrations.',
        'Deliver Angular 19 client portal features using TypeScript and NgRx for authentication, KYC onboarding, account management, payments, deposits, withdrawals, and internal transfers.',
        'Build real-time financial dashboards and live market data interfaces using WebSockets.',
        'Optimised page-load performance by 40% through code splitting, lazy loading, and bundle optimisation.',
        'Architected a library of 20+ reusable UI components, accelerating feature delivery across trading workflows.',
        'Lead technical decisions, frontend architecture improvements, and code reviews for a team of 3–5 developers.',
      ],
      [
        'Engineered and maintained global Forex/CFD trading platforms and financial applications using React.js, Next.js, Vue.js, and TypeScript.',
        'Built real-time market dashboards, GIS maps, and video interfaces using Highcharts, Mapbox, and Video.js.',
        'Integrated REST APIs, WebSockets, and financial systems for live pricing, account data, and complex client workflows.',
        'Delivered multilingual Arabic and English applications using i18n for international and regional markets.',
        'Built reusable UI components, mentored junior developers, and partnered with UI/UX and backend teams to improve performance, delivery speed, and code quality.',
      ],
      [
        'Developed responsive, accessible UAE government digital applications using Angular, TypeScript, JavaScript, HTML5, and CSS3.',
        'Built reusable Angular components and multilingual Arabic (RTL) / English (LTR) interfaces with consistent layouts and user experience.',
        'Delivered WCAG 2.1 AA accessible and UAE TDRA-aligned government interfaces.',
        'Integrated secure REST APIs, applied CSP and XSS/CSRF mitigation, and optimised performance and cross-browser compatibility.',
      ],
    ]

    const experience = resumeData.experience.map((item, index) => ({
      ...item,
      achievements: [...targetedAchievements[index]],
      highlights: index === 0
        ? ['enterprise Forex/CFD', 'Angular 19 client portal', 'real-time financial dashboards', '40%', '20+ reusable UI components', '3–5 developers']
        : index === 1
          ? ['global Forex/CFD trading platforms', 'real-time market dashboards', 'REST APIs, WebSockets, and financial systems', 'multilingual Arabic and English applications', 'reusable UI components']
          : ['UAE government digital applications', 'Angular', 'Arabic (RTL) / English (LTR)', 'WCAG 2.1 AA', 'UAE TDRA-aligned', 'CSP and XSS/CSRF mitigation', 'cross-browser compatibility'],
    }))

    const tradePro: ResumeProject = {
      ...resumeData.projects[0],
      name: 'TradePro — AI-Powered Trading Platform',
      role: 'Independent full-stack project | FinTech & AI integration',
      responsibilities: [
        'Built a full-stack FinTech platform with a Gemini-powered conversational AI assistant, TradeStack API, Veriff KYC, payments, transfers, live market data and financial dashboards.',
        'Implemented secure multi-tool function calling for balances, transaction history and withdrawal status using authorised Node.js backend tools, without direct LLM database access.',
        'Built Retrieval-Augmented Generation (RAG) with document embeddings and PostgreSQL/pgvector, combining semantic and keyword retrieval to ground responses in platform knowledge.',
        'Added document-level source citations and evidence verification for grounded responses.',
        'Delivered authorised backend proxying, server-side pagination, reusable React hooks and Playwright end‑to‑end tests for financial and AI-assisted workflows.',
        'Containerised and deployed Next.js on AWS EC2 using Docker, with automated GitHub Actions CI/CD, Nginx reverse proxy, HTTPS and deployment health checks.',
      ],
      software: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Ant Design', 'Recharts', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'Google Gemini', 'pgvector', 'Stripe', 'Veriff', 'Playwright', 'AWS EC2', 'Docker', 'GitHub Actions'],
      stackGroups: undefined,
    }

    const tradeStack: ResumeProject = {
      name: 'TradeStack\u00a0API\u00a0—\u00a0FinTech\u00a0Backend\u00a0Platform',
      role: 'Independent backend project | Financial systems & API architecture',
      responsibilities: [
        'Architected a modular FinTech backend using Node.js, Express.js, TypeScript, PostgreSQL and Prisma ORM.',
        'Modelled customer onboarding, KYC, trading accounts, deposits, withdrawals and transfers, with decimal financial precision and transaction idempotency.',
        'Implemented JWT authentication, role-based authorisation, Zod validation and payment-provider abstraction with Stripe integration.',
        'Integrated Redis, BullMQ and WebSockets for queue infrastructure and real-time communication; configured Vitest for automated testing.',
      ],
      software: ['Node.js', 'Express.js', 'TypeScript', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ', 'Stripe', 'JWT', 'WebSockets', 'Zod', 'Vitest'],
      visitLink: false,
      githubLink: 'https://github.com/khurshed52/tradestack-api',
    }

    const triveClientPortal: ResumeProject = {
      ...resumeData.projects[1],
      name: 'Trive\u00a0Client\u00a0Portal',
      role: 'Professional project | Senior Frontend Developer',
      responsibilities: [
        'Developed responsive Angular 19 and TypeScript portal interfaces for registration, authentication, KYC, profiles and account management.',
        'Integrated REST APIs for MetaTrader 4 (MT4), MetaTrader 5 (MT5) and real-time account information.',
        'Integrated PSP services for wallet deposits, withdrawals, internal transfers and transaction processing.',
        'Managed customer sessions and trading workflows with NgRx, collaborating with backend and product teams to deliver secure client workflows.',
      ],
      software: ['Angular 19', 'TypeScript', 'NgRx', 'Ant Design', 'REST APIs', 'MT4/MT5', 'KYC', 'PSP Integrations'],
      stackGroups: undefined,
    }

    return {
      ...resumeData,
      profile: {
        ...resumeData.profile,
        name: 'KHURSHED\u00a0KHAN',
        role: config.role,
      },
      summary: 'Senior Full-Stack Engineer with 9+ years of software development experience across FinTech, Forex/CFD, enterprise and UAE government applications. Strong frontend expertise in React.js, Next.js and TypeScript, complemented by hands-on Node.js, Express.js, PostgreSQL and Prisma development. Built AI-powered applications using Google Gemini, Retrieval-Augmented Generation (RAG), hybrid search and secure multi-tool function calling. Skilled in financial workflows, system design, technical leadership, Arabic RTL / English LTR, WCAG 2.1 AA and UAE TDRA-aligned delivery.',
      skillGroups,
      softSkills: [],
      experience,
      projects: [tradePro, tradeStack, triveClientPortal],
    }
  }

  if (target === 'senior-frontend') {
    const isFrontend = true
    const config = resumeTargets[target]
    const frontendSkills: ResumeSkillGroup[] = [
      { title: 'Frontend', skills: ['React.js', 'Next.js', 'Angular 19', 'TypeScript', 'JavaScript (ES6+)', 'Vue.js', 'Nuxt.js', 'HTML5', 'CSS3'] },
      { title: 'State & UI', skills: ['Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Pinia', 'Tailwind CSS', 'Angular Material', 'Bootstrap', 'Ant Design', 'Highcharts', 'Recharts', 'Chart.js', 'Mapbox', 'Video.js'] },
      { title: 'Backend & APIs', skills: ['Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'REST APIs', 'WebSockets', 'Postman', 'Authentication', 'Stripe', 'Veriff KYC', 'PSP Integrations', 'Live Market Data APIs'] },
      { title: 'AI Integration', skills: ['Google Gemini API', 'LLM Integration', 'Secure Function Calling', 'RAG with Hybrid Retrieval', 'PostgreSQL/pgvector', 'Agentic AI Workflows'] },
      { title: 'Architecture & Quality', skills: ['Frontend Architecture', 'System Design', 'Performance Optimisation', 'Responsive Design', 'Playwright', 'End-to-End Testing', 'CSP', 'XSS/CSRF', 'CI/CD (GitHub Actions)', 'AWS (EC2, S3, IAM)', 'Docker', 'Git/GitHub', 'WCAG 2.1 AA', 'UAE TDRA', 'Arabic RTL / English LTR', 'i18n', 'Agile/Scrum'] },
    ]

    const fullStackSkills: ResumeSkillGroup[] = [
      { title: 'Frontend & UI', skills: ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'Angular 19', 'Vue.js', 'Nuxt.js', 'Redux', 'NgRx', 'Zustand', 'TanStack Query', 'Tailwind CSS', 'Ant Design', 'Highcharts', 'Recharts'] },
      { title: 'Backend & API Development', skills: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'Prisma ORM', 'Redis', 'BullMQ'] },
      { title: 'AI Integration', skills: ['Google Gemini API', 'LLM Integration', 'Secure Function Calling', 'RAG', 'PostgreSQL/pgvector', 'Document Embeddings', 'Hybrid Search'] },
      { title: 'FinTech & Security', skills: ['Stripe', 'Veriff KYC', 'PSP Integrations', 'JWT', 'Authentication', 'Authorisation', 'RBAC', 'Zod', 'Financial Transaction Modelling', 'Transaction Idempotency', 'Payment Provider Abstraction', 'CSP', 'XSS/CSRF Mitigation'] },
      { title: 'Quality & Performance', skills: ['Playwright', 'Vitest', 'Performance Optimisation', 'Responsive Design', 'Cross-Browser Compatibility', 'WCAG 2.1 AA', 'Arabic RTL/LTR', 'i18n'] },
    ]

    const frontendSummary = 'Senior Frontend Developer with 9+ years of experience delivering FinTech, Forex/CFD and UAE government applications. Specialised in React.js, Next.js, Angular, TypeScript, frontend architecture, real-time financial dashboards, KYC and payment workflows. Experienced in performance optimisation, secure API integration, technical leadership and mentoring, with hands-on Node.js, PostgreSQL and AI integration expertise. Skilled in Arabic RTL / English LTR, WCAG 2.1 AA and TDRA-aligned delivery.'
    const fullStackSummary = 'Senior Full-Stack Developer with 9+ years of software development experience across FinTech, Forex/CFD, enterprise, and UAE government applications. Strong professional frontend expertise in React.js, Next.js, Angular, and TypeScript, complemented by hands-on backend development using Node.js, Express.js, PostgreSQL, and Prisma. Hands-on experience building AI-powered applications using Google Gemini, secure LLM function calling, and Retrieval-Augmented Generation (RAG) with PostgreSQL/pgvector. Experienced in technical leadership, multilingual Arabic RTL / English LTR applications, WCAG 2.1 AA accessibility, and UAE TDRA-aligned delivery.'

    const targetedTradePro: ResumeProject = {
      ...resumeData.projects[0],
      ...(isFrontend
        ? {
            name: 'TradePro - AI-Powered Trading Platform',
            role: 'Independent full-stack project | FinTech & AI integration',
            software: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Ant Design', 'Recharts', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'Google Gemini', 'pgvector', 'Stripe', 'Veriff', 'Playwright', 'AWS EC2', 'Docker', 'GitHub Actions'],
            responsibilities: [
              'Designed and developed a full-stack financial platform powered by TradeStack API, with reusable UI components and type-safe REST API services.',
              'Built trading account management, KYC, deposits, withdrawals, internal transfers, live financial dashboards and transaction history.',
              'Integrated Gemini with secure multi-tool function calling for authenticated balance, transaction history and withdrawal status enquiries.',
              'Implemented RAG with PostgreSQL/pgvector, embeddings, hybrid search, source citations and evidence verification. Support-agent workflow remains in development.',
              'Delivered reusable React hooks, server-side pagination, authorised backend proxying and Playwright end-to-end coverage for financial and AI-assisted workflows.',
              'Containerised and deployed Next.js on AWS EC2 using Docker, with automated GitHub Actions CI/CD, Nginx reverse proxy, HTTPS and deployment health checks.',
            ],
          }
        : {
            responsibilities: [
              'Architected a full-stack financial platform using Next.js, React.js, TypeScript, Node.js, Express.js, Prisma ORM, and PostgreSQL with reusable components and type-safe REST API services.',
              'Integrated Google Gemini API using secure function calling, enabling conversational access to account balances, transaction history, and withdrawal statuses through authenticated, authorised backend functions without direct LLM access to the database.',
              'Built a Retrieval-Augmented Generation (RAG) pipeline using PostgreSQL/pgvector, document embeddings, and hybrid search to ground AI responses in approved TradePro knowledge documents with source citations.',
              'Implemented authentication, Veriff KYC, multi-currency deposits, withdrawals, transfers, Stripe payments, live market data, portfolio management, and transaction history workflows.',
              'Delivered responsive financial dashboards with server-side pagination, reusable React hooks, efficient data loading, and Playwright testing.',
            ],
          }),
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

    const frontendTriveProject: ResumeProject = {
      ...resumeData.projects[1],
      role: 'Professional project | Senior Frontend Developer',
      software: ['Angular 19', 'TypeScript', 'NgRx', 'Ant Design', 'REST APIs', 'MT4/MT5', 'KYC', 'PSP Integrations'],
      responsibilities: [
        'Developed responsive Angular 19 and TypeScript portal architecture for registration, authentication, KYC, profile and account management.',
        'Integrated REST APIs for MetaTrader 4 (MT4), MetaTrader 5 (MT5) and real-time account information.',
        'Integrated PSP services for wallet deposits, withdrawals, internal transfers and transaction processing.',
        'Managed customer sessions and trading workflows with NgRx and reusable UI components.',
        'Collaborated with backend and product teams to deliver secure, responsive client workflows.',
      ],
    }

    const frontendCptProject: ResumeProject = {
      ...resumeData.projects[2],
      role: 'Professional project | Senior Frontend Developer',
      software: ['Vue.js', 'Nuxt.js', 'TypeScript', 'Pinia', 'REST APIs', 'Mapbox', 'Video.js'],
      responsibilities: [
        'Developed responsive, SEO-friendly customer-facing financial applications using Vue.js, Nuxt.js and TypeScript.',
        'Built reusable UI components and managed application state using Pinia.',
        'Integrated REST APIs, Mapbox-powered mapping and Video.js monitoring features for international interfaces.',
        'Translated approved UI/UX designs into multilingual, cross-browser-compatible interfaces optimised for performance and technical SEO.',
      ],
    }

    const projects = isFrontend
      ? [targetedTradePro, frontendTriveProject, frontendCptProject]
      : [targetedTradePro, tradeStackProject, resumeData.projects[1]]

    const targetedAchievements: readonly (readonly string[])[] = [
      [
        isFrontend
          ? 'Lead architecture and frontend delivery for enterprise Forex/CFD account and trading workflows using React.js, Next.js, TypeScript, and secure REST API integrations.'
          : 'Lead React.js, Next.js, and TypeScript development for Forex/CFD account and trading workflows integrated with REST APIs.',
        isFrontend
          ? 'Deliver Angular 19 client portal features using TypeScript and NgRx for authentication, KYC onboarding, account management, payments, deposits, withdrawals, and internal transfers.'
          : 'Deliver Angular 19, TypeScript, and NgRx client portal features for authentication, KYC, account management, and payments.',
        isFrontend
          ? 'Build real-time financial dashboards and live market data interfaces using WebSockets.'
          : 'Built real-time trading dashboards using WebSockets for live market data.',
        isFrontend
          ? 'Optimised page-load performance by 40% through code splitting, lazy loading, and bundle optimisation.'
          : 'Reduced page load time by 40% through code-splitting, lazy loading, and bundle optimisation.',
        isFrontend
          ? 'Architected a library of 20+ reusable UI components, accelerating feature delivery across trading workflows.'
          : 'Architected 20+ reusable UI components, accelerating feature development.',
        isFrontend
          ? 'Lead technical decisions, frontend architecture improvements, and code reviews for a team of 3–5 developers.'
          : 'Lead technical decisions, code reviews, and architecture improvements for a team of 3–5 developers.',
      ],
      [
        'Engineered and maintained global Forex/CFD trading platforms and financial applications using React.js, Next.js, Vue.js, and TypeScript.',
        'Built real-time market dashboards, GIS maps, and video interfaces using Highcharts, Mapbox, and Video.js.',
        'Integrated REST APIs, WebSockets, and financial systems for live pricing, account data, and complex client workflows.',
        'Delivered multilingual Arabic and English applications using i18n for international and regional markets.',
        'Built reusable UI components, mentored junior developers, and partnered with UI/UX and backend teams to improve performance, delivery speed, and code quality.',
      ],
      [
        'Developed responsive, accessible UAE government digital applications using Angular, TypeScript, JavaScript, HTML5, and CSS3.',
        'Built reusable Angular components and multilingual Arabic (RTL) / English (LTR) interfaces with consistent layouts and user experience.',
        'Delivered WCAG 2.1 AA accessible and UAE TDRA-aligned government interfaces.',
        'Integrated secure REST APIs, applied CSP and XSS/CSRF mitigation, and optimised performance and cross-browser compatibility.',
      ],
    ]

    const experience = resumeData.experience.map((item, index) => ({
      ...item,
      achievements: [...targetedAchievements[index]],
      highlights: isFrontend && index === 2
        ? [...item.highlights, 'cross-browser compatibility']
        : item.highlights,
    }))

    return {
      ...resumeData,
      profile: {
        ...resumeData.profile,
        role: config.role,
        phone: isFrontend ? resumeData.profile.phone : '+971 55 955 3204',
      },
      summary: isFrontend ? frontendSummary : fullStackSummary,
      skillGroups: isFrontend ? frontendSkills : fullStackSkills,
      softSkills: isFrontend
        ? []
        : ['System Design', 'Full-Stack Architecture', 'Frontend Architecture', 'Relational Database Design', 'Technical Decision-Making', 'Code Reviews', 'Mentorship', 'CI/CD', 'Git/GitHub', 'Agile/Scrum'],
      experience,
      projects,
    }
  }

  if (target === 'angular-frontend' || target === 'angular-exchange-house') {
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

      const resolvedProject = override
        ? {
            ...project,
            ...override,
            software: [...override.software],
            responsibilities: [...override.responsibilities],
          }
        : project

      if (
        target === 'angular-exchange-house' &&
        project.name === 'TradePro — AI-Powered Trading Platform'
      ) {
        return {
          ...resolvedProject,
          responsibilities: resolvedProject.responsibilities.map(
            (responsibility) =>
              responsibility.replace('; AI agents are in development.', '.'),
          ),
        }
      }

      return resolvedProject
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
