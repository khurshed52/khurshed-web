export function recruiterEmailFallback(job: { company: string; title: string; matchedSkills: string[] }) {
  const skills = job.matchedSkills.slice(0, 5).join(', ') || 'frontend and full-stack engineering'
  return `Subject: Application for ${job.title}\n\nDear Hiring Team,\n\nI am writing to apply for the ${job.title} position at ${job.company}. I bring 9+ years of software development experience across FinTech, Forex/CFD, enterprise and UAE government applications, with relevant experience in ${skills}.\n\nI am currently based in Dubai and available to discuss the role. My portfolio is available at https://www.khurshedkhan.dev/, and I have attached the most relevant CV for your review.\n\nKind regards,\nKhurshed Khan`
}
