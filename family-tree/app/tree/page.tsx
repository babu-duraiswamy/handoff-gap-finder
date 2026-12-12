import Link from 'next/link';
import { requireUser } from '../../lib/auth';
import { loadGraph } from '../../lib/data';
import { buildTree } from '../../lib/tree';
import { TreeBranch } from '../../components/TreeBranch';

export const dynamic = 'force-dynamic';

export default async function TreePage() {
  await requireUser();
  const graph = await loadGraph();
  const roots = buildTree(graph);

  return (
    <>
      <div className="page-head">
        <h1>Family tree</h1>
        <Link className="button" href="/people/new">+ Add person</Link>
      </div>

      {graph.people.length === 0 ? (
        <p className="hint">No one has been added yet. Start with the first person in your family.</p>
      ) : (
        <div className="tree-wrap">
          <ul className="tree">
            {roots.map((r) => (
              <TreeBranch key={r.person.id} node={r} />
            ))}
          </ul>
        </div>
      )}
      <p className="hint">Click a photo or a name to open that person&rsquo;s page. Dashed cards are placeholders whose names are not known yet.</p>
    </>
  );
}
