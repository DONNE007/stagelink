# StageLink

**La plateforme de stages au Bénin** — étudiants, entreprises et établissements réunis : matching par compétences, conventions de stage dématérialisées et suivi en temps réel.

🔗 Site en ligne : https://donne007.github.io/stagelink/

## Fonctionnalités

| Espace | Ce qui fonctionne |
| --- | --- |
| **Étudiant** | Inscription, profil et CV (PDF), recherche avec filtres et score de compatibilité, favoris, candidature avec lettre de motivation, suivi des candidatures, signature de la convention |
| **Entreprise** | Publication / modification / clôture / suppression d'offres, tri des candidats par compatibilité, entretien, acceptation ou refus, signature des conventions |
| **École** | Certification des étudiants, visa des conventions, suivi des stages, entreprises partenaires, rapports exportables (CSV) |
| **Admin** | Validation / suspension des comptes, gestion des entreprises et établissements, modération des offres et signalements, analytics, publication de ressources Academy |
| **Tous** | Messagerie en temps réel, notifications, paramètres du compte, convention générée en PDF |

Circuit de convention : **Entreprise signe → École vise → Étudiant signe**. Chaque étape notifie automatiquement la partie suivante.

## Technologies

- React 19 + Vite + Tailwind CSS
- Supabase : authentification, base PostgreSQL avec sécurité par ligne (RLS), stockage des CV, temps réel
- jsPDF pour la génération des conventions
- Hébergement : GitHub Pages (dossier `docs/`)

## Lancer le projet en local

```bash
npm install
npm run dev
```

## Base de données

Le schéma complet (tables, sécurité, déclencheurs, fonctions) est dans `supabase/schema.sql`, les données de démonstration dans `supabase/seed.sql`. Les exécuter dans l'éditeur SQL de Supabase.

## Comptes de démonstration

Mot de passe pour tous : `StageLink2026!` (comptes publics de démonstration — le compte administrateur a un mot de passe séparé, non publié).

| Rôle | Email |
| --- | --- |
| Étudiant | dieudonne.z@email.com · aicha.k@email.com |
| Entreprise | rh@techcorp.bj · jobs@kkiapay.me · stages@mtn.bj |
| École | stages@ifri.uac.bj |

## Déploiement

`npm run build` génère le site dans `docs/`, servi par GitHub Pages (branche `main`, dossier `/docs`).

---
© 2026 StageLink · Projet de ZANNOU Dieudonné
