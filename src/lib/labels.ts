// Plain data that both build-time pages and browser scripts can import
// (unlike ./content.ts, which needs astro:content).
export const categoryLabels = {
  eval: 'Evaluation',
  infra: 'LLM infrastructure',
  sciml: 'Bio & physics',
} as const;

export type Category = keyof typeof categoryLabels;
