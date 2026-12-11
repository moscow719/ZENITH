import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      dir="ltr"
      role="group"
      aria-label={t('Language')}
      className={`language-switcher inline-flex shrink-0 items-center rounded-full border border-[#141413]/35 bg-[#141413] p-0.5 text-[9px] font-bold leading-none shadow-sm ${className}`}
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        aria-label={t('English')}
        className={`min-h-11 min-w-11 rounded-full px-2.5 transition ${language === 'en' ? 'bg-[#F5F1EA] text-[#141413]' : 'text-white hover:bg-white/15'}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('ar')}
        aria-pressed={language === 'ar'}
        aria-label={t('Arabic')}
        className={`min-h-11 min-w-11 rounded-full px-2.5 text-[10px] transition ${language === 'ar' ? 'bg-[#F5F1EA] text-[#141413]' : 'text-white hover:bg-white/15'}`}
      >
        عربي
      </button>
    </div>
  );
}
