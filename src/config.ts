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
  githubAlt: 'https://github.com/nissandutta31-maker',
  linkedin: 'https://www.linkedin.com/in/nissan-dutta',
};

// CVs live in Google Drive. The file IDs never change when you edit the Doc or
// upload a new version of the PDF in Drive, so the site always serves the latest copy.
const doc = (id: string) => ({
  view: `https://docs.google.com/document/d/${id}/edit?usp=sharing`,
  pdf: `https://docs.google.com/document/d/${id}/export?format=pdf`,
});
const file = (id: string) => ({
  view: `https://drive.google.com/file/d/${id}/view?usp=sharing`,
  pdf: `https://drive.google.com/uc?export=download&id=${id}`,
});

export const cv = {
  primary: {
    label: 'CV — AI evaluation & statistical methods',
    ...doc('1K7AtpeLtb5KcDxWmvGKCSzwSxzxCv0FKqTIDO3YybVM'),
  },
  others: [
    { label: 'Resume — CERN & systems engineering (PDF)', ...file('1RUd28SI9FJsYcEmJIG4rb7dK6k0EICcY') },
    { label: 'Resume — physics & open source (2026)', ...doc('1KmQAAk7pITGWfGHwNwk_E_UBJlorHXAC7l4PvkeXU2A') },
  ],
  folder: 'https://drive.google.com/drive/folders/1be9p56Ri9KtTeflsCxi5FlBegNJp3_9V',
};

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/writing/', label: 'Writing' },
  { href: '/about/', label: 'About' },
];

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
      text: 'A Davis-UWC Scholar in Towson, Maryland, studying physics, engineering science and computer science.',
      href: '/about/',
    },
  ],
};
