import { db } from './db';

export type Person = {
  id: string;
  fullName: string;
  gender: 'male' | 'female' | 'other' | null;
  generation: number | null;
  birthYear: number | null;
  occupation: string | null;
  bio: string | null;
  likes: string | null;
  dislikes: string | null;
  photoUrl: string | null;
  isPlaceholder: boolean;
  sortOrder: number;
};

export type Photo = { id: string; url: string; caption: string | null };

export type Graph = {
  people: Person[];
  parentLinks: { parentId: string; childId: string }[];
  partnerships: { a: string; b: string }[];
};

export async function loadGraph(): Promise<Graph> {
  const sql = db();
  const [people, parentLinks, partnerships] = await Promise.all([
    sql`select id, full_name as "fullName", gender, generation, birth_year as "birthYear",
               occupation, bio, likes, dislikes, photo_url as "photoUrl", is_placeholder as "isPlaceholder",
               sort_order as "sortOrder"
        from people
        order by generation nulls last, birth_year nulls last, full_name`,
    sql`select parent_id as "parentId", child_id as "childId" from parent_child`,
    sql`select person_a as a, person_b as b from partnerships`,
  ]);
  return {
    people: people as Person[],
    parentLinks: parentLinks as Graph['parentLinks'],
    partnerships: partnerships as Graph['partnerships'],
  };
}

export async function listPhotos(personId: string): Promise<Photo[]> {
  const rows = await db()`select id, url, caption from person_photos
                          where person_id = ${personId} order by created_at`;
  return rows as Photo[];
}
