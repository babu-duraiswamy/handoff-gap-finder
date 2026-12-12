import Link from 'next/link';
import { register } from '../auth/actions';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const inviteRequired = Boolean(process.env.INVITE_CODE);
  return (
    <section className="card narrow">
      <h1>Create an account</h1>
      {error && <p className="error">{error}</p>}
      <form action={register}>
        <label>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password (at least 8 characters)
          <input name="password" type="password" required minLength={8} autoComplete="new-password" />
        </label>
        {inviteRequired && (
          <label>
            Invite code
            <input name="invite" required />
          </label>
        )}
        <button type="submit">Create account</button>
      </form>
      <p className="hint">Already have an account? <Link href="/login">Log in</Link></p>
    </section>
  );
}
