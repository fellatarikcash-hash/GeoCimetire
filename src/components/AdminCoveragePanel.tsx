import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, ShieldCheck } from 'lucide-react';
import { CEMETERY_ZONES } from '../data/cemeteryZones.ts';
import { extractBaseCarreName } from '../lib/geo.ts';
import type { Tombe } from '../types.ts';

interface AdminCoveragePanelProps {
  tombes: Tombe[];
  onFilterCarre?: (carreName: string) => void;
}

const PART_META = [
  { key: 'Partie A', label: 'Partie A', color: '#14532D', bgSoft: '#ECFDF5', border: '#A7F3D0' },
  { key: 'Partie B', label: 'Partie B', color: '#1E3A8A', bgSoft: '#EFF6FF', border: '#BFDBFE' },
  { key: 'Partie C', label: 'Partie C', color: '#9A3412', bgSoft: '#FFF7ED', border: '#FED7AA' },
] as const;

export function AdminCoveragePanel({ tombes, onFilterCarre }: AdminCoveragePanelProps) {
  const [showEmptyList, setShowEmptyList] = useState(false);
  const [emptyPartFilter, setEmptyPartFilter] = useState<'all' | 'Partie A' | 'Partie B' | 'Partie C'>('all');

  const stats = useMemo(() => {
    const activeTombes = tombes.filter((t) => t.statut === 'valide' || t.statut === 'non_identifiee');
    const countByCarre = new Map<string, number>();

    let gpsExcellent = 0; // <= 5 m
    let gpsMedium = 0;    // 5..15 m
    let gpsWeak = 0;      // > 15 m
    let gpsUnknown = 0;

    activeTombes.forEach((t) => {
      const base = extractBaseCarreName(t.carre);
      countByCarre.set(base, (countByCarre.get(base) ?? 0) + 1);

      if (typeof t.gpsAccuracy === 'number' && Number.isFinite(t.gpsAccuracy)) {
        if (t.gpsAccuracy <= 5) gpsExcellent += 1;
        else if (t.gpsAccuracy <= 15) gpsMedium += 1;
        else gpsWeak += 1;
      } else {
        gpsUnknown += 1;
      }
    });

    const parts = PART_META.map((meta) => {
      const zones = CEMETERY_ZONES.filter((z) => z.sector === meta.key);
      const coveredZones = zones.filter((z) => (countByCarre.get(z.name) ?? 0) > 0);
      const emptyZones = zones.filter((z) => (countByCarre.get(z.name) ?? 0) === 0);
      const graveCount = zones.reduce((sum, z) => sum + (countByCarre.get(z.name) ?? 0), 0);
      const pct = zones.length > 0 ? Math.round((coveredZones.length / zones.length) * 100) : 0;
      return {
        ...meta,
        totalZones: zones.length,
        coveredCount: coveredZones.length,
        emptyZones,
        graveCount,
        pct,
      };
    });

    const totalZones = CEMETERY_ZONES.length;
    const totalCovered = parts.reduce((sum, p) => sum + p.coveredCount, 0);
    const totalEmpty = totalZones - totalCovered;
    const totalPct = totalZones > 0 ? Math.round((totalCovered / totalZones) * 100) : 0;

    return {
      totalTombes: activeTombes.length,
      totalZones,
      totalCovered,
      totalEmpty,
      totalPct,
      parts,
      gpsExcellent,
      gpsMedium,
      gpsWeak,
      gpsUnknown,
    };
  }, [tombes]);

  const displayedEmptyZones = useMemo(() => {
    return stats.parts
      .filter((p) => emptyPartFilter === 'all' || p.key === emptyPartFilter)
      .flatMap((p) => p.emptyZones.map((z) => ({ ...z, partColor: p.color })));
  }, [stats.parts, emptyPartFilter]);

  return (
    <section
      aria-label="Couverture du plan officiel A, B et C"
      className="bg-white border border-[#E4E2DC] rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-[#18181B] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
            <span>Couverture du plan officiel A / B / C ({stats.totalZones} carrés)</span>
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5 tabular-nums">
            {stats.totalCovered} / {stats.totalZones} carrés renseignés ({stats.totalPct} %) ·{' '}
            {stats.totalTombes} fiche{stats.totalTombes > 1 ? 's' : ''} active
            {stats.totalTombes > 1 ? 's' : ''}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#14532D] tabular-nums">
            <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
            GPS ≤ 5 m : {stats.gpsExcellent}
          </span>
          <span className="px-2 py-1 rounded-lg bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] tabular-nums">
            5–15 m : {stats.gpsMedium}
          </span>
          <span className="px-2 py-1 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#B91C1C] tabular-nums">
            &gt; 15 m : {stats.gpsWeak}
          </span>
          {stats.gpsUnknown > 0 && (
            <span className="px-2 py-1 rounded-lg bg-[#F4F3EE] border border-[#D4D0C5] text-[#52525B] tabular-nums">
              N/D : {stats.gpsUnknown}
            </span>
          )}
        </div>
      </div>

      {/* Part A / B / C progress cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stats.parts.map((part) => (
          <div
            key={part.key}
            className="rounded-xl border p-3 space-y-2"
            style={{ backgroundColor: part.bgSoft, borderColor: part.border }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: part.color }}>
                {part.label}
              </span>
              <span className="text-xs font-semibold text-[#18181B] tabular-nums">
                {part.coveredCount} / {part.totalZones} carrés ({part.pct} %)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/80 overflow-hidden border border-black/5">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${part.pct}%`, backgroundColor: part.color }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#3F3F46] tabular-nums">
              <span>{part.graveCount} fiche{part.graveCount > 1 ? 's' : ''}</span>
              <span>{part.emptyZones.length} vide{part.emptyZones.length > 1 ? 's' : ''}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Collapsible list of empty carrés for field survey planning */}
      {stats.totalEmpty > 0 && (
        <div className="pt-2 border-t border-[#EFECE6]">
          <button
            type="button"
            onClick={() => setShowEmptyList((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#27272A] hover:text-[#14532D] py-1 cursor-pointer"
          >
            <span>
              Carrés encore vides à recenser ({stats.totalEmpty})
            </span>
            {showEmptyList ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {showEmptyList && (
            <div className="mt-2.5 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'Partie A', 'Partie B', 'Partie C'] as const).map((key) => {
                  const active = emptyPartFilter === key;
                  const meta = PART_META.find((m) => m.key === key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setEmptyPartFilter(key)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                        active
                          ? 'text-white border-transparent'
                          : 'bg-white border-[#D4D0C5] text-[#27272A] hover:bg-[#F7F6F2]'
                      }`}
                      style={active ? { backgroundColor: meta?.color ?? '#18181B' } : undefined}
                    >
                      {key === 'all' ? 'Toutes (A/B/C)' : key}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {displayedEmptyZones.map((zone) =>
                  onFilterCarre ? (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => onFilterCarre(zone.name)}
                      className="px-2 py-1 rounded-md border border-[#E4E2DC] bg-[#F7F6F2] hover:bg-white text-[11px] font-mono font-semibold text-[#27272A] cursor-pointer"
                      title={`Filtrer par ${zone.name}`}
                    >
                      <span style={{ color: zone.partColor }}>{zone.code}</span>
                    </button>
                  ) : (
                    <span
                      key={zone.id}
                      className="px-2 py-1 rounded-md border border-[#E4E2DC] bg-[#F7F6F2] text-[11px] font-mono font-semibold"
                      style={{ color: zone.partColor }}
                    >
                      {zone.code}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
