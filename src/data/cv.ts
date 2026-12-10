// Experience, education, honors and skills for the About page.
// Newest first. `link` points to a case study on this site, when there is one.

export interface Role {
  role: string;
  org: string;
  period: string;
  place: string;
  points: string[];
  link?: string;
}

export const experience: Role[] = [
  {
    role: 'Co-founder and infrastructure lead',
    org: 'EvalCI',
    period: '2026 – present',
    place: 'A statistical significance layer for LLM evaluations',
    points: [
      'Co-developing the statistical verification engine with Bhone Myint Myat (University of Chicago): bootstrap confidence intervals, paired McNemar tests and cluster-robust standard errors for correlated benchmark items.',
      'Integrating automated significance gates into GitHub Actions, so noisy single-seed regressions halt before release.',
    ],
    link: '/work/evalci/',
  },
  {
    role: 'Community tech lead and CBL instructor',
    org: 'Goucher College',
    period: '2025 – 2026',
    place: 'Towson, Maryland',
    points: [
      'Provided administrator-level systems and infrastructure support for campus safety and security operations.',
      'Taught mathematics and science to local middle-school students through Community-Based Learning.',
    ],
  },
  {
    role: 'Team lead and researcher',
    org: 'CERN Beamline for Schools',
    period: 'Sep 2023 – May 2024',
    place: 'Maastricht, Netherlands',
    points: [
      'Led a six-person international team across the Netherlands, India, Egypt and Uganda; won one of only two Netherlands places in CERN’s global competition.',
      'Designed a multi-wire proportional chamber for particle detection, and wrote the 20-page technical proposal and the safety interlock and fail-safe validation protocols.',
    ],
    link: '/work/cern-mwpc/',
  },
  {
    role: 'Founder and coach',
    org: 'STEM X and the Basudeb Orphanage computer lab',
    period: 'Sep 2022 – May 2024',
    place: 'UWC Maastricht, Netherlands, and Bangladesh',
    points: [
      'Founded UWC Maastricht’s first official STEM club (30+ members across three sub-clubs) and coached a junior student to the Dutch Physics Olympiad finals.',
      'Won a €1,000 Student Initiative Fund grant to build a computer lab serving 300+ students at the Basudeb Orphanage, and taught its first computing classes.',
    ],
  },
  {
    role: 'Young researcher and team lead',
    org: 'New York Academy of Sciences, Global STEM Alliance',
    period: 'Sep 2021 – Jun 2022',
    place: 'Remote',
    points: [
      'Stepped in mid-project to lead five researchers in five countries working on diagnostics for marine ecosystem and coral-reef restoration.',
    ],
  },
];

export interface School {
  name: string;
  place: string;
  award: string;
  period?: string;
  detail?: string;
}

export const education: School[] = [
  {
    name: 'Goucher College',
    place: 'Towson, Maryland',
    award: 'B.A. coursework in physics, engineering science and computer science',
    detail:
      'Davis-UWC Scholar. Coursework: Lagrangian mechanics, ordinary differential equations, numerical methods, electric circuits, computer science.',
  },
  {
    name: 'United World College (UWC) Maastricht',
    place: 'Maastricht, Netherlands',
    award: 'International Baccalaureate (IB) Diploma',
    period: 'May 2024',
  },
];

export interface Honor {
  title: string;
  detail: string;
}

export const honors: Honor[] = [
  { title: 'Davis-UWC Dare to Dream Scholar', detail: 'Top scorer in Bangladesh’s national selection' },
  { title: 'CERN Beamline for Schools, 2023', detail: 'One of two teams selected from the Netherlands' },
  { title: 'National Earth Science Olympiad, Bangladesh', detail: '7th nationally; regional champion' },
  { title: 'Asia Kakehashi Scholar', detail: 'Japan Cabinet Office and AFS' },
  { title: 'Duke of Edinburgh’s International Award', detail: 'Gold' },
];

export interface SkillGroup {
  area: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    area: 'Evaluation and statistics',
    items: [
      'Bootstrap confidence intervals',
      'McNemar paired tests',
      'Cluster-robust standard errors',
      'Power analysis',
      'pass@k and k-sample variance',
      'LLM-as-judge calibration',
      'Trajectory grading',
    ],
  },
  {
    area: 'LLM serving and infrastructure',
    items: [
      'vLLM, SGLang, TensorRT-LLM (source study)',
      'Continuous batching',
      'Paged KV cache',
      'Speculative decoding',
      'LiteLLM',
      'Ollama',
      'FastMCP',
    ],
  },
  {
    area: 'Languages and tools',
    items: ['Python', 'C++', 'TypeScript and JavaScript', 'Node.js', 'SQL', 'Bash and Linux', 'Git and GitHub Actions', 'Google Cloud', 'SQLite'],
  },
  {
    area: 'Physics',
    items: [
      'Particle detectors (MWPC)',
      'Safety interlocks and fail-safes',
      'Lagrangian mechanics',
      'Differential equations',
      'Numerical methods',
      'Electric circuits',
    ],
  },
];
