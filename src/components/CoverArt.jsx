/** Artwork for the opening cover: the cream scalloped label with gold scrollwork, drawn in SVG. */

const OUTLINE = 'M100 6C118 6 124 18 142 18C160 16 170 26 170 42C170 52 184 54 187 67C189 79 178 83 180 91C192 96 195 107 195 120C195 133 192 144 180 149C178 157 189 161 187 173C184 186 170 188 170 198C170 214 160 224 142 222C124 222 118 234 100 234C82 234 76 222 58 222C40 224 30 214 30 198C30 188 16 186 13 173C11 161 22 157 20 149C8 144 5 133 5 120C5 107 8 96 20 91C22 83 11 79 13 67C16 54 30 52 30 42C30 26 40 16 58 18C76 18 82 6 100 6Z';

/* scrollwork for the top-left quarter; mirrored into the other three */
const SCROLL = 'M97 22C86 22 80 31 69 31C60 31 55 27 48 30C40 34 43 45 50 44C55 43 55 37 50 37M48 30C40 34 38 42 39 50C40 60 28 61 27 72C26 80 34 83 36 76C37 72 33 70 31 73M27 72C27 86 32 92 24 101C20 106 19 112 19 118M24 101C31 99 35 104 32 109C30 112 26 111 27 108M69 31C70 37 76 38 79 34M39 58C46 59 47 66 43 68';

function MiniSprig({ y, flip }) {
  return (
    <g transform={`translate(100 ${y}) scale(1 ${flip ? -1 : 1})`}>
      {[0, -42, 42, -80, 80].map((a, i) => (
        <path key={a} d="M0 0 C-3.2 -4 -3.2 -11 0 -17 C3.2 -11 3.2 -4 0 0Z" fill="#a98a4c" transform={`rotate(${a}) scale(${i > 2 ? 0.7 : 1})`} />
      ))}
      <circle cy="5" r="1.6" fill="#a98a4c" />
    </g>
  );
}

export function Plaque() {
  return (
    <svg className="plaque" viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <linearGradient id="pq-cream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdf3da" />
          <stop offset=".55" stopColor="#f3e0b6" />
          <stop offset="1" stopColor="#e6cb94" />
        </linearGradient>
      </defs>
      <path d={OUTLINE} fill="url(#pq-cream)" stroke="#c9a561" strokeWidth="2" />
      <g transform="translate(100 120) scale(.955) translate(-100 -120)" fill="none">
        <path d={OUTLINE} stroke="#fff8e6" strokeWidth="1.6" />
      </g>
      <g fill="none" stroke="#b0904f" strokeWidth="1.8" strokeLinecap="round">
        <path d={SCROLL} />
        <path d={SCROLL} transform="translate(200 0) scale(-1 1)" />
        <path d={SCROLL} transform="translate(0 240) scale(1 -1)" />
        <path d={SCROLL} transform="translate(200 240) scale(-1 -1)" />
      </g>
      <MiniSprig y={78} />
      <MiniSprig y={162} flip />
      <circle cx="100" cy="92" r="1.8" fill="#a98a4c" />
      <circle cx="100" cy="148" r="1.8" fill="#a98a4c" />
    </svg>
  );
}
