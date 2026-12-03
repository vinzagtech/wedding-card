import { useLang } from '../i18n/LangContext.jsx';
import { mediumDate, time12 } from '../lib/format.js';
import { Ornament } from './Decor.jsx';

/* one line-icon set: 24px grid, 1.6 stroke, round ends (car, bed and gift follow Lucide, ISC licence) */
const icons = {
  // clothes hanger
  dress: <path d="M10 5.6a2 2 0 1 1 2 2v1.6M12 9.2 3.4 15.4a1 1 0 0 0 .6 1.8h16a1 1 0 0 0 .6-1.8L12 9.2Z" />,
  // two linked rings with a small stone
  rings: <><circle cx="9" cy="14.5" r="5" /><circle cx="15" cy="14.5" r="5" /><path d="M9 9.5 7.4 7.6 9 5.6l1.6 2L9 9.5Z" /></>,
  // car
  bus: <><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" /></>,
  // double bed
  hotel: <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20" />,
  // gift box
  gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" /></>
};
const Icon = ({ name }) => (
  <div className="section__icon reveal">
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  </div>
);

export function DressCode({ dress }) {
  const { t, tx } = useLang();
  if (!dress) return null;
  return (
    <section className="section dress" id="dress-code">
      <div className="container narrow">
        <Icon name="dress" />
        <h2 className="script section__title reveal">{t('dressCode')}</h2>
        <Ornament className="reveal" />
        <div className="pair">
          <div className="pair__item reveal"><h3>{t('women')}</h3><p>{tx(dress.women)}</p></div>
          <div className="pair__item reveal" style={{ '--d': '.1s' }}><h3>{t('men')}</h3><p>{tx(dress.men)}</p></div>
        </div>
      </div>
    </section>
  );
}

export function PreEvents({ events = [] }) {
  const { t, tx, lang } = useLang();
  if (!events.length) return null;
  return (
    <section className="section pre" id="pre-events">
      <div className="container narrow">
        <Icon name="rings" />
        <h2 className="script section__title reveal">{t('preEvents')}</h2>
        <Ornament className="reveal" />
        <div className="pair">
          {events.map((e, i) => (
            <div className="pair__item reveal" key={i} style={{ '--d': `${i * 0.1}s` }}>
              <h3>{tx(e.title)}</h3>
              <p>{mediumDate(e.date, lang)}{e.time ? `, ${time12(e.time, lang)}` : ''}</p>
              {e.place && <p className="muted">{tx(e.place)}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InfoBlocks({ site }) {
  const { t, tx } = useLang();
  const blocks = [
    ['bus', 'transport', site.transport],
    ['hotel', 'accommodation', site.accommodation],
    ['gift', 'gifts', site.gifts]
  ].filter(([, , text]) => tx(text));
  if (!blocks.length) return null;
  return (
    <section className="section info" id="info">
      <div className="container narrow">
        {blocks.map(([icon, key, text]) => (
          <div className="info__block" key={key}>
            <Icon name={icon} />
            <h2 className="script section__title reveal">{t(key)}</h2>
            <Ornament className="reveal" />
            <p className="reveal">{tx(text)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
