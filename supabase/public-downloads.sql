-- Only distributable app installers belong in this bucket. No event records or photos.
insert into storage.buckets (id, name, public, file_size_limit)
values ('public-downloads', 'public-downloads', true, 209715200)
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit;
-- Public URL reads need no SELECT policy; uploads remain restricted to trusted publishing jobs.
