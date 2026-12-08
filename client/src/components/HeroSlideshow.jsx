import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const SLIDES = [
  {
    src: '/image_e93880.jpg',
    alt: 'ZENITH structured heavyweight set editorial view',
    eyebrow: 'ZENITH | OFFICIAL STORE',
    title: 'HEAVYWEIGHT FORMS',
    subtitle: 'Structured cotton fleece, clean silhouettes, and limited seasonal drops.',
  },
  {
    src: '/image_e991f7.jpg',
    alt: 'ZENITH seasonal graphic sweatshirt drop',
    eyebrow: 'NEW SEASON DROP',
    title: 'BUILT FOR EVERYDAY',
    subtitle: 'Heavyweight fabrics designed to hold shape across every movement.',
  },
  {
    src: '/image_ea15db.jpg',
    alt: 'ZENITH textured knitwear piece',
    eyebrow: 'LIMITED QUANTITIES',
    title: 'QUIET PRECISION',
    subtitle: 'Refined cuts and grounded tones crafted for lasting wear.',
  },
];

export const HeroSlideshow = () => {
  const { language, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const isArabic = language === 'ar';

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = SLIDES[activeIndex] || SLIDES[0];

  return (
    <section
      aria-label={t('Featured collection showcase')}
      className="w-full px-3 pt-2 sm:px-6 lg:px-8"
    >
      <div className="relative mx-auto flex min-h-[68vh] w-full max-w-7xl items-end overflow-hidden rounded-2xl bg-[#EAE4D9] text-[#F5F1EA] shadow-sm sm:min-h-[76vh]">
        {SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={isActive ? t(slide.alt) : ''}
              aria-hidden={!isActive}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain object-center transition-all duration-1000 ease-out ${
                isActive
                  ? 'scale-100 opacity-100'
                  : 'pointer-events-none scale-105 opacity-0'
              }`}
            />
          );
        })}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141413]/90 via-[#141413]/40 to-[#141413]/15" />

        <div className="relative z-10 flex w-full flex-col justify-end gap-6 px-4 pb-8 pt-20 sm:px-8 sm:pb-12">
          <div className="max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F5F1EA]/80 sm:text-xs">
              {t(currentSlide.eyebrow)}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#F5F1EA] sm:text-5xl">
              {t(currentSlide.title)}
            </h1>
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              className="mt-3 max-w-xl text-xs leading-6 text-[#F5F1EA]/90 sm:text-sm"
            >
              {t(currentSlide.subtitle)}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex min-h-11 items-center justify-center bg-[#F5F1EA] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#141413] transition hover:bg-[#E3DDD2]"
              >
                {t('Shop All')}
              </a>
              <a
                href="#customer-reviews"
                className="inline-flex min-h-11 items-center justify-center border border-[#F5F1EA]/40 bg-[#141413]/50 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5F1EA] backdrop-blur-sm transition hover:border-[#F5F1EA] hover:bg-[#F5F1EA]/15"
              >
                {t('Reviews')}
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#F5F1EA]/15 pt-4">
            <div className="flex items-center gap-2" role="tablist" aria-label={t('Slideshow navigation')}>
              {SLIDES.map((slide, index) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={t('Show slide {{number}}', { number: index + 1 })}
                    onClick={() => setActiveIndex(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active ? 'w-8 bg-[#F5F1EA]' : 'w-2.5 bg-[#F5F1EA]/40 hover:bg-[#F5F1EA]/70'
                    }`}
                  />
                );
              })}
            </div>

            <span dir="ltr" className="text-[10px] font-medium tracking-[0.22em] text-[#F5F1EA]/75">
              0{activeIndex + 1} / 0{SLIDES.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};ـ