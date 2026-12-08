import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const SESSION_KEY = 'atelier_intro_seen';
const INTRO_DURATION_MS = 5000;
const CURTAIN_MS = 900;

const introStyles = `
  @keyframes atelierDraw { to { stroke-dashoffset: 0; } }
  @keyframes atelierFadeIn { to { opacity: 1; } }
  @keyframes atelierWordIn {
    from { opacity: 0; letter-spacing: 0.6em; }
    to { opacity: 1; letter-spacing: 0.32em; }
  }
  @keyframes atelierCurtain { from { transform: translateY(0); } to { transform: translateY(-100%); } }
  @keyframes atelierProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @media (prefers-reduced-motion: reduce) {
    .atelier-intro * { animation-duration: 0.01ms !important; animation-delay: 0ms !important; }
  }
`;

const readSeen = () => {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
};

export const AtelierIntro = ({ onDone }) => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(() => !readSeen());
  const [leaving, setLeaving] = useState(false);

  const finish = () => {
    if (leaving) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // storage can be blocked; the intro just shows again next time
    }
    setLeaving(true);
    window.setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, CURTAIN_MS);
  };

  useEffect(() => {
    if (!visible) {
      onDone?.();
      return undefined;
    }
    const timer = window.setTimeout(finish, INTRO_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="atelier-intro fixed inset-0 z-[100] overflow-hidden bg-[#141413] text-[#F5F1EA]"
      role="dialog"
      aria-modal="true"
      aria-label={t('Welcome to Atelier Wardrobe')}
    >
      <style>{introStyles}</style>

      <div className="flex h-full flex-col items-center justify-center px-6">
        <svg viewBox="0 0 200 180" width="170" height="153" aria-hidden="true">
          <path
            d="M70 20 Q100 34 130 20 L172 42 L160 74 L146 68 L146 162 L54 162 L54 68 L40 74 L28 42 Z"
            fill="none"
            stroke="#F5F1EA"
            strokeWidth="1.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength="1200"
            strokeDasharray="1200"
            strokeDashoffset="1200"
            style={{ animation: 'atelierDraw 2.2s cubic-bezier(.6,0,.2,1) .2s forwards' }}
          />
          <path
            d="M84 22 Q100 40 116 22"
            fill="none"
            stroke="#F5F1EA"
            strokeWidth="1.2"
            strokeLinecap="round"
            pathLength="1200"
            strokeDasharray="1200"
            strokeDashoffset="1200"
            style={{ animation: 'atelierDraw 1s ease 1.4s forwards' }}
          />
        </svg>

        <div
          className="mt-9 text-[15px] font-medium opacity-0"
          style={{ animation: 'atelierWordIn 1s ease 2.3s forwards, atelierFadeIn .8s ease 2.3s forwards', letterSpacing: '0.6em' }}
        >
          {t('ATELIER WARDROBE')}
        </div>
        <div
          className="mt-3 text-[12px] tracking-[0.2em] text-[#77736C] opacity-0"
          style={{ animation: 'atelierFadeIn 1s ease 2.9s forwards' }}
        >
          {t('HEAVYWEIGHT · LIMITED RUNS')}
        </div>
      </div>

      <button
        type="button"
        onClick={finish}
        className="absolute right-6 top-6 z-10 min-h-11 px-3 text-[12px] tracking-[0.12em] text-[#77736C] transition hover:text-[#F5F1EA]"
      >
        {t('Skip')}
      </button>

      <div
        className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#77736C]"
        style={{ animation: `atelierProgress ${INTRO_DURATION_MS}ms linear forwards` }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 z-[5] bg-[#F5F1EA]"
        style={{
          transform: leaving ? undefined : 'translateY(100%)',
          animation: leaving ? `atelierCurtain ${CURTAIN_MS}ms cubic-bezier(.7,0,.2,1) forwards` : undefined,
        }}
        aria-hidden="true"
      />
    </div>
  );
};
