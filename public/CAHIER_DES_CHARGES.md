# Cahier des Charges & Spécifications Techniques — Version 4.1 (Stable)

**Application Web (PWA) :** **Geo-Cimetière** (`جيو مقبرة`)  
**Domaine de production :** `https://geocimetiere.org` (URL temporaire Icosnet : `https://197.140.11.9/~geocimet/`)  
**Version stable de référence :** **`v4.1.0-stable`** — *23 décembre 2026*  
**Périmètre actif :** **Cimetière d'Aïn El Beïda** (Oran, Algérie — ~130 ha, 103 carrés délimités) · **7 autres cimetières d'Oran** référencés en mode *« Bientôt disponible / قريباً »*  
**Conformité légale :** Loi algérienne n° 18-07 relative à la protection des données à caractère personnel  
**Architecture :** SPA React 19 + Vite 8 + PWA (Workbox) + **API REST PHP 7.4.33+ / 8.x (PDO)** + **MySQL / MariaDB (`geocimet_db`)** *(sans Node.js ni Supabase)*

---

## Journal des Modifications (Changelog)

- **Version 4.1.0-stable (23 décembre 2026) — Durcissement, ergonomie, médias & nettoyage complet** :
  - **Diagnostic de colonnes MySQL & migration idempotente (`REQ-27`)** : ajout de la vérification colonne par colonne (`SHOW COLUMNS FROM`) dans `/api/index.php?action=diagnostic`. Création de **`mysql_upgrade_schema.sql`** (idempotent, compatible MySQL 5.7/8.0 et MariaDB sans procédure stockée) couvrant `tombes`, `landmarks`, `cemetery_landmarks` (`coordinates_json`, `near_carre`, `est_praticable`) et `signalements` (`tombe_label`, `date_creation`), ainsi que le script de données initiales **`mysql_import_data.sql`**.
  - **Anti-spam, validation GPS & tombes sans nom (`REQ-14, REQ-21`)** : ajout de la limitation de débit par IP côté PHP (`enforceRateLimit` : 20 uploads / 10 min, 12 soumissions publiques / 10 min avec HTTP `429` + `Retry-After`), du champ piège honeypot (`checkHoneypot` sur `_hp`/`website`), de la validation stricte des coordonnées GPS (`lat ∈ [-90, 90]`, `lng ∈ [-180, 180]`) et de la prise en charge des contributions de **tombes sans nom** (`non_identifiee`, forcées en `statut = 'en_attente'`).
  - **Harmonisation marque, domaine & ouverture progressive (`REQ-01, REQ-09`)** : unification complète sur **« Geo-Cimetière — جيو مقبرة »** et **`https://geocimetiere.org/`** (HTML, OpenGraph, canonique, manifeste PWA, i18n FR/AR, exports hors-ligne). Seul **Aïn El Beïda** est actif et sélectionnable ; les **7 autres cimetières d'Oran** sont affichés désactivés avec la mention **« Bientôt disponible / قريباً »** (`isCemeteryAvailable()`).
  - **Interface cartographique allégée (`REQ-09`)** : remplacement des 8 boutons flottants sur deux rangées par une barre compacte unique (`Ajouter`, `Plan | Satellite`, `Outils`) avec menu déroulant (`Carrés`, `Repères`, `Mode nuit`, `Carte hors-ligne`), rail vertical d'icônes (`GPS`, `Recentrer`, `+` sur mobile) et protection contre les chevauchements sur petit écran.
  - **Vidéo de démonstration réelle & flyer A4 FR/AR imprimable (`REQ-08`)** : ajout de la vidéo HD **`/demo-guide.mp4`** (1280×720, 38 s) lue nativement dans l'onglet principal de `VideoGuidesModal` (et depuis le pied de page), accompagnée du flyer bilingue A4 (**`/flyer-fr-ar.{html,png,pdf}`**) et du QR code réel vers `https://geocimetiere.org/`. Exclusion de ces médias lourds du pré-cache Workbox.
  - **Nettoyage des reliquats Supabase / Node.js / IA (`REQ-23`)** : suppression de `supabase_schema.sql`, retrait de toutes les références `supabase` dans les types, `AdminDashboard.tsx`, `QuickContributePanel.tsx` et `.env.example` (alignés sur `mysql`), et retrait des paquets inutilisés de `package.json` (`@google/genai`, `dotenv`, `express`, `firebase-admin`, `motion`, `@types/express`, `tsx`).
  - **Vérification de stabilité** : build Vite production réussi, `tsc --noEmit` à 0 erreur, analyse lexicale PHP 7.4 propre sur les 4 fichiers `public/api/*.php`, scripts SQL équilibrés et aucun fichier `.sql`, `.env` ou pièce jointe privée exposé dans `dist/`.
- **Version 4.0 (Décembre 2026) — Migration complète Plesk PHP 7.4+ / MySQL (`geocimetiere.org`)** : abandon de Node.js/Supabase, création de l'API REST PDO PHP (`public/api/`), vérification serveur Firebase Auth RS256, compatibilité stricte PHP 7.4.33+, migration du client `src/lib/phpApi.ts`, tuiles OpenStreetMap avec cache Workbox et CI/CD GitHub Actions vers la branche `production`.
- **Version 3.5 (Décembre 2026)** : file hors-ligne (`en_attente` strict via `cibleTombeId`), arrêt automatique `watchPosition` (`clearWatch`), recherche combinée année (`± 2 ans`) & carré (`1–103`), boussole magnétique temps réel (`DeviceOrientationEvent` iOS/Android).
- **Version 3.4 (Décembre 2026)** : modèle bilingue explicite (`*_fr`, `*_ar`, `langue_reference`), formulaires bilingues simultanés FR/AR avec translittération en temps réel.
- **Version 3.3 (Décembre 2026)** : clavier virtuel arabe intégré, obstacles / allées fermées (`est_praticable`) et accès piétons (`pedestrian_access`), calibration GPS continue (`accuracy ≤ 5 m`).
- **Version 3.2 (Décembre 2026)** : nom du conjoint (`nom_conjoint`), garde-fous Leaflet (`leafletSafe.ts` + `ResizeObserver`), fusion des doublons.
- **Version 3.0 (Décembre 2026)** : séparation des statuts (`valide`, `en_attente`, `non_identifiee`), corbeille 30 jours (et anonymisation Loi 18-07 à 7 jours), PWA hors-ligne et exports QR/PNG/HTML/CSV.

---

## 1. Architecture Technique & Infrastructure

### 1.1 Pile logicielle (Stack)

| Couche | Technologie | Rôle |
| --- | --- | --- |
| **Frontend SPA / PWA** | React 19, TypeScript, Vite 8, Tailwind CSS 4 | Interface bilingue FR/AR (LTR/RTL), recherche phonétique, administration |
| **Cartographie** | Leaflet 1.9 + OpenStreetMap (`CacheFirst`) | Carte interactive, 103 carrés, barre d'outils compacte, allées praticables/fermées, guidage GPS |
| **Hors-ligne & Cache** | `vite-plugin-pwa` (Workbox) | Cache des assets, tuiles OSM, requêtes API publiques (`NetworkFirst`), file de contributions `localStorage` |
| **Médias & Partage** | MP4 H.264 (`/demo-guide.mp4`), Flyer A4 (`/flyer-fr-ar.*`), `qrcode`, Canvas HTML5 | Démonstration réelle (38 s), flyer imprimable FR/AR, QR code, affiche PNG HD, carte HTML autonome, CSV |
| **API Backend** | PHP **7.4.33+** (compatible PHP 8.x) + PDO | API REST JSON sans framework, requêtes préparées, rate limit, honeypot, liste blanche des tables/colonnes |
| **Base de données** | MySQL / MariaDB (`utf8mb4_unicode_ci`) | Base `geocimet_db` — 10 tables relationnelles (`mysql_schema.sql` + `mysql_upgrade_schema.sql`) |
| **Stockage médias** | Dossier serveur `/httpdocs/uploads/` | Photos JPG/PNG/WebP validées (max 5 Mo), noms UUID v4, exécution de scripts désactivée |
| **Authentification Admin** | Firebase Auth (Google Sign-In) + RS256 côté PHP | Jeton Bearer vérifié côté serveur via les certificats publics x509 de Google |
| **CI/CD** | GitHub Actions (`.github/workflows/deploy.yml`) | Build `npm run build` sur `main` → publication de `./dist` vers la branche `production` |

### 1.2 Paramètres d'hébergement Plesk Icosnet *(sans aucun secret)*

| Paramètre | Valeur |
| --- | --- |
| Offre | `STANDARD 5Go Plesk` |
| Domaine | **`https://geocimetiere.org`** *(canonique)* |
| URL temporaire | `https://197.140.11.9/~geocimet/` |
| Panneau Plesk | `https://ssl4.icosnethosting.com:8443/` |
| Serveur / IP | `SSL4` — `197.140.11.9` |
| Version PHP | PHP `7.4.33` (code compatible PHP `7.4+` et `8.x`) |
| Serveurs DNS | `ssl4.icosnethosting.com` (`197.140.11.9`) · `dns3.icosnethosting.com` (`197.140.10.152`) |
| Messagerie POP3 / SMTP | `mail.geocimetiere.org` (ports 995 / 465) |
| Base MySQL cible | `geocimet_db` sur `localhost` *(identifiants stockés uniquement sur Plesk)* |
| Projet Firebase Auth | `project-cadebca4-608c-453e-9d3` *(domaines autorisés : `geocimetiere.org`, `www.geocimetiere.org`)* |
| Administrateur principal | `fellatarik@gmail.com` *(comptes délégués gérés dans `admin_accounts`)* |

### 1.3 Arborescence de production (`/httpdocs/`)

```text
/geocimet_secrets.php          ← Recommandé (hors /httpdocs/) : DB_USER / DB_PASS
/httpdocs/
├── .htaccess                  ← Réécriture SPA (excluant /api/ et /uploads/), MIME, sécurité, blocage /assets/aistudio/
├── index.html                 ← Point d'entrée SPA (canonical https://geocimetiere.org/)
├── manifest.webmanifest       ← Manifeste PWA (« Geo-Cimetière — جيو مقبرة »)
├── sw.js & workbox-*.js       ← Service Worker (Workbox — exclut vidéo & flyers du pré-cache)
├── demo-guide.mp4             ← Vidéo de démonstration réelle (1280×720, 38 s)
├── flyer-fr-ar.{html,png,pdf} ← Flyer promotionnel A4 bilingue FR/AR imprimable
├── CAHIER_DES_CHARGES.md      ← Présent document téléchargeable depuis l'administration
├── assets/                    ← Bundles JS/CSS Vite, flyer-hero.jpg, qr-geocimetiere.{png,svg}
├── api/
│   ├── .htaccess              ← Bloque config.php & config.local.php, transmet Authorization Bearer
│   ├── config.php             ← Paramètres domaine, CORS, Firebase, chargement sécurisé des secrets MySQL
│   ├── config.local.php       ← Alternative locale (créée directement sur Plesk, non versionnée)
│   ├── index.php              ← API REST PDO complète, rate limit, honeypot, upload, auth RS256, diagnostic colonnes
│   ├── upload.php             ← Alias vers index.php?action=upload
│   └── diagnostic.php         ← Alias vers index.php?action=diagnostic
└── uploads/
    ├── .htaccess              ← Désactive l'exécution de tout script
    └── .gitkeep               ← Dossier d'écriture pour les photos (chmod 755)
```

*(Les scripts SQL `mysql_schema.sql`, `mysql_upgrade_schema.sql` et `mysql_import_data.sql` restent strictement à la racine du dépôt et ne sont jamais copiés dans `/httpdocs/`.)*

---

## 2. Schéma de la Base de Données MySQL (`geocimet_db`)

Les **10 tables InnoDB** en `utf8mb4_unicode_ci` (`SET time_zone = '+00:00'`) :

| # | Table | Clé primaire | Lecture publique | Insertion publique | Rôle / Colonnes clés |
| --- | --- | --- | :---: | :---: | :--- |
| 1 | `wilayas` | `code` (`VARCHAR(10)`) | Oui | Non | **58 wilayas** préchargées (`01` à `58`, FR/AR) |
| 2 | `cimetieres` | `id` (`VARCHAR(64)`) | Oui | Non | **8 cimetières musulmans d'Oran** (Aïn El Beïda actif ; 7 autres *« Bientôt disponible / قريباً »*) |
| 3 | `tombes` | `id` (`VARCHAR(64)` UUID v4) | Oui *(hors `en_attente`)* | Oui *(forcée `en_attente`)* | Sépultures bilingues FR/AR (`nom`, `prenom`, `nom_conjoint`, `notes`, variantes `*_fr`/`*_ar`, `langue_reference`, `carre`, `region_carre`, `latitude`, `longitude`, `gps_accuracy`, `photo_url`, `statut`, `cible_tombe_id`, `cimetiere_id`, `wilaya_code`, `date_ajout`) |
| 4 | `admin_accounts` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Non (Admin) | Comptes administrateurs Google délégués (`email` unique) |
| 5 | `admin_audit_logs` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Non (Admin) | Journal d'audit (`action`, `summary`, `admin_email`, `target_id`, `target_label`, `is_loi_18_07`, `timestamp`) |
| 6 | `admin_messages` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Oui *(forcée `nouveau`)* | Messages, réclamations et demandes Loi n° 18-07 |
| 7 | `cemetery_landmarks` | `id` (`VARCHAR(100)`) | Oui | Non | Repères du cimetière (`kind`, `name_fr/ar`, `description_fr/ar`, `latitude`, `longitude`, `near_carre`, `est_praticable`, `coordinates_json`) |
| 8 | `landmarks` | `id` (`VARCHAR(100)`) | Oui | Non | Table active des repères et allées (`est_praticable`, `near_carre`, `coordinates_json`) |
| 9 | `signalements` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Oui *(forcée `nouveau`)* | Signalements rapides (`tombe_id`, `tombe_label`, `motif`, `commentaire`, `statut`, `date_creation`) |
| 10 | `trashed_tombes` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Non (Admin) | Corbeille 30 jours et instantané pré-fusion (`tombe` JSON, `original_primary_snapshot` JSON) |

---

## 3. Spécification de l'API REST PHP (`/api/index.php`)

### 3.1 Endpoints CRUD

- `GET /api/index.php?table=<nom>&<filtres>&q=<texte>&order=<col>.asc|desc&limit=1..1000&offset=0..`
  - Filtres : `eq.<val>`, `neq.<val>`, `ilike.<motif>`, `gte.<val>`, `lte.<val>`.
  - Masquage automatique : pour `tombes`, les fiches `statut = 'en_attente'` sont exclues pour les visiteurs anonymes.
- `POST /api/index.php?table=<nom>` *(JSON ou `multipart/form-data`)*
  - Protections publiques : rate limiting par IP (`12 req / 10 min`, HTTP `429` + `Retry-After`), honeypot (`_hp` / `website`), bornes GPS strictes (`lat ∈ [-90, 90]`, `lng ∈ [-180, 180]`).
  - Règles forcées pour les visiteurs anonymes : `tombes` → `statut = 'en_attente'` (y compris **tombes sans nom** `non_identifiee` avec libellé auto `'Tombe sans nom'`) ; `admin_messages` & `signalements` → `statut = 'nouveau'`.
- `PUT | PATCH /api/index.php?table=<nom>&id=<id>` *(Administrateur requis)*
- `DELETE /api/index.php?table=<nom>&id=<id>` *(Administrateur requis ; le compte propriétaire principal ne peut pas être supprimé)*

### 3.2 Actions dédiées

| Endpoint | Méthode | Accès | Description |
| --- | :---: | :---: | --- |
| `/api/upload.php` *(ou `?action=upload`)* | `POST` | Public *(20/10 min)* / Admin | Envoi `multipart/form-data`. Vérifie MIME réel (`finfo`), `getimagesize()`, taille ≤ 5 Mo, JPG/PNG/WebP, nom UUID v4 dans `/uploads/`. |
| `/api/index.php?action=me` | `GET` | Admin (Bearer) | Vérifie le jeton Firebase ID (RS256) et retourne `{ id, uid, email, displayName, role }`. |
| `/api/diagnostic.php` *(ou `?action=diagnostic`)* | `GET` | Public | Contrôle PHP 7.4+/extensions, présence des identifiants MySQL, connexion PDO, présence des **10 tables**, **vérification des colonnes requises (`SHOW COLUMNS FROM`)**, compteurs et écriture `/uploads/`. |

---

## 4. Exigences Fonctionnelles (REQ-01 à REQ-27)

### Module 1 : Recherche, Translittération, Conjoint et Médias (REQ-01 à REQ-08)
- **REQ-01** : Interface bilingue instantanée `FR ↔ العربية` (LTR/RTL) sous la marque **Geo-Cimetière / جيو مقبرة**, clavier virtuel arabe intégré (`بن`, `ولد`, `ال`, `عبد`, `بو`, `أبو`) et préservation de la langue d'origine (`langue_reference`).
- **REQ-02** : Recherche phonétique bidirectionnelle FR/AR sur `nom`, `prenom`, `nom_conjoint` et variantes `*_fr`/`*_ar`, suggestions en temps réel et moteur unifié en ligne / hors-ligne.
- **REQ-03** : Recherche publique protégée (≥ 2 caractères ou lien UUID direct), excluant `en_attente`, `non_identifiee` et propositions ciblées (`cibleTombeId`).
- **REQ-04** : Champ facultatif **nom du conjoint / d'épouse** (`nom_conjoint`), recherchable seul ou combiné, affiché selon la langue de référence avec badge « Correspondance via nom d'époux ».
- **REQ-05** : Conservation distincte des homonymes et filtres facultatifs repliables sur mobile : **année de décès (`± 2 ans`)** et **carré (`1` à `103`)**.
- **REQ-06** : Résultats publics plafonnés à **1000 fiches** avec regroupement par carrés.
- **REQ-07** : « Mes favoris (Hors ligne) » stocké localement (`localStorage`, jusqu'à 50 fiches consultables hors-ligne, avec groupes et export/import).
- **REQ-08** : Exports hors-ligne autonomes (affiche HD PNG, QR code, carte HTML autonome, `geo:lat,lng`, partage `#carte=...`, CSV), **vidéo démo réelle `/demo-guide.mp4`** intégrée dans `VideoGuidesModal` et **flyer A4 bilingue `/flyer-fr-ar.{html,png,pdf}`**.

### Module 2 : Carte Interactive, Obstacles, Accès Piétons et Guidage (REQ-09 à REQ-13)
- **REQ-09** : Carte Leaflet OpenStreetMap couvrant **Aïn El Beïda** (103 carrés, seul site actif) avec les **7 autres cimetières d'Oran** marqués *« Bientôt disponible / قريباً »* (`isCemeteryAvailable()`). Barre d'outils flottante épurée (1 ligne + menu déroulant `Outils` + rail vertical `GPS`/`Recentrer`), protégée par `leafletSafe.ts` + `ResizeObserver`.
- **REQ-10** : Repères clés et allées persistés dans `landmarks` / `cemetery_landmarks` avec `est_praticable`, `near_carre` et `coordinates_json`.
- **REQ-11** : Guidage piéton GPS temps réel évitant les allées fermées, **boussole magnétique temps réel** (iOS/Android + bascule cap GPS) et arrêt garanti de `watchPosition` (`clearWatch`).
- **REQ-12** : Tuiles OpenStreetMap mises en cache Workbox (`CacheFirst`, 600 tuiles / 30 jours), préchargement à la demande depuis le menu `Outils`.
- **REQ-13** : File d'attente hors-ligne (`src/lib/offlineQueue.ts`) poussant automatiquement les contributions vers l'API PHP avec statut forcé `en_attente`.

### Module 3 : Contributions Publiques, Calibration Terrain et Modération (REQ-14 à REQ-18)
- **REQ-14** : Pointage de tombe dans le périmètre, identification de **tombe sans nom** (`non_identifiee`, zoom ≥ 18) et proposition ciblée (`cibleTombeId`). Saisie bilingue FR/AR et calibration GPS continue (`accuracy ≤ 5 m`, forçage `5–12 m` après 15 s).
- **REQ-15** : Modération administrateur avec rafraîchissement périodique automatique.
- **REQ-16** : Détection spatiale et phonétique des doublons.
- **REQ-17** : Tableau de bord administrateur complet : validation/édition bilingue, comparaison des propositions, gestion des cimetières, repères/allées, fusion des doublons, messages/signalements, comptes délégués et indicateur de statut **MySQL (`geocimet_db`)**.
- **REQ-18** : Corbeille 30 jours (`trashed_tombes`) conservant l'instantané pré-fusion avec restauration en un clic.

### Module 4 : Sécurité, Vie Privée, Photos et Diagnostic (REQ-19 à REQ-27)
- **REQ-19** : **Conformité Loi n° 18-07** : collecte minimale, traitement des demandes via `admin_messages` et masquage des fiches `en_attente`.
- **REQ-20** : **Upload sécurisé** (`/uploads/`, JPG/PNG/WebP ≤ 5 Mo, `finfo` + `getimagesize()`, UUID v4, exécution de scripts désactivée, rate limit 20/10 min).
- **REQ-21** : **Protection SQL, anti-spam & entrées** : requêtes préparées PDO (`ATTR_EMULATE_PREPARES => false`), liste blanche des 10 tables et colonnes, rate limit `12/10 min` sur `POST` public, honeypot (`_hp`/`website`) et validation GPS stricte.
- **REQ-22** : **Authentification administrateur** : Firebase Auth Google Sign-In + vérification RS256 côté PHP (`OWNER_ADMIN_EMAIL` / `admin_accounts`).
- **REQ-23** : **Source de vérité unique MySQL (`geocimet_db`)** : aucun résidu Supabase ni Node.js dans le code applicatif, les types ou `.env.example`.
- **REQ-24** : **Protection des secrets** : identifiants chargés hors dépôt (`/geocimet_secrets.php` ou `config.local.php`) ; exclusion automatique de `dist/assets/aistudio/`.
- **REQ-25** : **CORS strict & en-têtes HTTP** (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Options -Indexes`).
- **REQ-26** : **Journal d'audit (`admin_audit_logs`)** traçant les actions de modération et demandes Loi n° 18-07.
- **REQ-27** : **Diagnostic complet (`/api/diagnostic.php`)** vérifiant PHP 7.4+/extensions, PDO, les 10 tables, **toutes les colonnes attendues**, les compteurs et `/uploads/`.

---

## 5. Procédure de Déploiement & Mise à Niveau Plesk Icosnet

1. **Base de données** :
   - Nouvelle installation : importer `mysql_schema.sql` puis `mysql_import_data.sql` dans phpMyAdmin (`geocimet_db`).
   - Base existante : importer **`mysql_upgrade_schema.sql`** (ajout idempotent des colonnes manquantes sans perte de données).
2. **Secrets MySQL** : maintenir `/geocimet_secrets.php` (recommandé, hors `/httpdocs/`) ou `/httpdocs/api/config.local.php` avec `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
3. **Déploiement CI/CD** : pousser `main` sur GitHub (`.github/workflows/deploy.yml` publie `dist/` sur `production`) puis déclencher *Pull now* dans Plesk Git.
4. **Permissions & SSL** : vérifier `chmod 755` sur `/httpdocs/uploads/`, certificat Let's Encrypt actif sur `geocimetiere.org`, et domaines autorisés dans Firebase Auth.
5. **Recette finale** : lancer **« Lancer le test en direct »** (ou `/api/diagnostic.php`) et confirmer que les 6 lignes (incluant **Vérification des colonnes MySQL**) sont au vert.

---

## 6. Critères d'Acceptation (AC-01 à AC-20)

| ID | Critère de Validation | Statut |
| :--- | :--- | :---: |
| **AC-01** | Recherche publique plafonnée à 1000 fiches, ≥ 2 caractères, excluant `en_attente`, `non_identifiee` et propositions ciblées. | Validé |
| **AC-02** | Recherche phonétique `nom OR nom_conjoint` FR/AR (en ligne et hors-ligne) avec badge « Correspondance via nom d'époux ». | Validé |
| **AC-03** | Corbeille 30 jours et fusion des doublons avec instantané de restauration (`trashed_tombes`). | Validé |
| **AC-04** | Stabilité Leaflet sur mobile/bureau sans erreur `Invalid LatLng (NaN, NaN)`. | Validé |
| **AC-05** | Téléchargement direct du Cahier des Charges v4.1 depuis `/CAHIER_DES_CHARGES.md`. | Validé |
| **AC-06** | Interface bilingue RTL (arabe) / LTR (français) responsive mobile et bureau. | Validé |
| **AC-07** | Clavier virtuel arabe et suggestions phonétiques temps réel fonctionnels. | Validé |
| **AC-08** | Bascule admin d'une allée en « Fermée / Obstacle » persistée dans MySQL et prise en compte dans le guidage. | Validé |
| **AC-09** | Calibration GPS assistée (`accuracy ≤ 5 m`, forçage `5–12 m` après 15 s) et `clearWatch`. | Validé |
| **AC-10** | Saisie bilingue simultanée FR/AR, `langue_reference` et affichage prioritaire. | Validé |
| **AC-11** | File hors-ligne poussant toute contribution avec `statut = 'en_attente'` (forcé côté PHP). | Validé |
| **AC-12** | Filtres combinés année de décès (`± 2 ans`) et numéro de carré (`1–103`). | Validé |
| **AC-13** | Boussole magnétique temps réel avec autorisation iOS Safari et bascule cap GPS. | Validé |
| **AC-14** | Build Vite 100 % statique dans `dist/` sans Node.js ni Supabase, excluant `dist/assets/aistudio/` et les médias lourds du pré-cache Workbox. | Validé |
| **AC-15** | API REST PDO (`public/api/*.php`) 100 % compatible **PHP 7.4.33** et **PHP 8.x**. | Validé |
| **AC-16** | Diagnostic `/api/diagnostic.php` incluant la **vérification des colonnes MySQL** (`SHOW COLUMNS FROM`) + `mysql_upgrade_schema.sql` idempotent. | Validé |
| **AC-17** | Anti-spam (rate limit HTTP `429` + honeypot), validation GPS stricte et prise en charge des tombes sans nom (`non_identifiee`). | Validé |
| **AC-18** | Marque **Geo-Cimetière / جيو مقبرة** & URL canonique **`https://geocimetiere.org/`** alignées partout ; seul Aïn El Beïda est actif (7 autres cimetières d'Oran désactivés *« Bientôt disponible / قريباً »*). | Validé |
| **AC-19** | Barre d'outils flottante de la carte allégée (1 ligne + menu `Outils` + rail vertical) sans chevauchement mobile. | Validé |
| **AC-20** | Lecture native de `/demo-guide.mp4` dans `VideoGuidesModal` et mise à disposition du flyer A4 bilingue `/flyer-fr-ar.{html,png,pdf}`. | Validé |

---
*Fin du Cahier des Charges v4.1.0-stable — Geo-Cimetière (`https://geocimetiere.org`)*
