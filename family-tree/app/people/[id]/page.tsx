import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { listPhotos, loadGraph, type Person } from '../../../lib/data';
import { relationsOf } from '../../../lib/tree';
import { initials, isUuid, lines } from '../../../lib/text';
import { addPhoto } from '../actions';

export const dynamic = 'force-dynamic';

function ListOrEmpty({ text }: { text: string | null }) {
  const items = lines(text);
  if (items.length === 0) return <p className="hint">Nothing listed yet.</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function FamilyRow({ label, people }: { label: string; people: Person[] }) {
  return (
    <p className="family-row">
      <strong>{label}:</strong>{' '}
      {people.length === 0
        ? <span className="hint">none added</span>
        : people.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ', '}
              <Link href={`/people/${p.id}`}>{p.fullName}</Link>
            </span>
          ))}
    </p>
  );
}

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const { error } = await searchParams;
  if (!isUuid(id)) notFound();

  const graph = await loadGraph();
  const person = graph.people.find((p) => p.id === id);
  if (!person) notFound();

  const { parents, partners, children } = relationsOf(graph, id);
  const photos = await listPhotos(id);
  const meta = [
    person.birthYear,
    person.generation ? `Generation ${person.generation}` : null,
    person.occupation,
  ].filter(Boolean).join(' · ');

  return (
    <article>
      <div className="profile-head">
        <div className="big-photo">
          {person.photoUrl ? <img src={person.photoUrl} alt={person.fullName} /> : initials(person.fullName)}
        </div>
        <div>
          <h1>{person.fullName}</h1>
          {meta && <p className="meta">{meta}</p>}
          {person.isPlaceholder && <p><span className="badge">Placeholder: name not known yet</span></p>}
          <Link className="button ghost" href={`/people/${id}/edit`}>Edit details</Link>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <section className="grid-2">
        <div className="card">
          <h2>About</h2>
          {person.bio ? <p className="prewrap">{person.bio}</p> : <p className="hint">No write-up yet.</p>}
        </div>
        <div className="card">
          <h2>Likes</h2>
          <ListOrEmpty text={person.likes} />
        </div>
        <div className="card">
          <h2>Dislikes</h2>
          <ListOrEmpty text={person.dislikes} />
        </div>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h2>Family</h2>
        <FamilyRow label="Parents" people={parents} />
        <FamilyRow label="Married to" people={partners} />
        <FamilyRow label="Children" people={children} />
      </section>

      <section className="card">
        <h2>Photos</h2>
        {photos.length === 0 ? (
          <p className="hint">No photos yet.</p>
        ) : (
          <div className="gallery">
            {photos.map((ph) => (
              <figure key={ph.id}>
                <img src={ph.url} alt={ph.caption ?? person.fullName} />
                {ph.caption && <figcaption>{ph.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <form action={addPhoto.bind(null, id)} encType="multipart/form-data" className="row">
          <label style={{ flex: 2 }}>
            Add a photo
            <input type="file" name="photo" accept="image/*" required />
          </label>
          <label style={{ flex: 1 }}>
            Caption (optional)
            <input name="caption" />
          </label>
          <div><button type="submit">Upload</button></div>
        </form>
      </section>
    </article>
  );
}
