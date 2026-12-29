// How a reader can check a project, from its links. Shared by the work list,
// the case-study facts panel and (if wanted) the home cards, so they agree.
import type { Project } from './content';

type Link = Project['data']['links'][number];

/** Links worth showing: everything except the deprecated GitHub-profile stand-in. */
export function shownLinks(p: Project): Link[] {
  return p.data.links.filter((l) => l.kind !== 'profile');
}

export interface Proof {
  label: string;
  /** True when something public backs the project. */
  open: boolean;
}

/**
 * Public code first, then a live demo, then a public document about the project.
 * Supporting material (kind `other`, such as a résumé) is not proof.
 * Software with nothing public says so; other work (a detector, say) shows no badge.
 */
export function proof(p: Project): Proof | null {
  const kinds = new Set(shownLinks(p).map((l) => l.kind));
  if (kinds.has('code')) return { label: 'Code public', open: true };
  if (kinds.has('demo')) return { label: 'Live demo', open: true };
  if (kinds.has('doc')) return { label: 'Document public', open: true };
  if (p.data.category === 'sciml') return null;
  return { label: p.data.status === 'Study' ? 'Notes private' : 'Code private', open: false };
}
