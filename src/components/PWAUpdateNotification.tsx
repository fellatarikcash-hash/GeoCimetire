import { CheckCircle2, RefreshCw, Sparkles, X } from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import type { useAppUpdate } from '../hooks/useAppUpdate.ts';

interface PWAUpdateNotificationProps {
  updateState: ReturnType<typeof useAppUpdate>;
}

export function PWAUpdateNotification({ updateState }: PWAUpdateNotificationProps) {
  const { t } = useI18n();
  const {
    needRefresh,
    isUpToDateNotice,
    applyUpdate,
    dismissUpdate,
    currentVersion,
    availableVersion,
  } = updateState;

  if (needRefresh) {
    return (
      <aside
        aria-live="polite"
        role="alert"
        className="fixed bottom-[76px] md:bottom-5 inset-x-3 md:inset-x-auto md:end-5 md:max-w-md z-[550] bg-white border-2 border-[#14532D] rounded-2xl shadow-2xl p-4 animate-sheet-slide-up touch-manipulation"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#18181B] leading-snug">
                {t('pwaUpdateAvailableTitle')}
              </h3>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#14532D]/10 text-[#14532D] tabular-nums shrink-0">
                {availableVersion || currentVersion}
              </span>
            </div>

            <p className="text-xs text-[#3F3F46] leading-relaxed">
              {t('pwaUpdateAvailableBody')}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={applyUpdate}
                className="flex-1 min-h-[44px] px-4 py-2 bg-[#14532D] hover:bg-[#166534] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('pwaUpdateBtn')}</span>
              </button>

              <button
                type="button"
                onClick={dismissUpdate}
                className="min-h-[44px] px-3.5 py-2 bg-[#F7F6F2] hover:bg-[#EFECE6] active:scale-[0.98] text-[#52525B] hover:text-[#18181B] text-xs font-semibold rounded-xl transition-all duration-150 cursor-pointer"
              >
                {t('pwaUpdateDismissBtn')}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissUpdate}
            className="p-2 text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F3EE] rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer shrink-0"
            aria-label={t('close')}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    );
  }

  if (isUpToDateNotice) {
    return (
      <aside
        aria-live="polite"
        role="status"
        className="fixed bottom-[76px] md:bottom-5 inset-x-3 md:inset-x-auto md:end-5 md:max-w-sm z-[550] bg-[#ECFDF5] border border-[#14532D]/35 rounded-2xl shadow-xl p-3.5 flex items-center gap-2.5 animate-banner-in touch-manipulation"
      >
        <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0" aria-hidden="true" />
        <p className="text-xs sm:text-sm font-semibold text-[#14532D] truncate">
          {t('pwaAppUpToDate')}
        </p>
      </aside>
    );
  }

  return null;
}

interface PWAUpdateCheckButtonProps {
  updateState: ReturnType<typeof useAppUpdate>;
  className?: string;
  variant?: 'topbar' | 'compact' | 'footer';
}

export function PWAUpdateCheckButton({
  updateState,
  className = '',
  variant = 'compact',
}: PWAUpdateCheckButtonProps) {
  const { t } = useI18n();
  const { isChecking, checkForUpdates, needRefresh } = updateState;

  if (variant === 'topbar') {
    return (
      <button
        type="button"
        onClick={() => void checkForUpdates(true)}
        disabled={isChecking}
        className={`relative hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[42px] min-w-[42px] justify-center rounded-lg border border-[#D4D0C5] bg-[#F7F6F2] hover:bg-[#EFECE6] text-xs font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-all duration-150 active:scale-95 disabled:opacity-60 cursor-pointer ${className}`}
        title={t('pwaCheckUpdateBtn')}
        aria-label={t('pwaCheckUpdateBtn')}
      >
        <RefreshCw
          className={`w-4 h-4 text-[#14532D] shrink-0 ${isChecking ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        <span className="hidden xl:inline">
          {isChecking ? t('pwaCheckingUpdate') : t('pwaCheckUpdateBtn')}
        </span>
        {needRefresh && (
          <span
            className="absolute -top-1 -end-1 w-2.5 h-2.5 bg-[#DC2626] rounded-full ring-2 ring-white"
            aria-label={t('pwaUpdateAvailableTitle')}
          />
        )}
      </button>
    );
  }

  if (variant === 'footer') {
    return (
      <button
        type="button"
        onClick={() => void checkForUpdates(true)}
        disabled={isChecking}
        className={`relative px-3 py-1.5 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-all duration-150 active:scale-95 disabled:opacity-60 cursor-pointer ${className}`}
      >
        <RefreshCw
          className={`w-3.5 h-3.5 text-[#14532D] shrink-0 ${isChecking ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        <span>{isChecking ? t('pwaCheckingUpdate') : t('pwaCheckUpdateBtn')}</span>
        {needRefresh && (
          <span
            className="w-2 h-2 rounded-full bg-[#DC2626] shrink-0"
            aria-label={t('pwaUpdateAvailableTitle')}
          />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void checkForUpdates(true)}
      disabled={isChecking}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4D0C5] bg-white hover:bg-[#F7F6F2] text-xs font-medium text-[#27272A] transition-all duration-150 active:scale-95 disabled:opacity-60 cursor-pointer ${className}`}
    >
      <RefreshCw
        className={`w-3.5 h-3.5 text-[#14532D] shrink-0 ${isChecking ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <span>{isChecking ? t('pwaCheckingUpdate') : t('pwaCheckUpdateBtn')}</span>
      {needRefresh && (
        <span className="w-2 h-2 rounded-full bg-[#DC2626] shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
