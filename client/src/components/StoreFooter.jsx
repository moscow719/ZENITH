import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

const LOCAL_PAYMENT_METHODS = [
  { key: 'vodafone-cash', labelKey: 'Vodafone Cash' },
  { key: 'instapay', labelKey: 'InstaPay' },
  { key: 'cod', labelKey: 'Cash on Delivery (COD)' },
];

export const StoreFooter = () => {
  const { t } = useLanguage();
  const { showToast, openOrderTracking } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      showToast(t('Please enter a valid email address'));
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setEmail('');
      setSubmitting(false);
      showToast(t('Subscribed to ZENITH updates'));
    }, 250);
  };

  return (
    <footer
      id="about"
      className="mt-12 border-t border-[#141413]/15 bg-[#EDE7DC] text-[#141413]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <p className="font-serif text-xl italic tracking-[0.14em] text-[#141413]">
              {t('ZENITH')}
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[#5C5852]">
              {t('Structured heavyweight apparel crafted for everyday permanence, with local fulfillment across Egypt.')}
            </p>

            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6D28D9]">
                {t('Direct Support')}
              </p>
              <a
                href="tel:+201067546590"
                dir="ltr"
                className="mt-1 inline-flex min-h-10 items-center text-sm font-medium text-[#141413] transition hover:text-[#6D28D9]"
              >
                +20 106 754 6590
              </a>
            </div>

            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6D28D9]">
                {t('Payment Methods')}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {LOCAL_PAYMENT_METHODS.map((method) => (
                  <span
                    key={method.key}
                    className="rounded-full border border-[#141413]/15 bg-[#F5F1EA] px-3 py-1 text-[11px] font-medium text-[#141413]"
                  >
                    {t(method.labelKey)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
              {t('Shop')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-[#4E4B45]">
              <li>
                <a href="#rack-3d" className="transition hover:text-[#141413]">
                  {t('Rack')}
                </a>
              </li>
              <li>
                <a href="#catalog" className="transition hover:text-[#141413]">
                  {t('Shop All')}
                </a>
              </li>
              <li>
                <a href="#catalog" className="transition hover:text-[#141413]">
                  {t('Lookbook')}
                </a>
              </li>
              <li>
                <a href="#customer-reviews" className="transition hover:text-[#141413]">
                  {t('Customer Reviews')}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">
              {t('Customer Care')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-[#4E4B45]">
              <li>
                <button
                  type="button"
                  onClick={() => openOrderTracking()}
                  className="transition hover:text-[#141413]"
                >
                  {t('Track Order')}
                </button>
              </li>
              <li>
                <a href="tel:+201067546590" className="transition hover:text-[#141413]">
                  {t('Call Support')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-[#141413]">
                  {t('Shipping Info')}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#B45309]">
              {t('Our Policy')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-[#4E4B45]">
              <li>
                <a href="#about" className="transition hover:text-[#141413]">
                  {t('Exchange & Return Policy')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-[#141413]">
                  {t('Privacy Policy')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-[#141413]">
                  {t('Terms of Service')}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#141413]">
              {t('Newsletter')}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#5C5852]">
              {t('Get early access to drops and seasonal restocks.')}
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mt-3 flex flex-col gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('Your email')}
                aria-label={t('Email for newsletter')}
                className="min-h-10 w-full rounded-xl border border-[#141413]/15 bg-[#F5F1EA] px-3 text-xs text-[#141413] outline-none focus:border-[#6D28D9]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="min-h-10 rounded-xl bg-[#141413] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5F1EA] transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting ? t('Joining...') : t('Subscribe')}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#141413]/12 pt-6 text-xs text-[var(--zenith-ink-muted)] sm:flex-row">
          <p className="uppercase tracking-[0.18em] text-[#141413]">{t('ZENITH')}</p>
          <p>{t('Structured heavyweight apparel made for everyday wear.')}</p>
        </div>
      </div>
    </footer>
  );
};