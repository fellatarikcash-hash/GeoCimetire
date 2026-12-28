# Cahier des Charges & Spécifications Techniques — Version 4.3.0 (Stable)

**Application Web (PWA) :** **Geo-Cimetière** (`جيو مقبرة`)  
**Domaine de production :** `https://geocimetiere.org` (URL temporaire Icosnet : `https://197.140.11.9/~geocimet/`)  
**Version stable de référence :** **`v4.3.0-stable`** — *28 décembre 2026*  
**Périmètre actif :** **Cimetière d'Aïn El Beïda** (Oran, Algérie — ~130 ha, **126 carrés officiels A / B / C** : Partie A 51, Partie B 35, Partie C 40, **4 parkings P1–P4**) · **7 autres cimetières d'Oran** référencés en mode *« Bientôt disponible / قريباً »*  
**Conformité légale :** Loi algérienne n° 18-07 relative à la protection des données à caractère personnel  
**Architecture :** SPA React 19 + Vite 8 + PWA (Workbox, `registerType: 'prompt'`) + **API REST PHP 7.4.33+ / 8.x (PDO)** + **MySQL / MariaDB (`geocimet_db`)** *(sans Node.js ni Supabase en production)*  
**Règle de maintenance :** Ce cahier des charges (`CAHIER_DES_CHARGES.md` et sa copie synchronisée `public/CAHIER_DES_CHARGES.md`) est **mis à jour après chaque modification**.

---

## Journal des Modifications (Changelog)

- **Version 4.3.0-stable (28 décembre 2026) — Guidage vocal FR/AR, ajout photo-first avec GPS auto & pagination SQL côté serveur** :
  - **Guidage piéton vocal pas-à-pas en français et arabe (`useVoiceGuidance.ts`, `CemeteryMap.tsx`)** :
    - Nouveau hook `src/hooks/useVoiceGuidance.ts` basé sur l'API Web Speech (`window.speechSynthesis`) avec sélection automatique des voix `fr-FR` / `ar-DZ` (fallback `ar-SA`/`ar`), arrêt propre (`cancel()`) à l'arrêt du guidage ou au démontage, et repli gracieux si le navigateur ne supporte pas la synthèse vocale.
    - Contrôles tactiles accessibles (≥ 42 px) dans le bandeau de guidage : bouton **Activer / Couper la voix** (`aria-pressed`, déblocage iOS Safari au premier tap) et bouton **Répéter / إعادة**.
    - Annonces automatiques des transitions clés (départ, progression ≥ 25 m ou changement de cap, approche `≤ 18 m`, arrivée `≤ 8 m`) incluant le carré et le repère visuel.
  - **Ajout rapide par photo avec GPS automatique (`QuickPhotoCapture.tsx`, `QuickContributePanel.tsx`, `ContributeForm.tsx`)** :
    - Composant réutilisable `src/components/QuickPhotoCapture.tsx` avec prise de vue caméra native (`capture="environment"`), compression locale (`compressImageToDataUrl`, ≤ 1080 px, JPEG), aperçu immédiat et boutons **Reprendre / Retirer**.
    - Déclenchement automatique de la géolocalisation GPS haute précision et de la détection du carré/secteur dès la capture d'une photo (en mode carte rapide Étapes 1 et 3 ainsi qu'en tête du formulaire complet).
    - Téléversement automatique via `/api/index.php?action=upload` en ligne et sauvegarde locale sécurisée hors-ligne ; `src/devApiPlugin.ts` gère désormais l'enregistrement multipart local sécurisé dans `public/uploads/`.
  - **Recherche et pagination SQL côté serveur PHP 7.4+ (`public/api/index.php`, `src/devApiPlugin.ts`, `src/lib/phpApi.ts`, `src/App.tsx`, `src/components/PublicExplorer.tsx`)** :
    - En-têtes CORS exposés : `Access-Control-Expose-Headers: X-Total-Count, X-Limit, X-Offset`.
    - Filtres SQL préparés PDO à marqueurs uniques (compatibles `ATTR_EMULATE_PREPARES = false` et PHP 7.4.33+) pour `nom` / `nom_variants` (multi-colonnes FR/AR + conjoint + insensible aux espaces/tirets), `prenom` / `prenom_variants`, `carre`, `region` et `annee` (±2 ans sur `date_deces`).
    - Requête `SELECT COUNT(*)` exécutée avec les mêmes filtres (et masquage anonyme `statut != 'en_attente'`) retournant `X-Total-Count`, `X-Limit` et `X-Offset`.
    - Frontend paginé par tranches de 30 fiches (`fetchPublicTombesPaginated`) avec bouton accessible **« Afficher plus de résultats (X / Y) »** et maintien complet du secours hors-ligne.
  - **Alignement de version** : `public/version.json`, `CURRENT_APP_VERSION` (`src/hooks/useAppUpdate.ts`) et `pwaAppUpToDate` (`src/lib/i18n.tsx`) alignés sur **`4.3.0` / `v4.3.0`**.

- **Version 4.2.1-stable (28 décembre 2026) — Fluidité mobile, résilience aperçu/hors-ligne & notifications de mise à jour PWA** :
  - **Affinage CSS & animations tactiles mobiles (vue d'exploration)** :
    - `src/index.css` : animations GPU (`animate-sheet-slide-up`, `animate-panel-enter`, `animate-banner-in`), classes `.touch-manipulation` et `.momentum-scroll`, respect strict de `prefers-reduced-motion`.
    - `src/components/PublicExplorer.tsx` : barre de bascule Liste/Carte *sticky* avec `backdrop-blur-md`, transitions fluides entre panneaux, volets mobiles (*bottom sheets*) coulissants avec poignée de préhension et défilement inertiel, retours tactiles (`active:scale-*`) sur les filtres, secteurs, carrés correspondants et cartes défunts (avec micro-animation du chevron).
    - `src/components/CemeteryMap.tsx`, `src/components/DeceasedDetailCard.tsx` et `src/components/QuickContributePanel.tsx` : entrées animées des bannières/HUD de guidage avec flou d'arrière-plan et retours tactiles sur les boutons d'action.
  - **Correction des erreurs non-JSON dans l'aperçu sans PHP & secours hors-ligne enrichi** :
    - `src/devApiPlugin.ts` *(dev/preview uniquement, exclu du build `dist/`)* : middleware Vite interceptant `/api/index.php`, `/api/diagnostic.php`, `/api/upload.php` et `/api/healthcheck.php` pour servir du JSON conforme à partir de `/data/*.json` (évite le renvoi du script PHP brut).
    - `src/lib/phpApi.ts` : détection explicite des réponses PHP brutes (`<?php`, `declare(strict_types=1)`) avec message compréhensible.
    - `src/data/initialTombes.ts` & `src/App.tsx` : intégration des 3 sépultures authentiques (`A24`, `B24`, `B26`) au pool de recherche hors-ligne de secours.
  - **Vérification & notification des mises à jour PWA** :
    - `public/version.json` : métadonnées de version (`version`, `buildTime`, `name`, `channel`), exclu du cache Workbox (`navigateFallbackDenylist` et hors `includeAssets`).
    - `vite.config.ts` : passage de `registerType` à **`'prompt'`** pour laisser l'utilisateur valider la mise à jour depuis la notification.
    - `src/hooks/useAppUpdate.ts` : suivi de la version installée (`geocimetiere_installed_build`) et de la version différée (`geocimetiere_dismissed_update_build`), vérification croisée Service Worker + `/version.json?_t=...` (`cache: 'no-store'`) au démarrage, au retour en ligne (`online`), au retour au premier plan (`visibilitychange`), toutes les 45 min, et à la demande.
    - `src/components/PWAUpdateNotification.tsx`, `src/components/TopBar.tsx`, `src/components/GlobalFooter.tsx`, `src/lib/i18n.tsx` & `src/App.tsx` : notification bilingue FR/AR positionnée au-dessus de la barre de navigation mobile (*« Mettre à jour maintenant »* / *« Plus tard »*), toast *« Votre application est à jour »*, et bouton *« Vérifier les mises à jour »* accessible dans l'en-tête et le pied de page.
- **Version 4.2.0-stable (25 décembre 2026) — Plan officiel A/B/C (126 carrés), UX seniors mobile & audit QA complet** :
  - **Plan officiel A / B / C (126 carrés) & 4 parkings (`P1`–`P4`)** : reconstruction de `cemeteryZones.ts` (Partie A : 51, Partie B : 35, Partie C : 40), filtres par partie, nettoyage des 5 fiches démo hors périmètre et réattribution des 3 tombes authentiques (`A24`, `B24`, `B26`).
  - **Guidage piéton enrichi** : sélecteur de point de départ (`Ma position GPS`, `P1`–`P4`, `Entrée`, `Pt 50`, `Est`) avec aperçu de trajet sans GPS, distance + durée de marche estimée + cap cardinal bilingue, bandeaux d'approche (`≤ 18 m`) et d'arrivée (`≤ 8 m`), indicateur couleur de précision GPS + astuce signal faible, résumé 3 étapes repliable et bouton *« Voir tout le trajet »*.
  - **Optimisation smartphones & personnes âgées** : mode texte agrandi **`A+`** persistant (`localStorage`), champs `16px` (évitant le zoom automatique iOS), cibles tactiles ≥ 48–52 px, barre de navigation basse `66px` avec `safe-area-inset-bottom`, recherche vocale Web Speech API (`ar-DZ`/`fr-FR`), historique local des 5 dernières recherches et partage **WhatsApp** bilingue enrichi (carré, parking le plus proche, coordonnées, lien direct).
  - **Productivité terrain & famille** : saisie en série dans le même carré (`ContributeForm`), bloc **« Sépultures de la même famille »** (`DeceasedDetailCard`) et **tableau de bord admin de couverture des 126 carrés** (`AdminCoveragePanel` : barres A/B/C, précision GPS, liste filtrable des carrés vides).
  - **Audit QA & durcissement Sécurité / API PHP / PWA** :
    - `public/api/index.php` : IP client fiabilisée sur `REMOTE_ADDR` pour la limitation de débit (plus de contournement via `X-Forwarded-For`), masquage systématique des fiches `en_attente` aux visiteurs anonymes (y compris sur `?id=`), interdiction d'imposer `id` ou horodatage serveur lors d'un `POST` public, validation `photo_url` / dates (`≤ aujourd'hui`, `naissance ≤ décès`) / bornes GPS / longueurs UTF-8 maximales (`COLUMN_MAX_LENGTHS`), protection du compte propriétaire sur `PATCH`/`PUT`, rejet propre des filtres `datetime` invalides et vérification de l'encodage actif `utf8mb4` dans `?action=diagnostic`.
    - `public/api/config.php` : `APP_URL` harmonisé sur `https://geocimetiere.org`.
    - `public/uploads/.htaccess` : ajout de `<IfModule mod_php7.c>` pour PHP 7.4.33.
    - `public/api/healthcheck.php` : script de diagnostic autonome temporaire (strictement **PHP 7.4.33**) testant PDO, `utf8mb4`, `ERRMODE_EXCEPTION`, les **10 tables & colonnes**, `/uploads/` et un cycle CRUD optionnel annulé par `ROLLBACK` (`?crud_test=1`). **À supprimer du serveur Plesk après test.**
    - `vite.config.ts` : exclusion des requêtes admin authentifiées (`Authorization`) du cache Workbox `cemetery-api-cache` et ajout de `/CAHIER_DES_CHARGES.md` et `/api/healthcheck.php` à `navigateFallbackDenylist`.
    - Frontend (`phpApi.ts`, `AdminDashboard.tsx`, `PublicExplorer.tsx`, `ContributeForm.tsx`, `QuickContributePanel.tsx`, `DeceasedDetailCard.tsx`, `App.tsx`) : vérification des réponses `DELETE`, repli `PATCH → POST` strictement limité au statut HTTP `404`, validation coordonnées & dates avant envoi, garde anti-double-clic sur tous les formulaires, `AbortSignal` sur la vérification doublon, garde `Content-Type` JSON dans `PublicExplorer.tsx` et suppression de variable morte dans `App.tsx`.
- **Version 4.1.0-stable (23 décembre 2026) — Durcissement, ergonomie, médias & nettoyage complet** :
  - Diagnostic colonnes MySQL (`SHOW COLUMNS FROM`), `mysql_upgrade_schema.sql` idempotent, rate-limit, honeypot, tombes sans nom, marque unifiée **Geo-Cimetière / جيو مقبرة**, barre d'outils carte compacte, vidéo `/demo-guide.mp4`, flyer A4 `/flyer-fr-ar.{html,png,pdf}` et retrait des reliquats Supabase/Node.js.
- **Version 4.0 (Décembre 2026) — Migration complète Plesk PHP 7.4+ / MySQL (`geocimetiere.org`)** : API REST PDO PHP (`public/api/`), vérification serveur Firebase Auth RS256, compatibilité stricte PHP 7.4.33+, `src/lib/phpApi.ts`, tuiles OpenStreetMap Workbox et CI/CD GitHub Actions.
- **Versions 3.0 à 3.5** : file hors-ligne, arrêt `watchPosition`, recherche combinée année & carré, boussole magnétique, saisie bilingue FR/AR, clavier virtuel arabe, obstacles/allées fermées, calibration GPS, nom du conjoint, corbeille 30 jours et exports hors-ligne QR/PNG/HTML/CSV.

---

## 1. Architecture Technique & Infrastructure

### 1.1 Pile logicielle (Stack)

| Couche | Technologie | Rôle |
| --- | --- | --- |
| **Frontend SPA / PWA** | React 19, TypeScript, Vite 8, Tailwind CSS 4 | Interface bilingue FR/AR (LTR/RTL) optimisée seniors (`A+`), animations mobiles GPU, recherche phonétique & vocale, administration |
| **Cartographie** | Leaflet 1.9 + OpenStreetMap (`CacheFirst`) | Carte interactive, **126 carrés A/B/C**, **4 parkings P1–P4**, allées praticables/fermées, guidage piéton GPS |
| **Hors-ligne & Mises à jour** | `vite-plugin-pwa` (Workbox, `registerType: 'prompt'`) | Cache des assets, tuiles OSM, API publique **sans `Authorization`** (`NetworkFirst`), file `localStorage`, fiches de secours initiales & vérification automatique via `/version.json` |
| **Médias & Partage** | MP4 H.264 (`/demo-guide.mp4`), Flyer A4 (`/flyer-fr-ar.*`), `qrcode`, WhatsApp `wa.me`, Canvas HTML5 | Démonstration réelle (38 s), flyer imprimable FR/AR, partage WhatsApp enrichi, QR code, affiche PNG HD, carte HTML autonome, CSV |
| **API Backend** | PHP **7.4.33+** (compatible PHP 8.x) + PDO | API REST JSON sans framework, requêtes préparées, rate limit (`REMOTE_ADDR`), honeypot, validation dates/GPS/photo/longueurs UTF-8 |
| **Base de données** | MySQL / MariaDB (`utf8mb4_unicode_ci`) | Base `geocimet_db` — 10 tables relationnelles (`mysql_schema.sql` + `mysql_upgrade_schema.sql` + `mysql_migrate_abc_zones.sql`) |
| **Stockage médias** | Dossier serveur `/httpdocs/uploads/` | Photos JPG/PNG/WebP validées (max 5 Mo), noms UUID v4, exécution PHP désactivée (`mod_php`, `mod_php7`, `mod_php8`) |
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
├── version.json               ← Métadonnées de version pour détection des mises à jour PWA (hors precache)
├── sw.js & workbox-*.js       ← Service Worker (Workbox — mode prompt ; exclut vidéo, flyers, version.json, cahier des charges, healthcheck & API admin)
├── demo-guide.mp4             ← Vidéo de démonstration réelle (1280×720, 38 s)
├── flyer-fr-ar.{html,png,pdf} ← Flyer promotionnel A4 bilingue FR/AR imprimable
├── CAHIER_DES_CHARGES.md      ← Présent document téléchargeable depuis l'administration
├── assets/                    ← Bundles JS/CSS Vite, flyer-hero.jpg, qr-geocimetiere.{png,svg}
├── api/
│   ├── .htaccess              ← Bloque config.php & config.local.php, transmet Authorization Bearer
│   ├── config.php             ← Paramètres domaine, CORS, Firebase, chargement sécurisé des secrets MySQL
│   ├── config.local.php       ← Alternative locale (créée directement sur Plesk, non versionnée)
│   ├── index.php              ← API REST PDO complète, validations strictes, auth RS256, diagnostic
│   ├── upload.php             ← Alias vers index.php?action=upload
│   ├── diagnostic.php         ← Alias vers index.php?action=diagnostic
│   └── healthcheck.php        ← Diagnostic temporaire PDO / 10 tables / CRUD ROLLBACK (À SUPPRIMER après recette)
└── uploads/
    ├── .htaccess              ← Désactive l'exécution de tout script (mod_php, mod_php7, mod_php8)
    └── .gitkeep               ← Dossier d'écriture pour les photos (chmod 755)
```

*(Les scripts SQL `mysql_schema.sql`, `mysql_upgrade_schema.sql`, `mysql_import_data.sql` et `mysql_migrate_abc_zones.sql` restent strictement à la racine du dépôt et ne sont jamais copiés dans `/httpdocs/`.)*

---

## 2. Schéma de la Base de Données MySQL (`geocimet_db`)

Les **10 tables InnoDB** en `utf8mb4_unicode_ci` (`SET time_zone = '+00:00'`) :

| # | Table | Clé primaire | Lecture publique | Insertion publique | Rôle / Colonnes clés |
| --- | --- | --- | :---: | :---: | :--- |
| 1 | `wilayas` | `code` (`VARCHAR(10)`) | Oui | Non | **58 wilayas** préchargées (`01` à `58`, FR/AR) |
| 2 | `cimetieres` | `id` (`VARCHAR(64)`) | Oui | Non | **8 cimetières musulmans d'Oran** (Aïn El Beïda actif ; 7 autres *« Bientôt disponible / قريباً »*) |
| 3 | `tombes` | `id` (`VARCHAR(64)` UUID v4) | Oui *(hors `en_attente`)* | Oui *(forcée `en_attente`)* | Sépultures bilingues FR/AR (`nom`, `prenom`, `nom_conjoint`, `notes`, variantes `*_fr`/`*_ar`, `langue_reference`, `carre`, `region_carre`, `latitude`, `longitude`, `gps_accuracy`, `photo_url`, `statut`, `cible_tombe_id`, `cimetiere_id`, `wilaya_code`, `date_ajout`) |
| 4 | `admin_accounts` | `id` (`VARCHAR(64)` UUID v4) | Non (Admin) | Non (Admin) | Comptes administrateurs Google délégués (`email` unique ; propriétaire protégé en `PATCH`/`PUT`/`DELETE`) |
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
  - Filtres : `eq.<val>`, `neq.<val>`, `ilike.<motif>`, `gte.<val>`, `lte.<val>` (valeurs `datetime` invalides ignorées proprement).
  - Masquage systématique : pour `tombes`, les fiches `statut = 'en_attente'` sont **toujours** exclues pour les visiteurs anonymes (y compris sur `?id=`).
- `POST /api/index.php?table=<nom>` *(JSON ou `multipart/form-data`)*
  - Protections publiques : rate limiting par IP réelle `REMOTE_ADDR` (`12 req / 10 min`, HTTP `429` + `Retry-After`), honeypot (`_hp` / `website`), suppression de `id`/`date_ajout`/`date_creation` fournis par un client anonyme, validation stricte des bornes GPS, dates (`≤ aujourd'hui`, `naissance ≤ décès`), `photo_url` (chemins `/uploads/`, `http(s)://` ou `data:image/(jpeg|png|webp)` ≤ 65 Ko) et troncature UTF-8 conforme aux longueurs `VARCHAR`.
  - Règles forcées pour les visiteurs anonymes : `tombes` → `statut = 'en_attente'` ; `admin_messages` & `signalements` → `statut = 'nouveau'`.
- `PUT | PATCH /api/index.php?table=<nom>&id=<id>` *(Administrateur requis ; compte propriétaire protégé ; validations GPS/dates/photo/longueurs)*
- `DELETE /api/index.php?table=<nom>&id=<id>` *(Administrateur requis ; le compte propriétaire principal ne peut pas être supprimé)*

### 3.2 Actions dédiées

| Endpoint | Méthode | Accès | Description |
| --- | :---: | :---: | --- |
| `/api/upload.php` *(ou `?action=upload`)* | `POST` | Public *(20/10 min)* / Admin | Envoi `multipart/form-data`. Vérifie MIME réel (`finfo`), `getimagesize()`, taille ≤ 5 Mo, JPG/PNG/WebP, nom UUID v4 dans `/uploads/`. |
| `/api/index.php?action=me` | `GET` | Admin (Bearer) | Vérifie le jeton Firebase ID (RS256) et retourne `{ id, uid, email, displayName, role }`. |
| `/api/diagnostic.php` *(ou `?action=diagnostic`)* | `GET` | Public | Contrôle PHP 7.4+/extensions, identifiants MySQL, PDO + encodage actif `utf8mb4`, présence des **10 tables**, **colonnes requises (`SHOW COLUMNS FROM`)**, compteurs et `/uploads/`. |
| `/api/healthcheck.php` *(temporaire)* | `GET` | Public *(à supprimer après test)* | Audit JSON complet PHP 7.4.33 : PDO, `ERRMODE_EXCEPTION`, `utf8mb4`, détail des **10 tables** (moteur, collation, lignes, colonnes manquantes) et test CRUD transactionnel optionnel `?crud_test=1` avec `ROLLBACK`. |

---

## 4. Exigences Fonctionnelles (REQ-01 à REQ-32)

### Module 1 : Recherche, Accessibilité Seniors, Famille et Médias (REQ-01 à REQ-08)
- **REQ-01** : Interface bilingue `FR ↔ العربية` (LTR/RTL) sous la marque **Geo-Cimetière / جيو مقبرة**, clavier virtuel arabe intégré et mode texte agrandi **`A+`** persistant.
- **REQ-02** : Recherche phonétique bidirectionnelle FR/AR sur `nom`, `prenom`, `nom_conjoint` et variantes `*_fr`/`*_ar`, **dictée vocale** (`ar-DZ`/`fr-FR` selon support navigateur) et **5 recherches récentes locales**.
- **REQ-03** : Recherche publique protégée (≥ 2 caractères ou lien UUID direct), excluant `en_attente`, `non_identifiee` et propositions ciblées (`cibleTombeId`).
- **REQ-04** : Champ facultatif **nom du conjoint / d'épouse** (`nom_conjoint`), badge « Correspondance via nom d'époux ».
- **REQ-05** : Conservation des homonymes et filtres combinables : **Partie (A / B / C)**, **carré officiel**, **année de décès (`± 2 ans`)**.
- **REQ-06** : Résultats publics plafonnés à **1000 fiches** avec regroupement par carrés et bloc **« Sépultures de la même famille »** trié par proximité dans la fiche défunt.
- **REQ-07** : « Mes favoris (Hors ligne) » stocké localement (`localStorage`, jusqu'à 50 fiches consultables hors-ligne).
- **REQ-08** : Exports hors-ligne (affiche HD PNG, QR code, carte HTML autonome, `geo:lat,lng`, partage `#carte=...`, CSV), **partage WhatsApp enrichi bilingue** (nom, carré, parking le plus proche + marche, GPS, lien direct), vidéo **`/demo-guide.mp4`** et flyer A4 **`/flyer-fr-ar.{html,png,pdf}`**.

### Module 2 : Carte Interactive, 126 Carrés A/B/C et Guidage Piéton (REQ-09 à REQ-13)
- **REQ-09** : Carte Leaflet OpenStreetMap couvrant **Aïn El Beïda** (**126 carrés officiels A/B/C** + **4 parkings `P1`–`P4`**, seul site actif ; 7 autres cimetières d'Oran *« Bientôt disponible / قريباً »*). Barre d'outils compacte, contrôles zoom ≥ 44 px et couches isolées (`isolate z-0`).
- **REQ-10** : Repères clés et allées persistés dans `landmarks` / `cemetery_landmarks` avec `est_praticable`, `near_carre` et `coordinates_json`.
- **REQ-11** : Guidage piéton GPS temps réel avec sélecteur d'origine (`GPS`, `P1`–`P4`, `Entrée`, `Pt 50`, `Est`), estimation temps de marche, cap cardinal bilingue, alertes d'approche (`≤ 18 m`) et d'arrivée (`≤ 8 m`), boussole magnétique temps réel et arrêt garanti `clearWatch`.
- **REQ-12** : Tuiles OpenStreetMap mises en cache Workbox (`CacheFirst`, 600 tuiles / 30 jours), préchargement à la demande.
- **REQ-13** : File d'attente hors-ligne (`src/lib/offlineQueue.ts`) poussant automatiquement les contributions vers l'API PHP avec statut forcé `en_attente`.

### Module 3 : Contributions, Saisie en Série & Administration (REQ-14 à REQ-18, REQ-28 à REQ-29)
- **REQ-14** : Pointage de tombe dans le périmètre, **tombe sans nom** (`non_identifiee`, zoom ≥ 18), proposition ciblée (`cibleTombeId`), validation GPS (blocage > 15 m sauf dérogation explicite), validation dates (`naissance ≤ décès`, non futures) et protection anti-double-clic.
- **REQ-15** : Modération administrateur avec rafraîchissement automatique (60 s).
- **REQ-16** : Détection spatiale et phonétique des doublons.
- **REQ-17** : Tableau de bord administrateur complet (validation/édition bilingue avec contrôle lat/lng et dates, comparaison des propositions, visibilité cimetières, repères/allées, fusion des doublons, messages/signalements, comptes délégués).
- **REQ-18** : Corbeille 30 jours (`trashed_tombes`) conservant l'instantané pré-fusion avec restauration vérifiée.
- **REQ-28** : **Saisie en série** dans le même carré (`ContributeForm`) conservant zone, secteur et allée avec compteur de session.
- **REQ-29** : **Tableau de bord de couverture des 126 carrés** (`AdminCoveragePanel`) : progression A/B/C, répartition précision GPS (`≤5 m`, `5–15 m`, `>15 m`, `N/D`) et liste filtrable des carrés vides.

### Module 4 : Sécurité, Vie Privée, Photos et Diagnostic (REQ-19 à REQ-27)
- **REQ-19** : **Conformité Loi n° 18-07** : collecte minimale, masquage systématique des fiches `en_attente` (même par `?id=`) et exclusion des réponses admin du cache Workbox.
- **REQ-20** : **Upload sécurisé** (`/uploads/`, JPG/PNG/WebP ≤ 5 Mo, `finfo` + `getimagesize()`, UUID v4, `mod_php`/`mod_php7`/`mod_php8` off, rate limit 20/10 min).
- **REQ-21** : **Protection SQL, anti-spam & entrées** : requêtes préparées PDO (`ATTR_EMULATE_PREPARES => false`), liste blanche des 10 tables et colonnes, rate limit `12/10 min` basé sur `REMOTE_ADDR`, honeypot, blocage `id`/horodatage client en `POST` public, validations GPS/dates/URL photo et troncature UTF-8.
- **REQ-22** : **Authentification administrateur** : Firebase Auth Google Sign-In + vérification RS256 côté PHP (`OWNER_ADMIN_EMAIL` / `admin_accounts`, propriétaire protégé en `PATCH`/`PUT`/`DELETE`).
- **REQ-23** : **Source de vérité unique MySQL (`geocimet_db`)** : aucun résidu Supabase ni Node.js.
- **REQ-24** : **Protection des secrets** : identifiants chargés hors dépôt (`/geocimet_secrets.php` ou `config.local.php`).
- **REQ-25** : **CORS strict & en-têtes HTTP** (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Options -Indexes`).
- **REQ-26** : **Journal d'audit (`admin_audit_logs`)** traçant les actions de modération et demandes Loi n° 18-07.
- **REQ-27** : **Diagnostic complet (`/api/diagnostic.php` + `/api/healthcheck.php` temporaire)** vérifiant PHP 7.4+/extensions, PDO, `utf8mb4`, les 10 tables, toutes les colonnes attendues, `/uploads/` et cycle CRUD transactionnel `ROLLBACK`.

### Module 5 : Fluidité Mobile, Mises à Jour PWA, Guidage Vocal, Photo-First & Pagination SQL (REQ-30 à REQ-35)
- **REQ-30** : **Fluidité & animations tactiles mobiles** : transitions GPU (`animate-sheet-slide-up`, `animate-panel-enter`, `animate-banner-in`), `.touch-manipulation`, `.momentum-scroll`, barre Liste/Carte *sticky* floutée, volets coulissants avec poignée de préhension et respect de `prefers-reduced-motion`.
- **REQ-31** : **Notification & vérification des mises à jour PWA** : contrôle croisé Service Worker (`registerType: 'prompt'`) et `/version.json` (`no-store`) au démarrage, retour en ligne, retour au premier plan, toutes les 45 min et en mode manuel (*TopBar* + *GlobalFooter*), bannière bilingue FR/AR *« Mettre à jour maintenant »* / *« Plus tard »*.
- **REQ-32** : **Résilience aperçu sans PHP & secours hors-ligne** : middleware dev/preview `src/devApiPlugin.ts` servant les données JSON locales sur `/api/*` (jamais embarqué dans `dist/`), détection des réponses PHP brutes dans `phpApi.ts`, et intégration des 3 fiches authentiques (`initialTombes.ts`) au secours hors-ligne.
- **REQ-33** : **Guidage piéton vocal bilingue FR/AR (`useVoiceGuidance.ts`)** : synthèse vocale pas-à-pas (distance, cap cardinal, accès recommandé, approche `≤ 18 m`, arrivée `≤ 8 m`, repère visuel) avec bouton d'activation/coupure et répétition à la demande.
- **REQ-34** : **Ajout rapide photo-first avec GPS automatique (`QuickPhotoCapture.tsx`)** : capture caméra native (`capture="environment"`), compression locale JPEG ≤ 1080 px, aperçu avec reprise/suppression, déclenchement automatique du GPS et détection du carré/secteur, et téléversement via `/api/index.php?action=upload`.
- **REQ-35** : **Recherche & pagination SQL côté serveur PHP** : requêtes PDO préparées à marqueurs uniques (`nom`/`nom_variants`, `prenom`/`prenom_variants`, `carre`, `region`, `annee` ±2 ans), comptage `SELECT COUNT(*)` exposé via `X-Total-Count`, `X-Limit`, `X-Offset`, et chargement progressif par tranches de 30 résultats.

---

## 5. Procédure de Déploiement & Mise à Niveau Plesk Icosnet

1. **Base de données** :
   - Nouvelle installation : importer `mysql_schema.sql` puis `mysql_import_data.sql` dans phpMyAdmin (`geocimet_db`).
   - Base existante : importer **`mysql_upgrade_schema.sql`** puis **`mysql_migrate_abc_zones.sql`** (ajout idempotent des colonnes manquantes et nettoyage des anciennes fiches hors périmètre A/B/C).
2. **Secrets MySQL** : maintenir `/geocimet_secrets.php` (recommandé, hors `/httpdocs/`) ou `/httpdocs/api/config.local.php` avec `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
3. **Déploiement CI/CD** : pousser `main` sur GitHub (`.github/workflows/deploy.yml` publie `dist/` sur `production`) puis déclencher *Pull now* dans Plesk Git.
4. **Permissions & SSL** : vérifier `chmod 755` sur `/httpdocs/uploads/`, certificat Let's Encrypt actif sur `geocimetiere.org`, et domaines autorisés dans Firebase Auth.
5. **Recette finale** :
   - Tester `https://geocimetiere.org/api/healthcheck.php?crud_test=1` et vérifier que `overall_status` est `"OK"` (`10/10` tables + CRUD `ROLLBACK` réussi).
   - **Supprimer immédiatement `/httpdocs/api/healthcheck.php`** après validation.
   - Vérifier `/api/diagnostic.php` depuis le tableau de bord administrateur.

---

## 6. Critères d'Acceptation (AC-01 à AC-29)

| ID | Critère de Validation | Statut |
| :--- | :--- | :---: |
| **AC-01 à AC-13** | Recherche phonétique FR/AR plafonnée à 1000 fiches, conjoint, corbeille 30j, stabilité Leaflet, RTL/LTR, clavier arabe, obstacles allées, calibration GPS, bilinguisme, file hors-ligne, boussole. | Validé |
| **AC-14** | Build Vite 100 % statique dans `dist/` sans Node.js ni Supabase, Workbox excluant les médias lourds, `/version.json` et les requêtes admin `Authorization`. | Validé |
| **AC-15** | API REST PDO (`public/api/*.php`) 100 % compatible **PHP 7.4.33** et **PHP 8.x**. | Validé |
| **AC-16** | Diagnostic `/api/diagnostic.php` + `/api/healthcheck.php` temporaire (PDO, `utf8mb4`, 10 tables, colonnes, CRUD `ROLLBACK`). | Validé |
| **AC-17** | Anti-spam (`REMOTE_ADDR` rate limit + honeypot), blocage `id`/horodatage public, validation GPS/dates/photo/longueurs UTF-8 et protection compte propriétaire. | Validé |
| **AC-18 à AC-20** | Marque **Geo-Cimetière / جيو مقبرة**, barre d'outils compacte, vidéo `/demo-guide.mp4` et flyer `/flyer-fr-ar.*`. | Validé |
| **AC-21** | Plan officiel **126 carrés A/B/C** + **4 parkings `P1`–`P4`** et tableau de bord admin de couverture (`AdminCoveragePanel`). | Validé |
| **AC-22** | Guidage piéton enrichi (origine GPS/P1–P4, estimation marche, alertes approche/arrivée, précision GPS). | Validé |
| **AC-23** | Accessibilité seniors mobile (`A+` persistant, champs `16px`, boutons ≥ 48 px, recherche vocale, 5 recherches récentes, partage WhatsApp enrichi). | Validé |
| **AC-24** | Saisie en série dans le même carré, sépultures de la même famille et vérification anti-double-clic + dates cohérentes sur tous les formulaires. | Validé |
| **AC-25** | Animations mobiles fluides (`animate-sheet-slide-up`, `animate-panel-enter`, `animate-banner-in`, `momentum-scroll`, `touch-manipulation`) respectant `prefers-reduced-motion`. | Validé |
| **AC-26** | Notification & vérification manuelle/automatique des mises à jour PWA (`registerType: 'prompt'` + `/version.json`), relais JSON dev/preview (`devApiPlugin.ts`) et détection des scripts PHP bruts. | Validé |
| **AC-27** | Guidage vocal piéton FR/AR (`useVoiceGuidance.ts`) avec activation/coupure, répétition, annonces approche/arrivée et arrêt propre. | Validé |
| **AC-28** | Ajout rapide photo-first (`QuickPhotoCapture.tsx`) compressant l'image localement, déclenchant automatiquement le GPS et téléversant via `/api/index.php?action=upload`. | Validé |
| **AC-29** | Recherche & pagination SQL côté serveur PHP 7.4+ avec en-têtes `X-Total-Count`, `X-Limit`, `X-Offset` exposés en CORS et bouton *« Afficher plus de résultats (X / Y) »*. | Validé |

---
*Fin du Cahier des Charges v4.3.0-stable — Geo-Cimetière (`https://geocimetiere.org`)*
