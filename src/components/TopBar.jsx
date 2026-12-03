import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';

const globe = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c-3 3-3 15 0 18m0-18c3 3 3 15 0 18M3 12h18M5 7.5h14M5 16.5h14" />
  </svg>
);

/** Language picker: a pill that opens a small paper card of languages (listbox pattern). */
function LangPicker() {
  const { lang, setLang, langs, t } = useLang();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const btn = useRef(null);
  const items = useRef([]);
  const current = langs.find((l) => l.code === lang) || langs[0];

  // close on an outside tap
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  // focus follows the highlighted row while open
  useEffect(() => { if (open) items.current[active]?.focus(); }, [open, active]);

  const show = () => { setActive(Math.max(0, langs.findIndex((l) => l.code === lang))); setOpen(true); };
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const choose = (code) => { setLang(code); close(); };

  const onListKey = (e) => {
    const last = langs.length - 1;
    const keys = {
      ArrowDown: () => setActive((i) => (i === last ? 0 : i + 1)),
      ArrowUp: () => setActive((i) => (i === 0 ? last : i - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Escape: () => close(),
      Tab: () => close(false)
    };
    if (keys[e.key]) { if (e.key !== 'Tab') e.preventDefault(); keys[e.key](); }
  };

  return (
    <div className={`lang ${open ? 'is-open' : ''}`} ref={root}>
      <button
        ref={btn}
        type="button"
        className="lang__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('language')}: ${current.label}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } }}
      >
        {globe}
        <span className="lang__current" lang={current.code}>{current.label}</span>
        <svg className="lang__chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" d="m6 9 6 6 6-6" /></svg>
      </button>

      <div className="lang__panel" aria-hidden={!open}>
        <p className="lang__head" aria-hidden="true">
          <span />{t('language')}<span />
        </p>
        <ul className="lang__list" role="listbox" aria-label={t('language')} onKeyDown={onListKey}>
          {langs.map((l, i) => {
            const selected = l.code === lang;
            return (
              <li
                key={l.code}
                ref={(el) => { items.current[i] = el; }}
                role="option"
                aria-selected={selected}
                tabIndex={i === active ? 0 : -1}
                className={`lang__item ${selected ? 'is-selected' : ''}`}
                style={{ '--i': i }}
                onClick={() => choose(l.code)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(l.code); } }}
                onPointerEnter={() => setActive(i)}
              >
                <span className="lang__names">
                  <span className="lang__native" data-code={l.code} lang={l.code}>{l.label}</span>
                  {l.code !== 'en' && <span className="lang__en" lang="en">{l.name}</span>}
                </span>
                <svg className="lang__tick" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Fixed bar: language picker (left) and music toggle (right). */
export default function TopBar({ playing, onToggleMusic, hasMusic }) {
  const { t } = useLang();
  return (
    <div className="topbar">
      <LangPicker />

      {hasMusic && (
        <button className={`music ${playing ? 'is-playing' : ''}`} onClick={onToggleMusic} aria-label={playing ? t('pauseMusic') : t('playMusic')} aria-pressed={playing}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            {playing
              ? <path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3Zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z" />
              : <path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3Zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4L16.6 12Z" />}
          </svg>
        </button>
      )}
    </div>
  );
}
