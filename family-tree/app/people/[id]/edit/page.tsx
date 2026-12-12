import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireUser } from '../../../../lib/auth';
import { loadGraph } from '../../../../lib/data';
import { relationsOf } from '../../../../lib/tree';
import { isUuid } from '../../../../lib/text';
import { PersonForm } from '../../../../components/PersonForm';
import { updatePerson } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function EditPersonPage({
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
  const { parents, partners } = relationsOf(graph, id);

  return (
    <>
      <p><Link href={`/people/${id}`}>&larr; Back to {person.fullName}</Link></p>
      <h1>Edit {person.fullName}</h1>
      <PersonForm
        action={updatePerson.bind(null, id)}
        person={person}
        people={graph.people}
        parentIds={parents.map((p) => p.id)}
        partnerIds={partners.map((p) => p.id)}
        submitLabel="Save changes"
        error={error}
      />
    </>
  );
}
