import type { ResumeData, ResumeTemplateId, UserProfile } from './career-types';

export interface ResumeTemplateMeta {
  id: ResumeTemplateId;
  name: string;
  tagline: string;
  bestFor: string;
  atsScore: string;
  comingSoon: boolean;
  accent: string;
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'minimal-exec',
    name: 'Minimal Executive',
    tagline: 'Single-column classic layout trusted by FAANG & finance ATS parsers.',
    bestFor: 'Software, Finance, Consulting',
    atsScore: '99% ATS',
    comingSoon: false,
    accent: '#171B18',
  },
  {
    id: 'modern-tech',
    name: 'Modern Technical',
    tagline: 'Crisp bold header, lime rule accent, and scannable skill chip grid.',
    bestFor: 'Full-Stack, Product, Startups',
    atsScore: '97% ATS',
    comingSoon: false,
    accent: '#65A30D',
  },
  {
    id: 'editorial-clean',
    name: 'Editorial Clean',
    tagline: 'Newsreader serif hierarchy with balanced whitespace and quiet confidence.',
    bestFor: 'Design, PM, Strategy, Research',
    atsScore: '96% ATS',
    comingSoon: false,
    accent: '#3F4A40',
  },
  {
    id: 'creative-folio',
    name: 'Creative Portfolio',
    tagline: 'Two-column visual showcase with case-study callouts and color sidebar.',
    bestFor: 'Brand, UI/UX, Motion',
    atsScore: 'Coming Soon',
    comingSoon: true,
    accent: '#9CA3AF',
  },
  {
    id: 'academic-cv',
    name: 'Academic CV',
    tagline: 'Multi-page research format with publications, grants, and teaching blocks.',
    bestFor: 'PhD, ML Research, Academia',
    atsScore: 'Coming Soon',
    comingSoon: true,
    accent: '#9CA3AF',
  },
];

export function profileToResumeData(profile: UserProfile): ResumeData {
  return {
    fullName: profile.fullName || 'Your Name',
    headline: profile.headline || profile.objective?.targetRole || 'Software Engineer',
    email: profile.email || 'email@example.com',
    phone: profile.phone || '+91 00000 00000',
    location: profile.location || 'Remote',
    linkedinUrl: profile.linkedinUrl || '',
    githubUrl: profile.githubUrl || '',
    portfolioUrl: profile.portfolioUrl || '',
    summary:
      profile.bio ||
      'Results-driven engineer with hands-on experience designing scalable web applications, REST APIs, and cloud-ready systems.',
    skills: profile.skills.length > 0 ? [...profile.skills] : ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    education: profile.education.length > 0 ? [...profile.education] : [],
    experience: profile.experience.length > 0 ? [...profile.experience] : [],
    projects: profile.projects.length > 0 ? [...profile.projects] : [],
  };
}

export function resumeDataToPlainText(data: ResumeData): string {
  const parts: string[] = [];
  parts.push(data.fullName);
  parts.push([data.headline, data.location].filter(Boolean).join(' | '));
  parts.push(
    [data.email, data.phone, data.linkedinUrl, data.githubUrl, data.portfolioUrl]
      .filter(Boolean)
      .join(' | ')
  );

  if (data.summary) {
    parts.push('\nSUMMARY\n' + data.summary);
  }

  if (data.skills.length > 0) {
    parts.push('\nSKILLS\n' + data.skills.join(', '));
  }

  if (data.experience.length > 0) {
    parts.push('\nEXPERIENCE');
    for (const exp of data.experience) {
      parts.push(`${exp.role} — ${exp.company} (${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}) | ${exp.location || exp.workMode}`);
      if (exp.summary) parts.push(exp.summary);
      for (const h of exp.highlights.filter(Boolean)) {
        parts.push(`• ${h}`);
      }
    }
  }

  if (data.projects.length > 0) {
    parts.push('\nPROJECTS');
    for (const p of data.projects) {
      parts.push(`${p.name}${p.techStack ? ` | ${p.techStack}` : ''}${p.date ? ` (${p.date})` : ''}`);
      if (p.summary) parts.push(p.summary);
      for (const h of p.highlights.filter(Boolean)) {
        parts.push(`• ${h}`);
      }
    }
  }

  if (data.education.length > 0) {
    parts.push('\nEDUCATION');
    for (const ed of data.education) {
      parts.push(`${ed.degree} in ${ed.field} — ${ed.institution} (${ed.startYear} – ${ed.endYear})${ed.gpa ? ` | GPA: ${ed.gpa}` : ''}`);
    }
  }

  return parts.join('\n').trim();
}

function escTex(input: string): string {
  return (input || '')
    .replace(/\\/g, '\\textbackslash ')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_');
}

export function profileToLatex(profile: UserProfile): string {
  const data = profileToResumeData(profile);
  const contactItems = [
    data.phone ? escTex(data.phone) : null,
    data.email ? `\\href{mailto:${data.email}}{${escTex(data.email)}}` : null,
    data.linkedinUrl ? `\\href{${data.linkedinUrl}}{LinkedIn}` : null,
    data.githubUrl ? `\\href{${data.githubUrl}}{GitHub}` : null,
    data.portfolioUrl ? `\\href{${data.portfolioUrl}}{Portfolio}` : null,
  ].filter(Boolean);

  const eduBlock = data.education.length
    ? data.education
        .map(
          (ed) =>
            `  \\resumeSubheading\n    {${escTex(ed.institution)}}{${escTex(ed.location || '')}}\n    {${escTex(ed.degree)} in ${escTex(ed.field)}${ed.gpa ? ` -- GPA: ${escTex(ed.gpa)}` : ''}}{${escTex(ed.startYear)} -- ${escTex(ed.endYear)}}`
        )
        .join('\n')
    : `  \\resumeSubheading\n    {University Name}{City, Country}\n    {B.Tech in Computer Science -- GPA: 8.8/10}{2020 -- 2024}`;

  const expBlock = data.experience.length
    ? data.experience
        .map((exp) => {
          const bullets = (exp.highlights.length ? exp.highlights : [exp.summary])
            .filter(Boolean)
            .map((h) => `      \\resumeItem{${escTex(h)}}`)
            .join('\n');
          return `  \\resumeSubheading\n    {${escTex(exp.role)}}{${escTex(exp.startDate)} -- ${escTex(exp.current ? 'Present' : exp.endDate)}}\n    {${escTex(exp.company)}}{${escTex(exp.location || exp.workMode)}}\n    \\begin{itemize}\n${bullets}\n    \\end{itemize}`;
        })
        .join('\n\n')
    : `  \\resumeSubheading\n    {Software Engineer}{Jun 2024 -- Present}\n    {Company Name}{Remote}\n    \\begin{itemize}\n      \\resumeItem{Built and shipped full-stack features using TypeScript, React, and PostgreSQL.}\n      \\resumeItem{Reduced API p95 latency by 35\\% through query optimization and caching.}\n    \\end{itemize}`;

  const projBlock = data.projects.length
    ? data.projects
        .map((p) => {
          const bullets = (p.highlights.length ? p.highlights : [p.summary])
            .filter(Boolean)
            .map((h) => `      \\resumeItem{${escTex(h)}}`)
            .join('\n');
          return `  \\resumeProjectHeading\n    {\\textbf{${escTex(p.name)}} $|$ \\emph{${escTex(p.techStack)}}}{${escTex(p.date || '')}}\n    \\begin{itemize}\n${bullets}\n    \\end{itemize}`;
        })
        .join('\n\n')
    : `  \\resumeProjectHeading\n    {\\textbf{Career Discovery Platform} $|$ \\emph{Next.js, TypeScript, Prisma, PostgreSQL}}{2026}\n    \\begin{itemize}\n      \\resumeItem{Engineered a full-stack job board with real-time ATS matching and LaTeX resume compilation.}\n    \\end{itemize}`;

  return `% Skye Careers — Overleaf-Compatible LaTeX Resume Template
% Edit freely on the left and press Compile (or Ctrl+Enter) to refresh preview.

\\documentclass[letterpaper,10.5pt]{article}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}

\\begin{document}

\\begin{center}
  {\\Huge \\textbf{\\scshape ${escTex(data.fullName)}}} \\\\
  \\small ${escTex(data.headline)}${data.location ? ` $|$ ${escTex(data.location)}` : ''} \\\\
  \\small ${contactItems.join(' $|$ ')}
\\end{center}

\\section{Summary}
${escTex(data.summary)}

\\section{Education}
${eduBlock}

\\section{Experience}
${expBlock}

\\section{Projects}
${projBlock}

\\section{Technical Skills}
\\textbf{Core Stack:} ${escTex(data.skills.join(', '))}

\\end{document}
`;
}

export const LATEX_SNIPPETS = [
  {
    label: '+ Section',
    code: '\n\\section{Certifications}\n\\begin{itemize}\n  \\resumeItem{AWS Certified Solutions Architect (2026)}\n\\end{itemize}\n',
  },
  {
    label: '+ Experience',
    code: '\n\\resumeSubheading\n  {Role Title}{Jan 2025 -- Present}\n  {Company Name}{Remote}\n  \\begin{itemize}\n    \\resumeItem{Delivered measurable impact (e.g., improved conversion by 24\\%).}\n  \\end{itemize}\n',
  },
  {
    label: '+ Project',
    code: '\n\\resumeProjectHeading\n  {\\textbf{Project Name} $|$ \\emph{React, Node.js, PostgreSQL}}{2026}\n  \\begin{itemize}\n    \\resumeItem{Architected and launched end-to-end feature serving 10k+ users.}\n  \\end{itemize}\n',
  },
  {
    label: '+ Bullet',
    code: '\n  \\resumeItem{Optimized database query latency by 40\\% across high-traffic endpoints.}\n',
  },
  {
    label: '+ Link',
    code: '\\href{https://example.com}{Link Text}',
  },
];
