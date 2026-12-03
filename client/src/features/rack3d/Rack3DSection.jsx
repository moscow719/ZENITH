import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { HERO_SLIDES } from './heroSlides';

const SLIDE_INTERVAL_MS = 4500;

export const Rack3DSection = ({ onReady }) => {
  const { t } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);
  const [manualTick, setManualTick] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const readyCalledRef = useRef(false);

  useEffect(() => {
    if (readyCalledRef.current) return;
    readyCalledRef.current = true;
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mediaQuery) return undefined;

    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    mediaQuery.addListener?.(handleChange);
    return () => mediaQuery.removeListener?.(handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || HERO_SLIDES.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, manualTick]);

  const handleSelectSlide = (index) => {
    setActiveSlide(index);
    setManualTick((tick) => tick + 1);
  };

  const scrollToSection = (targetId) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const current = HERO_SLIDES[activeSlide] || HERO_SLIDES[0];

  return (
    <section
      aria-label={t('Animated editorial hero')}
      className="relative flex h-screen min-h-[640px] w-full items-center justify-center overflow-hidden bg-[#0B0B0D] text-[#F5F1EA]"
      style={{ height: '100svh' }}
    >
      <style>{`
        @keyframes zenithPhotoMotion {
          0% {
            transform: scale(1.03) translate3d(-1.5%, -1%, 0);
          }
          50% {
            transform: scale(1.11) translate3d(1.5%, 1%, 0);
          }
          100% {
            transform: scale(1.03) translate3d(-1.5%, -1%, 0);
          }
        }
        .zenith-slide-motion {
          animation: zenithPhotoMotion 11s ease-in-out infinite;
          will-change: transform, opacity;
        }
      `}</style>

      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeSlide;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={slide.image}
              alt={isActive ? t(slide.altKey) : ''}
              loading={index === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover object-center ${
                prefersReducedMotion ? '' : 'zenith-slide-motion'
              }`}
              style={
                prefersReducedMotion
                  ? { transform: 'scale(1.03)' }
                  : { animationDelay: `${-(index * 2.5)}s` }
              }
            />
          </div>
        );
      })}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/80"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5F1EA] backdrop-blur-md">
          {t(current.badgeKey)}
        </span>

        <h1 className="atelier-serif mt-5 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-6xl md:text-7xl">
          {t(current.titleKey)}
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#E5E0D8]/85 sm:text-base">
          {t(current.subtitleKey)}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => scrollToSection(current.primaryTargetId)}
            className="min-h-12 rounded-xl bg-[#6D28D9] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-lg shadow-purple-950/50 transition hover:bg-[#5B21B6]"
          >
            {t(current.primaryCtaKey)}
          </button>

          <button
            type="button"
            onClick={() => scrollToSection(current.secondaryTargetId)}
            className="min-h-12 rounded-xl border border-white/30 bg-black/35 px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10"
          >
            {t(current.secondaryCtaKey)}
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleSelectSlide(index)}
              aria-label={t('Slide {{n}}', { n: index + 1 })}
              aria-pressed={activeSlide === index}
              className={`h-2 rounded-full transition-all ${
                activeSlide === index
                  ? 'w-7 bg-white'
                  : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToSection('catalog')}
        className="absolute bottom-5 z-10 flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/70 transition hover:text-white"
      >
        <span>{t('Scroll to explore')}</span>
        <span aria-hidden="true" className="text-sm">⌄</span>
      </button>
    </section>
  );
};