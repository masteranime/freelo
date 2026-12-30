-- Freelo schema
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 name text not null default 'User',
 avatar text,
 city text check (city in ('Islamabad','Rawalpindi')),
 phone_hidden boolean not null default true,
 is_admin boolean not null default false,
 blocked boolean not null default false,
 created_at timestamptz not null default now());

create table public.items(
 id bigint generated always as identity primary key,
 owner uuid not null default auth.uid() references public.profiles on delete cascade,
 title text not null check (char_length(title) between 3 and 80),
 description text check (char_length(description) <= 800),
 category text not null,
 condition text not null default 'Good' check (condition in ('New','Like new','Good','Used')),
 city text not null check (city in ('Islamabad','Rawalpindi')),
 area text not null,
 photos text[] not null default '{}' check (cardinality(photos) <= 4),
 status text not null default 'available' check (status in ('available','reserved','given')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now() + interval '30 days');
create index on public.items(status, city, created_at desc);
create index on public.items(owner);

create table public.requests(
 id bigint generated always as identity primary key,
 item_id bigint not null references public.items on delete cascade,
 user_id uuid not null default auth.uid() references public.profiles on delete cascade,
 note text check (char_length(note) <= 300),
 status text not null default 'pending' check (status in ('pending','accepted')),
 accepted_at timestamptz,
 created_at timestamptz not null default now(),
 unique(item_id, user_id));
create index on public.requests(user_id);
create index on public.requests(item_id);

create table public.messages(
 id bigint generated always as identity primary key,
 request_id bigint not null references public.requests on delete cascade,
 sender uuid not null default auth.uid() references public.profiles on delete cascade,
 body text not null check (char_length(body) between 1 and 500),
 created_at timestamptz not null default now());
create index on public.messages(request_id, id);

create table public.reports(
 id bigint generated always as identity primary key,
 reporter uuid not null default auth.uid() references public.profiles on delete cascade,
 item_id bigint references public.items on delete cascade,
 reason text not null check (char_length(reason) between 3 and 300),
 resolved boolean not null default false,
 created_at timestamptz not null default now());

create table public.gifts(
 user_id uuid not null references public.profiles on delete cascade,
 item_id bigint not null,
 at timestamptz not null default now());
create index on public.gifts(user_id, at);

-- New user gets a profile
create function public.new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
 insert into profiles(id, name, avatar) values (new.id,
  left(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1), 'User'),' ',1), 30),
  new.raw_user_meta_data->>'avatar_url');
 return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_user();

-- Helpers
create function public.ok_user() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and not blocked) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and is_admin) $$;
create function public.owner_ok(u uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = u and not blocked) $$;
create function public.asked(i bigint) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from requests where item_id = i and user_id = auth.uid()) $$;
create function public.owns_item(i bigint) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from items where id = i and owner = auth.uid()) $$;
create function public.in_chat(r bigint) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from requests q join items i on i.id = q.item_id
   where q.id = r and q.status = 'accepted' and auth.uid() in (q.user_id, i.owner)) $$;
create function public.related(u uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from requests q join items i on i.id = q.item_id
   where (q.user_id = u and i.owner = auth.uid()) or (i.owner = u and q.user_id = auth.uid())) $$;

-- Giver accepts one request. Limit: 5 received items per person per 30 days.
create function public.accept_request(r bigint) returns void language plpgsql security definer set search_path = public as $$
declare q requests;
begin
 select * into q from requests where id = r and status = 'pending';
 if not found or not ok_user() then raise exception 'Request not available'; end if;
 perform pg_advisory_xact_lock(hashtext(q.user_id::text));
 if (select count(*) from gifts where user_id = q.user_id and at > now() - interval '30 days') >= 5
  then raise exception 'This person already received 5 items this month'; end if;
 update items set status = 'reserved' where id = q.item_id and owner = auth.uid() and status = 'available';
 if not found then raise exception 'Item not available'; end if;
 update requests set status = 'accepted', accepted_at = now() where id = r;
 insert into gifts(user_id, item_id) values (q.user_id, q.item_id);
end $$;

-- Cancelling an accepted request frees the item
create function public.on_cancel() returns trigger language plpgsql security definer set search_path = public as $$
begin
 if old.status = 'accepted' then
  update items set status = 'available' where id = old.item_id and status = 'reserved';
  if found then delete from gifts where user_id = old.user_id and item_id = old.item_id; end if;
 end if;
 return old;
end $$;
create trigger cancelled after delete on public.requests for each row execute function public.on_cancel();

-- Given item closes other pending requests
create function public.on_given() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from requests where item_id = new.id and status = 'pending'; return new; end $$;
create trigger given after update of status on public.items for each row when (new.status = 'given') execute function public.on_given();

-- Users cannot change protected profile columns
create function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
 if not is_admin() then new.is_admin := old.is_admin; new.blocked := old.blocked; end if;
 return new;
end $$;
create trigger guard before update on public.profiles for each row execute function public.guard_profile();

-- Owners can only change status/details, not owner or expiry tricks
create function public.guard_item() returns trigger language plpgsql security definer set search_path = public as $$
begin
 new.owner := old.owner; new.created_at := old.created_at;
 if new.expires_at > now() + interval '31 days' then new.expires_at := now() + interval '30 days'; end if;
 return new;
end $$;
create trigger guard_i before update on public.items for each row execute function public.guard_item();

-- Public stats for the home page
create function public.stats() returns json language sql stable security definer set search_path = public as
$$ select json_build_object('given', (select count(*) from items where status = 'given'),
  'available', (select count(*) from items where status = 'available' and expires_at > now()),
  'people', (select count(*) from profiles)) $$;

-- Row level security
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.requests enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.gifts enable row level security;

create policy p_read on public.profiles for select to authenticated using (id = auth.uid() or related(id) or is_admin());
create policy p_edit on public.profiles for update to authenticated using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

create policy i_read on public.items for select using (
 owner = auth.uid() or asked(id) or is_admin()
 or (status = 'available' and expires_at > now() and owner_ok(owner)));
create policy i_add on public.items for insert to authenticated with check (owner = auth.uid() and ok_user() and status = 'available');
create policy i_edit on public.items for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy i_del on public.items for delete to authenticated using (owner = auth.uid() or is_admin());

create policy r_read on public.requests for select to authenticated using (user_id = auth.uid() or owns_item(item_id));
create policy r_add on public.requests for insert to authenticated with check (
 user_id = auth.uid() and ok_user() and status = 'pending' and accepted_at is null
 and exists(select 1 from items where id = item_id and owner <> auth.uid() and status = 'available'));
create policy r_del on public.requests for delete to authenticated using (user_id = auth.uid() or owns_item(item_id));

create policy m_read on public.messages for select to authenticated using (in_chat(request_id));
create policy m_add on public.messages for insert to authenticated with check (sender = auth.uid() and ok_user() and in_chat(request_id));

create policy rep_add on public.reports for insert to authenticated with check (reporter = auth.uid());
create policy rep_admin on public.reports for select to authenticated using (is_admin());
create policy rep_admin_u on public.reports for update to authenticated using (is_admin()) with check (is_admin());

revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.items to anon, authenticated;
grant select, update(name, city, avatar, blocked) on public.profiles to authenticated;
grant insert, update(title, description, category, condition, city, area, photos, status, expires_at), delete on public.items to authenticated;
grant select, insert, delete on public.requests to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update(resolved) on public.reports to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.stats() to anon, authenticated;
grant execute on function public.accept_request(bigint) to authenticated;
grant execute on function public.ok_user(), public.is_admin(), public.owner_ok(uuid), public.asked(bigint),
 public.owns_item(bigint), public.in_chat(bigint), public.related(uuid) to anon, authenticated;

-- Live chat and request updates
alter publication supabase_realtime add table public.messages, public.requests;

-- Photo storage: public read, users upload only into their own folder
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
 values ('photos', 'photos', true, 400000, array['image/jpeg','image/webp']);
create policy photo_add on storage.objects for insert to authenticated
 with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.ok_user());
create policy photo_del on storage.objects for delete to authenticated
 using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- v20: reserved items stay visible with a tag, and the "Found a home" counter
alter table public.items add column if not exists given_at timestamptz; -- set only by trigger zz_given_at
-- i_read now allows status in ('available','reserved') with the same safety checks
-- public.kindness(land): counts and cards of awarded items, never names, areas or person ids
-- v22: giver also gets "Your item is reserved"; public.my_news() feeds the "You were chosen" window;
-- a given item can not be rewritten by its owner (private.stamp_given)
-- v23: private.mails + mail()/mail_kick()/mail_retry() (email when chosen, sent by the push function),
-- admin_world(), and "@PK word" searches in admin_people/admin_posts
-- v24: handover emails to both people, private.remind_given() after 24 hours, thank you emails in on_given(), admin_handovers()
-- v28: requests.courier and requests.sent_at (item goes by courier, the receiver pays it), private.far_fits() and
-- private.sendable(), on_item_match() also tells people in other cities, on_need_match() tells givers about a new need,
-- public.my_matches() both ways without names, public.mark_sent()
-- v29: private.cancels (reason of every cancelled handover, admin only, 90 days), public.cancel_handover(), public.admin_cancels()
