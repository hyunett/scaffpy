import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// === Schema (Supabase SQL Editor에서 아래 SQL 실행) ===
//
// create table public.rubrics (
//   id uuid primary key default gen_random_uuid(),
//   created_at timestamp with time zone default now(),
//   max_score int not null,
//   name text not null,
//   description text,
//   order_idx int not null
// );
//
// create table public.students (
//   student_key text primary key,
//   name text not null,
//   created_at timestamp with time zone default now()
// );
//
// create table public.evaluations (
//   id uuid primary key default gen_random_uuid(),
//   student_key text references public.students(student_key) on delete cascade,
//   rubric_version text,
//   date date not null default current_date,
//   topic text,
//   dialogue_content text,
//   clarity int, refinement int, verification int, internalization int,
//   total_score int, dependence_level text,
//   self_scores int[],
//   llm_feedback text,
//   teacher_feedback text default '',
//   created_at timestamp with time zone default now()
// );
//
// create table public.plagiarism_flags (
//   id uuid primary key default gen_random_uuid(),
//   student_key text references public.students(student_key),
//   evaluation_id uuid references public.evaluations(id) on delete cascade,
//   similar_with_key text,
//   similarity numeric,
//   created_at timestamp with time zone default now()
// );
//
// alter table public.evaluations enable row level security;
// alter table public.students enable row level security;
// alter table public.rubrics enable row level security;
// alter table public.plagiarism_flags enable row level security;
//
// create policy "anon all" on public.students for all using (true) with check (true);
// create policy "anon all" on public.evaluations for all using (true) with check (true);
// create policy "anon all" on public.rubrics for all using (true) with check (true);
// create policy "anon all" on public.plagiarism_flags for all using (true) with check (true);
