from pathlib import Path
import re

text = Path(__file__).with_name("extracted.txt").read_text()

sections = [
    "PROFESSIONAL SUMMARY",
    "TECHNICAL SKILLS",
    "PROFESSIONAL EXPERIENCE",
    "EDUCATION",
    "SELECTED PROJECTS",
]
print("SECTION POSITIONS")
for section in sections:
    print(section, text.find(section))

print("\nKEY PHRASES")
for phrase in ["Client Portal", "FinTech Backend Platform", "Cross-Browser"]:
    print(phrase, text.count(phrase))

experience_projects = text[text.find("PROFESSIONAL EXPERIENCE"):]
normalised = re.sub(r"\s+", " ", experience_projects).casefold()

skills = [
    "React.js", "Next.js", "TypeScript", "JavaScript", "Angular 19", "Vue.js", "Nuxt.js",
    "Redux", "NgRx", "Zustand", "TanStack Query", "Tailwind CSS", "Ant Design", "Highcharts", "Recharts",
    "Node.js", "Express.js", "REST APIs", "WebSockets", "PostgreSQL", "Prisma ORM", "Redis", "BullMQ",
    "Google Gemini API", "LLM Integration", "Secure Function Calling", "RAG", "PostgreSQL/pgvector",
    "Document Embeddings", "Hybrid Search", "Stripe", "Veriff KYC", "PSP Integrations", "JWT",
    "Authentication", "Authorisation", "RBAC", "Zod", "Financial Transaction Modelling",
    "Transaction Idempotency", "Payment Provider Abstraction", "CSP", "XSS/CSRF Mitigation",
    "Playwright", "Vitest", "Performance Optimisation", "Responsive Design", "Cross-Browser Compatibility",
    "WCAG 2.1 AA", "Arabic RTL/LTR", "i18n", "System Design", "Full-Stack Architecture",
    "Frontend Architecture", "Relational Database Design", "Technical Decision-Making", "Code Reviews",
    "Mentorship", "CI/CD", "Git/GitHub", "Agile/Scrum",
]

missing = [skill for skill in skills if skill.casefold() not in normalised]
print("\nLITERAL SKILLS ABSENT FROM EXPERIENCE/PROJECTS")
for skill in missing:
    print(skill)

print("\nSUSPICIOUS CHARACTERS")
controls = [(index, ord(char)) for index, char in enumerate(text) if ord(char) < 32 and char not in "\n\t\r"]
print("replacement_character", "�" in text)
print("controls", controls)
