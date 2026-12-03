/**
 * Butter-smooth wheel scrolling: each wheel step moves a target, and the page glides toward it
 * with an eased, frame-rate-independent follow. Phones and tablets keep their own native momentum
 * scroll (already smooth, and nothing feels better under a finger). Off for reduced motion.
 * Returns a cleanup function.
 */
export function smoothScroll() {
  const mq = (q) => window.matchMedia?.(q).matches;
  if (mq('(prefers-reduced-motion: reduce)') || !mq('(pointer: fine)')) return () => {};

  const SMOOTH = 0.11; // share of the remaining distance covered per 60 fps frame
  let target = window.scrollY;
  let current = window.scrollY;
  let raf = 0;
  let last = 0;

  const max = () => document.documentElement.scrollHeight - window.innerHeight;

  const tick = (now) => {
    const dt = last ? Math.min(64, now - last) : 16.7;
    last = now;
    const k = 1 - (1 - SMOOTH) ** (dt / 16.7);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.4) current = target;
    window.scrollTo({ top: current, behavior: 'instant' }); // never let CSS scroll-behavior re-animate a step
    if (current === target) { raf = 0; last = 0; return; }
    raf = requestAnimationFrame(tick);
  };

  const onWheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented) return;                  // pinch-zoom, or handled elsewhere
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          // sideways swipes (the gallery)
    if (document.body.style.overflow === 'hidden') return;        // the cover is still up
    if (e.target.closest?.('[role="listbox"]')) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
    if (!raf) { current = window.scrollY; target = current; }
    target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // in-page links ("scroll down" cues) glide the same way
  const onClick = (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const el = a.getAttribute('href').length > 1 && document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    if (!raf) { current = window.scrollY; }
    target = Math.max(0, Math.min(max(), el.getBoundingClientRect().top + window.scrollY));
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // keyboard and touch move the page directly: follow them
  const onScroll = () => { if (!raf) { current = window.scrollY; target = current; } };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', onClick);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('click', onClick);
  };
}
