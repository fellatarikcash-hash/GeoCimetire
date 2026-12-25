-- ============================================================================
-- Mémoire d'Aïn El Beïda — Import complémentaire des données MySQL (Plesk)
-- Base cible : geocimet_db (sélectionner la base dans phpMyAdmin avant import)
-- Script idempotent (INSERT IGNORE) : n'écrase aucune fiche déjà présente.
-- Contient : 8 cimetières d'Oran, 17 repères (landmarks) et 3 sépultures réelles.
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ----------------------------------------------------------------------------
-- 1. Les 8 cimetières musulmans de la wilaya d'Oran
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `cimetieres` (`id`, `wilaya_code`, `nom_fr`, `nom_ar`, `commune_fr`, `commune_ar`, `superficie_hectares`, `latitude`, `longitude`, `zoom_defaut`, `actif`) VALUES
  ('ain-el-beida', '31', 'Cimetière d''Aïn El Beïda', 'مقبرة عين البيضاء', 'Oran / Es Sénia', 'وهران / السانية', 130, 35.6612, -0.6592, 16, 1),
  ('sidi-el-houari', '31', 'Cimetière des Planteurs / Sidi El Houari', 'مقبرة سيدي الهواري / بلانتور', 'Oran', 'وهران', NULL, 35.7035, -0.6625, 17, 1),
  ('sidi-chami', '31', 'Cimetière de Sidi Chami', 'مقبرة سيدي الشحمي', 'Sidi Chami', 'سيدي الشحمي', NULL, 35.6725, -0.5895, 16, 1),
  ('bir-el-djir', '31', 'Cimetière de Bir El Djir', 'مقبرة بئر الجير', 'Bir El Djir', 'بئر الجير', NULL, 35.7255, -0.5485, 16, 1),
  ('el-kerma', '31', 'Cimetière d''El Kerma', 'مقبرة الكرمة', 'El Kerma', 'الكرمة', NULL, 35.6185, -0.5980, 16, 1),
  ('es-senia', '31', 'Cimetière d''Es Sénia', 'مقبرة السانية', 'Es Sénia', 'السانية', NULL, 35.6450, -0.6270, 16, 1),
  ('mers-el-kebir', '31', 'Cimetière de Mers El Kébir', 'مقبرة المرسى الكبير', 'Mers El Kébir', 'المرسى الكبير', NULL, 35.7310, -0.6970, 16, 1),
  ('sidi-el-bachir', '31', 'Cimetière de Sidi El Bachir', 'مقبرة سيدي البشير', 'Bir El Djir / Sidi El Bachir', 'بئر الجير / سيدي البشير', NULL, 35.6910, -0.5360, 16, 1);

-- ----------------------------------------------------------------------------
-- 2. Les 17 repères d'Aïn El Beïda (source : /data/landmarks.json)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `landmarks` (`id`, `kind`, `name_fr`, `name_ar`, `description_fr`, `description_ar`, `latitude`, `longitude`, `near_carre`, `est_praticable`) VALUES
  ('gate-main', 'gate', 'Entrée Principale / El Chouhada (Partie A)', 'المدخل الرئيسي / الشهداء (الجزء A)', 'Accès principal côté route d’Aïn El Beïda, devant la mosquée (Carrés A01–A02)', 'المدخل الرئيسي جهة طريق عين البيضاء أمام المسجد (المربعان A01–A02)', 35.6632, -0.66527, 'Carré A01', 1),
  ('gate-north', 'gate', 'Entrée Point 50 (Nord / A10–B06)', 'مدخل النقطة 50 (الشمال / A10–B06)', 'Jonction de la route Nord avec la voie 07 séparant les Parties A et B (Carrés A10 / B06)', 'تقاطع الطريق الشمالي مع الممر الفاصل بين الجزأين A وB (المربعان A10 / B06)', 35.663411, -0.661666, 'Carré B06', 1),
  ('gate-east', 'gate', 'Accès Est', 'المدخل الشرقي', 'Entrée côté Est vers les carrés orientaux (Partie C : C33 à C40)', 'المدخل الشرقي نحو المربعات الشرقية (الجزء C: C33 إلى C40)', 35.66263, -0.64825, 'Carré C40', 1),
  ('gate-southwest', 'gate', 'Accès Sud-Ouest', 'المدخل الجنوبي الغربي', 'Extrémité Sud de l’allée Ouest, vers les carrés du secteur Sud', 'نهاية الممر الغربي جنوبًا نحو مربعات القطاع الجنوبي', 35.657141, -0.664221, 'Carré A46', 1),
  ('mosque-main', 'mosque', 'Mosquée / Salle de prière (Salat al-Janaza)', 'المسجد / قاعة صلاة الجنازة', 'Bâtiment de prière funéraire à l’entrée principale Nord-Ouest', 'مسجد صلاة الجنازة عند المدخل الرئيسي (الشمال الغربي)', 35.663085, -0.665304, 'Carré A01', 1),
  ('parking-main', 'parking', 'Parking principal (Nord-Ouest)', 'موقف السيارات الرئيسي (الشمال الغربي)', 'Stationnement visiteurs le long de l’accès principal Nord-Ouest', 'موقف سيارات الزوار بمحاذاة المدخل الرئيسي', 35.66346, -0.66562, 'Carré A01', 1),
  ('parking-north', 'parking', 'Parking Nord (Centre)', 'موقف السيارات الشمالي (الوسط)', 'Stationnement le long de la voie d’accès Nord (extérieur du mur)', 'موقف سيارات على طول الطريق الشمالي خارج السور', 35.66362, -0.66193, 'Carré A10', 1),
  ('parking-east', 'parking', 'Parking Est', 'موقف السيارات الشرقي', 'Stationnement en bout de voie de desserte devant l’accès Est', 'موقف سيارات أمام المدخل الشرقي', 35.66287, -0.64847, 'Carré C40', 1),
  ('water-west', 'water', 'Point d’eau — Croisement Nord-Ouest', 'نقطة ماء — تقاطع الشمال الغربي', 'Carrefour de l’allée Nord et de l’allée Nord–Sud Ouest', 'عند تقاطع الممر الشمالي والممر الغربي (شمال–جنوب)', 35.662791, -0.66347, 'Carré A08', 1),
  ('water-center', 'water', 'Point d’eau — Carrefour central', 'نقطة ماء — التقاطع المركزي', 'Intersection centrale des grandes allées (Nord–Sud et Est–Ouest)', 'عند التقاطع المركزي للممرات الرئيسية (شمال–جنوب وشرق–غرب)', 35.661763, -0.661923, 'Carré B18', 1),
  ('water-center-east', 'water', 'Point d’eau — Carrefour Centre-Est', 'نقطة ماء — تقاطع الوسط الشرقي', 'Carrefour en trois branches sur l’allée Nord (secteur Centre-Est)', 'تقاطع ثلاثي على الممر الشمالي (القطاع الأوسط الشرقي)', 35.662164, -0.657567, 'Carré B07', 1),
  ('water-southwest', 'water', 'Point d’eau — Carrefour Sud-Ouest', 'نقطة ماء — تقاطع الجنوب الغربي', 'Croisement de l’allée Sud et de l’allée Nord–Sud Ouest', 'تقاطع الممر الجنوبي والممر الغربي', 35.65804, -0.664127, 'Carré A47', 1),
  ('water-east', 'water', 'Point d’eau — Secteur Est', 'نقطة ماء — القطاع الشرقي', 'Carrefour de l’allée transversale dans le secteur Est', 'تقاطع الممر العرضي في القطاع الشرقي', 35.660905, -0.651882, 'Carré C35', 1),
  ('pa-carre-01', 'pedestrian_access', 'Accès piéton Partie A (A01–A16)', 'وصول مشاة للجزء A (A01–A16)', 'Passage piéton dégagé entre l’allée Nord et les carrés A01 à A16', 'ممر مشاة مفتوح بين الممر الشمالي والمربعات A01 إلى A16', 35.662854, -0.664059, 'Carré A07', 1),
  ('pa-carre-34', 'pedestrian_access', 'Accès piéton Partie B (B12–B24)', 'وصول مشاة للجزء B (B12–B24)', 'Entrée piétonne centrale praticable depuis la grande allée transversale', 'مدخل مشاة مركزي سالك انطلاقًا من الممر العرضي الرئيسي', 35.661696, -0.66125, 'Carré B18', 1),
  ('pa-carre-19', 'pedestrian_access', 'Accès piéton Sud-Ouest (A25–A48)', 'وصول مشاة الجنوب الغربي (A25–A48)', 'Entrée piétonne au croisement de l’allée Sud et de l’allée Ouest', 'مدخل مشاة عند تقاطع الممر الجنوبي والممر الغربي', 35.658991, -0.663983, 'Carré A29', 1),
  ('pa-carre-93', 'pedestrian_access', 'Accès piéton Partie C (C19–C36)', 'وصول مشاة للجزء C (C19–C36)', 'Entrée piétonne praticable vers les carrés orientaux (Partie C : C19 à C36)', 'مدخل مشاة سالك نحو المربعات الشرقية (الجزء C: C19 إلى C36)', 35.661047, -0.654355, 'Carré C27', 1);

-- ----------------------------------------------------------------------------
-- 3. Les 3 sépultures réelles identifiées (source : /data/tombes.json)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `tombes` (`id`, `nom`, `prenom`, `nom_conjoint`, `nom_fr`, `prenom_fr`, `nom_conjoint_fr`, `notes`, `notes_fr`, `langue_reference`, `date_naissance`, `date_deces`, `carre`, `region_carre`, `latitude`, `longitude`, `statut`, `cimetiere_id`, `wilaya_code`, `date_ajout`) VALUES
  ('9bcdc933-06d5-4f9a-8fd0-dc75fa32e52a', 'HAFSI', 'WAHCHIA', 'FELLA AHMED', 'HAFSI', 'WAHCHIA', 'FELLA AHMED', NULL, NULL, 'fr', NULL, NULL, 'Carré B26', 'Partie B - Allée 4', 35.6595, -0.65868, 'valide', 'ain-el-beida', '31', '2026-12-11 19:09:28'),
  ('b933cbbb-91d3-4bfc-8d38-4a8bd4736719', 'FELLA', 'MOHAND AREZKI', NULL, 'FELLA', 'MOHAND AREZKI', NULL, NULL, NULL, 'fr', NULL, NULL, 'Carré A24', 'Partie A - Allée 2', 35.660553, -0.662791, 'valide', 'ain-el-beida', '31', '2026-12-11 19:06:16'),
  ('ae7516d9-217f-4911-a035-a0e7fc6f2d2b', 'FELLA', 'AHMED', NULL, 'FELLA', 'AHMED', NULL, NULL, NULL, 'fr', NULL, NULL, 'Carré B24', 'Partie B - Allée 1', 35.660736, -0.66201, 'valide', 'ain-el-beida', '31', '2026-12-11 19:05:44');

-- ----------------------------------------------------------------------------
-- 4. Optionnel : supprimer une éventuelle ligne corrompue dans trashed_tombes
--    (à décommenter si l'onglet Corbeille affichait : "tombe" is not valid JSON)
-- ----------------------------------------------------------------------------
-- DELETE FROM `trashed_tombes` WHERE TRIM(`tombe`) NOT LIKE '{%';
