import type { Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TOMBES_FILE = path.join(DATA_DIR, 'tombes.json');
const LANDMARKS_FILE = path.join(DATA_DIR, 'landmarks.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const TRASH_FILE = path.join(DATA_DIR, 'tombes_corbeille.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(filePath: string, data: T): void {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Failed to write JSON file ${filePath}:`, err);
  }
}

interface RawTombeItem {
  id: string;
  nom?: string | null;
  prenom?: string | null;
  nomConjoint?: string | null;
  nom_conjoint?: string | null;
  nomFr?: string | null;
  nom_fr?: string | null;
  nomAr?: string | null;
  nom_ar?: string | null;
  prenomFr?: string | null;
  prenom_fr?: string | null;
  prenomAr?: string | null;
  prenom_ar?: string | null;
  nomConjointFr?: string | null;
  nom_conjoint_fr?: string | null;
  nomConjointAr?: string | null;
  nom_conjoint_ar?: string | null;
  notesFr?: string | null;
  notes_fr?: string | null;
  notesAr?: string | null;
  notes_ar?: string | null;
  langueReference?: 'fr' | 'ar' | string | null;
  langue_reference?: 'fr' | 'ar' | string | null;
  dateNaissance?: string | null;
  date_naissance?: string | null;
  dateDeces?: string | null;
  date_deces?: string | null;
  carre?: string | null;
  regionCarre?: string | null;
  region_carre?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  gpsAccuracy?: number | null;
  gps_accuracy?: number | null;
  photoUrl?: string | null;
  photo_url?: string | null;
  notes?: string | null;
  statut?: string | null;
  cibleTombeId?: string | null;
  cible_tombe_id?: string | null;
  dateAjout?: string | null;
  date_ajout?: string | null;
  cimetiereId?: string | null;
  cimetiere_id?: string | null;
  [key: string]: unknown;
}

function normalizeTombeForOutput(item: RawTombeItem) {
  const nom = item.nom ?? item.nomFr ?? item.nom_fr ?? '';
  const prenom = item.prenom ?? item.prenomFr ?? item.prenom_fr ?? '';
  const nomConjoint = item.nomConjoint ?? item.nom_conjoint ?? item.nomConjointFr ?? item.nom_conjoint_fr ?? null;
  const nomFr = item.nomFr ?? item.nom_fr ?? item.nom ?? null;
  const nomAr = item.nomAr ?? item.nom_ar ?? null;
  const prenomFr = item.prenomFr ?? item.prenom_fr ?? item.prenom ?? null;
  const prenomAr = item.prenomAr ?? item.prenom_ar ?? null;
  const nomConjointFr = item.nomConjointFr ?? item.nom_conjoint_fr ?? nomConjoint;
  const nomConjointAr = item.nomConjointAr ?? item.nom_conjoint_ar ?? null;
  const notesFr = item.notesFr ?? item.notes_fr ?? item.notes ?? null;
  const notesAr = item.notesAr ?? item.notes_ar ?? null;
  const langueReference = item.langueReference ?? item.langue_reference ?? 'fr';
  const dateNaissance = item.dateNaissance ?? item.date_naissance ?? null;
  const dateDeces = item.dateDeces ?? item.date_deces ?? null;
  const carre = item.carre ?? '';
  const regionCarre = item.regionCarre ?? item.region_carre ?? '';
  const latitude = item.latitude ?? 0;
  const longitude = item.longitude ?? 0;
  const gpsAccuracy = item.gpsAccuracy ?? item.gps_accuracy ?? null;
  const photoUrl = item.photoUrl ?? item.photo_url ?? null;
  const notes = item.notes ?? notesFr;
  const statut = item.statut ?? 'valide';
  const cibleTombeId = item.cibleTombeId ?? item.cible_tombe_id ?? null;
  const dateAjout = item.dateAjout ?? item.date_ajout ?? new Date().toISOString();
  const cimetiereId = item.cimetiereId ?? item.cimetiere_id ?? 'ain-el-beida';

  return {
    id: item.id,
    nom,
    prenom,
    nom_conjoint: nomConjoint,
    nomConjoint,
    nom_fr: nomFr,
    nomFr,
    nom_ar: nomAr,
    nomAr,
    prenom_fr: prenomFr,
    prenomFr,
    prenom_ar: prenomAr,
    prenomAr,
    nom_conjoint_fr: nomConjointFr,
    nomConjointFr,
    nom_conjoint_ar: nomConjointAr,
    nomConjointAr,
    notes_fr: notesFr,
    notesFr,
    notes_ar: notesAr,
    notesAr,
    langue_reference: langueReference,
    langueReference,
    date_naissance: dateNaissance,
    dateNaissance,
    date_deces: dateDeces,
    dateDeces,
    carre,
    region_carre: regionCarre,
    regionCarre,
    latitude,
    longitude,
    gps_accuracy: gpsAccuracy,
    gpsAccuracy,
    photo_url: photoUrl,
    photoUrl,
    notes,
    statut,
    cible_tombe_id: cibleTombeId,
    cibleTombeId,
    date_ajout: dateAjout,
    dateAjout,
    cimetiere_id: cimetiereId,
    cimetiereId,
  };
}

export function devApiPlugin(): Plugin {
  return {
    name: 'dev-php-api-middleware',
    configureServer(server) {
      server.middlewares.use(handleApiRequest);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleApiRequest);
    },
  };
}

function handleApiRequest(
  req: import('http').IncomingMessage,
  res: import('http').ServerResponse,
  next: () => void,
) {
  const urlString = req.url ?? '';
  if (
    !urlString.startsWith('/api/') &&
    !urlString.startsWith('/api?') &&
    !urlString.startsWith('/~')
  ) {
    return next();
  }

  // Handle /~user/api/... or /api/...
  const cleanUrl = urlString.replace(/^\/~[^/]+/, '');
  if (!cleanUrl.startsWith('/api/') && !cleanUrl.startsWith('/api?')) {
    return next();
  }

  const parsedUrl = new URL(urlString, 'http://localhost:3000');
  const pathname = parsedUrl.pathname.replace(/^\/~[^/]+/, '');
  const isApiScript =
    pathname === '/api/index.php' ||
    pathname === '/api' ||
    pathname === '/api/' ||
    pathname === '/api/diagnostic.php' ||
    pathname === '/api/upload.php' ||
    pathname === '/api/healthcheck.php';

  if (!isApiScript) {
    return next();
  }

  // Set default CORS and security headers
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const query = Object.fromEntries(parsedUrl.searchParams.entries());
  let table = query.table ?? '';
  let action = query.action ?? '';

  if (pathname.includes('diagnostic.php') || pathname.includes('healthcheck.php')) {
    action = 'diagnostic';
  } else if (pathname.includes('upload.php')) {
    action = 'upload';
  }

  // Read body helper
  const readBody = (): Promise<string> =>
    new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => resolve(body));
      req.on('error', (err) => reject(err));
    });

  const sendJson = (status: number, data: unknown) => {
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };

  // 1. Diagnostic action
  if (action === 'diagnostic') {
    const tombes = readJsonFile<RawTombeItem[]>(TOMBES_FILE, []);
    const landmarks = readJsonFile<unknown[]>(LANDMARKS_FILE, []);
    return sendJson(200, {
      success: true,
      allOk: true,
      pdo: true,
      environment: 'Vite Dev / AI Studio Local API',
      tables: {
        tombes: { exists: true, count: tombes.length },
        landmarks: { exists: true, count: landmarks.length },
        cimetieres: { exists: true, count: 8 },
        wilayas: { exists: true, count: 58 },
      },
      steps: [
        {
          name: 'Environnement API & JSON',
          passed: true,
          detail: 'Serveur de données actif — base locale prête pour recherche et guidage.',
          latencyMs: 1,
        },
        {
          name: 'Tables de données (MySQL / Local)',
          passed: true,
          detail: `${tombes.length} sépultures et ${landmarks.length} repères chargés.`,
          latencyMs: 1,
        },
      ],
    });
  }

  // 2. Me action
  if (action === 'me') {
    return sendJson(200, {
      id: 'admin-dev',
      email: 'fellatarik@gmail.com',
      role: 'super_admin',
      actif: true,
      date_creation: new Date().toISOString(),
    });
  }

  // 3. Upload action
  if (action === 'upload') {
    return sendJson(200, {
      success: true,
      url: '/uploads/sample-photo.jpg',
      filename: 'sample-photo.jpg',
    });
  }

  // 4. Tables
  // A. tombes
  if (table === 'tombes') {
    const tombes = readJsonFile<RawTombeItem[]>(TOMBES_FILE, []);

    if (req.method === 'GET') {
      let result = tombes.map(normalizeTombeForOutput);

      if (query.id) {
        result = result.filter((t) => t.id === query.id);
        return sendJson(200, result);
      }

      if (query.statut && query.statut !== 'all') {
        result = result.filter((t) => t.statut === query.statut);
      } else {
        result = result.filter((t) => t.statut !== 'corbeille');
      }

      if (query.cimetiere_id) {
        result = result.filter((t) => t.cimetiere_id === query.cimetiere_id);
      }

      if (query.carre && query.carre !== 'all') {
        result = result.filter((t) => t.carre.toLowerCase().includes(query.carre.toLowerCase()));
      }

      const limit = query.limit ? parseInt(query.limit, 10) : 1000;
      const offset = query.offset ? parseInt(query.offset, 10) : 0;
      const sliced = result.slice(offset, offset + limit);
      return sendJson(200, sliced);
    }

    if (req.method === 'POST') {
      readBody()
        .then((rawBody) => {
          let payload: Record<string, unknown> = {};
          try {
            payload = JSON.parse(rawBody);
          } catch {
            payload = {};
          }
          const id = (payload.id as string) || `tomb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const newTombe: RawTombeItem = {
            id,
            ...payload,
            dateAjout: new Date().toISOString(),
            date_ajout: new Date().toISOString(),
          };
          tombes.unshift(newTombe);
          writeJsonFile(TOMBES_FILE, tombes);
          return sendJson(201, {
            success: true,
            id,
            item: normalizeTombeForOutput(newTombe),
          });
        })
        .catch((err) => {
          sendJson(500, { error: String(err) });
        });
      return;
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const id = query.id;
      if (!id) {
        return sendJson(400, { error: 'Identifiant id requis' });
      }
      readBody()
        .then((rawBody) => {
          let payload: Record<string, unknown> = {};
          try {
            payload = JSON.parse(rawBody);
          } catch {
            payload = {};
          }
          const index = tombes.findIndex((t) => t.id === id);
          if (index === -1) {
            // Append if missing
            const created: RawTombeItem = { id, ...payload };
            tombes.push(created);
            writeJsonFile(TOMBES_FILE, tombes);
            return sendJson(200, { success: true, item: normalizeTombeForOutput(created) });
          }
          tombes[index] = { ...tombes[index], ...payload };
          writeJsonFile(TOMBES_FILE, tombes);
          return sendJson(200, { success: true, item: normalizeTombeForOutput(tombes[index]) });
        })
        .catch((err) => {
          sendJson(500, { error: String(err) });
        });
      return;
    }

    if (req.method === 'DELETE') {
      const id = query.id;
      if (!id) {
        return sendJson(400, { error: 'Identifiant id requis' });
      }
      const index = tombes.findIndex((t) => t.id === id);
      if (index !== -1) {
        const removed = tombes.splice(index, 1)[0];
        writeJsonFile(TOMBES_FILE, tombes);
        const trash = readJsonFile<RawTombeItem[]>(TRASH_FILE, []);
        trash.unshift({ ...removed, deleted_at: new Date().toISOString() });
        writeJsonFile(TRASH_FILE, trash);
      }
      return sendJson(200, { success: true });
    }
  }

  // B. landmarks / cemetery_landmarks
  if (table === 'landmarks' || table === 'cemetery_landmarks') {
    const rawLandmarks = readJsonFile<Array<Record<string, unknown>>>(LANDMARKS_FILE, []);
    const normalized = rawLandmarks.map((l) => ({
      id: l.id,
      kind: l.kind,
      name_fr: l.nameFr ?? l.name_fr ?? '',
      nameFr: l.nameFr ?? l.name_fr ?? '',
      name_ar: l.nameAr ?? l.name_ar ?? '',
      nameAr: l.nameAr ?? l.name_ar ?? '',
      description_fr: l.descriptionFr ?? l.description_fr ?? '',
      descriptionFr: l.descriptionFr ?? l.description_fr ?? '',
      description_ar: l.descriptionAr ?? l.description_ar ?? '',
      descriptionAr: l.descriptionAr ?? l.description_ar ?? '',
      latitude: l.latitude,
      longitude: l.longitude,
      near_carre: l.nearCarre ?? l.near_carre ?? '',
      nearCarre: l.nearCarre ?? l.near_carre ?? '',
      est_praticable: l.estPraticable !== undefined ? l.estPraticable : l.est_praticable !== undefined ? l.est_praticable : true,
      estPraticable: l.estPraticable !== undefined ? l.estPraticable : l.est_praticable !== undefined ? l.est_praticable : true,
    }));
    return sendJson(200, normalized);
  }

  // C. cimetieres
  if (table === 'cimetieres') {
    return sendJson(200, [
      { id: 'ain-el-beida', nom: "Cimetière d'Aïn El Beïda", nom_ar: 'مقبرة عين البيضاء', wilaya_code: '31', actif: 1 },
      { id: 'tamzoughet-el-aoued', nom: 'Cimetière Tamzoughet El Aoued', nom_ar: 'مقبرة تمزوغت العود', wilaya_code: '31', actif: 0 },
      { id: 'moul-el-doum', nom: 'Cimetière Moul El Doum', nom_ar: 'مقبرة مول الدوم', wilaya_code: '31', actif: 0 },
      { id: 'el-kerma', nom: "Cimetière d'El Kerma", nom_ar: 'مقبرة الكرمة', wilaya_code: '31', actif: 0 },
      { id: 'sidi-el-hasni', nom: 'Cimetière Sidi El Hasni', nom_ar: 'مقبرة سيدي الحسني', wilaya_code: '31', actif: 0 },
      { id: 'el-anccor', nom: "Cimetière d'El Ançor", nom_ar: 'مقبرة العنصر', wilaya_code: '31', actif: 0 },
      { id: 'sidi-el-bachir', nom: 'Cimetière Sidi El Bachir', nom_ar: 'مقبرة سيدي البشير', wilaya_code: '31', actif: 0 },
      { id: 'mers-el-kebir', nom: 'Cimetière de Mers El Kébir', nom_ar: 'مقبرة المرسى الكبير', wilaya_code: '31', actif: 0 },
    ]);
  }

  // D. wilayas
  if (table === 'wilayas') {
    return sendJson(200, [
      { code: '31', nom: 'Oran', nom_ar: 'وهران' },
      { code: '16', nom: 'Alger', nom_ar: 'الجزائر' },
      { code: '25', nom: 'Constantine', nom_ar: 'قسنطينة' },
    ]);
  }

  // E. admin_messages / messages
  if (table === 'admin_messages') {
    const messages = readJsonFile<unknown[]>(MESSAGES_FILE, []);
    if (req.method === 'GET') {
      return sendJson(200, messages);
    }
    if (req.method === 'POST') {
      readBody()
        .then((raw) => {
          let payload: Record<string, unknown> = {};
          try {
            payload = JSON.parse(raw);
          } catch {
            payload = {};
          }
          const msg = {
            id: `msg-${Date.now()}`,
            ...payload,
            date_creation: new Date().toISOString(),
          };
          messages.unshift(msg);
          writeJsonFile(MESSAGES_FILE, messages);
          return sendJson(201, { success: true, item: msg });
        })
        .catch(() => sendJson(500, { error: 'Failed to save message' }));
      return;
    }
  }

  // F. signalements
  if (table === 'signalements') {
    return sendJson(201, { success: true, id: `sig-${Date.now()}` });
  }

  // G. admin_audit_logs
  if (table === 'admin_audit_logs') {
    return sendJson(200, []);
  }

  // H. trashed_tombes
  if (table === 'trashed_tombes') {
    const trash = readJsonFile<unknown[]>(TRASH_FILE, []);
    return sendJson(200, trash);
  }

  // Fallback 404
  sendJson(404, { error: `Table ou action inconnue : ${table || action}` });
}
