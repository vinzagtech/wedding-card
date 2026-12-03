import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { Ornament } from './Decor.jsx';

const pin = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
  </svg>
);

/*
 * 3D venue map: MapLibre GL with OpenFreeMap's free OpenStreetMap tiles (no API key).
 * It starts on a globe, flies down to the venue, tilts into a 3D street view with extruded
 * buildings, drops a gold pin and then slowly circles it. The library (~250 KB gzipped) loads
 * only when the guest scrolls near the venue. Without WebGL it falls back to the Google embed.
 * Phones skip the globe and the tile preload: a short flight from the city view starts as soon as
 * that view has loaded, and the Google embed takes over if it is not there within PHONE_WAIT.
 */
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const START = { center: [76.5, 15], zoom: 1.4, pitch: 0, bearing: 0 };
const PHONE_WAIT = 8000;

/* soften the map into the card's cream, sage and gold */
function tint(map) {
  const set = (id, prop, value) => { try { if (map.getLayer(id)) map.setPaintProperty(id, prop, value); } catch { /* layer differs */ } };
  set('background', 'background-color', '#f4ecdc');
  set('water', 'fill-color', '#bcd3c4');
  set('park', 'fill-color', '#d5dfc1');
  set('landcover_wood', 'fill-color', '#c9d6b2');
  set('landcover_grass', 'fill-color', '#d3dcbc');
  set('landuse_residential', 'fill-color', 'rgba(236, 224, 200, .55)');
  set('building', 'fill-color', '#e9dcc0');
  set('building-3d', 'fill-extrusion-color', ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, '#efe3c8', 20, '#e2cfa6', 60, '#d4bb86']);
  set('building-3d', 'fill-extrusion-opacity', 0.92);
}

function pinElement(label) {
  const el = document.createElement('div');
  el.className = 'map-pin';
  el.innerHTML = `
    <span class="map-pin__ring"></span><span class="map-pin__ring"></span><span class="map-pin__ring"></span>
    <svg class="map-pin__icon" viewBox="0 0 40 52" width="40" height="52" aria-hidden="true">
      <path d="M20 51C20 51 3 31 3 19a17 17 0 0 1 34 0c0 12-17 32-17 32Z" fill="#2f4a30" stroke="#dcc48f" stroke-width="2"/>
      <circle cx="20" cy="19" r="9" fill="#f6eddb" stroke="#c2a469" stroke-width="1.5"/>
      <path d="M20 14.5c-1.6-1.9-5-1-5 1.7 0 2.6 5 5.6 5 5.6s5-3 5-5.6c0-2.7-3.4-3.6-5-1.7Z" fill="#c2a469"/>
    </svg>
    <span class="map-pin__label"></span>`;
  el.querySelector('.map-pin__label').textContent = label;
  return el;
}

export default function Venue({ venue }) {
  const { t, tx } = useLang();
  const stage = useRef(null);
  const holder = useRef(null);
  const [inView, setInView] = useState(false);
  const [fallback, setFallback] = useState(!venue?.coords);
  const name = venue ? tx(venue.name) : '';

  useEffect(() => {
    const el = holder.current;
    const box = stage.current;
    if (!venue?.coords || !el || !box) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const END = { center: venue.coords, zoom: 16.6, pitch: 62, bearing: -28 };
    const CITY = { center: venue.coords, zoom: 12.5, pitch: 0, bearing: 0 };
    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    const phone = window.matchMedia?.('(max-width: 700px), (pointer: coarse) and (max-height: 500px)').matches;
    let waitTimer = 0;
    let map = null;
    let cancelled = false;
    let visible = false;
    let ready = false; // tiles for the whole flight are cached
    let flown = false;
    let orbiting = false;
    let orbitFrom = 0;
    let last = 0;
    let raf = 0;
    let marker = null;
    let loadTimer = 0;

    // slow circle round the venue; eases up to speed over 2.5 s, frame-rate independent
    const orbit = (now = performance.now()) => {
      cancelAnimationFrame(raf);
      if (!orbiting || !visible || reduce) { last = 0; return; }
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const ramp = Math.min(1, (now - orbitFrom) / 2500);
      map.setBearing(map.getBearing() + 0.0021 * dt * easeInOutSine(ramp));
      raf = requestAnimationFrame(orbit);
    };

    // stop the 3D map and show the Google embed instead
    const giveUp = () => {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(loadTimer);
      clearTimeout(waitTimer);
      watch.disconnect();
      map?.remove();
      map = null;
      setFallback(true);
    };

    const fly = () => {
      if (flown || !ready || !visible) return;
      flown = true;
      clearTimeout(waitTimer);
      el.classList.add('is-ready');
      if (reduce) { map.jumpTo(END); marker.getElement().classList.add('is-dropped'); return; }
      // one continuous move, soft at both ends; starts once the frame has lifted
      setTimeout(() => {
        if (cancelled) return;
        map.flyTo({ ...END, duration: phone ? 4000 : 9000, curve: 1.3, easing: easeInOutSine, essential: true });
        map.once('moveend', () => {
          if (cancelled) return;
          marker.getElement().classList.add('is-dropped');
          setTimeout(() => { orbiting = true; orbitFrom = performance.now(); orbit(); }, 900);
        });
      }, 700);
    };

    /* visit the street view, the city view and the globe off screen first, so every tile the
       flight passes through is already cached and nothing pops in while it moves */
    const settle = () => new Promise((done) => {
      const t = setTimeout(done, 5000);
      map.once('idle', () => { clearTimeout(t); done(); });
    });
    const preload = async () => {
      for (const view of [END, CITY, START]) {
        if (cancelled) return;
        map.jumpTo(view);
        await settle();
      }
      if (cancelled) return;
      ready = true;
      fly();
    };

    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        setInView(true); // lift the frame at once, so the space is never blank
        if (phone && !ready && !waitTimer) waitTimer = setTimeout(() => { if (!ready) giveUp(); }, PHONE_WAIT);
        fly();
        if (orbiting) orbit();
      } else { cancelAnimationFrame(raf); last = 0; }
    }, { threshold: 0.5 });

    const load = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      try {
        const [{ default: maplibregl }] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]);
        if (cancelled) return;
        map = new maplibregl.Map({
          container: el, style: STYLE, ...(phone ? CITY : START),
          interactive: false, attributionControl: { compact: true }, fadeDuration: 0, maxPitch: 70
        });
        loadTimer = setTimeout(() => { if (!marker) giveUp(); }, 15000);
        map.on('webglcontextlost', giveUp); // phones short of memory drop the 3D canvas
        map.on('style.load', () => {
          if (!phone) try { map.setProjection({ type: 'globe' }); } catch { /* older engine: flat map */ }
          tint(map);
        });
        map.on('load', () => {
          clearTimeout(loadTimer);
          if (cancelled) return;
          // keep the map credits as the small (i) button instead of a banner across the map
          el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
          marker = new maplibregl.Marker({ element: pinElement(name), anchor: 'bottom' }).setLngLat(venue.coords).addTo(map);
          if (phone) { ready = true; fly(); } else preload();
        });
      } catch {
        giveUp(); // no WebGL or the library failed to load
      }
    }, { rootMargin: '600px 0px' });
    load.observe(box);
    watch.observe(box);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(loadTimer);
      clearTimeout(waitTimer);
      load.disconnect();
      watch.disconnect();
      map?.remove();
    };
    // the map is built once per venue; the pin label follows the language on rebuild
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue?.coords?.[0], venue?.coords?.[1], name]);

  if (!venue) return null;
  const address = tx(venue.address);
  const query = venue.mapQuery || [name, address].filter(Boolean).join(', ');
  const link = venue.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

  return (
    <section className="section venue" id="venue">
      <div className="container narrow">
        <div className="section__icon reveal">{pin}</div>
        <h2 className="script section__title reveal">{t('venue')}</h2>
        <Ornament className="reveal" />
        <p className="venue__name reveal">{name}</p>
        {address && <p className="venue__address reveal">{address}</p>}

        <div className="map-stage" ref={stage}>
          <div className={`map ${inView || fallback ? 'is-in' : ''}`}>
            {fallback
              ? <iframe title={`${t('venue')}: ${name}`} src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              : (
                <>
                  <div className="map__wait" aria-hidden="true">{pin}</div>
                  <div className="map__gl" ref={holder} role="img" aria-label={`${t('venue')}: ${name}, ${address}`} />
                </>
              )}
          </div>
        </div>
        <a className="btn reveal" href={link} target="_blank" rel="noopener noreferrer">{t('viewOnMaps')}</a>
      </div>
    </section>
  );
}
