-- ============================================================================
-- Geo-Cimetière — Migration vers le découpage officiel A / B / C (Aïn El Beïda)
-- Base cible : geocimet_db (phpMyAdmin sur Plesk)
-- Script idempotent : met à jour les tombes déjà identifiées et les repères
-- depuis l'ancienne numérotation (1..103) vers le plan officiel (A01–C40).
-- ============================================================================

SET NAMES utf8mb4;

-- 1. Mise à jour des 3 sépultures réelles identifiées d'Aïn El Beïda
UPDATE `tombes`
  SET `carre` = 'Carré B26', `region_carre` = 'Partie B - Allée 4'
  WHERE `id` = '9bcdc933-06d5-4f9a-8fd0-dc75fa32e52a';

UPDATE `tombes`
  SET `carre` = 'Carré A24', `region_carre` = 'Partie A - Allée 2'
  WHERE `id` = 'b933cbbb-91d3-4bfc-8d38-4a8bd4736719';

UPDATE `tombes`
  SET `carre` = 'Carré B24', `region_carre` = 'Partie B - Allée 1'
  WHERE `id` = 'ae7516d9-217f-4911-a035-a0e7fc6f2d2b';

-- 2. Si d'autres tombes d'Aïn El Beïda utilisent encore l'ancien numéro direct
--    (ex. 'Carré 01'..'Carré 75' avec correspondance 1-à-1 vérifiée) :
UPDATE `tombes` SET `carre` = 'Carré A02' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 01';
UPDATE `tombes` SET `carre` = 'Carré A03' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 02';
UPDATE `tombes` SET `carre` = 'Carré A04' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 03';
UPDATE `tombes` SET `carre` = 'Carré A05' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 04';
UPDATE `tombes` SET `carre` = 'Carré A06' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 43';
UPDATE `tombes` SET `carre` = 'Carré A12' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 05';
UPDATE `tombes` SET `carre` = 'Carré A13' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 06';
UPDATE `tombes` SET `carre` = 'Carré A14' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 07';
UPDATE `tombes` SET `carre` = 'Carré A15' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 08';
UPDATE `tombes` SET `carre` = 'Carré A16' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 09';
UPDATE `tombes` SET `carre` = 'Carré A19' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 10';
UPDATE `tombes` SET `carre` = 'Carré A20' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 11';
UPDATE `tombes` SET `carre` = 'Carré A21' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 12';
UPDATE `tombes` SET `carre` = 'Carré A22' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 13';
UPDATE `tombes` SET `carre` = 'Carré A23' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 14';
UPDATE `tombes` SET `carre` = 'Carré A26' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 16';
UPDATE `tombes` SET `carre` = 'Carré A27' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 17';
UPDATE `tombes` SET `carre` = 'Carré A28' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 18';
UPDATE `tombes` SET `carre` = 'Carré A29' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 19';
UPDATE `tombes` SET `carre` = 'Carré A30' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 20';
UPDATE `tombes` SET `carre` = 'Carré A31' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 25';
UPDATE `tombes` SET `carre` = 'Carré A33' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 21';
UPDATE `tombes` SET `carre` = 'Carré A34' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 22';
UPDATE `tombes` SET `carre` = 'Carré A35' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 23';
UPDATE `tombes` SET `carre` = 'Carré A36' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 24';
UPDATE `tombes` SET `carre` = 'Carré A37' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 27';
UPDATE `tombes` SET `carre` = 'Carré A38' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 28';
UPDATE `tombes` SET `carre` = 'Carré A39' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 29';
UPDATE `tombes` SET `carre` = 'Carré A41' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 26';
UPDATE `tombes` SET `carre` = 'Carré A42' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 30';
UPDATE `tombes` SET `carre` = 'Carré A43' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 31';
UPDATE `tombes` SET `carre` = 'Carré A44' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 32';
UPDATE `tombes` SET `carre` = 'Carré A45' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 33';
UPDATE `tombes` SET `carre` = 'Carré A46' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 34';
UPDATE `tombes` SET `carre` = 'Carré A47' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 35';
UPDATE `tombes` SET `carre` = 'Carré A48' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 36';

UPDATE `tombes` SET `carre` = 'Carré B06' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 37';
UPDATE `tombes` SET `carre` = 'Carré B05' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 38';
UPDATE `tombes` SET `carre` = 'Carré B04' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 39';
UPDATE `tombes` SET `carre` = 'Carré B03' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 40';
UPDATE `tombes` SET `carre` = 'Carré B02' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 41';
UPDATE `tombes` SET `carre` = 'Carré B12' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 44';
UPDATE `tombes` SET `carre` = 'Carré B11' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 45';
UPDATE `tombes` SET `carre` = 'Carré B10' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 46';
UPDATE `tombes` SET `carre` = 'Carré B09' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 47';
UPDATE `tombes` SET `carre` = 'Carré B08' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 48';
UPDATE `tombes` SET `carre` = 'Carré B07' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 49';
UPDATE `tombes` SET `carre` = 'Carré B18' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 50';
UPDATE `tombes` SET `carre` = 'Carré B17' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 51';
UPDATE `tombes` SET `carre` = 'Carré B16' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 52';
UPDATE `tombes` SET `carre` = 'Carré B15' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 53';
UPDATE `tombes` SET `carre` = 'Carré B14' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 54';
UPDATE `tombes` SET `carre` = 'Carré B13' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 55';
UPDATE `tombes` SET `carre` = 'Carré B24' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 57';
UPDATE `tombes` SET `carre` = 'Carré B23' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 58';
UPDATE `tombes` SET `carre` = 'Carré B22' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 59';
UPDATE `tombes` SET `carre` = 'Carré B21' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 60';
UPDATE `tombes` SET `carre` = 'Carré B20' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 61';
UPDATE `tombes` SET `carre` = 'Carré B19' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 62';
UPDATE `tombes` SET `carre` = 'Carré B30' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 63';
UPDATE `tombes` SET `carre` = 'Carré B29' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 64';
UPDATE `tombes` SET `carre` = 'Carré B28' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 66';
UPDATE `tombes` SET `carre` = 'Carré B27' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 67';
UPDATE `tombes` SET `carre` = 'Carré B26' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 68';
UPDATE `tombes` SET `carre` = 'Carré B25' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 69';
UPDATE `tombes` SET `carre` = 'Carré B36' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 70';
UPDATE `tombes` SET `carre` = 'Carré B35' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 71';
UPDATE `tombes` SET `carre` = 'Carré B34' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 72';
UPDATE `tombes` SET `carre` = 'Carré B33' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 73';
UPDATE `tombes` SET `carre` = 'Carré B32' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 74';
UPDATE `tombes` SET `carre` = 'Carré B31' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 75';

UPDATE `tombes` SET `carre` = 'Carré C01' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 76';
UPDATE `tombes` SET `carre` = 'Carré C07' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 77';
UPDATE `tombes` SET `carre` = 'Carré C13' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 78';
UPDATE `tombes` SET `carre` = 'Carré C02' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 80';
UPDATE `tombes` SET `carre` = 'Carré C08' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 81';
UPDATE `tombes` SET `carre` = 'Carré C14' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 82';
UPDATE `tombes` SET `carre` = 'Carré C19' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 83';
UPDATE `tombes` SET `carre` = 'Carré C24' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 92';
UPDATE `tombes` SET `carre` = 'Carré C27' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 84';
UPDATE `tombes` SET `carre` = 'Carré C03' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 56';
UPDATE `tombes` SET `carre` = 'Carré C09' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 91';
UPDATE `tombes` SET `carre` = 'Carré C15' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 95';
UPDATE `tombes` SET `carre` = 'Carré C20' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 96';
UPDATE `tombes` SET `carre` = 'Carré C25' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 97';
UPDATE `tombes` SET `carre` = 'Carré C28' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 98';
UPDATE `tombes` SET `carre` = 'Carré C04' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 65';
UPDATE `tombes` SET `carre` = 'Carré C10' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 100';
UPDATE `tombes` SET `carre` = 'Carré C16' WHERE `cimetiere_id` = 'ain-el-beida' AND `carre` = 'Carré 101';

-- 3. Mise à jour des repères d'orientation (landmarks)
UPDATE `landmarks` SET `name_fr` = 'Entrée Principale / El Chouhada (Partie A)', `name_ar` = 'المدخل الرئيسي / الشهداء (الجزء A)', `near_carre` = 'Carré A01' WHERE `id` = 'gate-main';
UPDATE `landmarks` SET `name_fr` = 'Entrée Point 50 (Nord / A10–B06)', `name_ar` = 'مدخل النقطة 50 (الشمال / A10–B06)', `near_carre` = 'Carré B06' WHERE `id` = 'gate-north';
UPDATE `landmarks` SET `near_carre` = 'Carré C40' WHERE `id` IN ('gate-east', 'parking-east');
UPDATE `landmarks` SET `near_carre` = 'Carré A46' WHERE `id` = 'gate-southwest';
UPDATE `landmarks` SET `near_carre` = 'Carré A01' WHERE `id` IN ('mosque-main', 'parking-main');
UPDATE `landmarks` SET `near_carre` = 'Carré A10' WHERE `id` = 'parking-north';
UPDATE `landmarks` SET `near_carre` = 'Carré A08' WHERE `id` = 'water-west';
UPDATE `landmarks` SET `near_carre` = 'Carré B18' WHERE `id` IN ('water-center', 'pa-carre-34');
UPDATE `landmarks` SET `near_carre` = 'Carré B07' WHERE `id` = 'water-center-east';
UPDATE `landmarks` SET `near_carre` = 'Carré A47' WHERE `id` = 'water-southwest';
UPDATE `landmarks` SET `near_carre` = 'Carré C35' WHERE `id` = 'water-east';
UPDATE `landmarks` SET `name_fr` = 'Accès piéton Partie A (A01–A16)', `name_ar` = 'وصول مشاة للجزء A (A01–A16)', `near_carre` = 'Carré A07' WHERE `id` = 'pa-carre-01';
UPDATE `landmarks` SET `name_fr` = 'Accès piéton Partie B (B12–B24)', `name_ar` = 'وصول مشاة للجزء B (B12–B24)' WHERE `id` = 'pa-carre-34';
UPDATE `landmarks` SET `name_fr` = 'Accès piéton Sud-Ouest (A25–A48)', `name_ar` = 'وصول مشاة الجنوب الغربي (A25–A48)', `near_carre` = 'Carré A29' WHERE `id` = 'pa-carre-19';
UPDATE `landmarks` SET `name_fr` = 'Accès piéton Partie C (C19–C36)', `name_ar` = 'وصول مشاة للجزء C (C19–C36)', `near_carre` = 'Carré C27' WHERE `id` = 'pa-carre-93';

-- 4. Suppression des 5 anciennes fiches de démonstration hors périmètre d'Aïn El Beïda
DELETE FROM `tombes` WHERE `id` IN (
  'ffc217b0-545c-46e0-b8c0-c1d279b3031e',
  '1dfff8ce-2419-43fb-ab40-5b6b47eb596e',
  '2467f5cb-9f9c-43e3-90a0-39c851dfaed5',
  '981e0cb9-7316-44c5-ba94-5f88230b63b8',
  '44b00351-bd3e-4477-8542-de8e97ecbba3'
);

