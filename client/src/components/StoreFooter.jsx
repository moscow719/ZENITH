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
      className="mt-16 border-t border-black/10 bg-[#E6E7E8] text-black"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Direct Support */}
          <div className="space-y-4 lg:col-span-4">
            <p className="text-base font-semibold italic tracking-[0.26em] text-black">
              {t('ZENITH')}
            </p>
            <p className="max-w-xs text-[11px] leading-relaxed text-black/65">
              {t('Structured heavyweight apparel crafted for everyday permanence, with local fulfillment across Egypt.')}
            </p>

            <div className="pt-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/50">
                {t('Direct Support')}
              </p>
              <a
                href="tel:+201067546590"
                dir="ltr"
                className="mt-1 inline-flex items-center text-xs font-medium tracking-[0.06em] text-black transition hover:opacity-60"
              >
                +20 106 754 6590
              </a>
            </div>

            <div className="pt-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/50">
                {t('Payment Methods')}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {LOCAL_PAYMENT_METHODS.map((method) => (
                  <span
                    key={method.key}
                    className="border border-black/15 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-black/80"
                  >
                    {t(method.labelKey)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
              {t('Shop')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-[11px] text-black/65">
              <li>
                <a href="#catalog" className="transition hover:text-black">
                  {t('Shop All')}
                </a>
              </li>
              <li>
                <a href="#catalog" className="transition hover:text-black">
                  {t('Lookbook')}
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
              {t('Customer Care')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-[11px] text-black/65">
              <li>
                <button
                  type="button"
                  onClick={() => openOrderTracking()}
                  className="transition hover:text-black"
                >
                  {t('Track Order')}
                </button>
              </li>
              <li>
                <a href="tel:+201067546590" className="transition hover:text-black">
                  {t('Call Support')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-black">
                  {t('Shipping Info')}
                </a>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
              {t('Our Policy')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-[11px] text-black/65">
              <li>
                <a href="#about" className="transition hover:text-black">
                  {t('Exchange & Return Policy')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-black">
                  {t('Privacy Policy')}
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-black">
                  {t('Terms of Service')}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
              {t('Newsletter')}
            </h2>
            <p className="mt-3 text-[11px] leading-relaxed text-black/65">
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
                className="min-h-9 w-full border-b border-black/30 bg-transparent px-1 text-[11px] text-black placeholder:text-black/40 outline-none transition focus:border-black"
              />
              <button
                type="submit"
                disabled={submitting}
                className="mt-1 min-h-9 border border-black bg-black px-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-transparent hover:text-black disabled:opacity-50"
              >
                {submitting ? t('Joining...') : t('Subscribe')}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-black/10 pt-6 text-[10px] uppercase tracking-[0.18em] text-black/50 sm:flex-row">
          <p className="text-black">{t('ZENITH')}</p>
          <p>{t('Structured heavyweight apparel made for everyday wear.')}</p>
        </div>
      </div>
    </footer>
  );
};