import { useEffect, useState } from 'react';
import { Home, Info, Languages, MapPin, PlusCircle, QrCode, ShieldCheck } from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { PWAUpdateCheckButton } from './PWAUpdateNotification.tsx';
import type { useAppUpdate } from '../hooks/useAppUpdate.ts';

const LARGE_TEXT_KEY = 'geocimetiere_large_text';

export type AppView = 'landing' | 'explorer' | 'contribute' | 'about' | 'admin';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenQr?: () => void;
  updateState?: ReturnType<typeof useAppUpdate>;
}

export function TopBar({ activeView, onNavigate, onOpenQr, updateState }: TopBarProps) {
  const { lang, toggleLang, t } = useI18n();
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LARGE_TEXT_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('senior-large-text');
    } else {
      root.classList.remove('senior-large-text');
    }
    try {
      window.localStorage.setItem(LARGE_TEXT_KEY, largeText ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [largeText]);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E2DC]">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-15 md:h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="font-display text-base sm:text-lg md:text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] cursor-pointer"
          >
            {t('appName')}
          </button>

          {/* Zone 2: Clean single-line typography nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'landing'
                  ? 'text-[#14532D] border-[#14532D] font-semibold'
                  : 'text-[#52525B] border-transparent hover:text-[#18181B]'
              }`}
            >
              {t('navLanding')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'explorer'
                  ? 'text-[#14532D] border-[#14532D] font-semibold'
                  : 'text-[#52525B] border-transparent hover:text-[#18181B]'
              }`}
            >
              {t('navExplorer')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contribute')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'contribute'
                  ? 'text-[#14532D] border-[#14532D] font-semibold'
                  : 'text-[#52525B] border-transparent hover:text-[#18181B]'
              }`}
            >
              {t('navContribute')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'about'
                  ? 'text-[#14532D] border-[#14532D] font-semibold'
                  : 'text-[#52525B] border-transparent hover:text-[#18181B]'
              }`}
            >
              {t('navAbout')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'admin'
                  ? 'text-[#14532D] border-[#14532D] font-semibold'
                  : 'text-[#52525B] border-transparent hover:text-[#18181B]'
              }`}
            >
              {t('navAdmin')}
            </button>
          </nav>

          {/* Zone 3: Readable text toggle + Language switcher + QR + PWA Install + Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLargeText((prev) => !prev)}
              aria-pressed={largeText}
              className={`inline-flex items-center justify-center px-2.5 py-1.5 min-h-[42px] min-w-[42px] rounded-lg border text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                largeText
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'border-[#D4D0C5] bg-white hover:bg-[#F7F6F2] text-[#18181B]'
              }`}
              aria-label={lang === 'ar' ? 'تكبير الخط' : 'Agrandir le texte'}
              title={lang === 'ar' ? 'تكبير الخط لسهولة القراءة' : 'Mode grand texte (A+)'}
            >
              <span>A+</span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[42px] rounded-lg border border-[#D4D0C5] bg-[#F7F6F2] hover:bg-[#EFECE6] text-xs sm:text-sm font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              aria-label={lang === 'fr' ? 'Passer en arabe' : 'التبديل إلى الفرنسية'}
              title={lang === 'fr' ? 'العربية' : 'Français'}
            >
              <Languages className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
              <span>{lang === 'fr' ? 'العربية' : 'FR'}</span>
            </button>

            {onOpenQr && (
              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[42px] min-w-[42px] justify-center rounded-lg border border-[#D4D0C5] bg-white hover:bg-[#F7F6F2] text-xs font-semibold text-[#18181B] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                aria-label={lang === 'ar' ? 'رمز QR للتطبيق' : 'QR Code de l’application'}
                title={lang === 'ar' ? 'رمز QR للتطبيق' : 'QR Code de l’application'}
              >
                <QrCode className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                <span className="hidden sm:inline">QR</span>
              </button>
            )}

            {updateState && <PWAUpdateCheckButton updateState={updateState} variant="topbar" />}

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => onNavigate('contribute')}
              className="hidden lg:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] cursor-pointer"
            >
              {t('addTombCta')}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom thumb navigation bar (large senior-friendly targets + safe area) */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#D4D0C5] shadow-[0_-2px_10px_rgba(24,24,27,0.06)] grid grid-cols-5 min-h-[66px] pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[58px] px-0.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer min-w-0 border-t-[3px] ${
            activeView === 'landing'
              ? 'text-[#14532D] font-bold border-[#14532D] bg-[#14532D]/[0.05]'
              : 'text-[#3F3F46] border-transparent'
          }`}
        >
          <Home className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{t('navLandingShort')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('explorer')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[58px] px-0.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer min-w-0 border-t-[3px] ${
            activeView === 'explorer'
              ? 'text-[#14532D] font-bold border-[#14532D] bg-[#14532D]/[0.05]'
              : 'text-[#3F3F46] border-transparent'
          }`}
        >
          <MapPin className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{t('navExplorerShort')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('contribute')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[58px] px-0.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer min-w-0 border-t-[3px] ${
            activeView === 'contribute'
              ? 'text-[#14532D] font-bold border-[#14532D] bg-[#14532D]/[0.05]'
              : 'text-[#3F3F46] border-transparent'
          }`}
        >
          <PlusCircle className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{t('navContribute')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[58px] px-0.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer min-w-0 border-t-[3px] ${
            activeView === 'about'
              ? 'text-[#14532D] font-bold border-[#14532D] bg-[#14532D]/[0.05]'
              : 'text-[#3F3F46] border-transparent'
          }`}
        >
          <Info className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{t('navAboutShort')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[58px] px-0.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer min-w-0 border-t-[3px] ${
            activeView === 'admin'
              ? 'text-[#14532D] font-bold border-[#14532D] bg-[#14532D]/[0.05]'
              : 'text-[#3F3F46] border-transparent'
          }`}
        >
          <ShieldCheck className="w-[22px] h-[22px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">{t('navAdminShort')}</span>
        </button>
      </nav>
    </>
  );
}
