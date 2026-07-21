-- One row per submission: the client's answers, plus the generated brief stored
-- as JSON. The shape of that JSON is enforced by the Zod result schema before
-- it is ever written, so the database does not need to model it column by column.
create table if not exists briefs (
  id uuid primary key default gen_random_uuid(),

  company_name text not null,
  sector text not null,
  objective text not null,
  audience text not null,
  needed_services text[] not null,
  budget_range text not null,
  desired_deadline date not null,

  result jsonb not null,
  provider text not null,
  created_at timestamptz not null default now()
);

create index if not exists briefs_created_at_idx on briefs (created_at desc);
