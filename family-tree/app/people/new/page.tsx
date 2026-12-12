import { requireUser } from '../../../lib/auth';
import { loadGraph } from '../../../lib/data';
import { PersonForm } from '../../../components/PersonForm';
import { createPerson } from '../actions';

export const dynamic = 'force-dynamic';

export default async function NewPersonPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const graph = await loadGraph();
  return (
    <>
      <h1>Add a person</h1>
      <PersonForm
        action={createPerson}
        people={graph.people}
        parentIds={[]}
        partnerIds={[]}
        submitLabel="Save person"
        error={error}
      />
    </>
  );
}
