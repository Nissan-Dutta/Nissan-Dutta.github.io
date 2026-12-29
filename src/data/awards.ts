// Awards, scholarships and grants: the single source for the Awards page, the
// About page's honors and the CV's Honors section.
//
// How to add an award:
// 1. Add an object to `awards` below with a `title` and a `group` (one of the ids in `awardGroups`).
// 2. Fill in only what you know. `org`, `amount`, `year`, `detail` and `href` are optional;
//    anything left out is simply not shown (never write "TBD" or leave an empty string).
// 3. `year` is a number (e.g. 2023) and fills the page's left column. Within a group, dated
//    awards are listed newest first, undated ones after them, otherwise in the order written here.
// 4. `href` may be a page on this site ('/work/cern-mwpc/') or a full https:// address;
//    full addresses open in a new tab and get a ↗.
// To add a whole new group, add it to `awardGroups` (the order there is the page order).

export interface AwardGroup {
  /** Used as the in-page anchor, e.g. /awards/#scholarships. */
  id: string;
  /** Optional small mono label above the group heading; leave it out for none. */
  kicker?: string;
  /** The group heading. */
  title: string;
}

export const awardGroups = [
  { id: 'scholarships', kicker: 'Study', title: 'Scholarships & fellowships' },
  { id: 'competitions', kicker: 'Research', title: 'Competitions & research' },
  { id: 'community', kicker: 'Service', title: 'Community & grants' },
] as const satisfies readonly AwardGroup[];

export type AwardGroupId = (typeof awardGroups)[number]['id'];

export interface Award {
  title: string;
  group: AwardGroupId;
  /** Who granted it. */
  org?: string;
  /** Prize money or grant size, written as it should appear, e.g. '€1,000'. */
  amount?: string;
  year?: number;
  /** One short line: the result, rank or what it was for. */
  detail?: string;
  href?: string;
}

export const awards: Award[] = [
  // Scholarships & fellowships
  {
    title: 'Davis-UWC Dare to Dream Scholar',
    group: 'scholarships',
    org: 'Davis United World College Scholars Program',
    detail: 'Top scorer in Bangladesh’s national selection',
  },
  {
    title: 'Asia Kakehashi Scholar',
    group: 'scholarships',
    org: 'Japan Cabinet Office and AFS',
  },

  // Competitions & research
  {
    title: 'CERN Beamline for Schools',
    group: 'competitions',
    org: 'CERN',
    year: 2023,
    detail: 'One of two teams selected from the Netherlands (UWC Maastricht team)',
    href: '/work/cern-mwpc/',
  },
  {
    title: 'National Earth Science Olympiad, Bangladesh',
    group: 'competitions',
    detail: '7th nationally; regional champion',
  },
  {
    title: 'Global STEM Alliance Young Researcher',
    group: 'competitions',
    org: 'New York Academy of Sciences',
    detail: 'Led the research team',
  },

  // Community & grants
  {
    title: 'Student Initiative Fund grant',
    group: 'community',
    amount: '€1,000',
    detail:
      'For a computer lab serving 300+ students at the Basudeb Orphanage, through STEM X, the STEM club I founded at UWC Maastricht',
  },
  {
    title: 'Duke of Edinburgh’s International Award, Gold',
    group: 'community',
  },
];

/** Awards in one group: dated ones newest first, then undated ones, otherwise in written order. */
export function awardsIn(group: AwardGroupId): Award[] {
  return awards
    .filter((a) => a.group === group)
    .map((a, i) => ({ a, i }))
    .sort((x, y) => {
      const dx = x.a.year ?? -Infinity;
      const dy = y.a.year ?? -Infinity;
      return dx === dy ? x.i - y.i : dy - dx;
    })
    .map(({ a }) => a);
}

/** Every award, group by group, in page order. */
export function allAwards(): Award[] {
  return awardGroups.flatMap((g) => awardsIn(g.id));
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);
