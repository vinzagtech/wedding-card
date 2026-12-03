import { useEffect, useRef } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { Ornament } from './Decor.jsx';

const EVERY = 3500;   // ms between slides
const RESUME = 6000;  // ms of quiet after a guest's own swipe before it moves again

/**
 * Swipeable photo strip that also advances by itself (looping) while it is on screen.
 * It pauses while touched or hovered and stays still for anyone who prefers reduced motion.
 * With fewer photos than frames, the extra frames show a soft "Photo" placeholder; the
 * client's pictures go in public/photos and are listed under `photos` in site.json.
 */
export default function Gallery({ photos = [] }) {
  const { t } = useLang();
  const strip = useRef(null);
  // always at least three frames: listed photos fill them in order, the rest stay placeholders
  const items = Array.from({ length: Math.max(3, photos.length) }, (_, i) => photos[i] || null);

  useEffect(() => {
    const el = strip.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let visible = false;
    let held = false;
    let quietUntil = 0;

    const next = () => {
      if (!visible || held || document.hidden || Date.now() < quietUntil) return;
      const frames = [...el.children];
      const mid = el.scrollLeft + el.clientWidth / 2;
      // the frame nearest the centre now, then the one after it (or back to the first)
      let cur = 0;
      frames.forEach((f, i) => {
        const c = f.offsetLeft + f.offsetWidth / 2;
        if (Math.abs(c - mid) < Math.abs(frames[cur].offsetLeft + frames[cur].offsetWidth / 2 - mid)) cur = i;
      });
      const target = frames[(cur + 1) % frames.length];
      el.scrollTo({ left: target.offsetLeft + target.offsetWidth / 2 - el.clientWidth / 2, behavior: 'smooth' });
    };

    const timer = setInterval(next, EVERY);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.5 });
    io.observe(el);
    const hold = () => { held = true; };
    const release = () => { held = false; quietUntil = Date.now() + RESUME; };
    el.addEventListener('pointerdown', hold);
    el.addEventListener('pointerenter', hold);
    el.addEventListener('touchstart', hold, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave', 'touchend'].forEach((n) => el.addEventListener(n, release));
    return () => {
      clearInterval(timer);
      io.disconnect();
      el.removeEventListener('pointerdown', hold);
      el.removeEventListener('pointerenter', hold);
      el.removeEventListener('touchstart', hold);
      ['pointerup', 'pointercancel', 'pointerleave', 'touchend'].forEach((n) => el.removeEventListener(n, release));
    };
  }, [items.length]);

  return (
    <section className="section gallery" id="gallery">
      <div className="container">
        <h2 className="script section__title reveal">{t('gallery')}</h2>
        <Ornament className="reveal" />
      </div>
      <div className="gallery__strip reveal" style={{ '--d': '.1s' }} ref={strip}>
        {items.map((src, i) => (
          <figure className="gallery__item" key={i}>
            {src
              ? <img src={src} alt="" loading="lazy" />
              : <div className="gallery__empty" aria-hidden="true"><span>{t('photoSoon')} {i + 1}</span></div>}
          </figure>
        ))}
      </div>
    </section>
  );
}
