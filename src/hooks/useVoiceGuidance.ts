import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppLanguage } from '../lib/i18n.tsx';

function pickPreferredVoice(voices: SpeechSynthesisVoice[], lang: AppLanguage): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  if (lang === 'ar') {
    const preferredLocales = ['ar-dz', 'ar-ma', 'ar-tn', 'ar-sa', 'ar-eg', 'ar'];
    for (const loc of preferredLocales) {
      const exact = voices.find((v) => v.lang.toLowerCase() === loc);
      if (exact) return exact;
      const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(`${loc}-`) || v.lang.toLowerCase() === loc);
      if (prefix) return prefix;
    }
    return voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ?? null;
  }

  const preferredLocales = ['fr-fr', 'fr-dz', 'fr-be', 'fr-ch', 'fr-ca', 'fr'];
  for (const loc of preferredLocales) {
    const exact = voices.find((v) => v.lang.toLowerCase() === loc);
    if (exact) return exact;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith('fr')) ?? null;
}

export interface VoiceGuidanceState {
  isSupported: boolean;
  enabled: boolean;
  isSpeaking: boolean;
  toggleEnabled: (initialText?: string) => void;
  speak: (text: string, options?: { force?: boolean }) => void;
  stop: () => void;
}

export function useVoiceGuidance(lang: AppLanguage): VoiceGuidanceState {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [enabled, setEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const lastSpokenTextRef = useRef<string>('');
  const lastSpokenAtRef = useRef<number>(0);

  useEffect(() => {
    if (!isSupported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      try {
        voicesRef.current = synth.getVoices();
      } catch {
        voicesRef.current = [];
      }
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synth cancel errors
    }
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, options: { force?: boolean } = {}) => {
      if (!isSupported) return;
      const clean = text.trim();
      if (!clean) return;
      const now = Date.now();
      if (!options.force) {
        if (!enabled) return;
        if (clean === lastSpokenTextRef.current && now - lastSpokenAtRef.current < 12000) {
          return;
        }
      }

      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new window.SpeechSynthesisUtterance(clean);
        utterance.lang = lang === 'ar' ? 'ar-DZ' : 'fr-FR';
        utterance.rate = lang === 'ar' ? 0.92 : 0.96;
        utterance.pitch = 1.0;

        const chosenVoice = pickPreferredVoice(voicesRef.current, lang);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        lastSpokenTextRef.current = clean;
        lastSpokenAtRef.current = now;
        synth.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [enabled, isSupported, lang],
  );

  const toggleEnabled = useCallback(
    (initialText?: string) => {
      if (!isSupported) return;
      setEnabled((prev) => {
        const next = !prev;
        if (!next) {
          stop();
        } else if (initialText && initialText.trim()) {
          // Speak immediately inside user gesture so iOS Safari unlocks Web Speech synthesis
          speak(initialText, { force: true });
        }
        return next;
      });
    },
    [isSupported, speak, stop],
  );

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSupported,
    enabled,
    isSpeaking,
    toggleEnabled,
    speak,
    stop,
  };
}
