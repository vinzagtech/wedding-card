import { useEffect, useId, useRef, useState } from 'react';

/**
 * The cream pleated curtain with a pearl trim, drawn in SVG from one number:
 *   progress 0 = closed (both panels meet in the middle and cover everything)
 *   progress 1 = drawn back into the two top corners
 * The same component is used by the opening animation and by the first card screen, so the
 * animation ends exactly on what the guest then sees.
 */

/* inner edge of the LEFT panel as fractions of width/height: top x, top y, tie point, bottom point */
const KEYS = [
  [0,    { tx: 0.5,  ty: 0,    mx: 0.5,  my: 0.5,  bx: 0.5,  by: 1 }],
  [0.28, { tx: 0.5,  ty: 0.09, mx: 0.31, my: 0.52, bx: 0.44, by: 1 }],
  [0.6,  { tx: 0.5,  ty: 0.01, mx: 0.15, my: 0.41, bx: 0.13, by: 0.92 }],
  [1,    { tx: 0.4,  ty: 0,    mx: 0.045, my: 0.155, bx: 0.045, by: 0.64 }]
];

function shapeAt(p) {
  let i = 1;
  while (i < KEYS.length - 1 && p > KEYS[i][0]) i++;
  const [a, from] = KEYS[i - 1];
  const [b, to] = KEYS[i];
  const k = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return Object.fromEntries(Object.keys(from).map((key) => [key, from[key] + (to[key] - from[key]) * k]));
}

const BLEED = 3; // overlap at the centre so no hairline shows while closed

function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setSize({ w: el.clientWidth, h: Math.min(el.clientHeight, window.innerHeight) });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

export default function Curtain({ progress = 1, className = '' }) {
  const [ref, { w, h }] = useSize();
  const id = `curtain-${useId().replace(/:/g, '')}`;

  let panel = null;
  if (w && h) {
    const s = shapeAt(progress);
    const T = { x: s.tx * w, y: s.ty * h };
    const M = { x: s.mx * w, y: s.my * h };
    const B = { x: s.bx * w, y: s.by * h };

    /* a drape line from the top rail, gathered at the tie point, to the hem.
       f = 1 is the inner edge; smaller values are the pleats behind it. */
    const line = (f) => {
      const t = T.x * f, m = M.x * f, b = B.x * f;
      return `C ${t} ${T.y + (M.y - T.y) * 0.5}, ${m + (t - m) * 0.4} ${M.y * 0.92}, ${m} ${M.y} ` +
             `C ${m + (b - m) * 0.1} ${M.y + (B.y - M.y) * 0.3}, ${b} ${B.y - (B.y - M.y) * 0.45}, ${b} ${B.y}`;
    };
    const bleed = BLEED * (1 - Math.min(1, progress * 6));
    /* the hem: once the curtain is drawn back, the tail rounds off into the wall instead of
       ending in a flat cut (flat while closed, where the hem is off the bottom of the screen) */
    const hemK = Math.min(1, Math.max(0, (progress - 0.6) / 0.4));
    const tail = h * 0.05 * hemK;
    const hem = `C ${B.x} ${B.y + tail * 0.6}, ${B.x * 0.5} ${B.y + tail}, 0 ${B.y + tail}`;
    const edge = `M ${T.x + bleed} ${T.y} ${line(1)} ${hem}`;
    const body = `M 0 0 L ${T.x + bleed} 0 L ${T.x + bleed} ${T.y} ${line(1)} ${hem} Z`;
    const clip = `${id}-clip`;
    /* tassel hangs from the lowest inner point of the rounded hem */
    const tassel = { x: B.x * 0.62, y: B.y + tail * 0.82, s: Math.max(0.8, w / 400) };

    panel = (
      <>
        <clipPath id={clip}><path d={body} /></clipPath>
        <path d={body} fill={`url(#${id})`} />
        <g clipPath={`url(#${clip})`}>
          {[0.12, 0.27, 0.41, 0.57, 0.72, 0.86].map((f) => (
            <g key={f} fill="none">
              <path d={`M ${T.x * f} 0 L ${T.x * f} ${T.y} ${line(f)} L ${B.x * f} ${B.y + tail}`} stroke="#b9975f" strokeOpacity=".28" strokeWidth={w * 0.032} />
              <path d={`M ${T.x * f + w * 0.022} 0 L ${T.x * f + w * 0.022} ${T.y} ${line(f)} L ${B.x * f} ${B.y + tail}`} stroke="#fff8ea" strokeOpacity=".5" strokeWidth={w * 0.012} />
            </g>
          ))}
        </g>
        {/* pearl trim: dotted strokes, set just inside the edge */}
        <g transform="translate(-7 0)" fill="none" strokeLinecap="round">
          <path d={edge} stroke="#c3a66c" strokeWidth="8" strokeDasharray="0 9" />
          <path d={edge} stroke="#fbf2dd" strokeWidth="5.6" strokeDasharray="0 9" />
        </g>
        <path d={edge} fill="none" stroke="#d3b985" strokeWidth="1.5" />
        {progress > 0.45 && (
          <path
            d={`M ${M.x - w * 0.012} ${M.y - 4} Q ${M.x * 0.45} ${M.y + h * 0.03}, 0 ${M.y - h * 0.012}`}
            fill="none" stroke="#e9d8ae" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 8"
            opacity={Math.min(1, (progress - 0.45) * 3)}
          />
        )}
        {hemK > 0.5 && (
          <g transform={`translate(${tassel.x} ${tassel.y}) scale(${tassel.s})`} opacity={(hemK - 0.5) * 2}>
            <path d="M0 -2 V7" stroke="#b8975a" strokeWidth="1.4" />
            <circle cx="0" cy="9.5" r="3.6" fill="#d9be86" stroke="#b08f52" strokeWidth=".9" />
            <path d="M-2.4 12.5 Q-5.6 24 -6 30 H6 Q5.6 24 2.4 12.5 Z" fill="#cfb27a" stroke="#b08f52" strokeWidth=".8" />
            <path d="M-3.6 18 V29.5 M-1.2 15 V29.5 M1.2 15 V29.5 M3.6 18 V29.5" stroke="#f3e4c2" strokeWidth=".7" strokeOpacity=".8" />
            <path d="M-6.4 30 H6.4" stroke="#b08f52" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
      </>
    );
  }

  return (
    <div ref={ref} className={`drapery ${className}`} aria-hidden="true">
      {panel && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <defs>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w / 2} y2="0">
              <stop offset="0" stopColor="#e3cba2" />
              <stop offset=".45" stopColor="#f4e6cd" />
              <stop offset="1" stopColor="#ecd9b6" />
            </linearGradient>
          </defs>
          <g>{panel}</g>
          <g transform={`translate(${w} 0) scale(-1 1)`}>{panel}</g>
        </svg>
      )}
    </div>
  );
}
