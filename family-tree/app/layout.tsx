import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';
import { getCurrentUser } from '../lib/auth';
import { logout } from './auth/actions';

export const metadata = { title: 'Family Tree' };
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href={user ? '/tree' : '/login'} className="brand">Family Tree</Link>
          <nav>
            {user ? (
              <>
                <Link href="/tree">Tree</Link>
                <Link href="/people/new">Add person</Link>
                <form action={logout}>
                  <button type="submit" className="link-button">Log out</button>
                </form>
              </>
            ) : (
              <Link href="/login">Log in</Link>
            )}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
