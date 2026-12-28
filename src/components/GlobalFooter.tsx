import { useState } from 'react';
import { Download, FileText, Heart, Info, PlayCircle, QrCode, ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import { PWAUpdateCheckButton } from './PWAUpdateNotification.tsx';
import type { useAppUpdate } from '../hooks/useAppUpdate.ts';

interface GlobalFooterProps {
  onOpenQr?: () => void;
  updateState?: ReturnType<typeof useAppUpdate>;
}

export function GlobalFooter({ onOpenQr, updateState }: GlobalFooterProps) {
  const { lang, t } = useI18n();
  const isAr = lang === 'ar';
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [flyerModalOpen, setFlyerModalOpen] = useState(false);

  return (
    <>
      <footer
        className="mt-auto border-t border-[#E4E2DC] bg-white/95 backdrop-blur-sm pt-5 pb-24 md:py-4 px-4 text-center text-xs sm:text-sm text-[#3F3F46]"
        role="contentinfo"
      >
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <Heart className="w-3.5 h-3.5 text-[#14532D] shrink-0 fill-[#14532D]/20" aria-hidden="true" />
            <span>
              {isAr
                ? 'التطبيق مجاني 100% وغير ربحي، تم إنشاؤه للاستجابة لحاجة تضامنية.'
                : 'Application 100 % gratuite et à but non lucratif, créée pour répondre à un besoin solidaire.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {updateState && <PWAUpdateCheckButton updateState={updateState} variant="footer" />}

            {onOpenQr && (
              <button
                type="button"
                onClick={onOpenQr}
                className="px-3 py-1.5 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                <span>{isAr ? 'رمز QR للتطبيق' : 'QR Code de l’app'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setVideoModalOpen(true)}
              className="px-3 py-1.5 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
              <span>{isAr ? 'فيديو الدليل' : 'Vidéo démo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFlyerModalOpen(true)}
              className="px-3 py-1.5 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
              <span>{isAr ? 'مطوية FR/AR' : 'Flyer FR/AR'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTermsModalOpen(true)}
              className="text-[#52525B] hover:text-[#14532D] font-medium underline transition-colors cursor-pointer"
            >
              {t('termsFooterLink')}
            </button>

            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className="px-3 py-1.5 bg-[#14532D]/[0.08] hover:bg-[#14532D]/[0.15] text-[#14532D] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'حول المشروع' : 'À propos'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* About Modal */}
      {aboutModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setAboutModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E4E2DC] shadow-2xl max-w-lg w-full p-6 sm:p-7 relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAboutModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F3EE] rounded-xl cursor-pointer"
              aria-label={isAr ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 text-[#14532D]">
              <div className="w-12 h-12 rounded-2xl bg-[#14532D]/10 flex items-center justify-center shrink-0">
                <Heart className="w-6 h-6 text-[#14532D] fill-[#14532D]/20" aria-hidden="true" />
              </div>
              <div>
                <h2 id="about-modal-title" className="font-display text-xl sm:text-2xl font-semibold text-[#18181B]">
                  {isAr ? 'مشروع وُلِد من القلب، في خدمة الجميع' : 'Un projet né du cœur, au service de tous'}
                </h2>
              </div>
            </div>

            <div className="bg-[#F7F6F2] border border-[#E4E2DC] rounded-2xl p-4 sm:p-5 text-sm text-[#27272A] leading-relaxed space-y-3">
              <p>
                {isAr
                  ? 'لأن العثور على قبر فقيد يجب ألا يكون أبداً معاناة إضافية، تم تصميم هذا التطبيق تطوعاً للاستجابة لحاجة أساسية. وصوله كان وسيبقى مجانياً بالكامل وغير ربحي.'
                  : 'Parce que retrouver la tombe d’un proche ne devrait jamais être une épreuve supplémentaire, cette application a été conçue bénévolement pour répondre à un besoin essentiel. Son accès est et restera totalement gratuit et à but non lucratif.'}
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setAboutModalOpen(false)}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {isAr ? 'فهمت، شكراً' : 'Compris, merci'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terms & Privacy Modal */}
      {termsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E4E2DC] shadow-2xl max-w-xl w-full p-6 sm:p-7 relative space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setTermsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F3EE] rounded-xl cursor-pointer"
              aria-label={isAr ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 text-[#14532D]">
              <div className="w-12 h-12 rounded-2xl bg-[#14532D]/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-[#14532D]" aria-hidden="true" />
              </div>
              <div>
                <h2 id="terms-modal-title" className="font-display text-lg sm:text-xl font-semibold text-[#18181B]">
                  {t('termsModalTitle')}
                </h2>
              </div>
            </div>

            <div className="bg-[#F7F6F2] border border-[#E4E2DC] rounded-2xl p-4 sm:p-5 text-xs sm:text-sm text-[#27272A] leading-relaxed space-y-4">
              <p className="font-semibold text-[#14532D]">
                {t('termsModalIntro')}
              </p>
              <p>
                {t('termsPrivacy')}
              </p>
              <p>
                {t('termsGps')}
              </p>
              <p>
                {t('termsRules')}
              </p>
              <p className="pt-2 border-t border-[#E4E2DC] text-xs font-medium text-[#18181B]">
                {t('termsContact')}
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {isAr ? 'فهمت، شكراً' : 'Compris, merci'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Demo Guide Video Modal */}
      {videoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-video-modal-title"
          className="fixed inset-0 z-[1000] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E4E2DC] shadow-2xl max-w-3xl w-full p-5 sm:p-6 relative space-y-4 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="absolute top-4 end-4 p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F3EE] rounded-xl cursor-pointer"
              aria-label={isAr ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="pe-10">
              <h2 id="demo-video-modal-title" className="font-display text-lg sm:text-xl font-semibold text-[#18181B]">
                {isAr ? 'فيديو الدليل التوضيحي للتطبيق' : 'Guide vidéo de démonstration (FR / AR)'}
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                {isAr
                  ? 'عرض عملي حقيقي للبحث، الخريطة، المساهمة ورمز QR (38 ثانية)'
                  : 'Démonstration réelle de la recherche, carte satellite, arabe RTL, contribution GPS et QR Code (38 s).'}
              </p>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#E4E2DC] bg-[#0F3F22]">
              <video
                src="/demo-guide.mp4"
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video block"
              >
                {isAr
                  ? 'متصفحك لا يدعم تشغيل الفيديو.'
                  : 'Votre navigateur ne prend pas en charge la lecture vidéo.'}
              </video>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setVideoModalOpen(false);
                  setFlyerModalOpen(true);
                }}
                className="px-3.5 py-2 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                <span>{isAr ? 'عرض المطوية FR/AR' : 'Voir le flyer FR/AR'}</span>
              </button>

              <a
                href="/demo-guide.mp4"
                download="demo-guide-geocimetiere.mp4"
                className="px-4 py-2 bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{isAr ? 'تحميل الفيديو (MP4)' : 'Télécharger la vidéo (MP4)'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Bilingual FR/AR Flyer Modal */}
      {flyerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="flyer-modal-title"
          className="fixed inset-0 z-[1000] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFlyerModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E4E2DC] shadow-2xl max-w-2xl w-full p-5 sm:p-6 relative space-y-4 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setFlyerModalOpen(false)}
              className="absolute top-4 end-4 p-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F3EE] rounded-xl cursor-pointer"
              aria-label={isAr ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="pe-10">
              <h2 id="flyer-modal-title" className="font-display text-lg sm:text-xl font-semibold text-[#18181B]">
                {isAr ? 'مطوية التطبيق ثنائية اللغة (A4)' : 'Flyer imprimable A4 (Français / Arabe)'}
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                {isAr
                  ? 'جاهزة للطباعة أو المشاركة عبر واتساب وفيسبوك مع رمز QR حقيقي.'
                  : 'Prêt à imprimer pour les entrées des cimetières et mosquées ou à partager sur WhatsApp.'}
              </p>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#D4D0C5] bg-[#F7F6F2] flex justify-center p-2">
              <img
                src="/flyer-fr-ar.png"
                alt={isAr ? 'مطوية جيو مقبرة ثنائية اللغة' : 'Flyer FR/AR Geo-Cimetière'}
                className="w-full max-w-[420px] h-auto rounded-lg border border-[#E4E2DC] block"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 pt-1">
              <a
                href="/flyer-fr-ar.html"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-[#F7F6F2] hover:bg-[#EFECE6] border border-[#D4D0C5] text-[#18181B] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                <span>{isAr ? 'نسخة للطباعة' : 'Version imprimable'}</span>
              </a>
              <a
                href="/flyer-fr-ar.png"
                download="flyer-geocimetiere-fr-ar.png"
                className="px-3.5 py-2 bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{isAr ? 'تحميل PNG' : 'Télécharger PNG'}</span>
              </a>
              <a
                href="/flyer-fr-ar.pdf"
                download="flyer-geocimetiere-fr-ar.pdf"
                className="px-4 py-2 bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{isAr ? 'تحميل PDF (A4)' : 'Télécharger PDF (A4)'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
