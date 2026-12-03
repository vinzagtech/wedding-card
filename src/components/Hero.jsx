import { useLang } from '../i18n/LangContext.jsx';
import { Garden, Ornament, Valance } from './Decor.jsx';
import Curtain from './Curtain.jsx';

/** The first card screen: Bismillah, the two names with parents and profession, over the garden. */
export default function Hero({ site }) {
  const { t, tx } = useLang();
  const { groom, bride } = site;
  return (
    <section className="hero" id="home">
      {/* stage = the opening video's last frame, placed exactly like the video, so the opening
          lands on this screen without a visible change */}
      {site.art?.stage
        ? <img className="hero__stage" src={site.art.stage} alt="" aria-hidden="true" decoding="async" fetchpriority="high" />
        : site.art?.curtain
          ? <img className="hero__curtain" src={site.art.curtain} alt="" aria-hidden="true" decoding="async" />
          : <><Curtain progress={1} className="hero__drapery" /><Valance className="hero__valance" /></>}

      <div className="hero__text">
        <p className="bismillah reveal" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <p className="bismillah__tr reveal" style={{ '--d': '.25s' }}>{t('bismillah')}</p>
        <Ornament className="reveal" />
        <p className="eyebrow reveal" style={{ '--d': '.6s' }}>{t('gettingMarried')}</p>

        <h1 className="hero__names">
          <span className="person reveal" style={{ '--d': '1s' }}>
            <span className="script name">{groom.name}</span>
            <small>{tx(groom.parents)}</small>
            <small>{tx(groom.profession)}</small>
          </span>
          <span className="script amp reveal" style={{ '--d': '1.5s' }}>{t('and')}</span>
          <span className="person reveal" style={{ '--d': '1.8s' }}>
            <span className="script name">{bride.name}</span>
            <small>{tx(bride.parents)}</small>
            <small>{tx(bride.profession)}</small>
          </span>
        </h1>
      </div>

      <Garden className="hero__garden" src={site.art?.garden} />
      <Garden className="hero__garden hero__garden--front" front src={site.art?.garden} />
    </section>
  );
}
