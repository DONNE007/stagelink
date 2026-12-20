-- =========================================================
-- StageLink — données de démonstration
-- Mot de passe de tous les comptes de démo : StageLink2026!
-- =========================================================
create or replace function pg_temp.mk_user(p_id uuid, p_email text, p_meta jsonb) returns void
language plpgsql as $$
begin
  if exists (select 1 from auth.users where id = p_id or email = p_email) then return; end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    crypt('StageLink2026!', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, p_meta, now(), now(), '', '', '', '');
  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id::text, p_id, jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true), 'email', now(), now(), now());
end $$;

-- Établissements
select pg_temp.mk_user('11111111-0000-0000-0000-000000000001', 'stages@ifri.uac.bj',
  '{"role":"ecole","full_name":"IFRI — UAC","school_type":"Université publique","address":"Campus universitaire d''Abomey-Calavi","city":"Abomey-Calavi","phone":"+229 21 36 00 00"}');
select pg_temp.mk_user('11111111-0000-0000-0000-000000000002', 'epac@uac.bj',
  '{"role":"ecole","full_name":"EPAC — UAC","school_type":"École polytechnique","address":"Campus d''Abomey-Calavi","city":"Abomey-Calavi"}');

update public.schools set description = 'L''Institut de Formation et de Recherche en Informatique forme des ingénieurs et licenciés en génie logiciel, réseaux, multimédia et intelligence artificielle.',
  website = 'https://ifri.uac.bj', responsable = 'Dr. S. Houessou',
  filieres = array['Génie logiciel','Internet et Multimédia','Réseaux & Télécoms','Intelligence artificielle','Sécurité informatique']
where id = '11111111-0000-0000-0000-000000000001';
update public.schools set filieres = array['Génie informatique','Génie civil','Électrotechnique'] where id = '11111111-0000-0000-0000-000000000002';

-- Entreprises
select pg_temp.mk_user('22222222-0000-0000-0000-000000000001', 'rh@techcorp.bj', '{"role":"entreprise","full_name":"TechCorp Bénin","sector":"Informatique & Télécoms","city":"Cotonou","phone":"+229 21 30 00 00"}');
select pg_temp.mk_user('22222222-0000-0000-0000-000000000002', 'jobs@kkiapay.me', '{"role":"entreprise","full_name":"Kkiapay","sector":"Fintech","city":"Cotonou"}');
select pg_temp.mk_user('22222222-0000-0000-0000-000000000003', 'stages@mtn.bj', '{"role":"entreprise","full_name":"MTN Bénin","sector":"Télécoms","city":"Cotonou"}');
select pg_temp.mk_user('22222222-0000-0000-0000-000000000004', 'talent@gozem.co', '{"role":"entreprise","full_name":"Gozem","sector":"Mobilité","city":"Cotonou"}');

update public.companies set size = '50 – 200 employés', founded = 2018, website = 'https://techcorp.bj',
  description = 'TechCorp Bénin développe des solutions logicielles pour les PME et les institutions financières d''Afrique de l''Ouest. Nous formons chaque année une dizaine de stagiaires.'
where id = '22222222-0000-0000-0000-000000000001';
update public.companies set size = '50 – 200 employés', founded = 2016, website = 'https://kkiapay.me',
  description = 'Kkiapay est une fintech béninoise qui simplifie les paiements en ligne et mobile money pour les entreprises de la sous-région.'
where id = '22222222-0000-0000-0000-000000000002';
update public.companies set size = 'Plus de 500 employés', founded = 2000, website = 'https://mtn.bj',
  description = 'Opérateur de télécommunications de référence au Bénin, MTN accueille chaque année des stagiaires en développement, réseaux, data et marketing digital.'
where id = '22222222-0000-0000-0000-000000000003';
update public.companies set size = '200 – 500 employés', founded = 2018, website = 'https://gozem.co',
  description = 'Gozem est la super-app de mobilité et de services en Afrique francophone.'
where id = '22222222-0000-0000-0000-000000000004';

-- Étudiants
select pg_temp.mk_user('33333333-0000-0000-0000-000000000001', 'dieudonne.z@email.com',
  '{"role":"etudiant","full_name":"Dieudonné Zannou","school_id":"11111111-0000-0000-0000-000000000001","filiere":"Internet et Multimédia","niveau":"Licence 3","city":"Cotonou","phone":"+229 97 00 00 00"}');
select pg_temp.mk_user('33333333-0000-0000-0000-000000000002', 'aicha.k@email.com',
  '{"role":"etudiant","full_name":"Aïcha Kpossou","school_id":"11111111-0000-0000-0000-000000000001","filiere":"Génie logiciel","niveau":"Licence 3","city":"Cotonou","phone":"+229 96 00 00 00"}');
select pg_temp.mk_user('33333333-0000-0000-0000-000000000003', 'romaric.h@email.com',
  '{"role":"etudiant","full_name":"Romaric Houngbo","school_id":"11111111-0000-0000-0000-000000000001","filiere":"Génie logiciel","niveau":"Master 1","city":"Cotonou"}');

update public.students set skills = array['Flutter','Dart','Figma','UI/UX Design','HTML/CSS','JavaScript','Firebase'], school_verified = true,
  bio = 'Étudiant en L3 Internet et Multimédia, passionné par le design d''interfaces et le développement mobile. Je recherche un stage de 3 à 6 mois en UI/UX ou Flutter à Cotonou.'
where id = '33333333-0000-0000-0000-000000000001';
update public.students set skills = array['Flutter','Dart','Firebase','API REST','Git'], school_verified = true,
  bio = 'Développeuse mobile, je cherche un stage en développement Flutter.' where id = '33333333-0000-0000-0000-000000000002';
update public.students set skills = array['React','Node.js','PostgreSQL','Docker','Git'],
  bio = 'Étudiant en M1, orienté back-end et DevOps.' where id = '33333333-0000-0000-0000-000000000003';

-- Admin
select pg_temp.mk_user('44444444-0000-0000-0000-000000000001', 'admin@stagelink.bj', '{"role":"etudiant","full_name":"Admin StageLink"}');
delete from public.students where id = '44444444-0000-0000-0000-000000000001';
update public.profiles set role = 'admin', status = 'verifie' where id = '44444444-0000-0000-0000-000000000001';

update public.profiles set status = 'verifie' where id in (
  '11111111-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000002',
  '22222222-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000003','22222222-0000-0000-0000-000000000004',
  '33333333-0000-0000-0000-000000000002','33333333-0000-0000-0000-000000000003');

-- Offres
insert into public.offers (id, company_id, title, domain, city, mode, stage_type, duration_months, start_date, positions, description, profile, missions, skills, niveau, paid, salary, deadline, status, views) values
('55555555-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','Développeur Mobile Flutter','Informatique','Cotonou','hybride','Stage professionnel',6,'2027-01-06',2,
 'Kkiapay recherche un(e) stagiaire développeur mobile pour renforcer l''équipe produit. Vous participerez au développement de l''application de paiement utilisée par plus de 3 000 marchands au Bénin et en Afrique de l''Ouest.',
 'Étudiant(e) en Licence 3 ou Master en informatique, curieux(se), autonome et motivé(e) par les produits mobiles à fort impact.',
 array['Développer de nouvelles fonctionnalités en Flutter / Dart','Intégrer les API REST de paiement et Firebase','Participer aux revues de code et aux tests'],
 array['Flutter','Dart','Firebase','API REST','Git'],'Licence 3',true,60000,'2027-01-31','active',980),
('55555555-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000004','Designer UI/UX junior','Design','Cotonou','presentiel','Stage professionnel',4,'2027-01-13',1,
 'Gozem cherche un(e) designer UI/UX pour concevoir les nouveaux parcours de la super-app.',
 'Étudiant(e) en design ou multimédia avec un portfolio.',
 array['Concevoir des maquettes et prototypes','Mener des tests utilisateurs','Maintenir le design system'],
 array['Figma','Prototypage','UX Research','UI/UX Design'],'Licence 3',true,50000,'2027-01-20','active',760),
('55555555-0000-0000-0000-000000000003','22222222-0000-0000-0000-000000000001','Développeur Flutter','Informatique','Cotonou','hybride','Stage professionnel',6,'2027-01-06',2,
 'Nous cherchons un développeur Flutter passionné pour rejoindre notre équipe lors d''un stage de 6 mois. Vous travaillerez sur des projets réels et contribuerez au développement de notre application mobile utilisée par plus de 50 000 clients.',
 'Étudiant(e) en L3 ou Master informatique, autonome et curieux(se).',
 array['Développer des écrans Flutter','Écrire des tests','Participer aux rituels agiles'],
 array['Flutter','Dart','Firebase','API REST','Git'],'Licence 3',true,60000,'2027-01-31','active',540),
('55555555-0000-0000-0000-000000000004','22222222-0000-0000-0000-000000000001','Designer UI/UX','Design','Cotonou','hybride','Stage professionnel',6,'2027-02-01',1,
 'Rejoignez l''équipe produit de TechCorp pour concevoir les interfaces de nos logiciels.',
 'Profil design ou multimédia, maîtrise de Figma.',
 array['Maquetter les nouvelles fonctionnalités','Améliorer l''ergonomie existante'],
 array['Figma','UI/UX Design','Prototypage'],'Licence 3',true,50000,'2027-01-25','active',410),
('55555555-0000-0000-0000-000000000005','22222222-0000-0000-0000-000000000001','Analyste données junior','Data','Cotonou','presentiel','Stage professionnel',3,'2027-02-01',1,
 'Analysez les données clients et produisez des tableaux de bord pour la direction.',
 'Étudiant(e) en statistiques, informatique ou économie.',
 array['Nettoyer et analyser les données','Construire des tableaux de bord Power BI'],
 array['SQL','Power BI','Excel','Python'],'Master 1',true,55000,'2027-01-28','active',340),
('55555555-0000-0000-0000-000000000006','22222222-0000-0000-0000-000000000003','Développeur Back-end Node.js','Informatique','Cotonou','teletravail','Stage professionnel',6,'2027-02-15',1,
 'MTN Bénin renforce son équipe digitale et recherche un stagiaire back-end.',
 'Étudiant(e) en Master informatique, à l''aise avec les API.',
 array['Développer des API Node.js','Concevoir des schémas PostgreSQL','Conteneuriser avec Docker'],
 array['Node.js','PostgreSQL','Docker','Git'],'Master 1',true,75000,'2027-02-05','active',620),
('55555555-0000-0000-0000-000000000007','22222222-0000-0000-0000-000000000003','Data Analyst','Data','Cotonou','hybride','Stage professionnel',6,'2027-01-20',2,
 'Participez aux analyses marketing et réseau de MTN Bénin.',
 'Étudiant(e) en data, statistiques ou informatique.',
 array['Analyser les usages clients','Automatiser des rapports'],
 array['SQL','Python','Excel','Power BI'],'Licence 3',true,75000,'2027-01-15','active',870),
('55555555-0000-0000-0000-000000000008','22222222-0000-0000-0000-000000000001','Assistant marketing digital','Marketing','Cotonou','presentiel','Stage professionnel',4,'2027-03-01',1,
 'Brouillon d''offre marketing digital.', '', array[]::text[], array['Réseaux sociaux','Canva'],'Licence 2',false,null,null,'brouillon',0)
on conflict (id) do nothing;

-- Candidatures (les déclencheurs créent les notifications et la convention)
insert into public.applications (id, offer_id, student_id, motivation, score, status) values
('66666666-0000-0000-0000-000000000001','55555555-0000-0000-0000-000000000003','33333333-0000-0000-0000-000000000002','Je développe en Flutter depuis deux ans et j''aimerais rejoindre TechCorp.',92,'nouvelle'),
('66666666-0000-0000-0000-000000000002','55555555-0000-0000-0000-000000000003','33333333-0000-0000-0000-000000000003','Je souhaite élargir mes compétences au mobile.',68,'nouvelle'),
('66666666-0000-0000-0000-000000000003','55555555-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000001','Le paiement mobile me passionne et Flutter est ma techno préférée.',88,'nouvelle'),
('66666666-0000-0000-0000-000000000004','55555555-0000-0000-0000-000000000002','33333333-0000-0000-0000-000000000001','Mon portfolio Figma montre plusieurs projets mobiles.',90,'nouvelle'),
('66666666-0000-0000-0000-000000000005','55555555-0000-0000-0000-000000000007','33333333-0000-0000-0000-000000000002','Les données télécoms m''intéressent beaucoup.',61,'nouvelle')
on conflict (id) do nothing;
update public.applications set status = 'en_examen' where id = '66666666-0000-0000-0000-000000000004' and status = 'nouvelle';
update public.applications set status = 'entretien' where id = '66666666-0000-0000-0000-000000000003' and status = 'nouvelle';
update public.applications set status = 'acceptee' where id = '66666666-0000-0000-0000-000000000001' and status = 'nouvelle';

update public.conventions set company_tutor = 'M. Koffi Adjaho', academic_tutor = 'Dr. Sènami Houessou'
where application_id = '66666666-0000-0000-0000-000000000001';

-- Messages
insert into public.messages (sender_id, receiver_id, body, created_at) values
('22222222-0000-0000-0000-000000000002','33333333-0000-0000-0000-000000000001','Bonjour Dieudonné, merci pour votre candidature. Seriez-vous disponible jeudi à 10h pour un entretien ?', now() - interval '3 hours'),
('33333333-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','Bonjour, oui jeudi 10h me convient parfaitement. Merci !', now() - interval '2 hours'),
('11111111-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000001','Bonjour Dieudonné, votre statut étudiant a bien été vérifié.', now() - interval '1 day');

-- Ressources Academy
insert into public.resources (title, description, category, type, url, level, minutes) values
('Comment créer un CV attrayant au Bénin','Structure, mots-clés et erreurs à éviter pour décrocher un entretien.','CV & Candidature','article','https://www.canva.com/fr_fr/cv/','Débutant',8),
('Réussir votre entretien d''embauche','Préparer ses réponses, poser les bonnes questions, faire bonne impression.','Entretien','article','https://www.welcometothejungle.com/fr/collections/entretien-d-embauche','Débutant',6),
('Top 5 des compétences 2026','Les compétences les plus demandées par les recruteurs béninois.','Marché','article',null,'Intermédiaire',5),
('Construire votre marque personnelle','Soigner son profil LinkedIn et son portfolio.','Personal branding','video','https://www.youtube.com/results?search_query=personal+branding+linkedin','Intermédiaire',12),
('Guide juridique du stagiaire au Bénin','Convention, durée, gratification : ce que dit la loi.','Juridique','ebook',null,'Débutant',10),
('Les DRH parlent : ce qu''ils attendent d''un stagiaire','Session live avec des responsables RH.','Webinaire','webinaire',null,'Tous niveaux',60);

-- Signalement de démo
insert into public.reports (reporter_id, target_type, target_label, reason, severity) values
('33333333-0000-0000-0000-000000000002','offre','Offre « Stage commercial terrain »','Frais d''inscription demandés aux candidats','haute');
