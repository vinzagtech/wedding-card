import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { appleDevice, googleCalendarUrl, icsDataUrl, mediumDate, time12, weekday } from '../lib/format.js';
import { Ornament } from './Decor.jsx';

const HEART = 'M50 88 L12 50 A22 22 0 0 1 50 22 A22 22 0 0 1 88 50 Z';

/**
 * "Scratch to reveal": a green glitter heart hides the wedding date. The guest rubs it away on a
 * canvas; past ~45% cleared it finishes itself, confetti falls and the Save-the-date button shows.
 */
export default function Scratch({ site, names }) {
  const { t, lang, tx } = useLang();
  const canvas = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [touched, setTouched] = useState(false);
  const { date, time, venue } = site.wedding;

  useEffect(() => {
    const c = canvas.current;
    if (!c) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = c.clientWidth;
    c.width = size * dpr; c.height = size * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);

    // green glitter paint
    const g = ctx.createRadialGradient(size * 0.4, size * 0.35, 10, size * 0.5, size * 0.5, size * 0.7);
    g.addColorStop(0, '#9fb07a'); g.addColorStop(0.6, '#6c7f4e'); g.addColorStop(1, '#43522f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size * 6; i++) {
      const x = Math.random() * size, y = Math.random() * size, r = Math.random() * 1.4 + 0.3;
      ctx.fillStyle = `rgba(255,250,230,${Math.random() * 0.8 + 0.2})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.14;
    let drawing = false, last = null, strokes = 0;

    const pos = (e) => {
      const r = c.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    };
    const cleared = () => {
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      let n = 0;
      for (let i = 3; i < data.length; i += 4 * 16) if (data[i] === 0) n++;
      return n / (data.length / (4 * 16));
    };
    const down = (e) => { drawing = true; last = pos(e); setTouched(true); e.preventDefault?.(); };
    const move = (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      if (++strokes % 6 === 0 && cleared() > 0.4) finish();
      e.preventDefault?.();
    };
    const up = () => { if (drawing && cleared() > 0.4) finish(); drawing = false; };
    const finish = () => { drawing = false; setRevealed(true); };

    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    c.addEventListener('touchstart', down, { passive: false });
    c.addEventListener('touchmove', move, { passive: false });
    return () => {
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      c.removeEventListener('touchstart', down); c.removeEventListener('touchmove', move);
    };
  }, []);

  const calendar = {
    title: `${names.groom} & ${names.bride} · Nikah`,
    date, time: time || '10:00', minutes: 180,
    location: [tx(venue?.name), tx(venue?.address)].filter(Boolean).join(', '),
    details: `Join us to celebrate the Nikah of ${names.groom} & ${names.bride}.`
  };

  return (
    <section className="section scratch" id="save-the-date">
      <div className="container narrow">
        <h2 className="script section__title reveal">{revealed ? t('foreverBegins') : t('scratchTitle')}</h2>
        <Ornament className="reveal" />

        <div className={`scratch__stage ${revealed ? 'is-revealed' : ''}`}>
          <div className="scratch__heart">
            <div className="scratch__date">
              <small>{t('saveTheDate')}</small>
              <strong>{mediumDate(date, lang)}</strong>
              <span>{weekday(date, lang)}</span>
              <span>{time12(time, lang)}</span>
            </div>
            <canvas ref={canvas} className="scratch__canvas" aria-label={t('scratchHint')} />
          </div>
          {revealed && <Confetti />}
        </div>
        {!revealed && <p className={`scratch__hint ${touched ? 'is-hidden' : ''}`}>{t('scratchHint')}</p>}

        <div className={`scratch__cta ${revealed ? 'is-on' : ''}`}>
          {appleDevice
            ? <a className="btn" href={icsDataUrl(calendar)} download="nikah.ics">{calIcon} {t('saveTheDate')}</a>
            : <a className="btn" href={googleCalendarUrl(calendar)} target="_blank" rel="noopener noreferrer">{calIcon} {t('saveTheDate')}</a>}
        </div>
      </div>
      <svg width="0" height="0" aria-hidden="true"><defs><clipPath id="heart-clip" clipPathUnits="objectBoundingBox"><path d="M.5 .88 L.12 .5 A.22 .22 0 0 1 .5 .22 A.22 .22 0 0 1 .88 .5 Z" /></clipPath></defs></svg>
    </section>
  );
}

const calIcon = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path fill="currentColor" d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 8h14v10H5V10Z" />
  </svg>
);

function Confetti() {
  const bits = Array.from({ length: 36 }, (_, i) => ({
    x: `${(i * 29) % 100}%`, d: `${(i % 7) * 0.12}s`, t: `${2.2 + (i % 5) * 0.4}s`,
    c: ['#c9a85c', '#7a874f', '#e9c9b0', '#fbf3df'][i % 4], r: `${(i * 53) % 360}deg`
  }));
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => <i key={i} style={{ left: b.x, animationDelay: b.d, animationDuration: b.t, background: b.c, '--r': b.r }} />)}
    </div>
  );
}

export { HEART };
