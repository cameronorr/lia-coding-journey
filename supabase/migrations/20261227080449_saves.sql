-- One row per account: the same save the browser keeps, plus a version so two devices can't overwrite each other.
create table public.saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  constraint saves_data_shape check (jsonb_typeof(data) = 'object' and length(data::text) <= 1000000)
);

create function public.next_save_version() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.next_save_version() from public, anon, authenticated;

create trigger saves_next_version before update on public.saves
  for each row execute function public.next_save_version();

alter table public.saves enable row level security;

create policy "Read your own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Start your own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change your own save" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- People can write the save itself and nothing else. The owner and version are filled in here.
revoke all on public.saves from public, anon, authenticated;
grant select, insert (data), update (data) on public.saves to authenticated;
