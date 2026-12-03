import { useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { sendRsvp } from '../lib/api.js';
import { Ornament } from './Decor.jsx';

const EMPTY = { name: '', email: '', phone: '', attending: '', guests: 1, message: '' };

const mail = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 1 8 6 8-6" />
  </svg>
);

export default function Rsvp() {
  const { t } = useLang();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError(t('errName'));
    if (!form.attending) return setError(t('errAttend'));
    setStatus('sending');
    try { await sendRsvp(form); setStatus('done'); }
    catch (err) { setError(err.message); setStatus('idle'); }
  };

  return (
    <section className="section rsvp" id="rsvp">
      <div className="container narrow">
        <div className="section__icon reveal">{mail}</div>
        <h2 className="script section__title reveal">{t('rsvp')}</h2>
        <Ornament className="reveal" />

        {status === 'done' ? (
          <div className="rsvp__done">
            <p className="script rsvp__thanks">{t('thanks')}</p>
            <p>{form.attending === 'yes' ? t('thanksYes') : t('thanksNo')}</p>
          </div>
        ) : (
          <form className="form reveal" onSubmit={submit} noValidate>
            <p className="lead">{t('rsvpLead')}</p>
            <label className="field">
              <span>{t('yourName')} <b aria-hidden="true">*</b></span>
              <input value={form.name} onChange={set('name')} placeholder={t('namePlaceholder')} autoComplete="name" maxLength={100} required />
            </label>
            <label className="field">
              <span>{t('email')}</span>
              <input type="email" value={form.email} onChange={set('email')} placeholder={t('emailPlaceholder')} autoComplete="email" maxLength={120} />
            </label>
            <label className="field">
              <span>{t('phone')}</span>
              <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={20} />
            </label>
            <fieldset className="field choice">
              <legend>{t('attending')} <b aria-hidden="true">*</b></legend>
              <div className="choice__row">
                {['yes', 'no'].map((v) => (
                  <label key={v} className={`choice__opt ${form.attending === v ? 'is-on' : ''}`}>
                    <input type="radio" name="attending" value={v} checked={form.attending === v} onChange={set('attending')} required />
                    <span>{t(v)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {form.attending === 'yes' && (
              <label className="field">
                <span>{t('guests')}</span>
                <input type="number" min="1" max="20" value={form.guests} onChange={set('guests')} />
              </label>
            )}
            <label className="field">
              <span>{t('message')}</span>
              <textarea rows="3" value={form.message} onChange={set('message')} placeholder={t('messagePlaceholder')} maxLength={500} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn--wide" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? t('sending') : t('send')}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
