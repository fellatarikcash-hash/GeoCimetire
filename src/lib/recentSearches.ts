export interface RecentSearchEntry {
  nom: string;
  prenom?: string;
  timestamp: number;
}

const RECENT_SEARCHES_KEY = 'geocimetiere_recent_searches_v1';
const MAX_RECENT_SEARCHES = 5;

export function readRecentSearches(): RecentSearchEntry[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentSearchEntry =>
          Boolean(item) && typeof item.nom === 'string' && item.nom.trim().length >= 2,
      )
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function pushRecentSearch(nom: string, prenom?: string): RecentSearchEntry[] {
  const cleanNom = nom.trim();
  const cleanPrenom = prenom?.trim() || undefined;
  if (cleanNom.length < 2) return readRecentSearches();

  const existing = readRecentSearches();
  const key = `${cleanNom.toLowerCase()}::${(cleanPrenom ?? '').toLowerCase()}`;
  const deduped = existing.filter(
    (item) => `${item.nom.toLowerCase()}::${(item.prenom ?? '').toLowerCase()}` !== key,
  );
  const next: RecentSearchEntry[] = [
    { nom: cleanNom, prenom: cleanPrenom, timestamp: Date.now() },
    ...deduped,
  ].slice(0, MAX_RECENT_SEARCHES);

  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function clearRecentSearches(): void {
  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // ignore storage errors
  }
}
