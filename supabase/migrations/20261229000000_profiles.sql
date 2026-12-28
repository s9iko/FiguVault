-- One profile per account. The username is a display name, never a login name.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);

-- Unique whatever the capitals
create unique index profiles_username_key on public.profiles (lower(username));

-- Signed-in users can read their own row and nothing else. The trigger below is the only writer.
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    -- Accounts added from the Supabase dashboard have no username
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || left(replace(new.id::text, '-', ''), 12))
  );
  return new;
end;
$$;
revoke execute on function public.create_profile() from public, anon, authenticated;

create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_profile();

-- Lets the sign-up form say a name is taken without exposing any profiles
create function public.username_available(name text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(name));
$$;
revoke execute on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- Accounts made before this migration
insert into public.profiles (id, username)
select id, 'user_' || left(replace(id::text, '-', ''), 12) from auth.users;
