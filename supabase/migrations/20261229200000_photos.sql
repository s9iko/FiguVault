-- Up to six photos per item. Position 0 is the cover. Each has two files, at {user_id}/{id}/full and /thumb.
create table public.item_photos (
  id uuid primary key,
  item_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null check (position between 0 and 5),
  -- Checked once the whole statement is done, so photos can swap places
  unique (item_id, position) deferrable initially immediate,
  foreign key (item_id, user_id) references public.items (id, user_id) on delete cascade
);

alter table public.item_photos enable row level security;
revoke all on public.item_photos from anon, authenticated;
grant select, insert, update, delete on public.item_photos to authenticated;

create policy "Users manage their own photos" on public.item_photos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Makes these the item's photos, in this order, and returns the ones it no longer has so their
-- files can be deleted. Runs as the caller, so the policy above applies.
create function public.set_photos(item uuid, photos uuid[]) returns uuid[]
language plpgsql security invoker set search_path = ''
as $$
declare removed uuid[];
begin
  with gone as (
    delete from public.item_photos where item_id = item and id <> all (photos) returning id
  )
  select coalesce(array_agg(id), '{}') into removed from gone;

  insert into public.item_photos as saved (id, item_id, position)
  select photo, item, place - 1 from unnest(photos) with ordinality as listed (photo, place)
  on conflict (id) do update set position = excluded.position where saved.item_id = excluded.item_id;

  return removed;
end;
$$;
revoke execute on function public.set_photos(uuid, uuid[]) from public, anon;
grant execute on function public.set_photos(uuid, uuid[]) to authenticated;

-- Private: files open only through short-lived links made for their owner
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, '{image/webp,image/jpeg}');

create policy "Users manage files in their own folder" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
