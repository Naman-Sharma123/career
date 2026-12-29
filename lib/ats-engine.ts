import type {
  AtsReport,
  AtsMetric,
  AtsSectionCheck,
  UserProfile,
  ProfileMatchBreakdown,
} from './career-types';

const KNOWN_SKILLS = [
  'javascript', 'typescript', 'react', 'next.js', 'nextjs', 'vue', 'angular', 'svelte',
  'node.js', 'nodejs', 'express', 'python', 'django', 'flask', 'fastapi', 'java',
  'spring', 'go', 'golang', 'rust', 'c++', 'c#', '.net', 'ruby', 'rails', 'php', 'laravel',
  'sql', 'postgresql', 'postgres', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'prisma',
  'graphql', 'rest', 'grpc', 'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform',
  'ci/cd', 'github actions', 'jenkins', 'linux', 'git', 'tailwind', 'css', 'html', 'sass',
  'figma', 'ui/ux', 'wireframing', 'prototyping', 'design systems', 'analytics',
  'machine learning', 'deep learning', 'nlp', 'llm', 'pytorch', 'tensorflow', 'scikit-learn',
  'pandas', 'numpy', 'spark', 'kafka', 'airflow', 'dbt', 'snowflake', 'bigquery',
  'testing', 'jest', 'cypress', 'playwright', 'agile', 'scrum', 'jira', 'product management',
  'seo', 'copywriting', 'marketing', 'sales', 'crm', 'hubspot', 'salesforce', 'finance',
  'excel', 'tableau', 'power bi', 'microservices', 'distributed systems', 'system design',
  'serverless', 'vercel', 'cloudflare', 'stripe', 'oauth', 'jwt', 'security', 'accessibility',
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'our', 'will', 'are', 'that', 'this', 'from',
  'have', 'has', 'had', 'not', 'but', 'all', 'can', 'who', 'what', 'when', 'where', 'how',
  'why', 'into', 'about', 'more', 'other', 'some', 'such', 'than', 'then', 'them', 'they',
  'their', 'there', 'these', 'those', 'was', 'were', 'been', 'being', 'also', 'very',
  'well', 'must', 'should', 'could', 'would', 'work', 'working', 'team', 'teams', 'role',
  'position', 'experience', 'years', 'year', 'strong', 'ability', 'skills', 'required',
  'preferred', 'including', 'using', 'used', 'across', 'help', 'build', 'building', 'good',
  'great', 'best', 'high', 'new', 'like', 'make', 'making', 'take', 'need', 'needs', 'looking',
  'candidate', 'company', 'opportunity', 'join', 'benefits', 'salary', 'full', 'time', 'part',
  'remote', 'hybrid', 'onsite', 'location', 'equal', 'employer', 'applicants', 'without',
]);

const ACTION_VERBS = [
  'built', 'led', 'designed', 'architected', 'implemented', 'launched', 'shipped', 'reduced',
  'increased', 'improved', 'optimized', 'automated', 'created', 'developed', 'delivered',
  'scaled', 'migrated', 'owned', 'mentored', 'spearheaded', 'engineered', 'streamlined',
  'accelerated', 'managed', 'drove', 'collaborated', 'deployed', 'integrated', 'refactored',
  'resolved', 'analyzed', 'established', 'transformed', 'achieved', 'generated', 'boosted',
];

export function extractKeywordsFromText(text: string, maxKeywords = 24): string[] {
  const lower = (text || '').toLowerCase();
  const found: string[] = [];

  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (re.test(lower)) {
      found.push(skill);
    }
  }

  // Fill remaining slots with frequent meaningful technical/domain words
  if (found.length < maxKeywords) {
    const counts = new Map<string, number>();
    const tokens = lower.match(/[a-z][a-z0-9+#.-]{2,}/g) || [];
    for (const t of tokens) {
      const clean = t.replace(/^[.-]+|[.-]+$/g, '');
      if (clean.length < 3 || STOP_WORDS.has(clean) || found.includes(clean)) continue;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .map(([w]) => w);
    for (const w of sorted) {
      if (found.length >= maxKeywords) break;
      found.push(w);
    }
  }

  return found.slice(0, maxKeywords);
}

export function formatKeywordLabel(kw: string): string {
  const special: Record<string, string> = {
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    'next.js': 'Next.js',
    nextjs: 'Next.js',
    'node.js': 'Node.js',
    nodejs: 'Node.js',
    postgresql: 'PostgreSQL',
    mysql: 'MySQL',
    mongodb: 'MongoDB',
    graphql: 'GraphQL',
    rest: 'REST APIs',
    grpc: 'gRPC',
    aws: 'AWS',
    gcp: 'GCP',
    'ci/cd': 'CI/CD',
    css: 'CSS',
    html: 'HTML',
    sql: 'SQL',
    nlp: 'NLP',
    llm: 'LLM',
    seo: 'SEO',
    crm: 'CRM',
    jwt: 'JWT',
    oauth: 'OAuth',
    'ui/ux': 'UI/UX',
    'c++': 'C++',
    'c#': 'C#',
    '.net': '.NET',
    php: 'PHP',
  };
  if (special[kw]) return special[kw];
  return kw.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function analyzeResumeAgainstJob(
  resumeText: string,
  jobDescription = '',
  targetTitle = ''
): AtsReport {
  const cleanResume = (resumeText || '').trim();
  const resumeLower = cleanResume.toLowerCase();
  const combinedTarget = `${targetTitle}\n${jobDescription}`.trim();

  const words = cleanResume.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const bulletCount = (cleanResume.match(/^\s*(?:[-•*▪]|\d+\.)\s+/gm) || []).length;
  const quantifiedCount = (
    cleanResume.match(/\b\d+(?:\.\d+)?%|\$\d+[\d,kmb]*|₹\d+[\d,l]*|\b\d+\+\s*(?:users|clients|ms|x|projects|engineers|requests|apis)|\b\d+x\b/gi) ||
    []
  ).length;

  const verbHits = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, 'i').test(resumeLower)
  );
  const actionVerbCount = verbHits.length;

  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(cleanResume);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{3,5}/.test(cleanResume);
  const hasLink = /(?:https?:\/\/|linkedin\.com|github\.com|portfolio|\.dev\b|\.io\b)/i.test(cleanResume);

  // Sections check
  const sectionDefs: { name: string; re: RegExp; note: string }[] = [
    {
      name: 'Contact Information',
      re: /(?:@|linkedin\.com|github\.com)/i,
      note: hasEmail && hasPhone ? 'Email and phone detected' : 'Add both email and phone number',
    },
    {
      name: 'Summary / Objective',
      re: /\b(?:summary|objective|about|profile)\b/i,
      note: 'Tailor a 2–3 line summary to the role',
    },
    {
      name: 'Experience',
      re: /\b(?:experience|employment|work history|career|intern)\b/i,
      note: 'Include role, company, dates, and impact bullets',
    },
    {
      name: 'Education',
      re: /\b(?:education|university|college|b\.?tech|bachelor|master|m\.?s\.?|b\.?s\.?|degree|gpa)\b/i,
      note: 'List degree, institution, and graduation year',
    },
    {
      name: 'Skills',
      re: /\b(?:skills|technologies|tech stack|tools|competencies|languages)\b/i,
      note: 'Mirror the exact stack names from the JD',
    },
    {
      name: 'Projects',
      re: /\b(?:projects|selected work|portfolio|open source)\b/i,
      note: 'Projects boost match rate for early-career roles',
    },
  ];

  const sections: AtsSectionCheck[] = sectionDefs.map((s) => ({
    name: s.name,
    present: s.name === 'Contact Information' ? hasEmail || hasLink : s.re.test(cleanResume),
    note: s.note,
  }));

  const sectionsPresent = sections.filter((s) => s.present).length;
  const sectionScore = Math.round((sectionsPresent / sections.length) * 100);

  // Keyword matching
  const targetKeywords = combinedTarget
    ? extractKeywordsFromText(combinedTarget, 22)
    : extractKeywordsFromText(
        'typescript react next.js node.js postgresql rest api docker git agile testing system design',
        12
      );

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of targetKeywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (re.test(resumeLower)) {
      matchedKeywords.push(formatKeywordLabel(kw));
    } else {
      missingKeywords.push(formatKeywordLabel(kw));
    }
  }

  const keywordScore =
    targetKeywords.length > 0
      ? Math.round((matchedKeywords.length / targetKeywords.length) * 100)
      : 50;

  // Title alignment
  let titleScore = 70;
  if (targetTitle.trim()) {
    const titleTokens = targetTitle
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
    if (titleTokens.length > 0) {
      const hits = titleTokens.filter((t) => resumeLower.includes(t)).length;
      titleScore = Math.min(100, Math.round((hits / titleTokens.length) * 100));
    }
  }

  // Impact & action verbs
  const impactScore = Math.min(
    100,
    Math.round(
      Math.min(actionVerbCount / 6, 1) * 55 + Math.min(quantifiedCount / 4, 1) * 45
    )
  );

  // Formatting & hygiene
  const lengthScore =
    wordCount >= 220 && wordCount <= 900 ? 100 : wordCount >= 120 ? 72 : wordCount > 0 ? 40 : 0;
  const contactScore = (hasEmail ? 40 : 0) + (hasPhone ? 30 : 0) + (hasLink ? 30 : 0);
  const bulletScore = bulletCount >= 4 ? 100 : bulletCount >= 1 ? 65 : 25;
  const formatScore = Math.round(lengthScore * 0.4 + contactScore * 0.35 + bulletScore * 0.25);

  const overallScore =
    wordCount === 0
      ? 0
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(
              keywordScore * 0.38 +
                impactScore * 0.2 +
                sectionScore * 0.16 +
                formatScore * 0.14 +
                titleScore * 0.12
            )
          )
        );

  const grade: AtsReport['grade'] =
    overallScore >= 82
      ? 'Excellent'
      : overallScore >= 66
      ? 'Strong'
      : overallScore >= 45
      ? 'Needs Tuning'
      : 'Low Match';

  const metrics: AtsMetric[] = [
    {
      id: 'keywords',
      label: 'Keywords',
      score: keywordScore,
      tone: keywordScore >= 65 ? 'good' : 'warn',
      detail: `${matchedKeywords.length}/${targetKeywords.length} target keywords matched`,
    },
    {
      id: 'impact',
      label: 'Impact',
      score: impactScore,
      tone: impactScore >= 65 ? 'good' : 'warn',
      detail: `${quantifiedCount} metrics, ${actionVerbCount} action verbs`,
    },
    {
      id: 'sections',
      label: 'Structure',
      score: sectionScore,
      tone: sectionScore >= 75 ? 'good' : 'warn',
      detail: `${sectionsPresent}/${sections.length} core sections found`,
    },
    {
      id: 'format',
      label: 'Format',
      score: formatScore,
      tone: formatScore >= 70 ? 'good' : 'warn',
      detail: `${wordCount} words, ${bulletCount} bullets`,
    },
    {
      id: 'alignment',
      label: 'Role Fit',
      score: titleScore,
      tone: titleScore >= 65 ? 'good' : 'warn',
      detail: targetTitle ? `Aligned to "${targetTitle}"` : 'Add a target job title',
    },
  ];

  const recommendations: string[] = [];
  if (missingKeywords.length > 0) {
    recommendations.push(
      `Weave in high-priority missing keywords: ${missingKeywords.slice(0, 6).join(', ')}.`
    );
  }
  if (quantifiedCount < 3) {
    recommendations.push(
      'Quantify at least 3 achievements with percentages, latency, revenue, or user scale (e.g., "cut load time by 38%").'
    );
  }
  if (actionVerbCount < 5) {
    recommendations.push(
      'Start bullets with stronger action verbs like "Architected", "Shipped", "Optimized", or "Reduced".'
    );
  }
  if (!hasEmail || !hasPhone) {
    recommendations.push('Include both a reachable email address and phone number in your header.');
  }
  if (wordCount > 0 && wordCount < 220) {
    recommendations.push(
      'Your resume text looks brief. Add concrete project outcomes and role scope to reach ~350–650 words.'
    );
  }
  if (wordCount > 950) {
    recommendations.push(
      'Consider tightening older roles to stay concise and scannable (1 page for <5 years experience).'
    );
  }
  const missingSections = sections.filter((s) => !s.present).map((s) => s.name);
  if (missingSections.length > 0) {
    recommendations.push(`Add missing section(s): ${missingSections.join(', ')}.`);
  }
  if (recommendations.length === 0) {
    recommendations.push('Strong ATS readiness! Double-check final formatting and submit with a tailored note.');
  }

  return {
    overallScore,
    grade,
    metrics,
    matchedKeywords,
    missingKeywords,
    sections,
    recommendations,
    stats: {
      wordCount,
      bulletCount,
      quantifiedCount,
      actionVerbCount,
      hasEmail,
      hasPhone,
      hasLink,
    },
  };
}

export function computeQuickJobMatch(
  profile: UserProfile | null | undefined,
  job: { title?: string; skills?: string[]; description?: string; location?: string; workMode?: string }
): { score: number; matched: string[]; missing: string[] } {
  if (!profile || (profile.skills.length === 0 && profile.experience.length === 0)) {
    return { score: 62, matched: [], missing: (job.skills || []).slice(0, 4) };
  }

  const profileCorpus = [
    profile.headline,
    profile.bio,
    profile.objective?.targetRole,
    ...profile.skills,
    ...profile.experience.map((e) => `${e.role} ${e.summary} ${e.highlights.join(' ')}`),
    ...profile.projects.map((p) => `${p.name} ${p.techStack} ${p.summary}`),
  ]
    .join(' ')
    .toLowerCase();

  const jobSkills = (job.skills && job.skills.length > 0
    ? job.skills
    : extractKeywordsFromText(`${job.title || ''} ${job.description || ''}`, 10)
  ).slice(0, 10);

  const matched: string[] = [];
  const missing: string[] = [];
  for (const s of jobSkills) {
    const clean = s.toLowerCase().trim();
    if (!clean) continue;
    if (profileCorpus.includes(clean)) matched.push(s);
    else missing.push(s);
  }

  const skillRatio = jobSkills.length > 0 ? matched.length / jobSkills.length : 0.6;
  const titleWords = (job.title || '').toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const titleHit = titleWords.some((w) =>
    `${profile.headline} ${profile.objective?.targetRole}`.toLowerCase().includes(w)
  )
    ? 1
    : 0.45;
  const modeBonus =
    profile.objective?.workMode === 'Any' ||
    (job.workMode || '').toLowerCase() === (profile.objective?.workMode || '').toLowerCase()
      ? 1
      : 0.7;

  const score = Math.min(98, Math.max(42, Math.round((skillRatio * 0.6 + titleHit * 0.25 + modeBonus * 0.15) * 100)));
  return { score, matched: matched.slice(0, 5), missing: missing.slice(0, 5) };
}

export function computeProfileMatchBreakdown(
  profile: UserProfile,
  resumeCount: number,
  applicationCount: number,
  hasRunAts = false,
  hasVisitedDiscover = false
): ProfileMatchBreakdown {
  // 1. Personal Information (0% → 100%, truly dynamic per field!)
  const personalScore =
    (profile.fullName?.trim() ? 15 : 0) +
    (profile.headline?.trim() ? 15 : 0) +
    (profile.email?.trim() ? 15 : 0) +
    (profile.phone?.trim() ? 15 : 0) +
    (profile.location?.trim() ? 15 : 0) +
    (profile.bio?.trim() ? 15 : 0) +
    (profile.linkedinUrl?.trim() || profile.githubUrl?.trim() || profile.portfolioUrl?.trim() ? 10 : 0);

  // 2. Education (0% → 100%)
  let eduScore = 0;
  if (profile.education.length > 0) {
    const first = profile.education[0];
    eduScore = Math.min(
      100,
      (first.institution?.trim() ? 25 : 0) +
        (first.degree?.trim() ? 25 : 0) +
        (first.field?.trim() ? 20 : 0) +
        (first.startYear?.trim() || first.endYear?.trim() ? 15 : 0) +
        (first.gpa?.trim() ? 15 : 0)
    );
  }

  // 3. Experience & Projects (0% → 100%)
  let expScore = 0;
  if (profile.experience.length > 0) {
    const filledExp = profile.experience.filter((e) => e.role?.trim() || e.company?.trim()).length;
    const hasDetails = profile.experience.some((e) => e.summary?.trim() || e.highlights?.length > 0);
    expScore = Math.min(100, filledExp >= 2 ? (hasDetails ? 100 : 80) : filledExp === 1 ? (hasDetails ? 70 : 45) : 15);
  }
  if (profile.projects.length > 0) {
    expScore = Math.min(100, expScore + (expScore === 0 ? 45 : 20));
  }

  // 4. Job Objective (0% → 100%)
  const objScore =
    (profile.objective?.targetRole?.trim() ? 35 : 0) +
    (profile.objective?.expectedSalary?.trim() ? 25 : 0) +
    (profile.objective?.workMode?.trim() ? 20 : 0) +
    (profile.objective?.preferredLocations?.length ? 20 : 0);

  // 5. Skills (0% → 100%, 10+ skills = 100%)
  const skillsScore = Math.min(100, Math.round((profile.skills.filter((s) => s.trim()).length / 10) * 100));

  // 6. Resume Vault (0% → 100%)
  const resumeScore = resumeCount >= 2 ? 100 : resumeCount === 1 ? 75 : 0;

  const overall = Math.round(
    personalScore * 0.25 +
      eduScore * 0.15 +
      expScore * 0.2 +
      objScore * 0.15 +
      skillsScore * 0.15 +
      resumeScore * 0.1
  );

  return {
    overall,
    bars: [
      {
        label: 'Personal Info',
        score: personalScore,
        tone: personalScore >= 70 ? 'good' : 'warn',
        hint: personalScore === 100 ? 'All details added' : 'Fill name, headline, bio & links',
      },
      {
        label: 'Education',
        score: eduScore,
        tone: eduScore >= 70 ? 'good' : 'warn',
        hint: profile.education.length ? `${profile.education.length} degree added` : 'Add your degree',
      },
      {
        label: 'Experience',
        score: expScore,
        tone: expScore >= 70 ? 'good' : 'warn',
        hint: profile.experience.length ? `${profile.experience.length} roles listed` : 'Add work or project history',
      },
      {
        label: 'Job Target',
        score: objScore,
        tone: objScore >= 70 ? 'good' : 'warn',
        hint: profile.objective?.targetRole || 'Set target role & salary',
      },
      {
        label: 'Skills',
        score: skillsScore,
        tone: skillsScore >= 70 ? 'good' : 'warn',
        hint: `${profile.skills.length} skills tagged`,
      },
      {
        label: 'Resume Vault',
        score: resumeScore,
        tone: resumeScore >= 70 ? 'good' : 'warn',
        hint: resumeCount ? `${resumeCount} stored resume${resumeCount > 1 ? 's' : ''}` : 'Upload or create a resume',
      },
    ],
    completedSteps: {
      profile: Boolean(profile.fullName && (profile.skills.length >= 3 || profile.experience.length > 0)),
      resume: resumeCount > 0,
      ats: hasRunAts,
      discover: hasVisitedDiscover,
      applied: applicationCount > 0,
    },
  };
}
