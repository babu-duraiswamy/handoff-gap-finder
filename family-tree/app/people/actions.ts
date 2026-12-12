'use server';

import { notFound, redirect } from 'next/navigation';
import { put } from '@vercel/blob';
import { db } from '../../lib/db';
import { requireUser } from '../../lib/auth';
import { back, isUuid, str, uuids } from '../../lib/text';

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // Vercel's request body limit is about 4.5 MB

function photoError(file: FormDataEntryValue | null): string | null {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith('image/')) return 'The photo must be an image file.';
  if (file.size > MAX_PHOTO_BYTES) return 'The photo must be 4 MB or smaller.';
  return null;
}

async function uploadPhoto(file: FormDataEntryValue | null): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = await put(`family/${crypto.randomUUID()}-${safeName}`, file, {
    access: 'public',
    contentType: file.type,
  });
  return blob.url;
}

function readPerson(fd: FormData) {
  const gender = str(fd, 'gender');
  const year = parseInt(str(fd, 'birth_year'), 10);
  const generation = parseInt(str(fd, 'generation'), 10);
  return {
    fullName: str(fd, 'full_name'),
    gender: ['male', 'female', 'other'].includes(gender) ? gender : null,
    birthYear: Number.isFinite(year) ? year : null,
    generation: Number.isFinite(generation) ? generation : null,
    occupation: str(fd, 'occupation') || null,
    bio: str(fd, 'bio') || null,
    likes: str(fd, 'likes') || null,
    dislikes: str(fd, 'dislikes') || null,
    isPlaceholder: fd.get('is_placeholder') === 'on',
  };
}

/** Replaces this person's parents (max 2) and partners with the ones chosen in the form. */
async function saveRelations(personId: string, parentIds: string[], partnerIds: string[]) {
  const sql = db();
  await sql`delete from parent_child where child_id = ${personId}`;
  for (const parentId of parentIds.filter((id) => id !== personId).slice(0, 2)) {
    await sql`insert into parent_child (parent_id, child_id) values (${parentId}, ${personId})
              on conflict do nothing`;
  }
  await sql`delete from partnerships where person_a = ${personId} or person_b = ${personId}`;
  for (const partnerId of partnerIds.filter((id) => id !== personId)) {
    await sql`insert into partnerships (person_a, person_b) values (${personId}, ${partnerId})
              on conflict do nothing`;
  }
}

export async function createPerson(formData: FormData) {
  const user = await requireUser();
  const f = readPerson(formData);
  if (!f.fullName) back('/people/new', 'Please enter a name.');
  const photoErr = photoError(formData.get('photo'));
  if (photoErr) back('/people/new', photoErr);

  const photoUrl = await uploadPhoto(formData.get('photo'));
  const rows = await db()`
    insert into people (full_name, gender, birth_year, generation, occupation, bio, likes, dislikes,
                        photo_url, is_placeholder, created_by)
    values (${f.fullName}, ${f.gender}, ${f.birthYear}, ${f.generation}, ${f.occupation}, ${f.bio},
            ${f.likes}, ${f.dislikes}, ${photoUrl}, ${f.isPlaceholder}, ${user.id})
    returning id`;
  const id = String(rows[0].id);
  await saveRelations(id, uuids(formData, 'parent_ids'), uuids(formData, 'partner_ids'));
  redirect(`/people/${id}`);
}

export async function updatePerson(personId: string, formData: FormData) {
  await requireUser();
  if (!isUuid(personId)) notFound();
  const f = readPerson(formData);
  if (!f.fullName) back(`/people/${personId}/edit`, 'Please enter a name.');
  const photoErr = photoError(formData.get('photo'));
  if (photoErr) back(`/people/${personId}/edit`, photoErr);

  const photoUrl = await uploadPhoto(formData.get('photo'));
  await db()`
    update people set
      full_name = ${f.fullName}, gender = ${f.gender}, birth_year = ${f.birthYear},
      generation = ${f.generation}, occupation = ${f.occupation}, bio = ${f.bio},
      likes = ${f.likes}, dislikes = ${f.dislikes}, is_placeholder = ${f.isPlaceholder},
      photo_url = coalesce(${photoUrl}, photo_url), updated_at = now()
    where id = ${personId}`;
  await saveRelations(personId, uuids(formData, 'parent_ids'), uuids(formData, 'partner_ids'));
  redirect(`/people/${personId}`);
}

export async function addPhoto(personId: string, formData: FormData) {
  await requireUser();
  if (!isUuid(personId)) notFound();
  const file = formData.get('photo');
  if (!(file instanceof File) || file.size === 0) back(`/people/${personId}`, 'Please choose a photo.');
  const photoErr = photoError(file);
  if (photoErr) back(`/people/${personId}`, photoErr);

  const url = await uploadPhoto(file);
  const caption = str(formData, 'caption') || null;
  await db()`insert into person_photos (person_id, url, caption) values (${personId}, ${url}, ${caption})`;
  redirect(`/people/${personId}`);
}
