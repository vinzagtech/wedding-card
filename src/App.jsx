import { useEffect, useRef, useState } from 'react';
import { getSite } from './lib/api.js';
import { useReveal } from './lib/useReveal.js';
import { smoothScroll } from './lib/smoothScroll.js';
import { useLang } from './i18n/LangContext.jsx';
import Cover from './components/Cover.jsx';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import Welcome from './components/Welcome.jsx';
import Scratch from './components/Scratch.jsx';
import Gallery from './components/Gallery.jsx';
import Countdown from './components/Countdown.jsx';
import Timeline from './components/Timeline.jsx';
import Venue from './components/Venue.jsx';
import { DressCode, InfoBlocks, PreEvents } from './components/Details.jsx';
import Rsvp from './components/Rsvp.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const { lang } = useLang();
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');
  // ?open=1 skips the cover (handy for previews); music then starts from the button.
  const [opened, setOpened] = useState(() => new URLSearchParams(window.location.search).get('open') === '1');
  const [coverGone, setCoverGone] = useState(opened);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => { getSite().then(setSite).catch((e) => setError(e.message)); }, []);
  useReveal(opened, [site, lang]);

  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden'; }, [opened]);
  useEffect(() => smoothScroll(), []);

  const startAt = Number(site?.music?.startAt) || 0;
  const keepStart = (audio) => {
    if (!audio || !startAt) return;
    if (audio.currentTime < startAt - 0.5 && audio.readyState >= 1) {
      try { audio.currentTime = startAt; } catch { /* retried on the next event */ }
    }
  };
  const startMusic = () => {
    const audio = audioRef.current;
    if (!audio || !site?.music?.file) return;
    keepStart(audio);
    audio.play().then(() => { keepStart(audio); setPlaying(true); }).catch(() => setPlaying(false));
  };
  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) startMusic(); else { audio.pause(); setPlaying(false); }
  };

  if (error) return <div className="loading"><p>{error}</p></div>;
  if (!site) return <div className="loading"><div className="loader" aria-label="Loading" /></div>;

  const names = { groom: site.groom.name, bride: site.bride.name };

  return (
    <>
      {site.music?.file && (
        <audio
          ref={audioRef}
          src={startAt ? `${site.music.file}#t=${startAt}` : site.music.file}
          preload="auto"
          onLoadedMetadata={(e) => keepStart(e.currentTarget)}
          onCanPlay={(e) => keepStart(e.currentTarget)}
          onPlaying={(e) => keepStart(e.currentTarget)}
          onTimeUpdate={(e) => keepStart(e.currentTarget)}
          onEnded={(e) => { const a = e.currentTarget; a.currentTime = startAt; a.play().catch(() => setPlaying(false)); }}
        />
      )}

      <TopBar playing={playing} onToggleMusic={toggleMusic} hasMusic={Boolean(site.music?.file)} />

      {!coverGone && <Cover video={site.art?.openingVideo} poster={site.art?.openingPoster} borders={site.art?.coverBorders} onTap={startMusic} onReveal={() => setOpened(true)} onDone={() => setCoverGone(true)} />}

      <main className="page" aria-hidden={!opened}>
        <Hero site={site} />
        <Welcome site={site} />
        <Scratch site={site} names={names} />
        <Gallery photos={site.photos} />
        <Countdown site={site} />
        <Timeline items={site.timeline} />
        <Venue venue={site.wedding?.venue} />
        <DressCode dress={site.dressCode} />
        <PreEvents events={site.preEvents} />
        <InfoBlocks site={site} />
        <Rsvp />
        <Footer site={site} names={names} />
      </main>
    </>
  );
}
