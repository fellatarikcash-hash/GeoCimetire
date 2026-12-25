<?php
/**
 * ============================================================================
 * SCRIPT DE DIAGNOSTIC TEMPORAIRE — Geo-Cimetière (Plesk PHP 7.4.33 / MySQL)
 * ============================================================================
 *
 * ATTENTION SÉCURITÉ :
 *   À SUPPRIMER DU SERVEUR PLESK (/httpdocs/api/healthcheck.php) DÈS LA FIN
 *   DE VOS TESTS DE RECETTE !
 *
 * Utilisation :
 *   - Vérification lecture seule des 10 tables & colonnes :
 *       GET https://geocimetiere.org/api/healthcheck.php
 *   - Vérification incluant un cycle CRUD transactionnel (avec ROLLBACK auto) :
 *       GET https://geocimetiere.org/api/healthcheck.php?crud_test=1
 *
 * Compatibilité stricte : PHP 7.4.33+ et PHP 8.x.
 * Aucune donnée sensible (mot de passe, utilisateur MySQL) n'est exposée.
 */
declare(strict_types=1);

@ini_set('display_errors', '0');
@ini_set('html_errors', '0');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'status' => 'error',
        'error' => 'Méthode non autorisée. Utilisez GET.',
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

require_once __DIR__ . '/config.php';

$expectedTables = [
    'wilayas' => ['code', 'nom_fr', 'nom_ar'],
    'cimetieres' => ['id', 'wilaya_code', 'nom_fr', 'nom_ar', 'commune_fr', 'commune_ar', 'superficie_hectares', 'latitude', 'longitude', 'zoom_defaut', 'actif', 'created_at'],
    'tombes' => ['id', 'nom', 'prenom', 'nom_conjoint', 'nom_fr', 'nom_ar', 'prenom_fr', 'prenom_ar', 'nom_conjoint_fr', 'nom_conjoint_ar', 'notes', 'notes_fr', 'notes_ar', 'langue_reference', 'date_naissance', 'date_deces', 'carre', 'region_carre', 'latitude', 'longitude', 'gps_accuracy', 'photo_url', 'statut', 'cible_tombe_id', 'cimetiere_id', 'wilaya_code', 'date_ajout'],
    'admin_accounts' => ['id', 'email', 'nom', 'added_by', 'date_ajout'],
    'admin_audit_logs' => ['id', 'action', 'summary', 'admin_email', 'target_id', 'target_label', 'is_loi_18_07', 'timestamp'],
    'admin_messages' => ['id', 'motif', 'nom_demandeur', 'contact', 'tombe_id', 'tombe_label', 'message', 'statut', 'date_creation'],
    'cemetery_landmarks' => ['id', 'kind', 'name_fr', 'name_ar', 'description_fr', 'description_ar', 'latitude', 'longitude', 'near_carre', 'est_praticable', 'coordinates_json'],
    'landmarks' => ['id', 'kind', 'name_fr', 'name_ar', 'description_fr', 'description_ar', 'latitude', 'longitude', 'near_carre', 'est_praticable', 'coordinates_json'],
    'signalements' => ['id', 'tombe_id', 'tombe_label', 'motif', 'commentaire', 'statut', 'date_creation'],
    'trashed_tombes' => ['id', 'tombe', 'deleted_by', 'reason', 'merged_into_id', 'original_primary_snapshot', 'deleted_at', 'expires_at'],
];

$requiredExts = ['pdo', 'pdo_mysql', 'json', 'openssl', 'fileinfo'];
$extensionsStatus = [];
$missingExts = [];
foreach ($requiredExts as $ext) {
    $loaded = extension_loaded($ext);
    $extensionsStatus[$ext] = $loaded;
    if (!$loaded) {
        $missingExts[] = $ext;
    }
}
$extensionsStatus['curl'] = function_exists('curl_init');
$extensionsStatus['allow_url_fopen'] = (bool)filter_var(ini_get('allow_url_fopen'), FILTER_VALIDATE_BOOLEAN);
$extensionsStatus['mbstring'] = extension_loaded('mbstring');

$privateSecretsPresent = @is_file(dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'geocimet_secrets.php');
$localSecretsPresent = @is_file(__DIR__ . DIRECTORY_SEPARATOR . 'config.local.php');
$credsConfigured = DB_USER !== '' && DB_USER !== 'VOTRE_UTILISATEUR_MYSQL'
    && DB_PASS !== '' && DB_PASS !== 'VOTRE_MOT_DE_PASSE_MYSQL';

$uploadsDirOk = is_dir(UPLOADS_DIR) && is_writable(UPLOADS_DIR);
$runCrudTest = isset($_GET['crud_test']) && $_GET['crud_test'] === '1';

$report = [
    'warning' => 'SCRIPT DE DIAGNOSTIC TEMPORAIRE — Supprimez /api/healthcheck.php du serveur Plesk dès la fin de vos tests.',
    'timestamp_utc' => gmdate('c'),
    'php' => [
        'version' => PHP_VERSION,
        'compatible_7_4_plus' => PHP_VERSION_ID >= 70400,
        'extensions' => $extensionsStatus,
        'missing_required_extensions' => $missingExts,
    ],
    'config' => [
        'app_url' => APP_URL,
        'db_host' => DB_HOST,
        'db_name' => DB_NAME,
        'db_charset_configured' => DB_CHARSET,
        'external_secrets_file_found' => $privateSecretsPresent,
        'local_config_file_found' => $localSecretsPresent,
        'credentials_configured' => $credsConfigured,
        'uploads_dir_writable' => $uploadsDirOk,
    ],
    'database' => [
        'status' => 'KO',
        'latency_ms' => null,
        'server_version' => null,
        'active_connection_charset' => null,
        'utf8mb4_ok' => false,
        'pdo_exception_mode_ok' => false,
        'error' => null,
    ],
    'tables' => [],
    'summary' => [
        'tables_expected' => count($expectedTables),
        'tables_ok' => 0,
        'tables_missing' => 0,
        'tables_with_missing_columns' => 0,
        'tables_with_invalid_collation' => 0,
    ],
    'crud_rollback_test' => [
        'requested' => $runCrudTest,
        'status' => $runCrudTest ? 'SKIPPED' : 'NOT_REQUESTED',
        'detail' => $runCrudTest ? null : 'Ajoutez ?crud_test=1 pour exécuter un cycle INSERT/SELECT/UPDATE/DELETE annulé par ROLLBACK.',
    ],
];

$allHealthy = empty($missingExts) && $credsConfigured && $uploadsDirOk;

if (!$credsConfigured) {
    $report['database']['error'] = 'Identifiants MySQL non configurés (créez /geocimet_secrets.php ou /httpdocs/api/config.local.php).';
    $allHealthy = false;
    http_response_code(503);
    echo json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

try {
    $t0 = microtime(true);
    $pdo = getDbConnection();
    $latencyMs = (int)round((microtime(true) - $t0) * 1000);

    $serverVersion = (string)$pdo->getAttribute(PDO::ATTR_SERVER_VERSION);
    $errModeOk = ((int)$pdo->getAttribute(PDO::ATTR_ERRMODE)) === PDO::ERRMODE_EXCEPTION;

    $charsetRow = $pdo->query("SHOW VARIABLES LIKE 'character_set_connection'")->fetch();
    $activeCharset = is_array($charsetRow) ? (string)($charsetRow['Value'] ?? '') : '';
    $utf8mb4Ok = strtolower($activeCharset) === 'utf8mb4';

    $report['database'] = [
        'status' => ($errModeOk && $utf8mb4Ok) ? 'OK' : 'KO',
        'latency_ms' => $latencyMs,
        'server_version' => $serverVersion,
        'active_connection_charset' => $activeCharset,
        'utf8mb4_ok' => $utf8mb4Ok,
        'pdo_exception_mode_ok' => $errModeOk,
        'error' => null,
    ];
    if (!$errModeOk || !$utf8mb4Ok) {
        $allHealthy = false;
    }

    // Lecture des métadonnées InnoDB / collation via information_schema
    $metaStmt = $pdo->prepare(
        'SELECT TABLE_NAME, ENGINE, TABLE_COLLATION
         FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = :db'
    );
    $metaStmt->execute([':db' => DB_NAME]);
    $tableMeta = [];
    foreach ($metaStmt->fetchAll() as $m) {
        $tableMeta[strtolower((string)$m['TABLE_NAME'])] = [
            'engine' => (string)($m['ENGINE'] ?? ''),
            'collation' => (string)($m['TABLE_COLLATION'] ?? ''),
        ];
    }

    foreach ($expectedTables as $tableName => $expectedCols) {
        $key = strtolower($tableName);
        if (!isset($tableMeta[$key])) {
            $report['tables'][$tableName] = [
                'status' => 'KO',
                'exists' => false,
                'engine' => null,
                'collation' => null,
                'row_count' => null,
                'missing_columns' => $expectedCols,
                'error' => 'Table absente — importez mysql_schema.sql.',
            ];
            $report['summary']['tables_missing'] += 1;
            $allHealthy = false;
            continue;
        }

        $engine = $tableMeta[$key]['engine'];
        $collation = $tableMeta[$key]['collation'];
        $collationOk = strncmp(strtolower($collation), 'utf8mb4', 7) === 0;

        $colStmt = $pdo->query('SHOW COLUMNS FROM `' . $tableName . '`');
        $existingCols = [];
        if ($colStmt !== false) {
            foreach ($colStmt->fetchAll(PDO::FETCH_COLUMN) as $colName) {
                $existingCols[strtolower((string)$colName)] = true;
            }
        }
        $missingCols = [];
        foreach ($expectedCols as $col) {
            if (!isset($existingCols[strtolower($col)])) {
                $missingCols[] = $col;
            }
        }

        $rowCount = (int)$pdo->query('SELECT COUNT(*) FROM `' . $tableName . '`')->fetchColumn();

        $tableOk = empty($missingCols) && $collationOk;
        if ($tableOk) {
            $report['summary']['tables_ok'] += 1;
        } else {
            $allHealthy = false;
            if (!empty($missingCols)) {
                $report['summary']['tables_with_missing_columns'] += 1;
            }
            if (!$collationOk) {
                $report['summary']['tables_with_invalid_collation'] += 1;
            }
        }

        $report['tables'][$tableName] = [
            'status' => $tableOk ? 'OK' : 'KO',
            'exists' => true,
            'engine' => $engine,
            'collation' => $collation,
            'utf8mb4_collation_ok' => $collationOk,
            'row_count' => $rowCount,
            'columns_expected' => count($expectedCols),
            'missing_columns' => $missingCols,
            'action_requise' => !empty($missingCols) ? 'Importer mysql_upgrade_schema.sql dans phpMyAdmin' : null,
        ];
    }

    // Test CRUD transactionnel optionnel (annulé automatiquement par ROLLBACK)
    if ($runCrudTest) {
        $sigOk = isset($report['tables']['signalements']) && $report['tables']['signalements']['status'] === 'OK';
        if (!$sigOk) {
            $report['crud_rollback_test'] = [
                'requested' => true,
                'status' => 'KO',
                'detail' => 'Table signalements incomplète ou absente — importez mysql_upgrade_schema.sql avant le test CRUD.',
            ];
            $allHealthy = false;
        } else {
            $testId = 'hc-test-' . bin2hex(random_bytes(8));
            try {
                $pdo->beginTransaction();

                // 1. INSERT (avec accents + apostrophe + arabe pour tester utf8mb4)
                $ins = $pdo->prepare(
                    'INSERT INTO `signalements` (`id`, `tombe_id`, `tombe_label`, `motif`, `commentaire`, `statut`)
                     VALUES (:id, NULL, :label, :motif, :comment, :statut)'
                );
                $ins->execute([
                    ':id' => $testId,
                    ':label' => "Test santé — d'Aïn El Beïda / عين البيضاء",
                    ':motif' => 'healthcheck_test',
                    ':comment' => 'Vérification CRUD PDO utf8mb4 (ROLLBACK)',
                    ':statut' => 'nouveau',
                ]);

                // 2. SELECT
                $sel = $pdo->prepare('SELECT `tombe_label`, `statut` FROM `signalements` WHERE `id` = :id LIMIT 1');
                $sel->execute([':id' => $testId]);
                $inserted = $sel->fetch();
                $selectOk = is_array($inserted) && strpos((string)$inserted['tombe_label'], 'عين البيضاء') !== false;

                // 3. UPDATE
                $upd = $pdo->prepare('UPDATE `signalements` SET `statut` = :statut WHERE `id` = :id');
                $upd->execute([':statut' => 'traite', ':id' => $testId]);
                $sel->execute([':id' => $testId]);
                $updated = $sel->fetch();
                $updateOk = is_array($updated) && (string)$updated['statut'] === 'traite';

                // 4. DELETE
                $del = $pdo->prepare('DELETE FROM `signalements` WHERE `id` = :id');
                $del->execute([':id' => $testId]);
                $deleteOk = $del->rowCount() === 1;

                // Annule toute modification pour garantir 0 donnée résiduelle
                $pdo->rollBack();

                $crudOk = $selectOk && $updateOk && $deleteOk;
                if (!$crudOk) {
                    $allHealthy = false;
                }
                $report['crud_rollback_test'] = [
                    'requested' => true,
                    'status' => $crudOk ? 'OK' : 'KO',
                    'steps' => [
                        'insert_utf8mb4' => true,
                        'select_utf8mb4' => $selectOk,
                        'update' => $updateOk,
                        'delete' => $deleteOk,
                        'rolled_back' => true,
                    ],
                    'detail' => $crudOk
                        ? 'Cycle INSERT / SELECT (FR+AR) / UPDATE / DELETE validé et annulé par ROLLBACK.'
                        : 'Une ou plusieurs étapes CRUD ont échoué.',
                ];
            } catch (Throwable $crudErr) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                $allHealthy = false;
                $report['crud_rollback_test'] = [
                    'requested' => true,
                    'status' => 'KO',
                    'detail' => 'Erreur PDO durant le test CRUD : ' . $crudErr->getMessage(),
                ];
            }
        }
    }
} catch (Throwable $e) {
    $allHealthy = false;
    $report['database']['status'] = 'KO';
    $report['database']['error'] = 'Échec de connexion PDO MySQL (vérifiez DB_HOST, DB_NAME, DB_USER, DB_PASS). Code SQLSTATE : ' . (string)$e->getCode();
}

$report['overall_status'] = $allHealthy ? 'OK' : 'KO';
http_response_code($allHealthy ? 200 : 503);
echo json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
