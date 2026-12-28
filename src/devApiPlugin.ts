import type { Plugin } from 'vite';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TOMBES_FILE = path.join(DATA_DIR, 'tombes.json');
const LANDMARKS_FILE = path.join(DATA_DIR, 'landmarks.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const TRASH_FILE = path.join(DATA_DIR, 'tombes_corbeille.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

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
  res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count, X-Limit, X-Offset');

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

  // 3. Upload action (parses multipart image upload safely into public/uploads)
  if (action === 'upload') {
    if (req.method !== 'POST') {
      return sendJson(405, { error: 'Méthode non autorisée. Utilisez POST.' });
    }
    const contentType = String(req.headers['content-type'] ?? '');
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!boundaryMatch) {
      return sendJson(400, { error: 'Requête multipart/form-data invalide.' });
    }
    const boundary = `--${boundaryMatch[1] || boundaryMatch[2]}`;
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_UPLOAD_BYTES + 128 * 1024) {
        aborted = true;
        sendJson(413, { error: 'Taille d’image invalide (maximum 5 Mo).' });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        const bodyBuf = Buffer.concat(chunks);
        const boundaryBuf = Buffer.from(boundary);
        const headerSep = Buffer.from('\r\n\r\n');
        let start = bodyBuf.indexOf(boundaryBuf);
        while (start !== -1) {
          const partStart = start + boundaryBuf.length;
          if (bodyBuf.slice(partStart, partStart + 2).toString() === '--') break;
          const nextBoundary = bodyBuf.indexOf(boundaryBuf, partStart);
          if (nextBoundary === -1) break;
          const part = bodyBuf.slice(partStart, nextBoundary);
          const sepIdx = part.indexOf(headerSep);
          if (sepIdx !== -1) {
            const rawHeaders = part.slice(0, sepIdx).toString('utf-8');
            if (/name="(?:image|file)"/i.test(rawHeaders) && /filename="/i.test(rawHeaders)) {
              const mimeMatch = rawHeaders.match(/Content-Type:\s*([^\r\n;]+)/i);
              const mime = mimeMatch ? mimeMatch[1].trim().toLowerCase() : 'image/jpeg';
              const allowedMimes: Record<string, string> = {
                'image/jpeg': 'jpg',
                'image/jpg': 'jpg',
                'image/png': 'png',
                'image/webp': 'webp',
              };
              const ext = allowedMimes[mime];
              if (!ext) {
                return sendJson(415, { error: 'Format non autorisé. Utilisez JPG, PNG ou WebP.' });
              }
              let fileData = part.slice(sepIdx + 4);
              if (fileData.length >= 2 && fileData[fileData.length - 2] === 13 && fileData[fileData.length - 1] === 10) {
                fileData = fileData.slice(0, -2);
              }
              if (fileData.length === 0 || fileData.length > MAX_UPLOAD_BYTES) {
                return sendJson(413, { error: 'Taille d’image invalide (maximum 5 Mo).' });
              }
              fs.mkdirSync(UPLOADS_DIR, { recursive: true });
              const filename = `${crypto.randomUUID()}.${ext}`;
              const destPath = path.resolve(UPLOADS_DIR, filename);
              if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
                return sendJson(400, { error: 'Chemin de fichier invalide.' });
              }
              fs.writeFileSync(destPath, fileData);
              return sendJson(201, {
                success: true,
                url: `/uploads/${filename}`,
                filename,
                mime: mime === 'image/jpg' ? 'image/jpeg' : mime,
                size: fileData.length,
              });
            }
          }
          start = nextBoundary;
        }
        return sendJson(400, { error: 'Aucun fichier image reçu.' });
      } catch (err) {
        return sendJson(500, { error: String(err) });
      }
    });
    return;
  }

  // 4. Tables
  // A. tombes
  if (table === 'tombes') {
    const tombes = readJsonFile<RawTombeItem[]>(TOMBES_FILE, []);

    if (req.method === 'GET') {
      const hasAuthHeader = Boolean(req.headers.authorization && /^Bearer\s+\S+/i.test(String(req.headers.authorization)));
      let result = tombes.map(normalizeTombeForOutput);

      const parseVariants = (primary?: string, extraCsv?: string): string[] => {
        const list: string[] = [];
        if (primary && primary.trim()) list.push(primary.trim());
        if (extraCsv && extraCsv.trim()) {
          for (const part of extraCsv.split(',')) {
            const clean = part.trim();
            if (clean) list.push(clean);
          }
        }
        return Array.from(new Set(list.map((s) => s.toLowerCase()))).slice(0, 8);
      };

      const compactTerm = (v: string) => v.toLowerCase().replace(/[\s\-_']+/g, '');

      if (query.id) {
        result = result.filter((t) => t.id === query.id);
      } else {
        if (query.statut && query.statut !== 'all') {
          result = result.filter((t) => t.statut === query.statut);
        } else if (!hasAuthHeader) {
          result = result.filter((t) => t.statut !== 'en_attente' && t.statut !== 'corbeille');
        } else {
          result = result.filter((t) => t.statut !== 'corbeille');
        }

        if (query.cimetiere_id) {
          result = result.filter((t) => t.cimetiere_id === query.cimetiere_id);
        }

        const nomTerms = parseVariants(query.nom, query.nom_variants);
        if (nomTerms.length > 0) {
          result = result.filter((t) => {
            const fields = [t.nom, t.nom_fr, t.nom_ar, t.nom_conjoint, t.nom_conjoint_fr, t.nom_conjoint_ar]
              .filter((f): f is string => Boolean(f))
              .map((f) => f.toLowerCase());
            return nomTerms.some((term) => {
              const cmp = compactTerm(term);
              return fields.some((f) => f.includes(term) || compactTerm(f).includes(cmp));
            });
          });
        }

        const prenomTerms = parseVariants(query.prenom, query.prenom_variants);
        if (prenomTerms.length > 0) {
          result = result.filter((t) => {
            const fields = [t.prenom, t.prenom_fr, t.prenom_ar]
              .filter((f): f is string => Boolean(f))
              .map((f) => f.toLowerCase());
            return prenomTerms.some((term) => {
              const cmp = compactTerm(term);
              return fields.some((f) => f.includes(term) || compactTerm(f).includes(cmp));
            });
          });
        }

        if (query.carre && query.carre !== 'all') {
          const cleanCarre = query.carre.replace(/^(?:ilike|eq)\./i, '').replace(/\*/g, '').toLowerCase();
          result = result.filter((t) => t.carre.toLowerCase().includes(cleanCarre));
        }

        if (query.region && query.region !== 'all') {
          const cleanRegion = query.region.toLowerCase();
          result = result.filter((t) => (t.region_carre ?? '').toLowerCase().includes(cleanRegion));
        }

        if (query.annee && query.annee !== 'all' && /^\d{4}$/.test(query.annee.trim())) {
          const targetYear = parseInt(query.annee.trim(), 10);
          result = result.filter((t) => {
            const rawDate = String(t.date_deces ?? '').trim();
            const ym = rawDate.match(/^(\d{4})/);
            if (!ym) return false;
            const y = parseInt(ym[1], 10);
            return y >= targetYear - 2 && y <= targetYear + 2;
          });
        }

        const qTerm = (query.q ?? query.search ?? '').trim().toLowerCase();
        if (qTerm) {
          result = result.filter((t) =>
            [t.nom, t.prenom, t.nom_conjoint, t.nom_fr, t.nom_ar, t.prenom_fr, t.prenom_ar, t.carre, t.notes]
              .filter((f): f is string => Boolean(f))
              .some((f) => f.toLowerCase().includes(qTerm)),
          );
        }
      }

      // Sort order
      const orderParam = (query.order ?? 'date_ajout.desc').trim();
      const [orderCol, orderDirRaw] = orderParam.split('.');
      const orderDir = (orderDirRaw ?? query.dir ?? 'desc').toLowerCase() === 'asc' ? 1 : -1;
      result.sort((a, b) => {
        const av = String((a as Record<string, unknown>)[orderCol] ?? '');
        const bv = String((b as Record<string, unknown>)[orderCol] ?? '');
        return av.localeCompare(bv) * orderDir;
      });

      const totalCount = result.length;
      const limitRaw = query.limit ? parseInt(query.limit, 10) : 500;
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(1000, limitRaw)) : 500;
      const offsetRaw = query.offset ? parseInt(query.offset, 10) : 0;
      const offset = Number.isFinite(offsetRaw) ? Math.max(0, offsetRaw) : 0;
      const sliced = result.slice(offset, offset + limit);

      res.setHeader('X-Total-Count', String(totalCount));
      res.setHeader('X-Limit', String(limit));
      res.setHeader('X-Offset', String(offset));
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
