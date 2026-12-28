<?php
/**
 * API REST PDO (PHP 7.4+ / 8.x + MySQL) — Mémoire d'Aïn El Beïda
 *
 * Points d'entrée :
 *   - GET    /api/index.php?table=<nom>&<filtres>&limit=..&offset=..&order=col.asc|desc
 *   - POST   /api/index.php?table=<nom>              (JSON ou multipart/form-data)
 *   - PUT    /api/index.php?table=<nom>&id=<id>      (JSON)
 *   - PATCH  /api/index.php?table=<nom>&id=<id>      (JSON)
 *   - DELETE /api/index.php?table=<nom>&id=<id>
 *   - POST   /api/index.php?action=upload            (multipart champ "image" ou "file")
 *   - GET    /api/index.php?action=diagnostic        (vérification PDO + présence des tables)
 *   - GET    /api/index.php?action=me                (profil administrateur vérifié)
 */
declare(strict_types=1);

// Garantit une réponse JSON propre même si display_errors est activé sur Plesk
@ini_set('display_errors', '0');
@ini_set('html_errors', '0');
error_reporting(E_ALL);
if (!ob_get_level()) {
    ob_start();
}

register_shutdown_function(static function (): void {
    $err = error_get_last();
    if ($err !== null && in_array($err['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR], true)) {
        while (ob_get_level() > 0) {
            @ob_end_clean();
        }
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode([
            'error' => 'Erreur interne PHP lors du traitement de la requête.',
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
});

require_once __DIR__ . '/config.php';

// ---------------------------------------------------------------------------
// 1. En-têtes de sécurité & CORS strict
// ---------------------------------------------------------------------------
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$sameOriginMatch = false;
if ($origin !== '') {
    $parsedOrigin = parse_url($origin);
    $originHost = $parsedOrigin['host'] ?? '';
    $originPort = isset($parsedOrigin['port']) ? ':' . $parsedOrigin['port'] : '';
    if ($originHost !== '' && ($originHost . $originPort === $host || $originHost === explode(':', $host)[0])) {
        $sameOriginMatch = true;
    }
}

if ($origin !== '' && ($sameOriginMatch || in_array($origin, ALLOWED_ORIGINS, true))) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Expose-Headers: X-Total-Count, X-Limit, X-Offset');
header('Access-Control-Max-Age: 86400');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ---------------------------------------------------------------------------
// 2. Utilitaires JSON, UUID & erreurs propres
// ---------------------------------------------------------------------------
function strContains(string $haystack, string $needle): bool
{
    if ($needle === '') {
        return true;
    }
    return strpos($haystack, $needle) !== false;
}

function strStartsWith(string $haystack, string $needle): bool
{
    if ($needle === '') {
        return true;
    }
    return strncmp($haystack, $needle, strlen($needle)) === 0;
}

/**
 * @param mixed $payload
 */
function respond(int $status, $payload): void
{
    while (ob_get_level() > 0) {
        @ob_end_clean();
    }
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function generateUuidV4(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function getClientIp(): string
{
    if (!empty($_SERVER['REMOTE_ADDR'])) {
        $ip = trim((string)$_SERVER['REMOTE_ADDR']);
        if (filter_var($ip, FILTER_VALIDATE_IP)) {
            return $ip;
        }
    }
    return 'unknown';
}

function enforceRateLimit(string $bucket, int $maxRequests, int $windowSeconds): void
{
    $tmpDir = @sys_get_temp_dir();
    if (!is_string($tmpDir) || $tmpDir === '' || !@is_dir($tmpDir) || !@is_writable($tmpDir)) {
        return;
    }
    $ip = getClientIp();
    $file = $tmpDir . DIRECTORY_SEPARATOR . 'geocimet_rl_' . md5($bucket . '|' . $ip) . '.json';
    $now = time();
    $cutoff = $now - $windowSeconds;

    $timestamps = [];
    if (@is_file($file)) {
        $raw = @file_get_contents($file);
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                foreach ($decoded as $ts) {
                    if (is_int($ts) && $ts >= $cutoff) {
                        $timestamps[] = $ts;
                    }
                }
            }
        }
    }

    if (count($timestamps) >= $maxRequests) {
        header('Retry-After: ' . $windowSeconds);
        respond(429, ['error' => 'Trop de requêtes envoyées depuis votre appareil. Veuillez patienter quelques minutes.']);
    }

    $timestamps[] = $now;
    @file_put_contents($file, json_encode($timestamps), LOCK_EX);
}

function checkHoneypot(array $data): void
{
    $hpFields = ['_hp', 'website'];
    foreach ($hpFields as $field) {
        if (isset($data[$field]) && is_string($data[$field]) && trim($data[$field]) !== '') {
            respond(400, ['error' => 'Requête rejetée.']);
        }
    }
}

function getJsonBody(): array
{
    $contentType = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
    if (strContains($contentType, 'application/json')) {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            respond(400, ['error' => 'Corps JSON invalide.']);
        }
        return $decoded;
    }

    if (!empty($_POST)) {
        return $_POST;
    }

    $raw = file_get_contents('php://input');
    if ($raw !== false && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return [];
}

function getBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower((string)$k) === 'authorization') {
                $header = (string)$v;
                break;
            }
        }
    }
    if (preg_match('/^Bearer\s+(\S+)$/i', trim($header), $m)) {
        return $m[1];
    }
    return null;
}

/**
 * @return string|false
 */
function base64UrlDecode(string $input)
{
    $remainder = strlen($input) % 4;
    if ($remainder) {
        $input .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($input, '-_', '+/'), true);
}

// ---------------------------------------------------------------------------
// 3. Connexion PDO MySQL
// ---------------------------------------------------------------------------
function getPdo(): PDO
{
    try {
        return getDbConnection();
    } catch (PDOException $e) {
        error_log('[API PDO] Connection failed: ' . $e->getMessage());
        respond(500, ['error' => 'Connexion à la base de données MySQL impossible. Vérifiez config.php.']);
    }
}

// ---------------------------------------------------------------------------
// 4. Vérification serveur des jetons Firebase Auth (RS256 + certificats Google)
// ---------------------------------------------------------------------------
function fetchGooglePublicCerts(): array
{
    $cacheFile = @sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'firebase_securetoken_certs.json';
    if (@is_file($cacheFile) && (time() - (int)@filemtime($cacheFile)) < 3600) {
        $cached = json_decode((string)@file_get_contents($cacheFile), true);
        if (is_array($cached) && !empty($cached)) {
            return $cached;
        }
    }

    $url = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
    $raw = false;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        if ($ch !== false) {
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_TIMEOUT, 5);
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
            curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
            $res = curl_exec($ch);
            $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            if (PHP_VERSION_ID < 80000 && is_resource($ch)) {
                curl_close($ch);
            }
            if (is_string($res) && $httpCode === 200 && $res !== '') {
                $raw = $res;
            }
        }
    }

    if ($raw === false && filter_var(ini_get('allow_url_fopen'), FILTER_VALIDATE_BOOLEAN)) {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'GET',
                'timeout' => 5,
                'ignore_errors' => true,
            ],
        ]);
        $fetched = @file_get_contents($url, false, $ctx);
        if ($fetched !== false && $fetched !== '') {
            $raw = $fetched;
        }
    }

    if ($raw === false) {
        return [];
    }
    $certs = json_decode($raw, true);
    if (is_array($certs) && !empty($certs)) {
        @file_put_contents($cacheFile, $raw, LOCK_EX);
        return $certs;
    }
    return [];
}

function verifyFirebaseToken(string $jwt): ?array
{
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        return null;
    }
    [$headerB64, $payloadB64, $sigB64] = $parts;
    $headerRaw = base64UrlDecode($headerB64);
    $payloadRaw = base64UrlDecode($payloadB64);
    $signature = base64UrlDecode($sigB64);
    if ($headerRaw === false || $payloadRaw === false || $signature === false) {
        return null;
    }

    $header = json_decode($headerRaw, true);
    $payload = json_decode($payloadRaw, true);
    if (!is_array($header) || !is_array($payload)) {
        return null;
    }
    if (($header['alg'] ?? '') !== 'RS256' || empty($header['kid'])) {
        return null;
    }

    $certs = fetchGooglePublicCerts();
    $certPem = $certs[$header['kid']] ?? null;
    if (!is_string($certPem) || $certPem === '') {
        return null;
    }

    $pubKey = openssl_pkey_get_public($certPem);
    if ($pubKey === false) {
        return null;
    }

    $verified = openssl_verify($headerB64 . '.' . $payloadB64, $signature, $pubKey, OPENSSL_ALGO_SHA256);
    if (PHP_VERSION_ID < 80000 && is_resource($pubKey)) {
        openssl_free_key($pubKey);
    }
    if ($verified !== 1) {
        return null;
    }

    $now = time();
    $projectId = FIREBASE_PROJECT_ID;
    $expectedIssuer = 'https://securetoken.google.com/' . $projectId;
    if (($payload['aud'] ?? '') !== $projectId) {
        return null;
    }
    if (($payload['iss'] ?? '') !== $expectedIssuer) {
        return null;
    }
    if (empty($payload['sub']) || !is_string($payload['sub'])) {
        return null;
    }
    if (!isset($payload['exp']) || (int)$payload['exp'] < $now) {
        return null;
    }
    if (!isset($payload['iat']) || (int)$payload['iat'] > ($now + 300)) {
        return null;
    }

    return $payload;
}

function getAuthenticatedAdmin(): ?array
{
    static $resolved = false;
    static $admin = null;
    if ($resolved) {
        return $admin;
    }
    $resolved = true;

    $token = getBearerToken();
    if (!$token) {
        return null;
    }
    $claims = verifyFirebaseToken($token);
    if (!$claims) {
        return null;
    }
    $email = strtolower(trim((string)($claims['email'] ?? '')));
    $emailVerified = (bool)($claims['email_verified'] ?? false);
    if ($email === '' || !$emailVerified) {
        return null;
    }

    $ownerEmail = strtolower(trim(OWNER_ADMIN_EMAIL));
    if ($email === $ownerEmail) {
        $admin = [
            'uid' => (string)$claims['sub'],
            'email' => $email,
            'displayName' => (string)($claims['name'] ?? $email),
            'role' => 'owner',
        ];
        return $admin;
    }

    try {
        $pdo = getPdo();
        $stmt = $pdo->prepare('SELECT id, email, nom FROM `admin_accounts` WHERE LOWER(`email`) = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $row = $stmt->fetch();
        if ($row) {
            $admin = [
                'uid' => (string)$claims['sub'],
                'email' => $email,
                'displayName' => (string)($row['nom'] ?: ($claims['name'] ?? $email)),
                'role' => 'admin',
            ];
            return $admin;
        }
    } catch (PDOException $e) {
        error_log('[API Auth] admin_accounts lookup failed: ' . $e->getMessage());
    }

    return null;
}

function requireAdmin(): array
{
    $admin = getAuthenticatedAdmin();
    if (!$admin) {
        respond(401, ['error' => 'Authentification administrateur requise.']);
    }
    return $admin;
}

// ---------------------------------------------------------------------------
// 5. Upload d'image sécurisé dans ../uploads/
// ---------------------------------------------------------------------------
function handleImageUpload(string $fieldName = 'image'): array
{
    $file = $_FILES[$fieldName] ?? $_FILES['file'] ?? null;
    if (!$file || !is_array($file)) {
        respond(400, ['error' => 'Aucun fichier image reçu.']);
    }
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        respond(400, ['error' => 'Échec du téléversement du fichier (code ' . (int)$file['error'] . ').']);
    }
    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > MAX_UPLOAD_BYTES) {
        respond(413, ['error' => 'Taille d’image invalide (maximum 5 Mo).']);
    }

    $tmpPath = (string)($file['tmp_name'] ?? '');
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        respond(400, ['error' => 'Fichier téléversé invalide.']);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($tmpPath);
    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!is_string($mime) || !isset($allowedMimes[$mime])) {
        respond(415, ['error' => 'Format non autorisé. Utilisez JPG, PNG ou WebP.']);
    }

    $imgInfo = @getimagesize($tmpPath);
    if ($imgInfo === false) {
        respond(415, ['error' => 'Le fichier ne correspond pas à une image valide.']);
    }

    $ext = $allowedMimes[$mime];
    $uploadsDir = UPLOADS_DIR;
    if (!is_dir($uploadsDir) && !mkdir($uploadsDir, 0755, true) && !is_dir($uploadsDir)) {
        respond(500, ['error' => 'Impossible de créer le dossier uploads/.']);
    }

    $filename = basename(generateUuidV4() . '.' . $ext);
    $destPath = $uploadsDir . DIRECTORY_SEPARATOR . $filename;
    if (!move_uploaded_file($tmpPath, $destPath)) {
        respond(500, ['error' => 'Erreur lors de l’enregistrement de l’image.']);
    }
    @chmod($destPath, 0644);

    return [
        'url' => '/uploads/' . $filename,
        'filename' => $filename,
        'mime' => $mime,
        'size' => $size,
    ];
}

// ---------------------------------------------------------------------------
// 6. Schéma strict & liste blanche des 10 tables autorisées
// ---------------------------------------------------------------------------
const TABLE_SCHEMAS = [
    'wilayas' => [
        'pk' => 'code',
        'auto_uuid' => false,
        'default_order' => 'code',
        'default_dir' => 'ASC',
        'public_read' => true,
        'public_insert' => false,
        'columns' => [
            'code' => 'string',
            'nom_fr' => 'string',
            'nom_ar' => 'string',
        ],
        'search_columns' => ['code', 'nom_fr', 'nom_ar'],
    ],
    'cimetieres' => [
        'pk' => 'id',
        'auto_uuid' => false,
        'default_order' => 'nom_fr',
        'default_dir' => 'ASC',
        'public_read' => true,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'wilaya_code' => 'string',
            'nom_fr' => 'string',
            'nom_ar' => 'string',
            'commune_fr' => 'string',
            'commune_ar' => 'string',
            'superficie_hectares' => 'int',
            'latitude' => 'float',
            'longitude' => 'float',
            'zoom_defaut' => 'int',
            'actif' => 'bool',
            'created_at' => 'datetime',
        ],
        'search_columns' => ['id', 'nom_fr', 'nom_ar', 'commune_fr', 'commune_ar'],
    ],
    'tombes' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'date_ajout',
        'default_dir' => 'DESC',
        'public_read' => true,
        'public_insert' => true,
        'columns' => [
            'id' => 'string',
            'nom' => 'string',
            'prenom' => 'string',
            'nom_conjoint' => 'string',
            'nom_fr' => 'string',
            'nom_ar' => 'string',
            'prenom_fr' => 'string',
            'prenom_ar' => 'string',
            'nom_conjoint_fr' => 'string',
            'nom_conjoint_ar' => 'string',
            'notes' => 'string',
            'notes_fr' => 'string',
            'notes_ar' => 'string',
            'langue_reference' => 'string',
            'date_naissance' => 'string',
            'date_deces' => 'string',
            'carre' => 'string',
            'region_carre' => 'string',
            'latitude' => 'float',
            'longitude' => 'float',
            'gps_accuracy' => 'float',
            'photo_url' => 'string',
            'statut' => 'string',
            'cible_tombe_id' => 'string',
            'cimetiere_id' => 'string',
            'wilaya_code' => 'string',
            'date_ajout' => 'datetime',
        ],
        'search_columns' => ['nom', 'prenom', 'nom_conjoint', 'nom_fr', 'nom_ar', 'prenom_fr', 'prenom_ar', 'nom_conjoint_fr', 'nom_conjoint_ar', 'carre', 'notes'],
    ],
    'admin_accounts' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'date_ajout',
        'default_dir' => 'DESC',
        'public_read' => false,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'email' => 'string',
            'nom' => 'string',
            'added_by' => 'string',
            'date_ajout' => 'datetime',
        ],
        'search_columns' => ['email', 'nom'],
    ],
    'admin_audit_logs' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'timestamp',
        'default_dir' => 'DESC',
        'public_read' => false,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'action' => 'string',
            'summary' => 'string',
            'admin_email' => 'string',
            'target_id' => 'string',
            'target_label' => 'string',
            'is_loi_18_07' => 'bool',
            'timestamp' => 'datetime',
        ],
        'search_columns' => ['action', 'summary', 'admin_email', 'target_label'],
    ],
    'admin_messages' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'date_creation',
        'default_dir' => 'DESC',
        'public_read' => false,
        'public_insert' => true,
        'columns' => [
            'id' => 'string',
            'motif' => 'string',
            'nom_demandeur' => 'string',
            'contact' => 'string',
            'tombe_id' => 'string',
            'tombe_label' => 'string',
            'message' => 'string',
            'statut' => 'string',
            'date_creation' => 'datetime',
        ],
        'search_columns' => ['nom_demandeur', 'contact', 'tombe_label', 'message', 'motif'],
    ],
    'cemetery_landmarks' => [
        'pk' => 'id',
        'auto_uuid' => false,
        'default_order' => 'id',
        'default_dir' => 'ASC',
        'public_read' => true,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'kind' => 'string',
            'name_fr' => 'string',
            'name_ar' => 'string',
            'description_fr' => 'string',
            'description_ar' => 'string',
            'latitude' => 'float',
            'longitude' => 'float',
            'near_carre' => 'string',
            'est_praticable' => 'bool',
            'coordinates_json' => 'json',
        ],
        'search_columns' => ['id', 'kind', 'name_fr', 'name_ar', 'near_carre'],
    ],
    'landmarks' => [
        'pk' => 'id',
        'auto_uuid' => false,
        'default_order' => 'id',
        'default_dir' => 'ASC',
        'public_read' => true,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'kind' => 'string',
            'name_fr' => 'string',
            'name_ar' => 'string',
            'description_fr' => 'string',
            'description_ar' => 'string',
            'latitude' => 'float',
            'longitude' => 'float',
            'near_carre' => 'string',
            'est_praticable' => 'bool',
            'coordinates_json' => 'json',
        ],
        'search_columns' => ['id', 'kind', 'name_fr', 'name_ar', 'near_carre'],
    ],
    'signalements' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'date_creation',
        'default_dir' => 'DESC',
        'public_read' => false,
        'public_insert' => true,
        'columns' => [
            'id' => 'string',
            'tombe_id' => 'string',
            'tombe_label' => 'string',
            'motif' => 'string',
            'commentaire' => 'string',
            'statut' => 'string',
            'date_creation' => 'datetime',
        ],
        'search_columns' => ['tombe_label', 'motif', 'commentaire'],
    ],
    'trashed_tombes' => [
        'pk' => 'id',
        'auto_uuid' => true,
        'default_order' => 'deleted_at',
        'default_dir' => 'DESC',
        'public_read' => false,
        'public_insert' => false,
        'columns' => [
            'id' => 'string',
            'tombe' => 'json',
            'deleted_by' => 'string',
            'reason' => 'string',
            'merged_into_id' => 'string',
            'original_primary_snapshot' => 'json',
            'deleted_at' => 'datetime',
            'expires_at' => 'datetime',
        ],
        'search_columns' => ['deleted_by', 'reason'],
    ],
];

/**
 * @param mixed $value
 * @return mixed
 */
function castInputValue($value, string $type)
{
    if ($value === null) {
        return null;
    }
    switch ($type) {
        case 'int':
            return is_numeric($value) ? (int)$value : null;
        case 'float':
            return is_numeric($value) ? (float)$value : null;
        case 'bool':
            return filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ? 1 : 0;
        case 'json':
            return is_string($value) ? $value : json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        case 'datetime':
            if (!is_string($value)) {
                return null;
            }
            $ts = strtotime($value);
            return $ts !== false ? gmdate('Y-m-d H:i:s', $ts) : null;
        default:
            return is_scalar($value) ? trim((string)$value) : json_encode($value, JSON_UNESCAPED_UNICODE);
    }
}

function truncateUtf8(string $value, int $maxLen): string
{
    if ($maxLen <= 0) {
        return $value;
    }
    if (function_exists('mb_substr') && function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8') > $maxLen ? mb_substr($value, 0, $maxLen, 'UTF-8') : $value;
    }
    return strlen($value) > $maxLen ? substr($value, 0, $maxLen) : $value;
}

function isSafePhotoUrl(string $url): bool
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return true;
    }
    if (preg_match('#^/uploads/[a-zA-Z0-9._-]+$#', $trimmed)) {
        return true;
    }
    if (preg_match('#^https?://#i', $trimmed)) {
        return filter_var($trimmed, FILTER_VALIDATE_URL) !== false;
    }
    if (preg_match('#^data:image/(jpeg|png|webp);base64,#i', $trimmed) && strlen($trimmed) <= 65000) {
        return true;
    }
    return false;
}

function isValidIsoOrYearDate(?string $val): bool
{
    if ($val === null || trim($val) === '') {
        return true;
    }
    $v = trim($val);
    if (preg_match('/^(\d{4})$/', $v, $m)) {
        $y = (int)$m[1];
        return $y >= 1800 && $y <= (int)gmdate('Y');
    }
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m)) {
        $y = (int)$m[1];
        $mo = (int)$m[2];
        $d = (int)$m[3];
        return $y >= 1800 && checkdate($mo, $d, $y) && $v <= gmdate('Y-m-d');
    }
    return false;
}

const COLUMN_MAX_LENGTHS = [
    'tombes' => [
        'nom' => 160,
        'prenom' => 160,
        'nom_conjoint' => 160,
        'nom_fr' => 160,
        'nom_ar' => 160,
        'prenom_fr' => 160,
        'prenom_ar' => 160,
        'nom_conjoint_fr' => 160,
        'nom_conjoint_ar' => 160,
        'langue_reference' => 5,
        'date_naissance' => 40,
        'date_deces' => 40,
        'carre' => 120,
        'region_carre' => 120,
        'statut' => 32,
        'cible_tombe_id' => 64,
        'cimetiere_id' => 64,
        'wilaya_code' => 10,
    ],
    'admin_messages' => [
        'motif' => 64,
        'nom_demandeur' => 160,
        'contact' => 191,
        'tombe_id' => 64,
        'tombe_label' => 255,
        'statut' => 32,
    ],
    'signalements' => [
        'tombe_id' => 64,
        'tombe_label' => 255,
        'motif' => 120,
        'statut' => 32,
    ],
    'admin_accounts' => [
        'email' => 191,
        'nom' => 160,
        'added_by' => 191,
    ],
    'cemetery_landmarks' => [
        'id' => 100,
        'kind' => 40,
        'name_fr' => 200,
        'name_ar' => 200,
        'near_carre' => 120,
    ],
    'landmarks' => [
        'id' => 100,
        'kind' => 40,
        'name_fr' => 200,
        'name_ar' => 200,
        'near_carre' => 120,
    ],
];

function formatOutputRow(array $row, array $schema): array
{
    $columns = $schema['columns'];
    foreach ($row as $col => $val) {
        if ($val === null || !isset($columns[$col])) {
            continue;
        }
        switch ($columns[$col]) {
            case 'int':
                $row[$col] = (int)$val;
                break;
            case 'float':
                $row[$col] = (float)$val;
                break;
            case 'bool':
                $row[$col] = ((int)$val) === 1;
                break;
            case 'json':
                if (is_string($val)) {
                    $decoded = json_decode($val, true);
                    $row[$col] = json_last_error() === JSON_ERROR_NONE ? $decoded : $val;
                } else {
                    $row[$col] = $val;
                }
                break;
            default:
                $row[$col] = $val;
                break;
        }
    }
    return $row;
}

// ---------------------------------------------------------------------------
// 7. Actions spéciales (diagnostic, upload, me)
// ---------------------------------------------------------------------------
$action = strtolower(trim((string)($_GET['action'] ?? '')));

if ($action === 'upload') {
    if ($method !== 'POST') {
        respond(405, ['error' => 'Méthode non autorisée. Utilisez POST.']);
    }
    if (getAuthenticatedAdmin() === null) {
        enforceRateLimit('upload', 20, 600);
    }
    $result = handleImageUpload('image');
    respond(201, $result);
}

if ($action === 'me') {
    if ($method !== 'GET') {
        respond(405, ['error' => 'Méthode non autorisée.']);
    }
    $admin = requireAdmin();
    respond(200, [
        'id' => 1,
        'uid' => $admin['uid'],
        'email' => $admin['email'],
        'displayName' => $admin['displayName'],
        'role' => $admin['role'],
    ]);
}

if ($action === 'diagnostic') {
    $steps = [];
    $allOk = true;

    // 1. Environnement PHP & extensions requises
    $requiredExts = ['pdo_mysql', 'json', 'openssl', 'fileinfo'];
    $missingExts = [];
    foreach ($requiredExts as $ext) {
        if (!extension_loaded($ext)) {
            $missingExts[] = $ext;
        }
    }
    $httpClientOk = function_exists('curl_init') || filter_var(ini_get('allow_url_fopen'), FILTER_VALIDATE_BOOLEAN);
    $phpOk = empty($missingExts) && $httpClientOk;
    if (!$phpOk) {
        $allOk = false;
    }
    $phpDetail = 'PHP ' . PHP_VERSION;
    if (!empty($missingExts)) {
        $phpDetail .= ' — Extensions manquantes : ' . implode(', ', $missingExts);
    } elseif (!$httpClientOk) {
        $phpDetail .= ' — Activez cURL ou allow_url_fopen pour la vérification Firebase Admin.';
    } else {
        $phpDetail .= ' — pdo_mysql, json, openssl, fileinfo' . (function_exists('curl_init') ? ' et cURL' : '') . ' actifs.';
    }
    $steps[] = [
        'name' => 'Environnement PHP & extensions',
        'passed' => $phpOk,
        'detail' => $phpDetail,
        'latencyMs' => 0,
    ];

    // 2. Vérification de la présence des identifiants MySQL (sans exposer les valeurs)
    $credsConfigured = DB_USER !== '' && DB_USER !== 'VOTRE_UTILISATEUR_MYSQL' && DB_PASS !== '' && DB_PASS !== 'VOTRE_MOT_DE_PASSE_MYSQL';
    if (!$credsConfigured) {
        $allOk = false;
        $steps[] = [
            'name' => 'Identifiants MySQL',
            'passed' => false,
            'detail' => 'Créez /geocimet_secrets.php (recommandé) ou /httpdocs/api/config.local.php avec DB_USER et DB_PASS pour la base "' . DB_NAME . '".',
            'latencyMs' => 0,
        ];
    } else {
        $t0 = microtime(true);
        try {
            $pdo = getDbConnection();
            $charsetRow = $pdo->query("SHOW VARIABLES LIKE 'character_set_connection'")->fetch();
            $activeCharset = is_array($charsetRow) ? (string)($charsetRow['Value'] ?? '') : '';
            $charsetOk = strtolower($activeCharset) === 'utf8mb4';
            if (!$charsetOk) {
                $allOk = false;
            }
            $steps[] = [
                'name' => 'Connexion MySQL (PDO)',
                'passed' => $charsetOk,
                'detail' => $charsetOk
                    ? 'Base "' . DB_NAME . '" accessible sur ' . DB_HOST . ' (encodage utf8mb4).'
                    : 'Base "' . DB_NAME . '" accessible, mais encodage actif "' . $activeCharset . '" (attendu : utf8mb4).',
                'latencyMs' => (int)round((microtime(true) - $t0) * 1000),
            ];

            $t1 = microtime(true);
            $missing = [];
            $existingStmt = $pdo->query('SHOW TABLES');
            $existingTables = array_map('strtolower', $existingStmt->fetchAll(PDO::FETCH_COLUMN));
            foreach (array_keys(TABLE_SCHEMAS) as $tbl) {
                if (!in_array(strtolower($tbl), $existingTables, true)) {
                    $missing[] = $tbl;
                }
            }
            $tablesOk = empty($missing);
            if (!$tablesOk) {
                $allOk = false;
            }
            $steps[] = [
                'name' => 'Vérification des 10 tables MySQL',
                'passed' => $tablesOk,
                'detail' => $tablesOk
                    ? 'Toutes les tables requises sont présentes (' . count(TABLE_SCHEMAS) . '/10).'
                    : 'Importez mysql_schema.sql — tables manquantes : ' . implode(', ', $missing),
                'latencyMs' => (int)round((microtime(true) - $t1) * 1000),
            ];

            $tCol = microtime(true);
            $missingCols = [];
            foreach (TABLE_SCHEMAS as $tbl => $tblSchema) {
                if (!in_array(strtolower($tbl), $existingTables, true)) {
                    continue;
                }
                $colStmt = $pdo->query('SHOW COLUMNS FROM `' . $tbl . '`');
                $existingCols = [];
                if ($colStmt !== false) {
                    foreach ($colStmt->fetchAll(PDO::FETCH_COLUMN) as $cName) {
                        $existingCols[strtolower((string)$cName)] = true;
                    }
                }
                foreach (array_keys($tblSchema['columns']) as $expectedCol) {
                    if (!isset($existingCols[strtolower($expectedCol)])) {
                        $missingCols[] = $tbl . '.' . $expectedCol;
                    }
                }
            }
            $colsOk = empty($missingCols);
            if (!$colsOk) {
                $allOk = false;
            }
            $steps[] = [
                'name' => 'Vérification des colonnes MySQL',
                'passed' => $colsOk,
                'detail' => $colsOk
                    ? 'Toutes les colonnes attendues par l’API sont présentes.'
                    : 'Importez mysql_upgrade_schema.sql — colonnes manquantes : ' . implode(', ', $missingCols),
                'latencyMs' => (int)round((microtime(true) - $tCol) * 1000),
            ];

            $t2 = microtime(true);
            $hasTombes = in_array('tombes', $existingTables, true);
            $hasCimetieres = in_array('cimetieres', $existingTables, true);
            if ($hasTombes && $hasCimetieres) {
                $count = (int)$pdo->query('SELECT COUNT(*) FROM `tombes`')->fetchColumn();
                $cimetieresCount = (int)$pdo->query('SELECT COUNT(*) FROM `cimetieres`')->fetchColumn();
                $steps[] = [
                    'name' => 'Lecture des données (tombes & cimetières)',
                    'passed' => true,
                    'detail' => $count . ' fiche(s) de sépulture et ' . $cimetieresCount . ' cimetière(s) enregistrés.',
                    'latencyMs' => (int)round((microtime(true) - $t2) * 1000),
                ];
            } else {
                $steps[] = [
                    'name' => 'Lecture des données (tombes & cimetières)',
                    'passed' => false,
                    'detail' => 'En attente de l’import de mysql_schema.sql dans phpMyAdmin.',
                    'latencyMs' => (int)round((microtime(true) - $t2) * 1000),
                ];
            }
        } catch (Throwable $e) {
            $allOk = false;
            error_log('[API Diagnostic] ' . $e->getMessage());
            $steps[] = [
                'name' => 'Connexion MySQL (PDO)',
                'passed' => false,
                'detail' => 'Échec PDO sur "' . DB_NAME . '" (' . DB_HOST . '). Vérifiez DB_USER, DB_PASS et les privilèges MySQL.',
                'latencyMs' => (int)round((microtime(true) - $t0) * 1000),
            ];
        }
    }

    $t3 = microtime(true);
    $uploadsReady = is_dir(UPLOADS_DIR) && is_writable(UPLOADS_DIR);
    if (!$uploadsReady && !is_dir(UPLOADS_DIR)) {
        $uploadsReady = @mkdir(UPLOADS_DIR, 0755, true) && is_writable(UPLOADS_DIR);
    }
    if (!$uploadsReady) {
        $allOk = false;
    }
    $steps[] = [
        'name' => 'Dossier d’images (/uploads/)',
        'passed' => $uploadsReady,
        'detail' => $uploadsReady
            ? 'Accessible en écriture.'
            : 'Dossier /uploads/ absent ou non inscriptible (chmod 755).',
        'latencyMs' => (int)round((microtime(true) - $t3) * 1000),
    ];

    respond(200, [
        'success' => $allOk,
        'steps' => $steps,
        'timestamp' => gmdate('c'),
    ]);
}

// ---------------------------------------------------------------------------
// 8. Validation de la table cible
// ---------------------------------------------------------------------------
$table = strtolower(trim((string)($_GET['table'] ?? '')));
if ($table === '' || !isset(TABLE_SCHEMAS[$table])) {
    respond(400, [
        'error' => 'Paramètre "table" manquant ou non autorisé.',
        'allowed_tables' => array_keys(TABLE_SCHEMAS),
    ]);
}

$schema = TABLE_SCHEMAS[$table];
$pk = $schema['pk'];
$columns = $schema['columns'];
$pdo = getPdo();

// ---------------------------------------------------------------------------
// 9. Routage CRUD
// ---------------------------------------------------------------------------
try {
    switch ($method) {
        case 'GET': {
            $isAdmin = getAuthenticatedAdmin() !== null;
            if (!$schema['public_read'] && !$isAdmin) {
                respond(401, ['error' => 'Authentification administrateur requise pour lire ' . $table . '.']);
            }

            $where = [];
            $params = [];
            $reservedParams = [
                'table',
                'action',
                'limit',
                'offset',
                'order',
                'dir',
                'q',
                'search',
                'select',
                'nom',
                'prenom',
                'nom_variants',
                'prenom_variants',
                'carre',
                'region',
                'annee',
            ];

            foreach ($_GET as $key => $val) {
                if (in_array($key, $reservedParams, true)) {
                    continue;
                }
                if (!isset($columns[$key]) || !is_string($val)) {
                    continue;
                }
                $colType = $columns[$key];
                $colSql = '`' . $key . '`';

                if (strStartsWith($val, 'ilike.')) {
                    $needle = str_replace('*', '%', substr($val, 6));
                    if (!strContains($needle, '%')) {
                        $needle = '%' . $needle . '%';
                    }
                    $paramKey = ':p_' . count($params);
                    $where[] = $colSql . ' LIKE ' . $paramKey;
                    $params[$paramKey] = $needle;
                } elseif (strStartsWith($val, 'neq.')) {
                    $paramKey = ':p_' . count($params);
                    $where[] = $colSql . ' != ' . $paramKey;
                    $params[$paramKey] = castInputValue(substr($val, 4), $colType);
                } elseif (strStartsWith($val, 'gte.')) {
                    $castVal = castInputValue(substr($val, 4), $colType);
                    if ($castVal !== null) {
                        $paramKey = ':p_' . count($params);
                        $where[] = $colSql . ' >= ' . $paramKey;
                        $params[$paramKey] = $castVal;
                    }
                } elseif (strStartsWith($val, 'lte.')) {
                    $castVal = castInputValue(substr($val, 4), $colType);
                    if ($castVal !== null) {
                        $paramKey = ':p_' . count($params);
                        $where[] = $colSql . ' <= ' . $paramKey;
                        $params[$paramKey] = $castVal;
                    }
                } else {
                    $cleanVal = strStartsWith($val, 'eq.') ? substr($val, 3) : $val;
                    $castVal = castInputValue($cleanVal, $colType);
                    if ($castVal !== null) {
                        $paramKey = ':p_' . count($params);
                        $where[] = $colSql . ' = ' . $paramKey;
                        $params[$paramKey] = $castVal;
                    }
                }
            }

            // Filtres dédiés préparés SQL pour la recherche structurée de tombes
            if ($table === 'tombes') {
                $parseVariants = static function (string $primary, string $extraCsv): array {
                    $candidates = [];
                    if ($primary !== '') {
                        $candidates[] = $primary;
                    }
                    if ($extraCsv !== '') {
                        foreach (explode(',', $extraCsv) as $rawPart) {
                            $trimmed = trim($rawPart);
                            if ($trimmed !== '') {
                                $candidates[] = truncateUtf8($trimmed, 80);
                            }
                        }
                    }
                    $unique = [];
                    foreach ($candidates as $cand) {
                        $key = function_exists('mb_strtolower') ? mb_strtolower($cand, 'UTF-8') : strtolower($cand);
                        if (!isset($unique[$key])) {
                            $unique[$key] = $cand;
                        }
                        if (count($unique) >= 8) {
                            break;
                        }
                    }
                    return array_values($unique);
                };

                $nomFilter = trim((string)($_GET['nom'] ?? ''));
                $nomVariantsCsv = trim((string)($_GET['nom_variants'] ?? ''));
                $nomTerms = $parseVariants($nomFilter, $nomVariantsCsv);
                if (!empty($nomTerms)) {
                    $nomCols = ['nom', 'nom_fr', 'nom_ar', 'nom_conjoint', 'nom_conjoint_fr', 'nom_conjoint_ar'];
                    $orClauses = [];
                    foreach ($nomTerms as $tIdx => $term) {
                        $compact = preg_replace('/[\s\-_\']+/', '', $term);
                        if (!is_string($compact) || $compact === '') {
                            $compact = $term;
                        }
                        foreach ($nomCols as $cIdx => $col) {
                            $pRaw = ':nom_r_' . $tIdx . '_' . $cIdx;
                            $pCmp = ':nom_c_' . $tIdx . '_' . $cIdx;
                            $params[$pRaw] = '%' . $term . '%';
                            $params[$pCmp] = '%' . $compact . '%';
                            $orClauses[] = '`' . $col . '` LIKE ' . $pRaw;
                            $orClauses[] = "REPLACE(REPLACE(`" . $col . "`, ' ', ''), '-', '') LIKE " . $pCmp;
                        }
                    }
                    $where[] = '(' . implode(' OR ', $orClauses) . ')';
                }

                $prenomFilter = trim((string)($_GET['prenom'] ?? ''));
                $prenomVariantsCsv = trim((string)($_GET['prenom_variants'] ?? ''));
                $prenomTerms = $parseVariants($prenomFilter, $prenomVariantsCsv);
                if (!empty($prenomTerms)) {
                    $prenomCols = ['prenom', 'prenom_fr', 'prenom_ar'];
                    $orClauses = [];
                    foreach ($prenomTerms as $tIdx => $term) {
                        $compact = preg_replace('/[\s\-_\']+/', '', $term);
                        if (!is_string($compact) || $compact === '') {
                            $compact = $term;
                        }
                        foreach ($prenomCols as $cIdx => $col) {
                            $pRaw = ':pre_r_' . $tIdx . '_' . $cIdx;
                            $pCmp = ':pre_c_' . $tIdx . '_' . $cIdx;
                            $params[$pRaw] = '%' . $term . '%';
                            $params[$pCmp] = '%' . $compact . '%';
                            $orClauses[] = '`' . $col . '` LIKE ' . $pRaw;
                            $orClauses[] = "REPLACE(REPLACE(`" . $col . "`, ' ', ''), '-', '') LIKE " . $pCmp;
                        }
                    }
                    $where[] = '(' . implode(' OR ', $orClauses) . ')';
                }

                $carreFilter = trim((string)($_GET['carre'] ?? ''));
                if ($carreFilter !== '' && strtolower($carreFilter) !== 'all') {
                    $cleanCarre = strStartsWith($carreFilter, 'ilike.')
                        ? str_replace('*', '%', substr($carreFilter, 6))
                        : (strStartsWith($carreFilter, 'eq.') ? substr($carreFilter, 3) : $carreFilter);
                    if (!strContains($cleanCarre, '%')) {
                        $cleanCarre = '%' . $cleanCarre . '%';
                    }
                    $params[':carre_f'] = $cleanCarre;
                    $where[] = '`carre` LIKE :carre_f';
                }

                $regionFilter = trim((string)($_GET['region'] ?? ''));
                if ($regionFilter !== '' && strtolower($regionFilter) !== 'all') {
                    $params[':region_f'] = '%' . $regionFilter . '%';
                    $where[] = '`region_carre` LIKE :region_f';
                }

                $anneeFilter = trim((string)($_GET['annee'] ?? ''));
                if ($anneeFilter !== '' && strtolower($anneeFilter) !== 'all' && preg_match('/^(\d{4})$/', $anneeFilter, $ym)) {
                    $yearVal = (int)$ym[1];
                    if ($yearVal >= 1800 && $yearVal <= ((int)gmdate('Y') + 1)) {
                        $params[':year_min'] = $yearVal - 2;
                        $params[':year_max'] = $yearVal + 2;
                        $where[] = "(`date_deces` IS NOT NULL AND `date_deces` != '' AND `date_deces` REGEXP '^[0-9]{4}' AND CAST(LEFT(TRIM(`date_deces`), 4) AS UNSIGNED) BETWEEN :year_min AND :year_max)";
                    }
                }
            } else {
                // Pour les autres tables, conserver la compatibilité sur carre si présent dans le schéma
                foreach (['carre', 'region', 'annee', 'nom', 'prenom'] as $k) {
                    if (isset($_GET[$k], $columns[$k]) && is_string($_GET[$k])) {
                        $val = $_GET[$k];
                        if (strStartsWith($val, 'ilike.')) {
                            $needle = str_replace('*', '%', substr($val, 6));
                            if (!strContains($needle, '%')) {
                                $needle = '%' . $needle . '%';
                            }
                            $paramKey = ':o_' . count($params);
                            $where[] = '`' . $k . '` LIKE ' . $paramKey;
                            $params[$paramKey] = $needle;
                        } else {
                            $cleanVal = strStartsWith($val, 'eq.') ? substr($val, 3) : $val;
                            $castVal = castInputValue($cleanVal, $columns[$k]);
                            if ($castVal !== null) {
                                $paramKey = ':o_' . count($params);
                                $where[] = '`' . $k . '` = ' . $paramKey;
                                $params[$paramKey] = $castVal;
                            }
                        }
                    }
                }
            }

            // Recherche plein texte (?q=... ou ?search=...) sur les colonnes autorisées
            $q = trim((string)($_GET['q'] ?? $_GET['search'] ?? ''));
            if ($q !== '' && !empty($schema['search_columns'])) {
                $orClauses = [];
                foreach ($schema['search_columns'] as $idx => $sCol) {
                    $paramKey = ':q_' . $idx;
                    $orClauses[] = '`' . $sCol . '` LIKE ' . $paramKey;
                    $params[$paramKey] = '%' . $q . '%';
                }
                $where[] = '(' . implode(' OR ', $orClauses) . ')';
            }

            // Confidentialité Loi n° 18-07 : masquer systématiquement les fiches en attente aux visiteurs anonymes
            if ($table === 'tombes' && !$isAdmin) {
                $where[] = "`statut` != 'en_attente'";
            }

            $whereSql = !empty($where) ? ' WHERE ' . implode(' AND ', $where) : '';

            // Comptage total serveur pour pagination (exposé via X-Total-Count)
            $countSql = 'SELECT COUNT(*) FROM `' . $table . '`' . $whereSql;
            $countStmt = $pdo->prepare($countSql);
            $countStmt->execute($params);
            $totalCount = (int)$countStmt->fetchColumn();

            $sql = 'SELECT * FROM `' . $table . '`' . $whereSql;

            // Tri sécurisé (colonne dans la liste blanche)
            $orderParam = trim((string)($_GET['order'] ?? ''));
            $orderCol = $schema['default_order'];
            $orderDir = $schema['default_dir'];
            if ($orderParam !== '') {
                $parts = explode('.', $orderParam, 2);
                if (isset($columns[$parts[0]])) {
                    $orderCol = $parts[0];
                }
                if (isset($parts[1]) && in_array(strtoupper($parts[1]), ['ASC', 'DESC'], true)) {
                    $orderDir = strtoupper($parts[1]);
                }
            }
            if (isset($_GET['dir']) && in_array(strtoupper((string)$_GET['dir']), ['ASC', 'DESC'], true)) {
                $orderDir = strtoupper((string)$_GET['dir']);
            }
            $sql .= ' ORDER BY `' . $orderCol . '` ' . $orderDir;

            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 500;
            $limit = max(1, min(1000, $limit));
            $offset = isset($_GET['offset']) ? max(0, (int)$_GET['offset']) : 0;
            $sql .= ' LIMIT ' . $limit . ' OFFSET ' . $offset;

            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
            $formatted = array_map(static function (array $r) use ($schema): array {
                return formatOutputRow($r, $schema);
            }, $rows);

            header('X-Total-Count: ' . $totalCount);
            header('X-Limit: ' . $limit);
            header('X-Offset: ' . $offset);

            respond(200, $formatted);
        }

        case 'POST': {
            $isAdmin = getAuthenticatedAdmin() !== null;
            if (!$schema['public_insert'] && !$isAdmin) {
                respond(401, ['error' => 'Authentification administrateur requise pour ajouter dans ' . $table . '.']);
            }

            $data = getJsonBody();

            if (!$isAdmin) {
                enforceRateLimit('post_' . $table, 12, 600);
                checkHoneypot($data);
            }

            // Gestion éventuelle d'une image uploadée dans la même requête multipart
            if (!empty($_FILES['image']) || !empty($_FILES['file'])) {
                $uploadRes = handleImageUpload('image');
                if ($table === 'tombes') {
                    $data['photo_url'] = $uploadRes['url'];
                }
            }

            // Empêche un visiteur anonyme de choisir son propre ID ou horodatage serveur
            if (!$isAdmin && $schema['auto_uuid']) {
                unset($data[$pk]);
                if ($table === 'tombes') {
                    unset($data['date_ajout']);
                } elseif ($table === 'admin_messages' || $table === 'signalements') {
                    unset($data['date_creation']);
                }
            }

            // Règles métier serveur pour les soumissions publiques et validations communes
            if ($table === 'tombes') {
                if (!$isAdmin) {
                    $requestedStatut = strtolower(trim((string)($data['statut'] ?? '')));
                    $isUnnamed = ($requestedStatut === 'non_identifiee')
                        || !empty($data['non_identifiee'])
                        || !empty($data['nonIdentifiee']);
                    $data['statut'] = 'en_attente';
                    $nom = trim((string)($data['nom'] ?? $data['nom_fr'] ?? $data['nom_ar'] ?? ''));
                    $prenom = trim((string)($data['prenom'] ?? $data['prenom_fr'] ?? $data['prenom_ar'] ?? ''));
                    if ($isUnnamed) {
                        if ($nom === '') {
                            $data['nom'] = 'Tombe sans nom';
                        }
                        if ($prenom === '') {
                            $data['prenom'] = 'Non identifiée';
                        }
                    } elseif ($nom === '' && $prenom === '') {
                        respond(400, ['error' => 'Le nom ou prénom est requis (ou marquez la fiche comme tombe sans nom).']);
                    }
                    if (!isset($data['carre']) || trim((string)$data['carre']) === '') {
                        $data['carre'] = 'Carré non précisé';
                    }
                    if (!isset($data['region_carre']) || trim((string)$data['region_carre']) === '') {
                        $data['region_carre'] = 'Oran';
                    }
                }
                if (!isset($data['latitude'], $data['longitude']) || !is_numeric($data['latitude']) || !is_numeric($data['longitude'])) {
                    respond(400, ['error' => 'Coordonnées GPS valides requises.']);
                }
                $latVal = (float)$data['latitude'];
                $lngVal = (float)$data['longitude'];
                if ($latVal < -90.0 || $latVal > 90.0 || $lngVal < -180.0 || $lngVal > 180.0) {
                    respond(400, ['error' => 'Coordonnées GPS hors limites.']);
                }
                if (isset($data['photo_url']) && is_string($data['photo_url']) && !isSafePhotoUrl($data['photo_url'])) {
                    respond(400, ['error' => 'URL de photo invalide ou non autorisée.']);
                }
                $dNaiss = isset($data['date_naissance']) && is_string($data['date_naissance']) ? trim($data['date_naissance']) : null;
                $dDeces = isset($data['date_deces']) && is_string($data['date_deces']) ? trim($data['date_deces']) : null;
                if (!isValidIsoOrYearDate($dNaiss) || !isValidIsoOrYearDate($dDeces)) {
                    respond(400, ['error' => 'Format de date invalide ou date future non autorisée.']);
                }
                if ($dNaiss && $dDeces && strlen($dNaiss) === 10 && strlen($dDeces) === 10 && $dNaiss > $dDeces) {
                    respond(400, ['error' => 'La date de naissance ne peut pas être postérieure à la date de décès.']);
                }
            }
            if ($table === 'admin_messages') {
                if (!$isAdmin) {
                    $data['statut'] = 'nouveau';
                }
                if (trim((string)($data['nom_demandeur'] ?? '')) === '' || trim((string)($data['message'] ?? '')) === '') {
                    respond(400, ['error' => 'Le nom du demandeur et le message sont requis.']);
                }
            }
            if ($table === 'signalements') {
                if (!$isAdmin) {
                    $data['statut'] = 'nouveau';
                }
                if (trim((string)($data['motif'] ?? '')) === '') {
                    respond(400, ['error' => 'Le motif du signalement est requis.']);
                }
            }
            if ($table === 'admin_accounts' && isset($data['email'])) {
                $data['email'] = strtolower(trim((string)$data['email']));
                if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                    respond(400, ['error' => 'Adresse e-mail administrateur invalide.']);
                }
            }

            // Génération automatique d'un UUID v4 si nécessaire
            if ($schema['auto_uuid'] && empty($data[$pk])) {
                $data[$pk] = generateUuidV4();
            }

            $maxLens = COLUMN_MAX_LENGTHS[$table] ?? [];
            $insertCols = [];
            $placeholders = [];
            $params = [];
            foreach ($data as $key => $val) {
                if (!isset($columns[$key])) {
                    continue;
                }
                $castVal = castInputValue($val, $columns[$key]);
                if (is_string($castVal) && isset($maxLens[$key])) {
                    $castVal = truncateUtf8($castVal, $maxLens[$key]);
                }
                $insertCols[] = '`' . $key . '`';
                $pKey = ':c_' . $key;
                $placeholders[] = $pKey;
                $params[$pKey] = $castVal;
            }

            if (empty($insertCols)) {
                respond(400, ['error' => 'Aucun champ valide fourni pour l’insertion.']);
            }

            $sql = 'INSERT INTO `' . $table . '` (' . implode(', ', $insertCols) . ') VALUES (' . implode(', ', $placeholders) . ')';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            $pkValue = $data[$pk] ?? $pdo->lastInsertId();
            if ($pkValue !== '' && $pkValue !== false) {
                $fetch = $pdo->prepare('SELECT * FROM `' . $table . '` WHERE `' . $pk . '` = :pk LIMIT 1');
                $fetch->execute([':pk' => $pkValue]);
                $created = $fetch->fetch();
                if ($created) {
                    respond(201, formatOutputRow($created, $schema));
                }
            }

            respond(201, ['id' => $pkValue, 'success' => true]);
        }

        case 'PUT':
        case 'PATCH': {
            requireAdmin();
            $data = getJsonBody();
            $id = trim((string)($_GET['id'] ?? $_GET[$pk] ?? $data[$pk] ?? ''));
            if ($id === '') {
                respond(400, ['error' => 'Identifiant ("id") requis pour la mise à jour.']);
            }

            if ($table === 'admin_accounts') {
                $check = $pdo->prepare('SELECT `email` FROM `admin_accounts` WHERE `id` = :pk LIMIT 1');
                $check->execute([':pk' => $id]);
                $acc = $check->fetch();
                if ($acc && strtolower((string)$acc['email']) === strtolower(OWNER_ADMIN_EMAIL)) {
                    respond(403, ['error' => 'Le compte propriétaire principal ne peut pas être modifié.']);
                }
                if (isset($data['email'])) {
                    $data['email'] = strtolower(trim((string)$data['email']));
                    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                        respond(400, ['error' => 'Adresse e-mail administrateur invalide.']);
                    }
                }
            }
            if ($table === 'tombes') {
                if (array_key_exists('latitude', $data) && (!is_numeric($data['latitude']) || (float)$data['latitude'] < -90.0 || (float)$data['latitude'] > 90.0)) {
                    respond(400, ['error' => 'Latitude GPS invalide.']);
                }
                if (array_key_exists('longitude', $data) && (!is_numeric($data['longitude']) || (float)$data['longitude'] < -180.0 || (float)$data['longitude'] > 180.0)) {
                    respond(400, ['error' => 'Longitude GPS invalide.']);
                }
                if (isset($data['photo_url']) && is_string($data['photo_url']) && !isSafePhotoUrl($data['photo_url'])) {
                    respond(400, ['error' => 'URL de photo invalide ou non autorisée.']);
                }
                if (array_key_exists('date_naissance', $data) && is_string($data['date_naissance']) && !isValidIsoOrYearDate($data['date_naissance'])) {
                    respond(400, ['error' => 'Date de naissance invalide ou future.']);
                }
                if (array_key_exists('date_deces', $data) && is_string($data['date_deces']) && !isValidIsoOrYearDate($data['date_deces'])) {
                    respond(400, ['error' => 'Date de décès invalide ou future.']);
                }
            }

            unset($data[$pk]);
            $maxLens = COLUMN_MAX_LENGTHS[$table] ?? [];
            $setClauses = [];
            $params = [':pk' => $id];
            foreach ($data as $key => $val) {
                if (!isset($columns[$key])) {
                    continue;
                }
                $castVal = castInputValue($val, $columns[$key]);
                if (is_string($castVal) && isset($maxLens[$key])) {
                    $castVal = truncateUtf8($castVal, $maxLens[$key]);
                }
                $pKey = ':u_' . $key;
                $setClauses[] = '`' . $key . '` = ' . $pKey;
                $params[$pKey] = $castVal;
            }

            if (empty($setClauses)) {
                respond(400, ['error' => 'Aucun champ valide fourni pour la mise à jour.']);
            }

            $sql = 'UPDATE `' . $table . '` SET ' . implode(', ', $setClauses) . ' WHERE `' . $pk . '` = :pk';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);

            $fetch = $pdo->prepare('SELECT * FROM `' . $table . '` WHERE `' . $pk . '` = :pk LIMIT 1');
            $fetch->execute([':pk' => $id]);
            $updated = $fetch->fetch();
            if (!$updated) {
                respond(404, ['error' => 'Enregistrement introuvable.']);
            }

            respond(200, formatOutputRow($updated, $schema));
        }

        case 'DELETE': {
            requireAdmin();
            $id = trim((string)($_GET['id'] ?? $_GET[$pk] ?? ''));
            if ($id === '') {
                respond(400, ['error' => 'Identifiant ("id") requis pour la suppression.']);
            }

            // Protection du compte propriétaire principal
            if ($table === 'admin_accounts') {
                $check = $pdo->prepare('SELECT `email` FROM `admin_accounts` WHERE `id` = :pk LIMIT 1');
                $check->execute([':pk' => $id]);
                $acc = $check->fetch();
                if ($acc && strtolower((string)$acc['email']) === strtolower(OWNER_ADMIN_EMAIL)) {
                    respond(403, ['error' => 'Le compte propriétaire principal ne peut pas être supprimé.']);
                }
            }

            $stmt = $pdo->prepare('DELETE FROM `' . $table . '` WHERE `' . $pk . '` = :pk');
            $stmt->execute([':pk' => $id]);
            if ($stmt->rowCount() === 0) {
                respond(404, ['error' => 'Enregistrement introuvable.']);
            }

            respond(200, ['success' => true, 'id' => $id]);
        }

        default:
            respond(405, ['error' => 'Méthode HTTP non supportée.']);
    }
} catch (PDOException $e) {
    $sqlState = $e->getCode();
    error_log('[API SQL] ' . $sqlState . ' — ' . $e->getMessage());
    if ($sqlState === '23000') {
        respond(409, ['error' => 'Conflit d’unicité ou de contrainte en base de données.']);
    }
    respond(500, ['error' => 'Erreur lors de l’exécution de la requête SQL.']);
}
