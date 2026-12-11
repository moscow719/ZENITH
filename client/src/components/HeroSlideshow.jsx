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
  const [reducedMotion, setReducedMotion] = useState(false);
  const isArabic = language === 'ar';

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mediaQuery) return undefined;

    const updateMotion = () => setReducedMotion(mediaQuery.matches);
    updateMotion();

    mediaQuery.addEventListener?.('change', updateMotion);
    return () => mediaQuery.removeEventListener?.('change', updateMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const currentSlide = SLIDES[activeIndex] || SLIDES[0];
  const transitionClass = reducedMotion ? 'duration-150' : 'duration-1000 ease-out';

  return (
    <section
      aria-label={t('Featured collection showcase')}
      className="w-full px-3 pt-2 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid min-h-0 w-full max-w-7xl grid-cols-1 overflow-hidden rounded-2xl bg-[var(--zenith-ink)] text-[var(--zenith-bg)] shadow-[var(--shadow-md)] lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative aspect-[4/3] min-h-[240px] overflow-hidden bg-[var(--zenith-surface)] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[620px]">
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
                className={`absolute inset-0 h-full w-full object-cover object-top transition-all ${transitionClass} ${
                  isActive
                    ? 'scale-100 opacity-100'
                    : 'pointer-events-none scale-105 opacity-0'
                }`}
              />
            );
          })}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141413]/45 via-transparent to-[#141413]/10"
          />
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-8 bg-gradient-to-br from-[var(--zenith-ink)] via-[#242320] to-[#141413] px-5 py-7 sm:px-8 sm:py-9 lg:justify-center lg:px-10 lg:py-12 xl:px-14">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--zenith-bg)]/85 sm:text-xs">
              {t(currentSlide.eyebrow)}
            </p>
            <h1
              style={{ fontSize: 'var(--text-hero-title)', lineHeight: 1.06 }}
              className="atelier-serif mt-2 break-words text-balance font-semibold tracking-tight text-[var(--zenith-bg)]"
            >
              {t(currentSlide.title)}
            </h1>
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              className="mt-3 max-w-xl text-base leading-relaxed text-[var(--zenith-bg)]/90"
            >
              {t(currentSlide.subtitle)}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex min-h-11 min-w-32 items-center justify-center bg-[var(--zenith-bg)] px-5 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.12em] text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-surface)]"
              >
                {t('Shop All')}
              </a>
              <a
                href="#customer-reviews"
                className="inline-flex min-h-11 min-w-32 items-center justify-center border border-[var(--zenith-bg)]/45 bg-[#141413]/55 px-5 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.12em] text-[var(--zenith-bg)] backdrop-blur-sm transition hover:border-[var(--zenith-bg)] hover:bg-[var(--zenith-bg)]/15"
              >
                {t('Reviews')}
              </a>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--zenith-bg)]/20 pt-3">
            <div className="flex items-center gap-1" role="tablist" aria-label={t('Slideshow navigation')}>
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
                    className="flex h-11 w-11 items-center justify-center rounded-full"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-1.5 rounded-full transition-all ${reducedMotion ? 'duration-150' : 'duration-300'} ${
                        active ? 'w-8 bg-[var(--zenith-bg)]' : 'w-2.5 bg-[var(--zenith-bg)]/45 hover:bg-[var(--zenith-bg)]/75'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <span
              dir="ltr"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-xs font-semibold tracking-[0.18em] text-[var(--zenith-bg)]/85"
            >
              0{activeIndex + 1} / 0{SLIDES.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};