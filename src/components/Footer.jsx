import { useLang } from '../i18n/LangContext.jsx';
import { dotDate } from '../lib/format.js';
import { Ornament } from './Decor.jsx';

export default function Footer({ site, names }) {
  const { t } = useLang();
  return (
    <footer className="footer">
      <Ornament />
      <p className="script footer__names">{names.groom} {t('and')} {names.bride}</p>
      <p className="footer__date" dir="ltr">{dotDate(site.wedding?.date)}</p>
      <p className="footer__line">{t('footer')}</p>
      {/* required by the venue map's data licence: the names open on tapping the small i */}
      <details className="footer__credit" dir="ltr">
        <summary aria-label="Map credits">i</summary>
        <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> © <a href="https://openmaptiles.org" target="_blank" rel="noopener noreferrer">OpenMapTiles</a>, data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>
      </details>
    </footer>
  );
}
