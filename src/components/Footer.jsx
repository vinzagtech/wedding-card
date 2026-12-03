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
    </footer>
  );
}
