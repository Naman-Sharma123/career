export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type JobCategory =
  | 'Engineering & Tech'
  | 'Product & Design'
  | 'Growth & Marketing'
  | 'Operations & Finance'
  | 'AI & Data Science';

export type ExperienceLevel =
  | 'Entry Level (0-1 yr)'
  | 'Mid Level (2-4 yrs)'
  | 'Senior (5+ yrs)'
  | 'Lead / Staff';

export interface JobListing {
  id: string;
  title: string;
  company: string;
  companyInitials: string;
  logoColor: string;
  category: JobCategory;
  location: string;
  workMode: WorkMode;
  experience: ExperienceLevel;
  salary: string;
  salaryMin: number; // For filtering
  skills: string[];
  postedDate: string;
  postedAtIso?: string;
  applicants: number;
  featured?: boolean;
  urgentlyHiring?: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  sourceUrl?: string;
  resolvedUrl?: string;
  atsProvider?: string;
}

export interface InternshipListing {
  id: string;
  title: string;
  company: string;
  companyInitials: string;
  logoColor: string;
  category: JobCategory;
  location: string;
  workMode: WorkMode;
  duration: string; // e.g. '3 Months', '6 Months'
  stipend: string;
  stipendMin: number; // Monthly stipend in rupees
  eligibility: string; // e.g. 'Batch 2026/2027', 'Final Year / Freshers'
  skills: string[];
  postedDate: string;
  postedAtIso?: string;
  applicants: number;
  featured?: boolean;
  cohort: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
}

export const DYNAMIC_JOBS: JobListing[] = [
  {
    id: 'job-1',
    title: 'Senior Frontend Architect',
    company: 'Nimbus Labs',
    companyInitials: 'NL',
    logoColor: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    category: 'Engineering & Tech',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    experience: 'Senior (5+ yrs)',
    salary: '₹32,00,000 - ₹45,00,000 / yr',
    salaryMin: 3200000,
    skills: ['Next.js', 'React', 'TypeScript', 'Web Performance', 'Micro-Frontends'],
    postedDate: 'Today',
    applicants: 42,
    featured: true,
    urgentlyHiring: true,
    description:
      'Lead the next evolution of our core web architecture, building scalable design systems and real-time collaborative applications with sub-second performance.',
    responsibilities: [
      'Architect resilient frontend systems serving 5M+ monthly active enterprise users.',
      'Establish company-wide performance budgets and modern CI/CD visual regression suites.',
      'Mentor senior engineers and champion accessibility, semantic web standards, and headless components.',
    ],
    requirements: [
      '5+ years of production experience with TypeScript, React, and Next.js App Router.',
      'Deep understanding of browser rendering engines, memory profiling, and bundle optimization.',
      'Proven track record of maintaining high-adoption open source or internal design libraries.',
    ],
    perks: ['Comprehensive Health & Dental', 'Annual Home Office Stipend (₹1,50,000)', 'Stock Options (ESOPs)', 'Flexible Working Hours'],
  },
  {
    id: 'job-2',
    title: 'Staff Distributed Systems Engineer',
    company: 'Kettle Payments',
    companyInitials: 'KP',
    logoColor: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    category: 'Engineering & Tech',
    location: 'Remote, Global',
    workMode: 'Remote',
    experience: 'Lead / Staff',
    salary: '₹48,00,000 - ₹65,00,000 / yr',
    salaryMin: 4800000,
    skills: ['Go', 'PostgreSQL', 'Kafka', 'Distributed Systems', 'Kubernetes'],
    postedDate: '1 day ago',
    applicants: 19,
    featured: true,
    description:
      'Join our core infrastructure team to build ultra-low-latency transaction settlement pipelines handling billions of dollars in daily ledger flows.',
    responsibilities: [
      'Design fault-tolerant ledger engines with high availability (99.999% SLA).',
      'Optimize database write throughput using partitioning, read-replicas, and stream processing.',
      'Lead incident post-mortems and define architectural standards across distributed microservices.',
    ],
    requirements: [
      'Strong expertise in Go, distributed consensus protocols (Raft/Paxos), and event-driven architecture.',
      'Hands-on experience with multi-region database replication and high-throughput Kafka clusters.',
      'Excellent systems thinking and capacity planning capabilities.',
    ],
    perks: ['100% Remote Anywhere', 'Top-tier Health Insurance', 'Unlimited Paid Time Off', 'Generous Learning Budget'],
  },
  {
    id: 'job-3',
    title: 'AI / Machine Learning Engineer (LLM Applications)',
    company: 'Quanta Health',
    companyInitials: 'QH',
    logoColor: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    category: 'AI & Data Science',
    location: 'Hyderabad, India',
    workMode: 'Hybrid',
    experience: 'Mid Level (2-4 yrs)',
    salary: '₹24,00,000 - ₹34,00,000 / yr',
    salaryMin: 2400000,
    skills: ['Python', 'PyTorch', 'LangChain', 'Vector DBs', 'Fine-tuning'],
    postedDate: '2 days ago',
    applicants: 67,
    urgentlyHiring: true,
    description:
      'Develop intelligent diagnostic copilot systems and medical document intelligence pipelines leveraging frontier LLMs and retrieval-augmented generation.',
    responsibilities: [
      'Fine-tune domain-specific transformer models for clinical record comprehension and automated triage.',
      'Implement real-time RAG systems with dense embeddings and low-latency hybrid search.',
      'Benchmark hallucination guardrails and ethical safety parameters.',
    ],
    requirements: [
      'Production experience with PyTorch, Hugging Face transformers, and vector databases (Pinecone/Milvus).',
      'Solid foundations in linear algebra, probability, and modern retrieval techniques.',
      'Experience with Python async frameworks (FastAPI) and GPU deployment pipelines.',
    ],
    perks: ['Wellness & Medical Reimbursements', 'Quarterly Research Stipend', 'Modern MacBook Pro M3 Max Provided'],
  },
  {
    id: 'job-4',
    title: 'Lead Product Designer (Design Systems)',
    company: 'Sable Platforms',
    companyInitials: 'SP',
    logoColor: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    category: 'Product & Design',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    experience: 'Senior (5+ yrs)',
    salary: '₹28,00,000 - ₹38,00,000 / yr',
    salaryMin: 2800000,
    skills: ['Figma', 'Design Systems', 'Micro-interactions', 'Design Tokens', 'User Research'],
    postedDate: '3 days ago',
    applicants: 31,
    featured: true,
    description:
      'Own the cross-platform design token architecture and visual guidelines powering consumer fintech and merchant dashboard interfaces.',
    responsibilities: [
      'Craft state-of-the-art Figma component libraries with variables, autolayout, and accessibility compliance.',
      'Partner closely with frontend engineering to ensure pixel-perfect parity with code.',
      'Conduct user testing sessions to iterate on complex data visualization and workflow ergonomics.',
    ],
    requirements: [
      'Portfolio showcasing complex B2B SaaS or consumer design systems from scratch.',
      'Exceptional craft in typography, spatial layouts, motion transitions, and design tokens.',
      'Experience collaborating with engineers via Git or design-to-code workflows.',
    ],
    perks: ['Ergonomic Workspace Allowance', 'Annual Global Design Retreats', 'Flexible Hybrid Schedule'],
  },
  {
    id: 'job-5',
    title: 'Associate Product Manager',
    company: 'Verda Retail',
    companyInitials: 'VR',
    logoColor: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
    category: 'Product & Design',
    location: 'Gurugram, India',
    workMode: 'On-site',
    experience: 'Entry Level (0-1 yr)',
    salary: '₹14,00,000 - ₹18,00,000 / yr',
    salaryMin: 1400000,
    skills: ['Product Analytics', 'SQL', 'A/B Testing', 'Roadmapping', 'User Stories'],
    postedDate: 'Just now',
    applicants: 114,
    urgentlyHiring: true,
    description:
      'Drive checkout conversion optimization and post-purchase customer journeys for over 10 million quick-commerce deliveries every month.',
    responsibilities: [
      'Write clear PRDs, user stories, and acceptance criteria for engineering sprints.',
      'Analyze funnel drop-offs using Mixpanel, SQL, and Hotjar to propose rapid experiment hypotheses.',
      'Coordinate cross-functional releases between operations, marketing, and design teams.',
    ],
    requirements: [
      '0-2 years experience in product management, analytics, or high-growth tech startups.',
      'Demonstrated structured problem-solving, data fluency, and clear written communication.',
      'Bachelor’s or Master’s in Engineering, Business, or equivalent analytical degree.',
    ],
    perks: ['Free Gourmet Meals', 'Performance Bonuses', 'Mentorship from CPO'],
  },
  {
    id: 'job-6',
    title: 'Cloud DevOps & Platform Reliability Engineer',
    company: 'Arcline Infrastructure',
    companyInitials: 'AI',
    logoColor: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    category: 'Engineering & Tech',
    location: 'Pune, India',
    workMode: 'Hybrid',
    experience: 'Mid Level (2-4 yrs)',
    salary: '₹20,00,000 - ₹28,00,000 / yr',
    salaryMin: 2000000,
    skills: ['AWS', 'Terraform', 'Kubernetes', 'Prometheus', 'CI/CD Pipelines'],
    postedDate: '4 days ago',
    applicants: 38,
    description:
      'Automate cloud infrastructure across multi-region Kubernetes clusters and build developer platforms that cut deployment times to seconds.',
    responsibilities: [
      'Maintain Infrastructure-as-Code modules using Terraform and Terragrunt.',
      'Architect zero-downtime blue/green deployment strategies and automated rollback policies.',
      'Instrument distributed tracing, Prometheus alerting, and Grafana dashboards for 24/7 observability.',
    ],
    requirements: [
      'Solid experience with AWS/GCP, Docker, Kubernetes (EKS/GKE), and Linux internals.',
      'Proficiency in scripting with Bash, Python, or Go for operational automation.',
      'Familiarity with security compliance, IAM hardening, and secret management.',
    ],
    perks: ['Annual AWS Certification Grants', 'Hybrid Flexibility', 'Comprehensive Family Medical Cover'],
  },
  {
    id: 'job-7',
    title: 'Growth Marketing & User Acquisition Lead',
    company: 'Tessel Energy',
    companyInitials: 'TE',
    logoColor: 'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)',
    category: 'Growth & Marketing',
    location: 'Remote, India',
    workMode: 'Remote',
    experience: 'Mid Level (2-4 yrs)',
    salary: '₹18,00,000 - ₹26,00,000 / yr',
    salaryMin: 1800000,
    skills: ['Performance Marketing', 'SEO', 'Conversion Rate Optimization', 'Google Ads', 'HubSpot'],
    postedDate: '5 days ago',
    applicants: 52,
    description:
      'Spearhead multi-channel growth campaigns, driving organic and paid customer acquisition for next-generation clean-tech IoT energy solutions.',
    responsibilities: [
      'Scale monthly inbound leads across paid search, social, and organic high-intent content funnels.',
      'Manage acquisition budgets with a laser focus on Customer Acquisition Cost (CAC) and LTV.',
      'Partner with product teams to build viral referral loops and interactive energy savings calculators.',
    ],
    requirements: [
      '2+ years driving high-ROI growth in B2B SaaS or high-ticket consumer tech.',
      'Deep expertise in Google Ads, Meta Ads, GA4, and conversion attribution modeling.',
      'Strong copy-testing instincts and analytical mindset.',
    ],
    perks: ['Uncapped Performance Incentives', 'Remote Equipment Budget', 'Health & Wellness Cover'],
  },
  {
    id: 'job-8',
    title: 'Senior Financial Analyst & Corporate Strategy',
    company: 'Fernpath Capital',
    companyInitials: 'FC',
    logoColor: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    category: 'Operations & Finance',
    location: 'Mumbai, India',
    workMode: 'On-site',
    experience: 'Senior (5+ yrs)',
    salary: '₹30,00,000 - ₹42,00,000 / yr',
    salaryMin: 3000000,
    skills: ['Financial Modeling', 'DCF', 'M&A Due Diligence', 'PowerBI', 'Corporate Finance'],
    postedDate: '1 week ago',
    applicants: 24,
    description:
      'Advise leadership on capital allocation, venture investments, and financial planning across our portfolio of high-growth technology ventures.',
    responsibilities: [
      'Build dynamic financial forecasting models for board presentations and investor relations.',
      'Conduct unit economic deep-dives and identify gross margin expansion opportunities.',
      'Lead valuation analysis and due diligence for strategic partnership opportunities.',
    ],
    requirements: [
      'CA / CFA / MBA Finance with 4+ years in investment banking, corporate strategy, or PE/VC.',
      'Advanced financial modeling skills in Excel and automated reporting tools.',
      'Excellent executive communication and presentation capabilities.',
    ],
    perks: ['Lucrative Annual Discretionary Bonus', 'Premium Corporate Insurance', 'Executive Club Membership'],
  },
];

export const DYNAMIC_INTERNSHIPS: InternshipListing[] = [
  {
    id: 'intern-1',
    title: 'Software Engineering Intern (Frontend / Full-Stack)',
    company: 'Nimbus Labs',
    companyInitials: 'NL',
    logoColor: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    category: 'Engineering & Tech',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    duration: '6 Months (Jan - June 2026)',
    stipend: '₹45,000 / month',
    stipendMin: 45000,
    eligibility: 'Pre-final & Final Year Students (2026/2027 Grad)',
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Git'],
    postedDate: 'Today',
    applicants: 312,
    featured: true,
    cohort: 'Summer 2026 Fast-Track',
    description:
      'Work side-by-side with senior architects to build customer-facing user experiences, interactive dashboards, and design systems with direct PPO potential.',
    responsibilities: [
      'Ship clean, tested React components into production daily.',
      'Collaborate with designers to implement fluid micro-interactions and accessible UI patterns.',
      'Participate in agile sprints, code reviews, and technical design discussions.',
    ],
    requirements: [
      'Enrolled in B.Tech / B.E. / M.C.A. in Computer Science or related STEM disciplines.',
      'Hands-on experience building web projects with React, modern JavaScript/TypeScript, and APIs.',
      'Solid knowledge of Data Structures and Algorithms.',
    ],
    perks: ['Pre-Placement Offer (PPO) Conversion (₹18-24 LPA)', 'Daily Catered Lunch & Snacks', 'Mentorship Program'],
  },
  {
    id: 'intern-2',
    title: 'AI & Machine Learning Research Intern',
    company: 'Quanta Health',
    companyInitials: 'QH',
    logoColor: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    category: 'AI & Data Science',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    duration: '6 Months',
    stipend: '₹60,000 / month',
    stipendMin: 60000,
    eligibility: 'Final Year B.Tech / M.Tech / MS Students',
    skills: ['Python', 'PyTorch', 'Computer Vision', 'NLP', 'Vector Databases'],
    postedDate: '1 day ago',
    applicants: 198,
    featured: true,
    cohort: 'Clinical AI Cohort',
    description:
      'Conduct applied research in biomedical document processing, multimodal embeddings, and low-latency inference on proprietary clinical datasets.',
    responsibilities: [
      'Implement and benchmark novel transformer architectures from recent AI papers.',
      'Curate and clean multimodal medical imaging and text datasets.',
      'Publish research insights or present findings to our scientific advisory board.',
    ],
    requirements: [
      'Strong foundations in Machine Learning, Deep Learning, and Python libraries (NumPy, PyTorch, Pandas).',
      'Demonstrated research curiosity or coursework in Deep Learning / Natural Language Processing.',
      'Prior contributions to GitHub repositories or Kaggle competitions is a plus.',
    ],
    perks: ['High PPO conversion track', 'Compute budget on H100 clusters', 'Certificate of Research Excellence'],
  },
  {
    id: 'intern-3',
    title: 'Backend Engineering Intern (Go & Microservices)',
    company: 'Kettle Payments',
    companyInitials: 'KP',
    logoColor: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    category: 'Engineering & Tech',
    location: 'Remote, India',
    workMode: 'Remote',
    duration: '6 Months',
    stipend: '₹50,000 / month',
    stipendMin: 50000,
    eligibility: '2026 Batch Graduates',
    skills: ['Go', 'PostgreSQL', 'Docker', 'REST APIs', 'Unit Testing'],
    postedDate: '2 days ago',
    applicants: 245,
    cohort: 'Fintech Core 2026',
    description:
      'Gain hands-on experience building high-concurrency payment APIs, webhook dispatchers, and transactional database services.',
    responsibilities: [
      'Write modular, well-tested Go code for internal merchant services.',
      'Analyze database query execution plans and optimize slow SQL queries.',
      'Build end-to-end integration tests and monitor service uptime metrics.',
    ],
    requirements: [
      'Basic familiarity with Go, Java, or C++ and relational database concepts.',
      'Understanding of RESTful API principles and HTTP status protocols.',
      'Eager to learn distributed systems and financial ledger architecture.',
    ],
    perks: ['100% Remote Stipend Setup', 'Company Laptop Provided', 'Full-time Conversion Eligibility'],
  },
  {
    id: 'intern-4',
    title: 'Product Management Intern',
    company: 'Sable Platforms',
    companyInitials: 'SP',
    logoColor: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    category: 'Product & Design',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    duration: '3 Months (Summer Cohort)',
    stipend: '₹35,000 / month',
    stipendMin: 35000,
    eligibility: 'Open to All Branches (Penultimate / Final Year)',
    skills: ['User Stories', 'Figma Basics', 'Market Research', 'Jira', 'Data Analytics'],
    postedDate: '3 days ago',
    applicants: 182,
    cohort: 'Summer PM Fellow',
    description:
      'Collaborate with Product Managers and engineers to conduct customer discovery, scope features, and lead a complete product feature launch from 0 to 1.',
    responsibilities: [
      'Conduct 20+ customer interview sessions and synthesize actionable feedback matrices.',
      'Map product journeys and define telemetry events for mixpanel tracking.',
      'Present prototype demonstrations and launch retrospectives to company leadership.',
    ],
    requirements: [
      'Passionate about technology products, UX clarity, and consumer psychology.',
      'Excellent verbal and written communication with strong narrative skills.',
      'Self-driven mindset with proven leadership in campus clubs or past internships.',
    ],
    perks: ['1-on-1 Mentorship from Product Directors', 'Stipend + Completion Bonus', 'PPO Consideration'],
  },
  {
    id: 'intern-5',
    title: 'UI/UX & Product Design Intern',
    company: 'Fernpath',
    companyInitials: 'FP',
    logoColor: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    category: 'Product & Design',
    location: 'Remote, Global',
    workMode: 'Remote',
    duration: '4 Months',
    stipend: '₹35,000 / month',
    stipendMin: 35000,
    eligibility: 'Design & Engineering Students / Self-taught Designers',
    skills: ['Figma', 'Wireframing', 'Visual Design', 'Interaction Design', 'Prototyping'],
    postedDate: '4 days ago',
    applicants: 154,
    cohort: 'Design Guild 2026',
    description:
      'Craft beautiful mobile and web interfaces, conduct usability benchmarks, and build delightful micro-animations for our next-gen creator platform.',
    responsibilities: [
      'Design clean UI layouts, icon assets, and interactive component states in Figma.',
      'Participate in weekly design critiques and learn industry-standard design system practices.',
      'Build clickable prototypes to test user flows with prospective users.',
    ],
    requirements: [
      'Portfolio showcasing 2-3 thoughtful UI/UX case studies or visual prototypes.',
      'Solid command of Figma (auto-layout, components, styles).',
      'Eye for detail, modern typography, whitespace, and accessibility.',
    ],
    perks: ['Figma Professional License Provided', 'Work with Global Design Leads', 'Flexible Hours'],
  },
  {
    id: 'intern-6',
    title: 'Growth Marketing & Community Intern',
    company: 'Tessel Energy',
    companyInitials: 'TE',
    logoColor: 'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)',
    category: 'Growth & Marketing',
    location: 'Remote, India',
    workMode: 'Remote',
    duration: '3 Months',
    stipend: '₹25,000 / month',
    stipendMin: 25000,
    eligibility: 'All College Students',
    skills: ['Social Media', 'Content Creation', 'Canva', 'Community Management', 'Copywriting'],
    postedDate: '5 days ago',
    applicants: 98,
    cohort: 'Brand Advocates 2026',
    description:
      'Manage community channels, write engaging tech narratives, and plan campus ambassador initiatives for sustainable technology.',
    responsibilities: [
      'Create high-engagement LinkedIn & Twitter threads explaining clean energy tech.',
      'Engage with university student clubs and organize monthly virtual demo days.',
      'Track viral reach, signups, and community feedback metrics.',
    ],
    requirements: [
      'Active social media presence with strong copywriting and storytelling flair.',
      'Basic graphic design skills (Canva, Figma) or video editing is an advantage.',
      'High enthusiasm and curiosity for green technology and software.',
    ],
    perks: ['Letter of Recommendation & PPO', 'Monthly Performance Gift Hampers', 'Remote Freedom'],
  },
];

export function getJobById(id: string): JobListing | undefined {
  return DYNAMIC_JOBS.find((j) => j.id === id);
}

export function getInternshipById(id: string): InternshipListing | undefined {
  return DYNAMIC_INTERNSHIPS.find((i) => i.id === id);
}
