-- ============================================================================
-- Geo-Cimetière — Mise à niveau idempotente du schéma MySQL / MariaDB (Plesk)
-- Base cible : geocimet_db (sélectionner la base dans phpMyAdmin avant import)
-- Compatible MySQL 5.7+, MySQL 8.0+ et MariaDB 10.x (sans procédure stockée)
-- Ajoute uniquement les colonnes manquantes sans toucher aux données existantes.
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ----------------------------------------------------------------------------
-- 1. Table `tombes` : colonnes optionnelles bilingues, GPS, multi-cimetières
-- ----------------------------------------------------------------------------
SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'nom_fr'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `nom_fr` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'nom_ar'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `nom_ar` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'prenom_fr'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `prenom_fr` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'prenom_ar'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `prenom_ar` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'nom_conjoint_fr'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `nom_conjoint_fr` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'nom_conjoint_ar'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `nom_conjoint_ar` VARCHAR(160) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'notes_fr'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `notes_fr` TEXT DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'notes_ar'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `notes_ar` TEXT DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'langue_reference'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `langue_reference` VARCHAR(5) NOT NULL DEFAULT ''fr'''
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'gps_accuracy'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `gps_accuracy` DOUBLE DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'photo_url'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `photo_url` TEXT DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'cible_tombe_id'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `cible_tombe_id` VARCHAR(64) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'cimetiere_id'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `cimetiere_id` VARCHAR(64) NOT NULL DEFAULT ''ain-el-beida'''
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tombes' AND COLUMN_NAME = 'wilaya_code'),
  'SELECT 1',
  'ALTER TABLE `tombes` ADD COLUMN `wilaya_code` VARCHAR(10) NOT NULL DEFAULT ''31'''
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ----------------------------------------------------------------------------
-- 2. Tables `landmarks` et `cemetery_landmarks` : tracés d'allées
-- ----------------------------------------------------------------------------
SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'landmarks' AND COLUMN_NAME = 'coordinates_json'),
  'SELECT 1',
  'ALTER TABLE `landmarks` ADD COLUMN `coordinates_json` LONGTEXT DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'landmarks' AND COLUMN_NAME = 'est_praticable'),
  'SELECT 1',
  'ALTER TABLE `landmarks` ADD COLUMN `est_praticable` TINYINT(1) NOT NULL DEFAULT 1'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'landmarks' AND COLUMN_NAME = 'near_carre'),
  'SELECT 1',
  'ALTER TABLE `landmarks` ADD COLUMN `near_carre` VARCHAR(120) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cemetery_landmarks' AND COLUMN_NAME = 'coordinates_json'),
  'SELECT 1',
  'ALTER TABLE `cemetery_landmarks` ADD COLUMN `coordinates_json` LONGTEXT DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cemetery_landmarks' AND COLUMN_NAME = 'near_carre'),
  'SELECT 1',
  'ALTER TABLE `cemetery_landmarks` ADD COLUMN `near_carre` VARCHAR(120) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cemetery_landmarks' AND COLUMN_NAME = 'est_praticable'),
  'SELECT 1',
  'ALTER TABLE `cemetery_landmarks` ADD COLUMN `est_praticable` TINYINT(1) NOT NULL DEFAULT 1'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ----------------------------------------------------------------------------
-- 3. Table `signalements` : libellé de tombe & date de création
-- ----------------------------------------------------------------------------
SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'signalements' AND COLUMN_NAME = 'tombe_label'),
  'SELECT 1',
  'ALTER TABLE `signalements` ADD COLUMN `tombe_label` VARCHAR(255) DEFAULT NULL'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @q = (SELECT IF(
  EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'signalements' AND COLUMN_NAME = 'date_creation'),
  'SELECT 1',
  'ALTER TABLE `signalements` ADD COLUMN `date_creation` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP'
));
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ----------------------------------------------------------------------------
-- 4. Nettoyage éventuel d'une ligne corrompue dans `trashed_tombes`
-- ----------------------------------------------------------------------------
DELETE FROM `trashed_tombes` WHERE TRIM(`tombe`) NOT LIKE '{%';
