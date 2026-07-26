import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager } from 'react-native';

import { getLanguage, setLanguage as persistLanguage } from '../services/progressStorage';
import { isRtl, Lang, LANG_CYCLE, t, translations } from './translations';

type Ctx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  cycleLang: () => void;
  text: (typeof translations)['en'];
  rtl: boolean;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = await getLanguage();
      if (alive && saved) setLangState(saved);
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    void persistLanguage(next);
    // Soft RTL hint — full forceRTL needs app reload; we still flip textAlign via rtl flag.
    if (I18nManager.isRTL !== isRtl(next)) {
      // Intentionally not forcing native RTL flip mid-session to avoid layout jumps.
    }
  }, []);

  const cycleLang = useCallback(() => {
    setLangState((prev) => {
      const i = LANG_CYCLE.indexOf(prev);
      const next = LANG_CYCLE[(i + 1) % LANG_CYCLE.length];
      void persistLanguage(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      cycleLang,
      text: t(lang),
      rtl: isRtl(lang),
    }),
    [lang, setLang, cycleLang],
  );

  if (!ready) {
    return null;
  }
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
