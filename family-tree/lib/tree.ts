import type { Graph, Person } from './data';

export type TreeNode = {
  person: Person;
  partners: Person[]; // shown as a small "♥ name" link, not as a separate branch
  children: TreeNode[];
};

type Index = {
  byId: Map<string, Person>;
  parents: Map<string, Set<string>>;
  children: Map<string, Set<string>>;
  partners: Map<string, Set<string>>;
};

function indexGraph(g: Graph): Index {
  const byId = new Map(g.people.map((p) => [p.id, p]));
  const parents = new Map<string, Set<string>>();
  const children = new Map<string, Set<string>>();
  const partners = new Map<string, Set<string>>();
  const add = (m: Map<string, Set<string>>, k: string, v: string) => {
    if (!m.has(k)) m.set(k, new Set());
    m.get(k)!.add(v);
  };
  for (const { parentId, childId } of g.parentLinks) {
    if (parentId === childId || !byId.has(parentId) || !byId.has(childId)) continue;
    add(parents, childId, parentId);
    add(children, parentId, childId);
  }
  for (const { a, b } of g.partnerships) {
    if (a === b || !byId.has(a) || !byId.has(b)) continue;
    add(partners, a, b);
    add(partners, b, a);
  }
  return { byId, parents, children, partners };
}

// Siblings in the order they were entered (sort_order), then by birth year and name.
// People with no sort order (added in the app) come after the seeded ones.
const siblingKey = (p: Person) => (p.sortOrder > 0 ? p.sortOrder : 1000);
const byAge = (a: Person, b: Person) =>
  siblingKey(a) - siblingKey(b) ||
  (a.birthYear ?? 9999) - (b.birthYear ?? 9999) ||
  a.fullName.localeCompare(b.fullName);

const keys = (s: Set<string> | undefined) => [...(s ?? [])];

/**
 * Builds the descent tree. Roots are people with no parents (and no partner who has parents).
 * A person's children are their own children plus their partners' children, so both
 * parents of a child see that child. Each person is drawn as a branch only once; partners
 * who belong to another family appear as a link next to their spouse.
 */
export function buildTree(g: Graph): TreeNode[] {
  const { byId, parents, children, partners } = indexGraph(g);
  const hasParents = (id: string) => (parents.get(id)?.size ?? 0) > 0;

  const roots = g.people
    .filter((p) => !hasParents(p.id) && keys(partners.get(p.id)).every((pid) => !hasParents(pid)))
    .sort((a, b) => (a.generation ?? 0) - (b.generation ?? 0) || byAge(a, b));

  const drawn = new Set<string>(); // people drawn as full branches
  const shownAsPartner = new Set<string>();

  const build = (id: string): TreeNode => {
    drawn.add(id);
    const childIds = new Set<string>(keys(children.get(id)));
    for (const pid of keys(partners.get(id))) {
      for (const c of keys(children.get(pid))) childIds.add(c);
    }
    const partnerPeople = keys(partners.get(id)).map((pid) => byId.get(pid)!).sort(byAge);
    partnerPeople.forEach((p) => shownAsPartner.add(p.id));

    const childNodes = [...childIds]
      .map((c) => byId.get(c)!)
      .filter((c) => !drawn.has(c.id))
      .sort(byAge)
      .map((c) => build(c.id));

    return { person: byId.get(id)!, partners: partnerPeople, children: childNodes };
  };

  const out: TreeNode[] = [];
  for (const r of roots) {
    if (drawn.has(r.id) || shownAsPartner.has(r.id)) continue;
    out.push(build(r.id));
  }
  return out;
}

/** Parents, partners and children of one person, for the profile page. */
export function relationsOf(g: Graph, id: string) {
  const { byId, parents, children, partners } = indexGraph(g);
  const pick = (s: Set<string> | undefined) =>
    keys(s).map((x) => byId.get(x)!).filter(Boolean).sort(byAge);
  return {
    parents: pick(parents.get(id)),
    partners: pick(partners.get(id)),
    children: pick(children.get(id)),
  };
}
