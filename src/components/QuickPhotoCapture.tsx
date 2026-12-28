import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, CheckCircle2, LocateFixed, RefreshCw, Trash2 } from 'lucide-react';
import { compressImageToDataUrl } from '../lib/geo.ts';
import { useI18n } from '../lib/i18n.tsx';

interface QuickPhotoCaptureProps {
  idPrefix: string;
  photoDataUrl: string | null;
  onChange: (dataUrl: string | null) => void;
  onAutoTriggerGps?: () => void;
  gpsBusy?: boolean;
  compact?: boolean;
}

export function QuickPhotoCapture({
  idPrefix,
  photoDataUrl,
  onChange,
  onAutoTriggerGps,
  gpsBusy = false,
  compact = false,
}: QuickPhotoCaptureProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same image again still fires onChange
    e.target.value = '';
    if (!file) return;

    setError(null);
    setProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file, 1080, 0.78);
      onChange(compressed);
      onAutoTriggerGps?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('quickPhotoError'));
    } finally {
      setProcessing(false);
    }
  };

  const triggerPicker = () => {
    if (processing) return;
    inputRef.current?.click();
  };

  return (
    <div
      className={`rounded-xl border transition-colors ${
        photoDataUrl
          ? 'bg-[#ECFDF5]/60 border-[#14532D]/35'
          : 'bg-[#F7F6F2] border-dashed border-[#14532D]/40'
      } ${compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}
    >
      <input
        ref={inputRef}
        id={`${idPrefix}-photo-input`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
      />

      {!photoDataUrl ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={triggerPicker}
            disabled={processing}
            className={`w-full ${compact ? 'min-h-[46px] px-3.5 py-2.5 text-xs' : 'min-h-[52px] px-4 py-3 text-sm'} bg-[#14532D] hover:bg-[#166534] text-white font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] touch-manipulation disabled:opacity-60 cursor-pointer shadow-sm`}
          >
            <Camera className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 shrink-0'} aria-hidden="true" />
            <span>{processing ? t('quickPhotoProcessing') : t('quickPhotoBtn')}</span>
          </button>
          <p className="text-[11px] text-[#52525B] leading-snug">
            {t('quickPhotoHint')}
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className={`${compact ? 'w-20 h-20' : 'w-24 h-24'} rounded-xl overflow-hidden border border-[#14532D]/30 bg-white shrink-0`}>
            <img
              src={photoDataUrl}
              alt={t('quickPhotoPreviewAlt')}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('quickPhotoReady')}</span>
              </p>
              {gpsBusy && (
                <p className="text-[11px] font-medium text-[#1E3A8A] inline-flex items-center gap-1">
                  <LocateFixed className="w-3 h-3 animate-pulse shrink-0" aria-hidden="true" />
                  <span>{t('quickPhotoGpsAuto')}</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={triggerPicker}
                disabled={processing}
                className="min-h-[36px] px-2.5 py-1.5 bg-white hover:bg-[#F4F3EE] border border-[#D4D0C5] text-[#18181B] text-[11px] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer transition-transform active:scale-95 touch-manipulation"
              >
                <RefreshCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{t('quickPhotoRetake')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setError(null);
                }}
                className="min-h-[36px] px-2.5 py-1.5 bg-white hover:bg-[#FEF2F2] border border-[#DC2626]/30 text-[#991B1B] text-[11px] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer transition-transform active:scale-95 touch-manipulation"
              >
                <Trash2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{t('quickPhotoRemove')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="text-[11px] font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#DC2626]/25 rounded-lg px-2.5 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
