import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { Plaque } from './CoverArt.jsx';

/* timings in milliseconds */
const SPREAD = 1400; // the closed curtain spreads out from the gold middle line
const FADE = 900;    // the last video frame dissolves into the card
const REVEAL_EARLY = 0.7; // seconds before the video ends that the card text starts to appear

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Opening sequence:
 *  1. olive paper cover with a thin gold seam and a cream plaque ("Tap to open")
 *  2. on tap, the closed curtain (first video frame) spreads out from the middle line
 *  3. the curtain video plays: the curtains part and are drawn back
 *  4. its last frame (cream, curtains at the sides) dissolves into the card, whose own curtain
 *     photo sits in the same place
 * If the video cannot play, the card is revealed straight after the spread.
 */
export default function Cover({ onTap, onReveal, onDone, video = '', poster = '', borders = null }) {
  const { t } = useLang();
  const [phase, setPhase] = useState('closed'); // closed | spreading | playing | leaving
  const [spread, setSpread] = useState(0);
  const vid = useRef(null);
  const frame = useRef(0);
  const timers = useRef([]);
  const revealed = useRef(false);

  useEffect(() => () => { cancelAnimationFrame(frame.current); timers.current.forEach(clearTimeout); }, []);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const finish = () => {
    if (revealed.current) return;
    revealed.current = true;
    onReveal();
    setPhase('leaving');
    later(onDone, FADE);
  };

  const open = () => {
    if (phase !== 'closed') return;
    try { navigator.vibrate?.(30); } catch { /* unsupported */ }
    onTap(); // music must start inside the tap
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onReveal(); onDone(); return; }

    // start the video inside the tap (allowed everywhere); its first second is the still, closed curtain
    const v = vid.current;
    let playing = false;
    if (v && video) {
      v.currentTime = 0;
      v.play().then(() => { playing = true; }).catch(() => { playing = false; });
    }

    setPhase('spreading');
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / SPREAD);
      setSpread(easeInOut(k));
      if (k < 1) { frame.current = requestAnimationFrame(step); return; }
      setPhase('playing');
      if (!v || !video || (!playing && v.paused)) later(finish, 300); // no video: go straight to the card
    };
    frame.current = requestAnimationFrame(step);

    // safety net: never leave a guest stuck on the curtain (slow network, stalled video)
    later(finish, SPREAD + 12000);
  };

  const onTime = (e) => {
    const v = e.currentTarget;
    if (v.duration && v.currentTime >= v.duration - REVEAL_EARLY) finish();
  };

  const side = (1 - spread) * 50;

  return (
    <div className={`cover is-${phase}`} role="dialog" aria-label={t('invitation')}>
      {/* the curtain video sits underneath, loaded while the guest reads the cover */}
      {video && (
        <div className="cover__stage" style={phase === 'closed' ? { visibility: 'hidden' } : { clipPath: `inset(0 ${side}% 0 ${side}%)` }} aria-hidden="true">
          <video
            ref={vid} className="cover__video" src={video} poster={poster}
            muted playsInline preload="auto" disablePictureInPicture
            onTimeUpdate={onTime} onEnded={finish} onError={() => { if (phase !== 'closed') later(finish, 300); }}
          />
        </div>
      )}

      {/* the olive card, hidden once the curtain fully covers it */}
      {spread < 1 && (
        <div className="cover__paper">
          {/* gold floral borders down both sides, flowers facing out */}
          {borders?.left && <img className="cover__border cover__border--left" src={borders.left} alt="" aria-hidden="true" />}
          {borders?.right && <img className="cover__border cover__border--right" src={borders.right} alt="" aria-hidden="true" />}
          <div className="cover__plaque" aria-hidden="true">
            <Plaque />
            <span className="seal__text">{t('tapToOpen')}</span>
          </div>
          <button className="seal" onClick={open} aria-label={t('tapToOpen')} />
        </div>
      )}

      {/* gold edges that travel outward with the spreading curtain */}
      {phase === 'spreading' && (
        <>
          <i className="cover__edge" style={{ left: `${side}%` }} />
          <i className="cover__edge" style={{ left: `${100 - side}%` }} />
        </>
      )}
    </div>
  );
}
