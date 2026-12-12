import Link from 'next/link';
import type { Person } from '../lib/data';
import type { TreeNode } from '../lib/tree';
import { initials } from '../lib/text';

export function PersonCard({ person }: { person: Person }) {
  const meta = [person.birthYear, person.generation ? `Gen ${person.generation}` : null]
    .filter(Boolean)
    .join(' · ');
  return (
    <div className={`person-card${person.isPlaceholder ? ' placeholder' : ''}`}>
      <Link href={`/people/${person.id}`} className="photo" aria-label={`Open ${person.fullName}`}>
        {person.photoUrl ? <img src={person.photoUrl} alt={person.fullName} /> : <span>{initials(person.fullName)}</span>}
      </Link>
      <Link href={`/people/${person.id}`} className="name">{person.fullName}</Link>
      {meta && <div className="meta">{meta}</div>}
    </div>
  );
}

export function TreeBranch({ node }: { node: TreeNode }) {
  return (
    <li>
      <div className="couple">
        <PersonCard person={node.person} />
        {node.partners.map((p) => (
          <Link key={p.id} href={`/people/${p.id}`} className="partner">♥ {p.fullName}</Link>
        ))}
      </div>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((c) => (
            <TreeBranch key={c.person.id} node={c} />
          ))}
        </ul>
      )}
    </li>
  );
}
