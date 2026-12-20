-- =========================================================
-- StageLink — schéma de base de données (Supabase / Postgres)
-- =========================================================
create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('etudiant','entreprise','ecole','admin')),
  full_name text not null default '',
  email text,
  phone text,
  city text,
  status text not null default 'en_attente' check (status in ('en_attente','verifie','suspendu')),
  notif_email boolean not null default true,
  notif_messages boolean not null default true,
  notif_statut boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.schools (
  id uuid primary key references public.profiles(id) on delete cascade,
  name text not null default '',
  type text default 'Université publique',
  address text,
  description text,
  website text,
  contact_email text,
  phone text,
  responsable text,
  filieres text[] not null default '{}'
);

create table if not exists public.companies (
  id uuid primary key references public.profiles(id) on delete cascade,
  name text not null default '',
  sector text,
  size text,
  founded int,
  description text,
  website text,
  contact_email text,
  phone text
);

create table if not exists public.students (
  id uuid primary key references public.profiles(id) on delete cascade,
  school_id uuid references public.schools(id) on delete set null,
  filiere text,
  niveau text,
  bio text,
  skills text[] not null default '{}',
  cv_path text,
  cv_name text,
  school_verified boolean not null default false
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  domain text,
  city text,
  mode text not null default 'presentiel' check (mode in ('presentiel','teletravail','hybride')),
  stage_type text default 'Stage professionnel',
  duration_months int default 6,
  start_date date,
  positions int default 1,
  description text,
  profile text,
  missions text[] not null default '{}',
  skills text[] not null default '{}',
  niveau text,
  paid boolean not null default true,
  salary int,
  deadline date,
  status text not null default 'active' check (status in ('brouillon','active','cloturee','signalee')),
  views int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  motivation text,
  score int not null default 0,
  status text not null default 'nouvelle' check (status in ('nouvelle','en_examen','entretien','acceptee','refusee','retiree')),
  interview_at timestamptz,
  created_at timestamptz not null default now(),
  unique (offer_id, student_id)
);

create table if not exists public.favorites (
  student_id uuid references public.students(id) on delete cascade,
  offer_id uuid references public.offers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (student_id, offer_id)
);

create table if not exists public.conventions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid unique references public.applications(id) on delete cascade,
  offer_id uuid references public.offers(id) on delete set null,
  student_id uuid references public.students(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  school_id uuid references public.schools(id) on delete set null,
  start_date date,
  end_date date,
  stipend int,
  company_tutor text,
  academic_tutor text,
  place text,
  signed_company_at timestamptz,
  visa_school_at timestamptz,
  signed_student_at timestamptz,
  status text not null default 'a_signer' check (status in ('a_signer','attente_ecole','attente_etudiant','signee','refusee')),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'systeme',
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('offre','compte','message','profil')),
  target_id uuid,
  target_label text,
  reason text not null,
  severity text not null default 'moyenne' check (severity in ('basse','moyenne','haute')),
  status text not null default 'ouvert' check (status in ('ouvert','en_cours','resolu')),
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  type text not null default 'article' check (type in ('article','video','ebook','webinaire')),
  url text,
  level text default 'Débutant',
  minutes int default 5,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  kind text,
  body text not null,
  created_at timestamptz not null default now()
);

-- ---------- Fonctions utilitaires ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false) $$;

create or replace function public.notify(p_user uuid, p_type text, p_title text, p_body text, p_link text)
returns void language sql security definer set search_path = public as
$$ insert into public.notifications(user_id, type, title, body, link) values (p_user, p_type, p_title, p_body, p_link) $$;

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r text := coalesce(m->>'role', 'etudiant');
begin
  if r not in ('etudiant','entreprise','ecole') then r := 'etudiant'; end if;
  insert into public.profiles(id, role, full_name, email, phone, city, status)
  values (new.id, r, coalesce(m->>'full_name',''), new.email, m->>'phone', m->>'city', 'en_attente');
  if r = 'etudiant' then
    insert into public.students(id, school_id, filiere, niveau)
    values (new.id, nullif(m->>'school_id','')::uuid, m->>'filiere', m->>'niveau');
  elsif r = 'entreprise' then
    insert into public.companies(id, name, sector, contact_email, phone)
    values (new.id, coalesce(m->>'full_name',''), m->>'sector', new.email, m->>'phone');
  elsif r = 'ecole' then
    insert into public.schools(id, name, type, address, contact_email, phone)
    values (new.id, coalesce(m->>'full_name',''), m->>'school_type', m->>'address', new.email, m->>'phone');
  end if;
  -- prévenir les admins
  insert into public.notifications(user_id, type, title, body, link)
  select id, 'systeme', 'Nouveau compte à valider', coalesce(m->>'full_name','') || ' vient de s''inscrire.', '/admin/utilisateurs'
  from public.profiles where role = 'admin';
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Empêche un utilisateur de changer son rôle / statut lui-même
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.status := old.status;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
for each row execute function public.protect_profile();

-- Notifications sur candidatures
create or replace function public.on_application_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare o record; s text;
begin
  select ofr.*, c.name as company_name into o from public.offers ofr join public.companies c on c.id = ofr.company_id where ofr.id = new.offer_id;
  if tg_op = 'INSERT' then
    select full_name into s from public.profiles where id = new.student_id;
    perform public.notify(o.company_id, 'candidature', 'Nouvelle candidature',
      s || ' a postulé à « ' || o.title || ' » (' || new.score || ' %).', '/entreprise/candidatures');
  elsif new.status <> old.status then
    if new.status = 'acceptee' then
      perform public.notify(new.student_id, 'candidature', 'Candidature acceptée',
        o.company_name || ' a accepté votre candidature au poste de ' || o.title || '. La convention est en préparation.', '/etudiant/candidatures');
      insert into public.conventions(application_id, offer_id, student_id, company_id, school_id, start_date, end_date, stipend, place)
      select new.id, o.id, new.student_id, o.company_id, st.school_id,
             coalesce(o.start_date, current_date + 14),
             coalesce(o.start_date, current_date + 14) + (coalesce(o.duration_months,6) || ' months')::interval,
             case when o.paid then o.salary else 0 end, o.city
      from public.students st where st.id = new.student_id
      on conflict (application_id) do nothing;
      perform public.notify(o.company_id, 'convention', 'Convention à signer',
        'La convention de ' || (select full_name from public.profiles where id = new.student_id) || ' attend votre signature.', '/entreprise/conventions');
    elsif new.status = 'refusee' then
      perform public.notify(new.student_id, 'candidature', 'Candidature refusée',
        o.company_name || ' n''a pas retenu votre candidature au poste de ' || o.title || '.', '/etudiant/candidatures');
    elsif new.status = 'entretien' then
      perform public.notify(new.student_id, 'candidature', 'Entretien proposé',
        o.company_name || ' souhaite vous rencontrer pour le poste de ' || o.title || '. Consultez vos messages.', '/etudiant/candidatures');
    elsif new.status = 'en_examen' then
      perform public.notify(new.student_id, 'candidature', 'Candidature en examen',
        'Votre candidature au poste de ' || o.title || ' est en cours d''examen.', '/etudiant/candidatures');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists application_change on public.applications;
create trigger application_change after insert or update on public.applications
for each row execute function public.on_application_change();

-- Notification sur nouveau message
create or replace function public.on_message() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify(new.receiver_id, 'message', 'Nouveau message',
    (select full_name from public.profiles where id = new.sender_id) || ' : ' || left(new.body, 80), '/messages?u=' || new.sender_id);
  return new;
end $$;
drop trigger if exists message_insert on public.messages;
create trigger message_insert after insert on public.messages
for each row execute function public.on_message();

-- Circuit de signature : Entreprise -> École -> Étudiant
create or replace function public.sign_convention(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare c record; r text := public.my_role(); sname text; cname text;
begin
  select * into c from public.conventions where id = p_id for update;
  if c is null then raise exception 'Convention introuvable'; end if;
  select full_name into sname from public.profiles where id = c.student_id;
  select name into cname from public.companies where id = c.company_id;
  if c.status = 'a_signer' and r = 'entreprise' and c.company_id = auth.uid() then
    update public.conventions set signed_company_at = now(), status = 'attente_ecole' where id = p_id;
    if c.school_id is not null then
      perform public.notify(c.school_id, 'convention', 'Convention à viser', cname || ' a signé la convention de ' || sname || '.', '/ecole/conventions');
    end if;
    perform public.notify(c.student_id, 'convention', 'Convention signée par l''entreprise', cname || ' a signé votre convention. En attente du visa de l''école.', '/etudiant/candidatures');
    return 'attente_ecole';
  elsif c.status = 'attente_ecole' and r = 'ecole' and c.school_id = auth.uid() then
    update public.conventions set visa_school_at = now(), status = 'attente_etudiant' where id = p_id;
    perform public.notify(c.student_id, 'convention', 'Convention à signer', 'Votre convention a été signée par l''entreprise et visée par l''école.', '/etudiant/candidatures');
    perform public.notify(c.company_id, 'convention', 'Convention visée par l''école', 'L''école a visé la convention de ' || sname || '.', '/entreprise/conventions');
    return 'attente_etudiant';
  elsif c.status = 'attente_etudiant' and r = 'etudiant' and c.student_id = auth.uid() then
    update public.conventions set signed_student_at = now(), status = 'signee' where id = p_id;
    perform public.notify(c.company_id, 'convention', 'Convention signée', sname || ' a signé sa convention. Le stage peut commencer.', '/entreprise/conventions');
    if c.school_id is not null then
      perform public.notify(c.school_id, 'convention', 'Nouveau placement', sname || ' a obtenu un stage chez ' || cname || '.', '/ecole/stages');
    end if;
    return 'signee';
  else
    raise exception 'Action non autorisée à cette étape';
  end if;
end $$;

create or replace function public.update_convention_details(p_id uuid, p_company_tutor text, p_academic_tutor text, p_place text, p_start date, p_end date, p_stipend int)
returns void language plpgsql security definer set search_path = public as $$
declare c record;
begin
  select * into c from public.conventions where id = p_id;
  if c.company_id = auth.uid() and c.status = 'a_signer' then
    update public.conventions set company_tutor = p_company_tutor, place = p_place, start_date = p_start, end_date = p_end, stipend = p_stipend where id = p_id;
  elsif c.school_id = auth.uid() and c.status in ('a_signer','attente_ecole') then
    update public.conventions set academic_tutor = p_academic_tutor where id = p_id;
  else raise exception 'Action non autorisée'; end if;
end $$;

create or replace function public.increment_offer_views(p_id uuid) returns void
language sql security definer set search_path = public as
$$ update public.offers set views = views + 1 where id = p_id $$;

-- L'école valide le statut d'un étudiant rattaché
create or replace function public.school_verify_student(p_student uuid, p_ok boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.students where id = p_student and school_id = auth.uid()) then
    raise exception 'Étudiant non rattaché à votre établissement';
  end if;
  update public.students set school_verified = p_ok where id = p_student;
  perform public.notify(p_student, 'systeme', case when p_ok then 'Statut étudiant vérifié' else 'Statut étudiant retiré' end,
    (select name from public.schools where id = auth.uid()) || case when p_ok then ' a certifié votre statut d''étudiant.' else ' a retiré la certification de votre statut.' end, '/etudiant/profil');
end $$;

-- L'admin change le statut d'un compte
create or replace function public.admin_set_status(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé aux administrateurs'; end if;
  update public.profiles set status = p_status where id = p_user;
  perform public.notify(p_user, 'systeme', 'Statut du compte mis à jour',
    case p_status when 'verifie' then 'Votre compte a été vérifié par l''équipe StageLink.' when 'suspendu' then 'Votre compte a été suspendu. Contactez le support.' else 'Votre compte est en attente de validation.' end, '/parametres');
end $$;

-- ---------- Sécurité (RLS) ----------
alter table public.profiles enable row level security;
alter table public.schools enable row level security;
alter table public.companies enable row level security;
alter table public.students enable row level security;
alter table public.offers enable row level security;
alter table public.applications enable row level security;
alter table public.favorites enable row level security;
alter table public.conventions enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.resources enable row level security;
alter table public.contact_messages enable row level security;

-- profils : lisibles par les connectés, modifiables par soi-même ou l'admin
drop policy if exists p_profiles_sel on public.profiles;
create policy p_profiles_sel on public.profiles for select to authenticated using (true);
drop policy if exists p_profiles_upd on public.profiles;
create policy p_profiles_upd on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists p_profiles_del on public.profiles;
create policy p_profiles_del on public.profiles for delete to authenticated using (public.is_admin());

-- écoles et entreprises : lisibles par tous (inscription, pages publiques)
drop policy if exists p_schools_sel on public.schools;
create policy p_schools_sel on public.schools for select using (true);
drop policy if exists p_schools_upd on public.schools;
create policy p_schools_upd on public.schools for update to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists p_companies_sel on public.companies;
create policy p_companies_sel on public.companies for select using (true);
drop policy if exists p_companies_upd on public.companies;
create policy p_companies_upd on public.companies for update to authenticated using (id = auth.uid() or public.is_admin());

-- étudiants
drop policy if exists p_students_sel on public.students;
create policy p_students_sel on public.students for select to authenticated using (true);
drop policy if exists p_students_upd on public.students;
create policy p_students_upd on public.students for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- offres
drop policy if exists p_offers_sel on public.offers;
create policy p_offers_sel on public.offers for select using (status in ('active','cloturee') or company_id = auth.uid() or public.is_admin());
drop policy if exists p_offers_ins on public.offers;
create policy p_offers_ins on public.offers for insert to authenticated with check (company_id = auth.uid() and public.my_role() = 'entreprise');
drop policy if exists p_offers_upd on public.offers;
create policy p_offers_upd on public.offers for update to authenticated using (company_id = auth.uid() or public.is_admin());
drop policy if exists p_offers_del on public.offers;
create policy p_offers_del on public.offers for delete to authenticated using (company_id = auth.uid() or public.is_admin());

-- candidatures
drop policy if exists p_app_sel on public.applications;
create policy p_app_sel on public.applications for select to authenticated using (
  student_id = auth.uid() or public.is_admin()
  or exists (select 1 from public.offers o where o.id = offer_id and o.company_id = auth.uid())
  or exists (select 1 from public.students s where s.id = student_id and s.school_id = auth.uid()));
drop policy if exists p_app_ins on public.applications;
create policy p_app_ins on public.applications for insert to authenticated with check (student_id = auth.uid());
drop policy if exists p_app_upd on public.applications;
create policy p_app_upd on public.applications for update to authenticated using (
  student_id = auth.uid() or public.is_admin()
  or exists (select 1 from public.offers o where o.id = offer_id and o.company_id = auth.uid()));

-- favoris
drop policy if exists p_fav_all on public.favorites;
create policy p_fav_all on public.favorites for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

-- conventions : lecture par les parties (modifs via fonctions)
drop policy if exists p_conv_sel on public.conventions;
create policy p_conv_sel on public.conventions for select to authenticated using (
  student_id = auth.uid() or company_id = auth.uid() or school_id = auth.uid() or public.is_admin());

-- messages
drop policy if exists p_msg_sel on public.messages;
create policy p_msg_sel on public.messages for select to authenticated using (sender_id = auth.uid() or receiver_id = auth.uid());
drop policy if exists p_msg_ins on public.messages;
create policy p_msg_ins on public.messages for insert to authenticated with check (sender_id = auth.uid());
drop policy if exists p_msg_upd on public.messages;
create policy p_msg_upd on public.messages for update to authenticated using (receiver_id = auth.uid());

-- notifications
drop policy if exists p_notif_sel on public.notifications;
create policy p_notif_sel on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists p_notif_upd on public.notifications;
create policy p_notif_upd on public.notifications for update to authenticated using (user_id = auth.uid());
drop policy if exists p_notif_del on public.notifications;
create policy p_notif_del on public.notifications for delete to authenticated using (user_id = auth.uid());

-- signalements
drop policy if exists p_rep_ins on public.reports;
create policy p_rep_ins on public.reports for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists p_rep_adm on public.reports;
create policy p_rep_adm on public.reports for select to authenticated using (public.is_admin() or reporter_id = auth.uid());
drop policy if exists p_rep_upd on public.reports;
create policy p_rep_upd on public.reports for update to authenticated using (public.is_admin());

-- ressources Academy
drop policy if exists p_res_sel on public.resources;
create policy p_res_sel on public.resources for select using (true);
drop policy if exists p_res_adm on public.resources;
create policy p_res_adm on public.resources for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- formulaire de contact
drop policy if exists p_contact_ins on public.contact_messages;
create policy p_contact_ins on public.contact_messages for insert with check (true);
drop policy if exists p_contact_sel on public.contact_messages;
create policy p_contact_sel on public.contact_messages for select to authenticated using (public.is_admin());

grant execute on function public.sign_convention(uuid) to authenticated;
grant execute on function public.update_convention_details(uuid,text,text,text,date,date,int) to authenticated;
grant execute on function public.increment_offer_views(uuid) to anon, authenticated;
grant execute on function public.school_verify_student(uuid,boolean) to authenticated;
grant execute on function public.admin_set_status(uuid,text) to authenticated;

-- ---------- Stockage des CV ----------
insert into storage.buckets (id, name, public) values ('cv', 'cv', false) on conflict (id) do nothing;
drop policy if exists cv_upload on storage.objects;
create policy cv_upload on storage.objects for insert to authenticated with check (bucket_id = 'cv' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists cv_update on storage.objects;
create policy cv_update on storage.objects for update to authenticated using (bucket_id = 'cv' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists cv_read on storage.objects;
create policy cv_read on storage.objects for select to authenticated using (bucket_id = 'cv');

-- ---------- Temps réel ----------
do $$ begin
  begin alter publication supabase_realtime add table public.messages; exception when others then null; end;
  begin alter publication supabase_realtime add table public.notifications; exception when others then null; end;
end $$;

-- Statistiques publiques (page d'accueil)
create or replace function public.public_stats() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'students', (select count(*) from public.students),
    'companies', (select count(*) from public.companies),
    'schools', (select count(*) from public.schools),
    'offers', (select count(*) from public.offers where status in ('active','cloturee')),
    'conventions', (select count(*) from public.conventions where status = 'signee'))
$$;
grant execute on function public.public_stats() to anon, authenticated;
