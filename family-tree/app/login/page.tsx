import Link from 'next/link';
import { login } from '../auth/actions';

export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <section className="card narrow">
      <h1>Log in</h1>
      {error && <p className="error">{error}</p>}
      <form action={login}>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        <button type="submit">Log in</button>
      </form>
      <p className="hint">New to the family tree? <Link href="/register">Create an account</Link></p>
    </section>
  );
}
