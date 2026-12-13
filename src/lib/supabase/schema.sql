-- MARIC TAGESZEITUNG – Entwurf des Datenbankschemas (Supabase / PostgreSQL)
-- Noch nicht ausgeführt. Dient als Vorlage für Phase 2.

create table if not exists articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  ressort       text not null,
  kicker        text,
  title         text not null,
  subtitle      text,
  excerpt       text,
  author        text,
  published_at  timestamptz not null,
  updated_at    timestamptz not null default now(),
  image         jsonb,            -- { src, alt, caption, credit, tone }
  body          text[] not null,  -- Absätze; "## " = Zwischentitel
  tags          text[] default '{}',
  is_breaking   boolean default false,
  is_lead       boolean default false,
  is_analysis   boolean default false,
  is_demo       boolean default false
);

create table if not exists article_sources (
  id          uuid primary key default gen_random_uuid(),
  article_id  uuid references articles(id) on delete cascade,
  label       text not null,
  url         text
);

-- Persönliches Archiv (Einzelnutzer, später mit Supabase Auth abgesichert)
create table if not exists archive_entries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null,
  article_slug  text not null references articles(slug) on delete cascade,
  saved_at      timestamptz not null default now(),
  note          text,
  unique (user_id, article_slug)
);
