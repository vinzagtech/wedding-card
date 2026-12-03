import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGS, STRINGS } from './strings.js';

const Ctx = createContext(null);
const KEY = 'wedding.lang';

const initial = () => {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    const saved = localStorage.getItem(KEY);
    const pick = fromUrl || saved || '';
    return LANGS.some((l) => l.code === pick) ? pick : 'en';
  } catch { return 'en'; }
};

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initial);

  const setLang = useCallback((code) => {
    setLangState(code);
    try { localStorage.setItem(KEY, code); } catch { /* storage blocked */ }
  }, []);

  // <html lang dir data-lang> so fonts and right-to-left layout follow the chosen language.
  useEffect(() => {
    const meta = LANGS.find((l) => l.code === lang) || LANGS[0];
    const html = document.documentElement;
    html.lang = lang;
    html.dir = meta.dir;
    html.dataset.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const strings = STRINGS[lang] || STRINGS.en;
    const t = (key) => strings[key] ?? STRINGS.en[key] ?? key;
    /** Picks the chosen language out of a site.json field that may be a string or {en, ml, ...}. */
    const tx = (field) => {
      if (field == null) return '';
      if (typeof field === 'string') return field;
      return field[lang] || field.en || Object.values(field)[0] || '';
    };
    const dir = (LANGS.find((l) => l.code === lang) || LANGS[0]).dir;
    return { lang, setLang, t, tx, dir, langs: LANGS };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
