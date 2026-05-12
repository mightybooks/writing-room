create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  phone text,
  bio text,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('admin', 'member')),
  status text not null default 'active' check (status in ('active', 'inactive')),
  joined_at timestamptz not null default now(),
  unique (group_id, profile_id)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  content text not null,
  category text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  title text not null,
  description text,
  created_by uuid references public.profiles(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_option_id uuid not null references public.poll_options(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  vote_status text not null check (vote_status in ('가능', '어려움', '애매함')),
  created_at timestamptz not null default now(),
  unique (poll_option_id, profile_id)
);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  title text not null,
  meeting_date date not null,
  memo text,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('참석', '지각', '결석', '사전 연락', '면제')),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (meeting_id, profile_id)
);

create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('월 회비', '지각 벌금', '결석 벌금', '기타')),
  amount integer not null,
  reason text,
  status text not null default '미납' check (status in ('납부', '미납', '면제', '확인 필요')),
  due_date date,
  paid_at date,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.current_profile_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from public.profiles where user_id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and role = 'admin'
  )
$$;

create or replace function public.is_group_member(target_group_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.group_members gm
    join public.profiles p on p.id = gm.profile_id
    where gm.group_id = target_group_id
      and gm.status = 'active'
      and p.user_id = auth.uid()
  )
$$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.posts enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.meetings enable row level security;
alter table public.attendance enable row level security;
alter table public.ledger_entries enable row level security;

create policy "profiles own or admin read" on public.profiles for select using (user_id = auth.uid() or public.is_admin());
create policy "profiles own insert" on public.profiles for insert with check (user_id = auth.uid());
create policy "profiles own update" on public.profiles for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "groups member read" on public.groups for select using (public.is_group_member(id) or public.is_admin());
create policy "groups admin write" on public.groups for all using (public.is_admin()) with check (public.is_admin());

create policy "group members member read" on public.group_members for select using (public.is_group_member(group_id) or public.is_admin());
create policy "group members admin write" on public.group_members for all using (public.is_admin()) with check (public.is_admin());

create policy "posts group read" on public.posts for select using (public.is_group_member(group_id) and (is_hidden = false or author_id = public.current_profile_id() or public.is_admin()));
create policy "posts author insert" on public.posts for insert with check (author_id = public.current_profile_id() and public.is_group_member(group_id));
create policy "posts author update" on public.posts for update using (author_id = public.current_profile_id()) with check (author_id = public.current_profile_id());
create policy "posts admin update" on public.posts for update using (public.is_admin()) with check (public.is_admin());

create policy "polls group read" on public.polls for select using (public.is_group_member(group_id) or public.is_admin());
create policy "polls admin write" on public.polls for all using (public.is_admin()) with check (public.is_admin());

create policy "poll options group read" on public.poll_options for select using (
  exists (select 1 from public.polls p where p.id = poll_id and (public.is_group_member(p.group_id) or public.is_admin()))
);
create policy "poll options admin write" on public.poll_options for all using (public.is_admin()) with check (public.is_admin());

create policy "poll votes group read" on public.poll_votes for select using (
  exists (
    select 1 from public.poll_options po
    join public.polls p on p.id = po.poll_id
    where po.id = poll_option_id and (public.is_group_member(p.group_id) or public.is_admin())
  )
);
create policy "poll votes own insert" on public.poll_votes for insert with check (profile_id = public.current_profile_id());
create policy "poll votes own update" on public.poll_votes for update using (profile_id = public.current_profile_id()) with check (profile_id = public.current_profile_id());

create policy "meetings group read" on public.meetings for select using (public.is_group_member(group_id) or public.is_admin());
create policy "meetings admin write" on public.meetings for all using (public.is_admin()) with check (public.is_admin());

create policy "attendance own or admin read" on public.attendance for select using (profile_id = public.current_profile_id() or public.is_admin());
create policy "attendance admin write" on public.attendance for all using (public.is_admin()) with check (public.is_admin());

create policy "ledger own or admin read" on public.ledger_entries for select using (profile_id = public.current_profile_id() or public.is_admin());
create policy "ledger admin write" on public.ledger_entries for all using (public.is_admin()) with check (public.is_admin());

insert into public.groups (name, description)
select '글쓰기 모임', '사적 글쓰기 모임을 위한 기본 공간'
where not exists (select 1 from public.groups where name = '글쓰기 모임');

-- 개발용 안내:
-- 1. Supabase Auth에서 이메일/비밀번호 사용자를 만든다.
-- 2. 앱 가입 또는 Table Editor로 profiles 레코드를 만든다.
-- 3. 운영자는 profiles.role 값을 'admin'으로 변경한다.
-- 4. 해당 profiles.id를 기본 groups.id와 함께 group_members에 추가한다.
