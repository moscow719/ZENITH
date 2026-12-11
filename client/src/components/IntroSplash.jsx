import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const INTRO_STORAGE_KEY = 'atelier_intro_seen';

export const IntroSplash = () => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) return;

    setVisible(true);

    const timer = window.setTimeout(() => {
      setLeaving(true);
      try {
        sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return undefined;
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 950);
    return () => window.clearTimeout(hideTimer);
  }, [leaving]);

  useEffect(() => {
    if (!visible) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  const handleSkip = () => {
    setLeaving(true);
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: leaving ? 'transparent' : '#141413',
        color: '#F5F1EA',
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        overflow: 'hidden',
        pointerEvents: leaving ? 'none' : 'auto',
      }}
    >
      <style>{`
        @keyframes zenithTravel {
          0% { offset-distance: 0%; opacity: 0; }
          8% { opacity: 1; }
          80% { offset-distance: 100%; opacity: 1; }
          100% { offset-distance: 100%; opacity: 0; }
        }
        @keyframes zenithHorizon {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes zenithArcDraw {
          to { stroke-dashoffset: 0; }
        }
        @keyframes zenithLetterUp {
          from { opacity: 0; transform: translateY(40px); filter: blur(6px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes zenithFadeIn {
          to { opacity: 1; }
        }
        @keyframes zenithGlowPulse {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.9; }
        }
        @keyframes zenithCurtainUp {
          from { transform: translateY(0); }
          to { transform: translateY(-100%); }
        }
        @keyframes zenithProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .zenith-letters span {
          display: inline-block;
          opacity: 0;
          animation: zenithLetterUp 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
        }
        .zenith-skip {
          position: absolute;
          top: 24px;
          inset-inline-end: 28px;
          background: none;
          border: 0;
          color: #5C5852;
          font-size: 12px;
          letter-spacing: 0.14em;
          cursor: pointer;
          padding: 8px;
          z-index: 5;
        }
        .zenith-skip:hover {
          color: #F5F1EA;
        }
        .zenith-progress {
          position: absolute;
          inset-inline-start: 0;
          bottom: 0;
          height: 2px;
          width: 100%;
          background: #A89F90;
          transform-origin: left;
          animation: zenithProgress 5s linear forwards;
          z-index: 5;
        }
        .zenith-curtain {
          position: fixed;
          inset: 0;
          background: #F5F1EA;
          z-index: 10000;
          transform: translateY(100%);
          pointer-events: none;
        }
        .zenith-curtain.go {
          animation: zenithCurtainUp 0.9s cubic-bezier(0.7, 0, 0.2, 1) forwards;
        }
        html[dir='rtl'] .zenith-progress {
          transform-origin: right;
        }
        .zenith-hidden {
          display: none !important;
        }
      `}</style>

      <div
        className={leaving ? 'zenith-hidden' : ''}
        style={{ position: 'absolute', inset: 0 }}
      >
        <svg
          viewBox="0 0 600 520"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <line
            x1="60"
            y1="400"
            x2="540"
            y2="400"
            stroke="#4B4D50"
            strokeWidth="1"
            style={{
              transformOrigin: '300px 400px',
              animation: 'zenithHorizon 1.2s ease 0.1s both',
            }}
          />
          <path
            d="M60 400 Q300 -80 540 400"
            fill="none"
            stroke="#3A3935"
            strokeWidth="1"
            strokeDasharray="900"
            strokeDashoffset="900"
            style={{
              animation: 'zenithArcDraw 1.6s cubic-bezier(0.6, 0, 0.2, 1) 0.4s forwards',
            }}
          />
          <circle
            r="7"
            fill="#DDD4C3"
            style={{
              offsetPath: "path('M60 400 Q300 -80 540 400')",
              animation: 'zenithTravel 3s cubic-bezier(0.45, 0, 0.3, 1) 1s infinite',
            }}
          />
          <circle
            cx="300"
            cy="136"
            r="26"
            fill="#DDD4C3"
            style={{
              opacity: 0.35,
              animation: 'zenithGlowPulse 2.4s ease-in-out 2.8s infinite',
            }}
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            insetInline: 0,
            top: '28%',
            textAlign: 'center',
            paddingInline: '16px',
          }}
        >
          <div
            className="zenith-letters"
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 'clamp(44px, 8vw, 76px)',
              letterSpacing: '0.32em',
              marginRight: '-0.32em',
              lineHeight: 1,
            }}
          >
            <span style={{ animationDelay: '2.2s' }}>Z</span>
            <span style={{ animationDelay: '2.3s' }}>E</span>
            <span style={{ animationDelay: '2.4s' }}>N</span>
            <span style={{ animationDelay: '2.5s' }}>I</span>
            <span style={{ animationDelay: '2.6s' }}>T</span>
            <span style={{ animationDelay: '2.7s' }}>H</span>
          </div>
          <div
            style={{
              marginTop: '22px',
              fontSize: '12px',
              letterSpacing: '0.3em',
              color: '#A89F90',
              opacity: 0,
              animation: 'zenithFadeIn 1s ease 3.2s forwards',
            }}
          >
            {t('ZENITH | Official Store')}
          </div>
          <div
            style={{
              marginTop: '12px',
              fontSize: '14px',
              color: '#B9B3A8',
              opacity: 0,
              animation: 'zenithFadeIn 1s ease 3.6s forwards',
            }}
          >
            {t('Heavyweight form. Quiet fabric.')}
          </div>
        </div>

        <button type="button" className="zenith-skip" onClick={handleSkip}>
          {t('Skip')}
        </button>
        <div className={leaving ? 'zenith-progress zenith-hidden' : 'zenith-progress'} />
      </div>

      <div className={leaving ? 'zenith-curtain go' : 'zenith-curtain'} />
    </div>
  );
};

export default IntroSplash;