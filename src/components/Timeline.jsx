import { useLang } from '../i18n/LangContext.jsx';
import { mediumDate, time12 } from '../lib/format.js';
import { Ornament } from './Decor.jsx';

const clock = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2" />
  </svg>
);

export default function Timeline({ items = [] }) {
  const { t, tx, lang } = useLang();
  if (!items.length) return null;
  return (
    <section className="section timeline" id="timeline">
      <div className="container narrow">
        <div className="section__icon reveal">{clock}</div>
        <h2 className="script section__title reveal">{t('timeline')}</h2>
        <Ornament className="reveal" />
        <ol className="tl">
          {items.map((it, i) => (
            <li className="tl__item reveal" key={it.key || i} style={{ '--d': `${i * 0.08}s` }}>
              <span className="tl__dot" aria-hidden="true" />
              <h3>{tx(it.title)}</h3>
              <p className="tl__when">{mediumDate(it.date, lang)}{it.time ? `, ${time12(it.time, lang)}` : ''}</p>
              {it.note && <p className="tl__note">{tx(it.note)} <i aria-hidden="true">♥</i></p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
