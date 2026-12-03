import { useLang } from '../i18n/LangContext.jsx';
import { Ornament } from './Decor.jsx';

export default function Welcome({ site }) {
  const { tx } = useLang();
  const text = tx(site.welcome);
  if (!text) return null;
  return (
    <section className="section welcome" id="welcome">
      <div className="container narrow">
        <Ornament className="reveal" />
        <p className="welcome__text reveal" style={{ '--d': '.1s' }}>{text}</p>
        <Ornament className="reveal" />
      </div>
    </section>
  );
}
