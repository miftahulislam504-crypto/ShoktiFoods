-- Makes one person the Owner (full admin access). Run in the Supabase SQL editor, once, AFTER that person
-- has signed up on the website and confirmed the e-mail. Replace the address below with theirs.
insert into public.staff_roles (user_id, role)
select id, 'owner' from auth.users where email = 'YOUR-EMAIL@example.com'
on conflict (user_id) do update set role = 'owner';

-- Should show one row. No row means the e-mail was not found (sign up first, or check the spelling).
select u.email, r.role from public.staff_roles r join auth.users u on u.id = r.user_id;
