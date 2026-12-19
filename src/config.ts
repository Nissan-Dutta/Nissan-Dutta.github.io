// Site-wide settings. Edit this file to change links, CVs or contact details
// without touching any page or component.

export const site = {
  name: 'Nissan Dutta',
  url: 'https://nissan-dutta.github.io',
  title: 'Nissan Dutta · Statistical LLM evaluation & physical AI',
  description:
    'Nissan Dutta builds statistical infrastructure for AI evaluation, studies LLM inference systems, and works where machine learning meets physics.',
  email: 'nissandutta1@gmail.com',
  location: 'Towson, MD · Dhaka, Bangladesh',
};

export const links = {
  github: 'https://github.com/Nissan-Dutta',
  linkedin: 'https://www.linkedin.com/in/nissan-dutta',
  x: 'https://x.com/NissanDutta2',
  scholar: 'https://scholar.google.com/citations?user=Q9a_2ioAAAAJ&hl=en',
  huggingface: 'https://huggingface.co/NISSAN2005DUTTA',
  lesswrong: 'https://www.lesswrong.com/users/nissan-dutta',
};

export type SocialId = 'linkedin' | 'x' | 'scholar' | 'github' | 'huggingface' | 'lesswrong';

/** Accounts shown with their logos in the footer, in this order. */
export const socials: { id: SocialId; label: string; href: string }[] = [
  { id: 'linkedin', label: 'LinkedIn', href: links.linkedin },
  { id: 'x', label: 'X', href: links.x },
  { id: 'scholar', label: 'Google Scholar', href: links.scholar },
  { id: 'github', label: 'GitHub', href: links.github },
  { id: 'huggingface', label: 'Hugging Face', href: links.huggingface },
  { id: 'lesswrong', label: 'LessWrong', href: links.lesswrong },
];

// CVs live in Google Drive. The file IDs never change when you edit the Doc or
// upload a new version of the PDF in Drive, so the site always serves the latest copy.
// Private/sign-in-gated Drive IDs (restore once shared publicly as "Anyone with the link"):
// - AI eval & statistical methods Doc: 1K7AtpeLtb5KcDxWmvGKCSzwSxzxCv0FKqTIDO3YybVM
// - Physics & open source (2026) Doc: 1KmQAAk7pITGWfGHwNwk_E_UBJlorHXAC7l4PvkeXU2A
// - Master CV folder: 1be9p56Ri9KtTeflsCxi5FlBegNJp3_9V
const file = (id: string) => ({
  view: `https://drive.google.com/file/d/${id}/view?usp=sharing`,
  pdf: `https://drive.google.com/uc?export=download&id=${id}`,
});

export interface CvEntry {
  label: string;
  view: string;
  pdf: string;
}

export const cv: {
  primary: CvEntry;
  others: CvEntry[];
  folder?: string;
} = {
  primary: {
    label: 'CERN & systems engineering résumé (PDF)',
    ...file('1RUd28SI9FJsYcEmJIG4rb7dK6k0EICcY'),
  },
  others: [],
  folder: undefined,
};

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/writing/', label: 'Writing' },
  { href: '/awards/', label: 'Awards' },
  { href: '/about/', label: 'About' },
];

/** Numbered tabs, as on the printed page: home first, then the sections, then the CV. */
export const tabs = [{ href: '/', label: 'Home' }, ...nav, { href: '/cv/', label: 'CV' }];

/** A page's position among the tabs, as "04 / 06". Undefined for a page that isn't a tab. */
export function tabPosition(href: string): string | undefined {
  const i = tabs.findIndex((t) => t.href === href);
  if (i < 0) return undefined;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(i + 1)} / ${pad(tabs.length)}`;
}

// The "Now" section on the home page. Update the month when you change it.
export const now = {
  updated: 'December 2026',
  items: [
    {
      title: 'Building EvalCI',
      text: 'A statistical significance layer for LLM evaluations, with Bhone Myint Myat (University of Chicago): paired tests and confidence intervals that gate releases in CI.',
      href: '/work/evalci/',
    },
    {
      title: 'Reading inference engines from source',
      text: 'vLLM, SGLang and TensorRT-LLM: continuous batching, paged KV caches, speculative decoding and multi-token prediction.',
      href: '/writing/inference-from-source/',
    },
    {
      title: 'Studying at Goucher College',
      text: 'A Davis-UWC Scholar in Towson, Maryland, with coursework in physics, engineering science and computer science.',
      href: '/about/',
    },
  ],
};
