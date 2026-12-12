# Family Tree

A small web app for a family tree. People log in, add family members, upload photos,
and fill in a page for each person (write-up, photos, likes, dislikes, what they do).
Clicking a person's photo opens their page.

Stack: Next.js (App Router) · Neon (Postgres) · Vercel Blob (photos) · Vercel (hosting).

The starting data is the Ayyappan Vaithiyar family from the handwritten tree
(`db/setup.sql`). Generation 1 is the oldest; the bottom row (generation 4) is the
children of the seven siblings. Unnamed people are marked as placeholders.

---

## 1. Set up the database (Neon)

1. Create a project at [neon.tech](https://neon.tech).
2. Open **SQL Editor**, paste the whole of `db/setup.sql`, and run it.
   This creates the tables and loads the family from the tree.
3. Copy the connection string from **Connect**. It looks like
   `postgres://user:password@ep-xxxx.neon.tech/neondb?sslmode=require`.

## 2. Run it on your computer (VS Code)

```bash
cd family-tree
npm install
cp .env.example .env.local      # then edit .env.local (see below)
npm run dev
```

Open http://localhost:3000. The first account you create becomes the admin.

Fill in `.env.local`:

| Variable | What to put |
| --- | --- |
| `DATABASE_URL` | The Neon connection string from step 1 |
| `SESSION_SECRET` | A long random string, 32+ characters (`openssl rand -base64 32`) |
| `BLOB_READ_WRITE_TOKEN` | For local photo uploads: run `npx vercel env pull` after step 3, or copy the token from the Blob store page |
| `INVITE_CODE` | Optional. A code family members must type to sign up. Strongly recommended |

Photo uploads only work locally once `BLOB_READ_WRITE_TOKEN` is set.

## 3. Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, **Add New > Project**, import the repository, and set **Root Directory** to `family-tree`.
3. Under **Storage**, create a **Blob** store and connect it to the project.
   This sets `BLOB_READ_WRITE_TOKEN` for you.
4. Under **Settings > Environment Variables**, add `DATABASE_URL`, `SESSION_SECRET`
   and `INVITE_CODE`.
5. Deploy. Every push to the branch redeploys.

## How it works

- **Tree** (`/tree`): the family drawn from the top generation down. Click a card's
  photo or name to open that person. Dashed cards are placeholders.
- **Add person** (`/people/new`): name, dates, what they do, write-up, likes, dislikes,
  photo, parents (up to two), and who they are married to.
- **Profile** (`/people/[id]`): photo, write-up, likes and dislikes, family links,
  and a photo gallery where you can add more photos with captions.
- **Edit** (`/people/[id]/edit`): change any of the above, including relationships.

Anyone who is logged in can add and edit people for now. The `users.role` column is
already there, so you can restrict editing to admins later.

## Limits to know about

- Photos are capped at 4 MB each, because Vercel limits request sizes. Resize large photos first.
- There is no delete yet. Use the edit page to rename a mistake, or ask for delete to be added.
- Relationships are set from each person's page (parents and married-to). Both sides are
  kept in step automatically.
