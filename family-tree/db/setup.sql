-- Family Tree: database setup.
-- Paste this whole file into the Neon SQL Editor and run it once.
-- Safe to run again: it only creates missing tables and skips existing seed rows.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'member',   -- the first account is 'admin'; roles can be used later
  created_at timestamptz not null default now()
);

create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  gender text check (gender in ('male', 'female', 'other')),
  generation int,                         -- 1 = oldest generation in the tree
  birth_year int,
  occupation text,                        -- what they do
  bio text,                               -- write-up about them
  likes text,                             -- one item per line
  dislikes text,                          -- one item per line
  photo_url text,
  is_placeholder boolean not null default false,  -- true = name not known yet
  sort_order int not null default 0,      -- order among siblings (0 = added later, shown last)
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table people add column if not exists sort_order int not null default 0;

create table if not exists parent_child (
  parent_id uuid not null references people(id) on delete cascade,
  child_id uuid not null references people(id) on delete cascade,
  primary key (parent_id, child_id)
);

create table if not exists partnerships (
  person_a uuid not null references people(id) on delete cascade,
  person_b uuid not null references people(id) on delete cascade,
  primary key (person_a, person_b)
);
create unique index if not exists partnerships_pair
  on partnerships (least(person_a, person_b), greatest(person_a, person_b));

create table if not exists person_photos (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people(id) on delete cascade,
  url text not null,
  caption text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Seed: the Ayyappan Vaithiyar family, from the handwritten tree (PDF).
-- Square = male, circle = female in the original drawing.
-- ---------------------------------------------------------------------------

insert into people (id, full_name, gender, generation, bio, is_placeholder, sort_order) values
  ('00000000-0000-0000-0000-000000000001', 'Ayyappan Vaithiyar',            null,     1, null, false, 1),
  ('00000000-0000-0000-0000-000000000002', 'Kochu Krishnan Vaithiyar',      null,     2, null, false, 1),
  ('00000000-0000-0000-0000-000000000003', 'Thidunneyal Amma',              null,     2, null, false, 2),
  ('00000000-0000-0000-0000-000000000004', 'Valyechi',                      null,     3, null, false, 1),
  ('00000000-0000-0000-0000-000000000005', 'Dakshayini',                    null,     3, null, false, 2),
  ('00000000-0000-0000-0000-000000000006', 'Damodaran',                     null,     3, null, false, 3),
  ('00000000-0000-0000-0000-000000000007', 'Vijayan',                       null,     3, null, false, 4),
  ('00000000-0000-0000-0000-000000000008', 'Divakaran',                     null,     3, null, false, 5),
  ('00000000-0000-0000-0000-000000000009', 'Radha',                         null,     3, 'Listed as unmarried in the original family tree.', false, 6),
  ('00000000-0000-0000-0000-000000000010', 'Lalitha',                       null,     3, null, false, 7),
  ('00000000-0000-0000-0000-000000000011', 'Unnamed child of Valyechi',     'male',   4, null, true, 1),
  ('00000000-0000-0000-0000-000000000012', 'Unnamed child of Dakshayini',   'male',   4, null, true, 1),
  ('00000000-0000-0000-0000-000000000013', 'Unnamed child of Dakshayini',   'male',   4, null, true, 2),
  ('00000000-0000-0000-0000-000000000014', 'Unnamed son of Damodaran',      'male',   4, null, true, 1),
  ('00000000-0000-0000-0000-000000000015', 'Unnamed daughter of Damodaran', 'female', 4, null, true, 2),
  ('00000000-0000-0000-0000-000000000016', 'Unnamed son of Vijayan',        'male',   4, null, true, 1),
  ('00000000-0000-0000-0000-000000000017', 'Unnamed son of Vijayan',        'male',   4, null, true, 2),
  ('00000000-0000-0000-0000-000000000018', 'Unnamed daughter of Vijayan',   'female', 4, null, true, 3),
  ('00000000-0000-0000-0000-000000000019', 'Unnamed daughter of Divakaran', 'female', 4, null, true, 1),
  ('00000000-0000-0000-0000-000000000020', 'Unnamed son of Divakaran',      'male',   4, null, true, 2),
  ('00000000-0000-0000-0000-000000000021', 'Unnamed son of Divakaran',      'male',   4, null, true, 3),
  ('00000000-0000-0000-0000-000000000022', 'Ajith',                         'male',   4, null, false, 1),
  ('00000000-0000-0000-0000-000000000023', 'Anitha',                        'female', 4, null, false, 2),
  ('00000000-0000-0000-0000-000000000024', 'Anil',                          'male',   4, null, false, 3)
on conflict (id) do nothing;

-- Parent -> child. Kochu Krishnan and Thidunneyal Amma are the parents of the seven siblings.
insert into parent_child (parent_id, child_id) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000005'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000006'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000007'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000008'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000009'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000010'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000006'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000007'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000008'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000009'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000010'),
  ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000011'),
  ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000012'),
  ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000013'),
  ('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000014'),
  ('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000015'),
  ('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000016'),
  ('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000017'),
  ('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000018'),
  ('00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000019'),
  ('00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000020'),
  ('00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000021'),
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000022'),
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000023'),
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000024')
on conflict do nothing;

-- Marriages from the tree.
insert into partnerships (person_a, person_b) values
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003'), -- Kochu Krishnan & Thidunneyal Amma
  ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000023'), -- Damodaran's son & Anitha
  ('00000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000022')  -- Damodaran's daughter & Ajith
on conflict do nothing;
