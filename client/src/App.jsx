import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { useLanguage } from './context/LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import {
  DEFAULT_OG_IMAGE,
  formatPageTitle,
  getSiteMeta,
  truncateDescription,
} from './seo/siteMeta';

const Rack3DSection = lazy(() =>
  import('./features/rack3d/Rack3DSection').then((module) => ({ default: module.Rack3DSection }))
);
const CatalogSection = lazy(() =>
  import('./features/catalog/CatalogSection').then((module) => ({ default: module.CatalogSection }))
);
const CustomerReviewsSection = lazy(() =>
  import('./features/reviews/CustomerReviewsSection').then((module) => ({
    default: module.CustomerReviewsSection,
  }))
);
const CartCheckoutDrawer = lazy(() =>
  import('./features/cart/CartCheckoutDrawer').then((module) => ({ default: module.CartCheckoutDrawer }))
);
const ProductDetailsView = lazy(() => import('./features/products/ProductDetailsView'));
const OrderTrackingView = lazy(() => import('./features/orders/OrderTrackingView'));
const AdminApp = lazy(() => import('./features/admin/AdminApp'));

const StoreSectionFallback = ({ label, className }) => (
  <section className={`flex items-center justify-center bg-[#F5F1EA] text-[#6E6A63] ${className}`}>
    <span className="animate-pulse text-[10px] uppercase tracking-[0.24em]">{label}</span>
  </section>
);

const OverlayFallback = ({ label }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#F5F1EA] text-[#141413]">
    <span className="animate-pulse text-[10px] uppercase tracking-[0.24em]">{label}</span>
  </div>
);

const AdminFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-xs uppercase tracking-[0.2em] text-zinc-300">
    Loading Atelier Admin
  </div>
);

const AtelierIntro = ({ exiting, onEnter, onExitComplete, t, language }) => {
  useEffect(() => {
    if (!exiting) return undefined;
    const exitTimer = window.setTimeout(onExitComplete, 900);
    return () => window.clearTimeout(exitTimer);
  }, [exiting, onExitComplete]);

  return (
    <div
      className={`atelier-intro fixed inset-0 z-[100] flex min-h-svh items-center justify-center px-6 ${
        exiting ? 'atelier-intro--exiting pointer-events-none' : ''
      }`}
      aria-hidden={exiting}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && exiting) onExitComplete();
      }}
    >
      <div className="atelier-intro__frame relative flex w-full max-w-5xl flex-col items-center justify-center border border-[#141413]/10 px-6 py-24 text-center sm:min-h-[70vh] sm:px-12">
        <span className="atelier-intro__eyebrow mb-8 text-[9px] font-medium uppercase tracking-[0.34em] text-[#77736C] sm:text-[10px]">
          {t('A considered collection')}
        </span>
        <h1 className="atelier-intro__title flex flex-col items-center text-[#141413]">
          {language === 'ar' ? <span>أتيليه ووردروب</span> : <><span>ATELIER</span><span>WARDROBE</span></>}
        </h1>
        <p className="atelier-intro__subtitle mt-7 max-w-sm text-[10px] leading-6 tracking-[0.13em] text-[#6E6A63] sm:text-xs">
          {t('Form, fabric, and the quiet art of getting dressed.')}
        </p>
        <button
          type="button"
          onClick={onEnter}
          className="atelier-intro__enter mt-12 inline-flex min-h-11 items-center gap-4 border-b border-[#141413]/35 px-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#141413] transition-colors hover:border-[#141413] hover:text-[#6E6A63] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413]"
        >
          {t('Enter Atelier')}
          <span aria-hidden="true" className={`rtl-mirror text-sm ${language === 'ar' ? 'inline-block' : ''}`}>→</span>
        </button>
        <span className="atelier-intro__edition absolute bottom-5 text-[8px] uppercase tracking-[0.25em] text-[#77736C]/75">
          {t('Atelier Wardrobe · Studio collection')}
        </span>
      </div>
    </div>
  );
};

function isAdminPath() {
  const path = window.location.pathname || '';
  const hash = window.location.hash || '';
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#admin' ||
    hash.startsWith('#/admin')
  );
}

const useStorefrontMeta = ({ language, productDetails, orderTrackingSession, productText, formatPrice }) => {
  const meta = useMemo(() => {
    const site = getSiteMeta(language);
    const base = { siteName: site.siteName, locale: site.locale };

    if (productDetails) {
      const productTitle = productText(productDetails, 'title') || site.siteName;
      const category = productText(productDetails, 'categoryName');
      const summary = productText(productDetails, 'description') ||
        [productTitle, category, formatPrice(productDetails.price)].filter(Boolean).join(' — ');
      return {
        ...base,
        title: formatPageTitle(productTitle, site.siteName),
        description: truncateDescription(summary),
        image: productDetails.images?.front || DEFAULT_OG_IMAGE,
        type: 'product',
      };
    }

    if (orderTrackingSession) {
      return {
        ...base,
        title: formatPageTitle(site.trackingTitle, site.siteName),
        description: site.trackingDescription,
        image: DEFAULT_OG_IMAGE,
      };
    }

    return {
      ...base,
      title: site.homeTitle,
      description: site.homeDescription,
      image: DEFAULT_OG_IMAGE,
    };
  }, [language, productDetails, orderTrackingSession, productText, formatPrice]);

  useDocumentMeta(meta);
};

const StorefrontContent = () => {
  const { language, t, productText, colorName, formatPrice } = useLanguage();
  const {
    cart,
    toast,
    bagToast,
    dismissBagToast,
    openOrderTracking,
    productDetails,
    orderTrackingSession,
  } = useStore();
  const [bagOpen, setBagOpen] = useState(false);
  const [bagInitialStep, setBagInitialStep] = useState('bag');
  const [rackRequested, setRackRequested] = useState(false);
  const [rackReady, setRackReady] = useState(false);
  const [introRevealComplete, setIntroRevealComplete] = useState(false);
  const [introPhase, setIntroPhase] = useState('visible');
  const closeBag = useCallback(() => setBagOpen(false), []);
  const dismissIntro = useCallback(() => {
    setIntroPhase((phase) => (phase === 'visible' ? 'exiting' : phase));
  }, []);
  const enterAtelier = useCallback(() => {
    setRackRequested(true);
    dismissIntro();
  }, [dismissIntro]);
  const finishIntro = useCallback(() => setIntroPhase('done'), []);
  const markRackReady = useCallback(() => setRackReady(true), []);
  useStorefrontMeta({ language, productDetails, orderTrackingSession, productText, formatPrice });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const minimumDisplayMs = prefersReducedMotion ? 800 : 3800;
    const revealTimer = window.setTimeout(
      () => {
        setIntroRevealComplete(true);
        setRackRequested(true);
      },
      minimumDisplayMs
    );
    return () => window.clearTimeout(revealTimer);
  }, []);

  useEffect(() => {
    if (introPhase !== 'visible') return undefined;
    const failsafeTimer = window.setTimeout(dismissIntro, 9500);
    return () => window.clearTimeout(failsafeTimer);
  }, [dismissIntro, introPhase]);

  useEffect(() => {
    if (rackReady && introRevealComplete) dismissIntro();
  }, [dismissIntro, introRevealComplete, rackReady]);

  const totalBagItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const openBag = (step = 'bag') => {
    setBagInitialStep(step);
    setBagOpen(true);
    dismissBagToast();
  };

  return (
    <div className="flex min-h-screen min-w-0 max-w-full flex-col overflow-x-hidden bg-[#F5F1EA] text-[#141413]">
      <header className="rack-header pointer-events-none fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex h-16 min-w-0 max-w-7xl items-center justify-between gap-1 px-3 sm:h-20 sm:gap-2 sm:px-6 lg:px-8">
          <a
            href="#rack-3d"
            className="atelier-brand pointer-events-auto min-w-0 shrink text-[13px] italic tracking-[0.1em] sm:text-lg sm:tracking-[0.18em]"
          >
            <span className="block truncate">
              <span className="atelier-brand__long">ATELIER <span className="atelier-brand__word">WARDROBE</span></span>
              <span className="atelier-brand__short hidden">AW</span>
            </span>
          </a>

          <nav
            aria-label={t('Main navigation')}
            className="rack-navigation pointer-events-auto flex min-w-0 shrink items-center gap-0.5 rounded-full border border-[#141413]/10 bg-[#F5F1EA]/90 px-1 py-1 text-[9px] font-semibold tracking-wide text-[#141413]/80 shadow-sm backdrop-blur-md sm:gap-1.5 sm:px-3 sm:text-[11px] sm:tracking-wider"
          >
            <a
              href="#rack-3d"
              className="whitespace-nowrap rounded-full px-2 py-2 transition hover:bg-white hover:text-[#141413] sm:px-3.5"
            >
              {t('Rack')}
            </a>
            <a
              href="#catalog"
              className="whitespace-nowrap rounded-full px-2 py-2 transition hover:bg-white hover:text-[#141413] sm:px-3.5"
            >
              {t('Shop All')}
            </a>
            <a
              href="#catalog"
              className="hidden rounded-full px-3.5 py-2 transition hover:bg-white hover:text-[#141413] md:inline-flex"
            >
              {t('Lookbook')}
            </a>
            <a
              href="#about"
              className="hidden rounded-full px-3.5 py-2 transition hover:bg-white hover:text-[#141413] md:inline-flex"
            >
              {t('About')}
            </a>
          </nav>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              className="track-order-control flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full border border-[#141413]/15 bg-[#F5F1EA]/90 px-2 py-2 text-[10px] font-semibold tracking-wide text-[#141413] shadow-sm backdrop-blur-md transition hover:bg-[#141413] hover:text-[#F5F1EA] sm:gap-2 sm:px-3.5 sm:text-xs"
              title={t('Track Order')}
              aria-label={t('Track an order')}
              onClick={() => {
                dismissBagToast();
                openOrderTracking();
              }}
            >
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v10H3zM14 10h4l3 3v4h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
              </svg>
              <span className="hidden sm:inline">{t('Track Order')}</span>
            </button>
            <button
              type="button"
              className="bag-control flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#141413]/15 bg-[#F5F1EA]/90 px-2.5 py-2 text-[10px] font-semibold tracking-wide text-[#141413] shadow-sm backdrop-blur-md transition hover:bg-[#141413] hover:text-[#F5F1EA] sm:gap-2.5 sm:px-4 sm:text-xs"
              aria-label={t('Open bag, {{count}} items', { count: totalBagItems })}
              onClick={() => openBag('bag')}
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
              <span className="bag-label">{t('Bag')}</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141413] px-1 text-[10px] font-bold text-[#F5F1EA]">
                {totalBagItems}
              </span>
            </button>
            <LanguageSwitcher className="pointer-events-auto" />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div id="rack-3d">
          <Suspense fallback={<StoreSectionFallback label={t('Preparing the atelier')} className="min-h-[75vh]" />}>
            {rackRequested ? (
              <Rack3DSection onReady={markRackReady} />
            ) : (
              <StoreSectionFallback label={t('Preparing the atelier')} className="min-h-[75vh]" />
            )}
          </Suspense>
        </div>
        <Suspense fallback={<StoreSectionFallback label={t('Loading the collection')} className="min-h-[35vh]" />}>
          <CatalogSection />
        </Suspense>
        <Suspense fallback={<StoreSectionFallback label={t('Loading reviews')} className="min-h-[28vh]" />}>
          <CustomerReviewsSection />
        </Suspense>
      </main>

      <footer
        id="about"
        className="mt-12 border-t border-[#141413]/15 bg-[#EDE7DC] px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6A63]">
          <p className="uppercase tracking-[0.18em] text-[#141413]">ATELIER WARDROBE</p>
          <p>{t('Structured Heavyweight Apparel — MERN Stack Edition')}</p>
        </div>
      </footer>

      {bagOpen && (
        <Suspense fallback={<OverlayFallback label={t('Opening your bag')} />}>
          <CartCheckoutDrawer
            isOpen={bagOpen}
            initialStep={bagInitialStep}
            onClose={closeBag}
          />
        </Suspense>
      )}
      {productDetails && (
        <Suspense fallback={<OverlayFallback label={t('Loading product details')} />}>
          <ProductDetailsView />
        </Suspense>
      )}
      {orderTrackingSession && (
        <Suspense fallback={<OverlayFallback label={t('Loading order tracking')} />}>
          <OrderTrackingView />
        </Suspense>
      )}

      {introPhase !== 'done' && (
        <AtelierIntro
          exiting={introPhase === 'exiting'}
          onEnter={enterAtelier}
          onExitComplete={finishIntro}
          t={t}
          language={language}
        />
      )}

      {bagToast && !bagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 border border-[#141413]/15 bg-[#F5F1EA] p-3 text-[#141413] shadow-[0_20px_60px_rgba(20,20,19,0.22)] sm:bottom-6 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <img
              src={bagToast.image}
              alt=""
              loading="eager"
              decoding="async"
              width="64"
              height="80"
              className="h-20 w-16 shrink-0 bg-[#E3DDD2] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#6E6A63]">
                    {t('Added to your bag')}
                  </p>
                  <p className="mt-1 line-clamp-1 font-serif text-lg leading-tight">
                    {productText(bagToast, 'title')}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6E6A63]">
                    {t('Size')} <bdi dir="ltr">{bagToast.size}</bdi>
                    {bagToast.colorName ? ` · ${colorName(bagToast.colorName)}` : ''}
                    {bagToast.quantity > 1 ? ` · ${t('Qty')} ${bagToast.quantity}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissBagToast}
                  aria-label={t('Dismiss added to bag notice')}
                  className="flex h-7 w-7 shrink-0 items-center justify-center text-lg text-[#6E6A63] transition hover:text-[#141413]"
                >
                  ×
                </button>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openBag('bag')}
                  className="min-h-11 flex-1 border border-[#141413]/25 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] transition hover:bg-[#EDE7DC]"
                >
                  {t('View Bag')}
                </button>
                <button
                  type="button"
                  onClick={() => openBag('checkout')}
                  className="min-h-11 flex-1 bg-[#141413] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F5F1EA] transition hover:bg-[#343431]"
                >
                  {t('Checkout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 bg-[#141413] px-5 py-2.5 text-xs tracking-wider text-[#F5F1EA] shadow-lg">
          {t(toast.message)}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminPath);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  if (isAdminRoute) {
    return (
      <Suspense fallback={<AdminFallback />}>
        <AdminApp />
      </Suspense>
    );
  }

  return (
    <StoreProvider>
      <StorefrontContent />
    </StoreProvider>
  );
}