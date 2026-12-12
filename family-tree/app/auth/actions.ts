'use server';

import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { db } from '../../lib/db';
import { endSession, startSession } from '../../lib/auth';
import { back, str } from '../../lib/text';

export async function login(formData: FormData) {
  const email = str(formData, 'email').toLowerCase();
  const password = str(formData, 'password');
  const rows = await db()`select id, password_hash from users where email = ${email}`;
  const user = rows[0];
  const ok = user && (await bcrypt.compare(password, String(user.password_hash)));
  if (!ok) back('/login', 'Wrong email or password.');
  await startSession(String(user.id));
  redirect('/tree');
}

export async function register(formData: FormData) {
  const name = str(formData, 'name');
  const email = str(formData, 'email').toLowerCase();
  const password = str(formData, 'password');
  const invite = str(formData, 'invite');

  if (!name || !email) back('/register', 'Name and email are required.');
  if (password.length < 8) back('/register', 'Password must be at least 8 characters.');
  const requiredInvite = process.env.INVITE_CODE;
  if (requiredInvite && invite !== requiredInvite) back('/register', 'That invite code is not correct.');

  const sql = db();
  const existing = await sql`select id from users where email = ${email}`;
  if (existing.length) back('/register', 'An account with that email already exists.');

  const [{ count }] = await sql`select count(*)::int as count from users`;
  const hash = await bcrypt.hash(password, 12);
  const role = Number(count) === 0 ? 'admin' : 'member'; // first account is the admin
  const rows = await sql`insert into users (email, name, password_hash, role)
                         values (${email}, ${name}, ${hash}, ${role}) returning id`;
  await startSession(String(rows[0].id));
  redirect('/tree');
}

export async function logout() {
  await endSession();
  redirect('/login');
}
