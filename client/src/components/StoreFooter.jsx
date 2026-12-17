import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export const StoreFooter = () => {
  const { t } = useLanguage();
  const { openOrderTracking } = useStore();

  return (
    <footer
      id="about"
      className="mt-16 bg-[#E6E7E8] px-4 pt-12 pb-10 text-center text-black"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3">
        <p className="text-[10px] font-medium tracking-[0.12em] text-black/80">
          © 2026, {t('ZENITH')}
        </p>

        <nav
          aria-label={t('Footer navigation')}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] tracking-[0.06em] text-black/55"
        >
          <a href="#catalog" className="transition hover:text-black">
            {t('Shop All')}
          </a>
          <button
            type="button"
            onClick={() => openOrderTracking()}
            className="transition hover:text-black"
          >
            {t('Track Order')}
          </button>
          <a href="#about" className="transition hover:text-black">
            {t('Shipping Info')}
          </a>
          <a href="#about" className="transition hover:text-black">
            {t('Exchange & Return Policy')}
          </a>
          <a href="#about" className="transition hover:text-black">
            {t('Privacy Policy')}
          </a>
          <a href="#about" className="transition hover:text-black">
            {t('Terms of Service')}
          </a>
          <a href="tel:+201067546590" dir="ltr" className="transition hover:text-black">
            +20 106 754 6590
          </a>
        </nav>
      </div>
    </footer>
  );
};