import { useEffect, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { istInstant } from '../lib/format.js';
import { Ornament } from './Decor.jsx';

function diff(target) {
  const ms = Math.max(0, target - Date.now());
  return {
    done: ms === 0,
    days: Math.floor(ms / 86400000),
    hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60,
    seconds: Math.floor(ms / 1000) % 60
  };
}

export default function Countdown({ site }) {
  const { t } = useLang();
  const target = istInstant(site.wedding?.date, site.wedding?.time || '00:00').getTime();
  const [left, setLeft] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const units = [['days', left.days], ['hours', left.hours], ['minutes', left.minutes], ['seconds', left.seconds]];

  return (
    <section className="section countdown" id="countdown">
      <div className="container narrow">
        <h2 className="script section__title reveal">{t('countdown')}</h2>
        <Ornament className="reveal" />
        {left.done ? (
          <p className="lead reveal">{t('today')}</p>
        ) : (
          <div className="countdown__units reveal" style={{ '--d': '.1s' }} dir="ltr">
            {units.map(([key, value]) => (
              <div className="countdown__unit" key={key}>
                <span className="countdown__num">{String(value).padStart(2, '0')}</span>
                <span className="countdown__label">{t(key)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
