/**
 * Decorative pieces drawn in SVG/CSS (no image files):
 *  - Valance: the gathered cream curtain pelmet with pearl trim along the top of the card
 *  - Garden: fountain, cypress trees, hedges and flowers at the foot of the hero
 *  - Ornament: the small heart-and-rule divider under every heading
 */

export function Valance({ className = '', style }) {
  return (
    <svg className={`valance ${className}`} viewBox="0 0 400 120" preserveAspectRatio="none" style={style} aria-hidden="true">
      <defs>
        <linearGradient id="vl-silk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e6cc" />
          <stop offset=".55" stopColor="#e9d4ae" />
          <stop offset="1" stopColor="#d9bf92" />
        </linearGradient>
        <linearGradient id="vl-fold" x1="0" x2="1">
          <stop offset="0" stopColor="#c9ad7e" stopOpacity=".55" />
          <stop offset=".5" stopColor="#fff7e6" stopOpacity=".35" />
          <stop offset="1" stopColor="#c9ad7e" stopOpacity=".55" />
        </linearGradient>
      </defs>
      {/* three swags */}
      <path d="M0 0H400V26C340 70 300 74 266 36 232 72 168 72 134 36 100 74 60 70 0 26Z" fill="url(#vl-silk)" />
      {/* fold shading */}
      {[20, 60, 100, 155, 200, 245, 300, 340, 380].map((x) => (
        <path key={x} d={`M${x} 0 q-6 30 0 ${x % 2 ? 64 : 48}`} stroke="url(#vl-fold)" strokeWidth="7" fill="none" opacity=".6" />
      ))}
      {/* pearl trim along the swag edge */}
      {Array.from({ length: 50 }, (_, i) => {
        const x = i * 8.1 + 2;
        const tt = x / 400;
        // approximate the swag curve height for pearl placement
        const seg = tt < 0.335 ? tt / 0.335 : tt < 0.665 ? (tt - 0.335) / 0.33 : (tt - 0.665) / 0.335;
        const y = 28 + Math.sin(seg * Math.PI) * 42;
        return <circle key={i} cx={x} cy={y} r="2.6" fill="#fbf5e6" stroke="#cdb584" strokeWidth=".6" />;
      })}
    </svg>
  );
}

function Cypress({ x, h = 110, w = 22 }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0 ${h} C-${w / 2} ${h * 0.7} -${w / 3} ${h * 0.3} 0 0 C${w / 3} ${h * 0.3} ${w / 2} ${h * 0.7} 0 ${h}Z`} fill="#3f5a3a" />
      <path d={`M0 ${h} C-${w / 4} ${h * 0.7} -${w / 6} ${h * 0.35} 0 ${h * 0.08} C${w / 6} ${h * 0.4} ${w / 4} ${h * 0.7} 0 ${h}Z`} fill="#55714d" opacity=".9" />
      <rect x="-2" y={h} width="4" height="10" fill="#6b5b3e" />
    </g>
  );
}

function Bloom({ x, y, r = 5, c = '#f3c6c6' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.9} rx={r * 0.55} ry={r} fill={c} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.4} fill="#e8c57a" />
    </g>
  );
}

function Bush({ x, y, w = 60 }) {
  const blooms = [
    [-w * 0.3, -6, '#f6d3d0'], [-w * 0.1, -16, '#fbe9dc'], [w * 0.15, -8, '#f3c6c6'],
    [w * 0.32, -14, '#fff4ea'], [0, 0, '#f0b8b3'], [w * 0.4, 0, '#f6d3d0']
  ];
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="4" rx={w / 2} ry="18" fill="#4f6a46" />
      <ellipse cx={-w * 0.2} cy="-4" rx={w / 3} ry="14" fill="#5f7d54" />
      <ellipse cx={w * 0.2} cy="-2" rx={w / 3} ry="14" fill="#6a8a5c" />
      {blooms.map(([bx, by, c], i) => <Bloom key={i} x={bx} y={by} r={5} c={c} />)}
    </g>
  );
}

export function Garden({ className = '', front = false, src = '' }) {
  // the client's own garden picture (site.json → art.garden) replaces the drawing
  if (src) return front ? null : <img className={`garden garden--image ${className}`} src={src} alt="" decoding="async" />;
  // `front` draws only the side planting that stands in front of the curtain, on the same grid
  if (front) {
    return (
      <svg className={`garden ${className}`} viewBox="0 0 400 190" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <Bush x={30} y={168} w={74} />
        <Bush x={370} y={168} w={74} />
        <Bush x={76} y={178} w={46} />
        <Bush x={324} y={178} w={46} />
      </svg>
    );
  }
  return (
    <svg className={`garden ${className}`} viewBox="0 0 400 190" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="gd-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe2c8" />
          <stop offset="1" stopColor="#cdb48c" />
        </linearGradient>
        <radialGradient id="gd-water" cx=".5" cy=".4">
          <stop offset="0" stopColor="#bfe3e6" />
          <stop offset="1" stopColor="#6fa9b4" />
        </radialGradient>
        <linearGradient id="gd-wall" x1="0" x2="1">
          <stop offset="0" stopColor="#d8c39c" />
          <stop offset="1" stopColor="#eadcc0" />
        </linearGradient>
      </defs>

      {/* balustrade wall */}
      <rect x="0" y="118" width="400" height="26" fill="url(#gd-wall)" />
      {Array.from({ length: 17 }, (_, i) => (
        <g key={i} transform={`translate(${12 + i * 24} 100)`}>
          <rect x="-3" y="0" width="6" height="18" rx="2" fill="#e5d2ad" />
          <rect x="-5" y="-3" width="10" height="4" rx="1" fill="#d6c097" />
        </g>
      ))}
      <rect x="0" y="94" width="400" height="5" fill="#d6c097" />

      {/* tall cypresses behind the wall */}
      <Cypress x={56} h={120} w={20} />
      <Cypress x={82} h={90} w={16} />
      <Cypress x={318} h={90} w={16} />
      <Cypress x={344} h={120} w={20} />

      {/* fountain */}
      <g transform="translate(200 0)">
        <ellipse cx="0" cy="150" rx="78" ry="16" fill="url(#gd-stone)" />
        <ellipse cx="0" cy="146" rx="70" ry="12" fill="url(#gd-water)" />
        <ellipse cx="0" cy="146" rx="70" ry="12" fill="none" stroke="#fff" strokeOpacity=".5" />
        <rect x="-6" y="104" width="12" height="40" fill="#d9c49d" />
        <ellipse cx="0" cy="104" rx="30" ry="7" fill="url(#gd-stone)" />
        <ellipse cx="0" cy="102" rx="26" ry="5" fill="url(#gd-water)" />
        <rect x="-3" y="72" width="6" height="30" fill="#d9c49d" />
        <ellipse cx="0" cy="72" rx="12" ry="3.5" fill="url(#gd-stone)" />
        <path d="M0 68 c-14 10 -22 22 -26 34" stroke="#bfe3e6" strokeWidth="1.5" fill="none" className="garden__spray" />
        <path d="M0 68 c14 10 22 22 26 34" stroke="#bfe3e6" strokeWidth="1.5" fill="none" className="garden__spray" />
        <path d="M0 66 v10" stroke="#bfe3e6" strokeWidth="2" className="garden__spray" />
      </g>

      {/* urns on the wall */}
      {[120, 280].map((x) => (
        <g key={x} transform={`translate(${x} 94)`}>
          <path d="M-10 -2 q10 -30 20 0 l-4 -18 h-12z" fill="#d6c097" />
          <ellipse cx="0" cy="-20" rx="12" ry="6" fill="#5f7d54" />
          <Bloom x={-5} y={-24} r={4} c="#f6d3d0" />
          <Bloom x={5} y={-22} r={4} c="#fbe9dc" />
        </g>
      ))}

      {/* flower bushes in front */}
      <Bush x={44} y={168} w={70} />
      <Bush x={356} y={168} w={70} />
      <Bush x={120} y={176} w={48} />
      <Bush x={280} y={176} w={48} />

      {/* ground */}
      <rect x="0" y="182" width="400" height="8" fill="#cbb68f" />
    </svg>
  );
}

export function Ornament({ className = '' }) {
  return (
    <div className={`ornament ${className}`} aria-hidden="true">
      <span /><i>♥</i><span />
    </div>
  );
}
