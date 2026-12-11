import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { useLanguage } from './context/LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';
import { StoreFooter } from './components/StoreFooter';
import { IntroSplash } from './components/IntroSplash';
import { HeroSlideshow } from './components/HeroSlideshow';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import {
  DEFAULT_OG_IMAGE,
  formatPageTitle,
  getSiteMeta,
  truncateDescription,
} from './seo/siteMeta';

const CatalogSection = lazy(() =>
  import('./features/catalog/CatalogSection').then((module) => ({ default: module.CatalogSection }))
);
const SeasonalShelfSection = lazy(() =>
  import('./features/catalog/SeasonalShelfSection').then((module) => ({
    default: module.SeasonalShelfSection,
  }))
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
  <section className={`flex items-center justify-center bg-[var(--zenith-bg)] text-[var(--zenith-ink-muted)] ${className}`}>
    <span className="animate-pulse text-[11px] uppercase tracking-[0.22em]">{label}</span>
  </section>
);

const OverlayFallback = ({ label }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--zenith-bg)] text-[var(--zenith-ink)]">
    <span className="animate-pulse text-[11px] uppercase tracking-[0.22em]">{label}</span>
  </div>
);

const AdminFallback = () => {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-xs uppercase tracking-[0.2em] text-zinc-300">
      {t('Loading ZENITH Admin')}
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeBag = useCallback(() => setBagOpen(false), []);
  useStorefrontMeta({ language, productDetails, orderTrackingSession, productText, formatPrice });

  const totalBagItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const openBag = (step = 'bag') => {
    setMobileMenuOpen(false);
    setBagInitialStep(step);
    setBagOpen(true);
    dismissBagToast();
  };

  return (
    <div className="flex min-h-screen min-w-0 max-w-full flex-col overflow-x-clip bg-[var(--zenith-bg)] text-[var(--zenith-ink)]">
      <IntroSplash />

      <header className="rack-header pointer-events-none fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-[var(--zenith-bg)] via-[var(--zenith-bg)]/90 to-transparent pb-3">
        <div className="mx-auto flex h-16 min-w-0 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:px-6 lg:px-8">
          <div className="pointer-events-auto flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={t('Toggle navigation menu')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 text-[var(--zenith-ink)] shadow-sm backdrop-blur-md transition hover:bg-[var(--zenith-surface-elevated)] md:hidden"
            >
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>

            <a
              href="#catalog"
              className="atelier-brand min-w-0 shrink rounded-full border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 px-3.5 py-2 text-sm font-semibold italic tracking-[0.14em] text-[var(--zenith-ink)] shadow-sm backdrop-blur-md sm:px-4 sm:text-base sm:tracking-[0.2em]"
            >
              <span className="block truncate">
                <span className="atelier-brand__long">{t('ZENITH')}</span>
                <span className="atelier-brand__short hidden">Z</span>
              </span>
            </a>
          </div>

          <nav
            aria-label={t('Main navigation')}
            className="rack-navigation pointer-events-auto hidden items-center gap-1 rounded-full border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 px-2.5 py-1 text-xs font-semibold tracking-wider text-[var(--zenith-ink)]/85 shadow-sm backdrop-blur-md md:flex"
          >
            <a
              href="#catalog"
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 transition hover:bg-[var(--zenith-surface-elevated)] hover:text-[var(--zenith-ink)]"
            >
              {t('Shop All')}
            </a>
            <a
              href="#catalog"
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 transition hover:bg-[var(--zenith-surface-elevated)] hover:text-[var(--zenith-ink)]"
            >
              {t('Lookbook')}
            </a>
            <a
              href="#about"
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 transition hover:bg-[var(--zenith-surface-elevated)] hover:text-[var(--zenith-ink)]"
            >
              {t('About')}
            </a>
          </nav>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="track-order-control hidden min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 px-3.5 text-xs font-semibold tracking-wide text-[var(--zenith-ink)] shadow-sm backdrop-blur-md transition hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)] md:inline-flex"
              title={t('Track Order')}
              aria-label={t('Track an order')}
              onClick={() => {
                dismissBagToast();
                openOrderTracking();
              }}
            >
              <svg aria-hidden="true" className="rtl-mirror h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v10H3zM14 10h4l3 3v4h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
              </svg>
              <span>{t('Track Order')}</span>
            </button>

            <button
              type="button"
              className="bag-control flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 px-3 text-xs font-semibold tracking-wide text-[var(--zenith-ink)] shadow-sm backdrop-blur-md transition hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)] sm:gap-2 sm:px-4"
              aria-label={t('Open bag, {{count}} items', { count: totalBagItems })}
              onClick={() => openBag('bag')}
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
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
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--zenith-ink)] px-1 text-[11px] font-bold text-[var(--zenith-bg)]">
                {totalBagItems}
              </span>
            </button>

            <LanguageSwitcher className="pointer-events-auto" />
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="pointer-events-auto mx-auto max-w-7xl px-3 pt-1 md:hidden">
            <div className="flex flex-col gap-1 rounded-2xl border border-[var(--zenith-border)] bg-[var(--zenith-bg)]/98 p-2 shadow-lg backdrop-blur-md">
              <a
                href="#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-surface)]"
              >
                {t('Shop All')}
              </a>
              <a
                href="#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-surface)]"
              >
                {t('Lookbook')}
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-surface)]"
              >
                {t('About')}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  dismissBagToast();
                  openOrderTracking();
                }}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-4 text-start text-sm font-semibold text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-surface)]"
              >
                <svg aria-hidden="true" className="rtl-mirror h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v10H3zM14 10h4l3 3v4h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                </svg>
                <span>{t('Track Order')}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 pt-16 sm:pt-20">
        <HeroSlideshow />
        <Suspense fallback={<StoreSectionFallback label={t('Loading the collection')} className="min-h-[35vh]" />}>
          <CatalogSection />
        </Suspense>
        <Suspense fallback={<StoreSectionFallback label={t('Loading the collection')} className="min-h-[28vh]" />}>
          <SeasonalShelfSection />
        </Suspense>
        <div id="customer-reviews">
          <Suspense fallback={<StoreSectionFallback label={t('Loading reviews')} className="min-h-[28vh]" />}>
            <CustomerReviewsSection />
          </Suspense>
        </div>
      </main>

      <StoreFooter />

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

      {bagToast && !bagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 inset-x-4 z-[70] mx-auto max-w-md border border-[var(--zenith-border)] bg-[var(--zenith-bg)] p-3 text-[var(--zenith-ink)] shadow-[var(--shadow-lg)] sm:bottom-6 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <img
              src={bagToast.image}
              alt=""
              loading="eager"
              decoding="async"
              width="64"
              height="80"
              className="h-20 w-16 shrink-0 bg-[var(--zenith-surface)] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--zenith-ink-muted)]">
                    {t('Added to your bag')}
                  </p>
                  <p className="mt-1 line-clamp-1 font-serif text-lg leading-tight">
                    {productText(bagToast, 'title')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--zenith-ink-muted)]">
                    {t('Size')} <bdi dir="ltr">{bagToast.size}</bdi>
                    {bagToast.colorName ? ` · ${colorName(bagToast.colorName)}` : ''}
                    {bagToast.quantity > 1 ? ` · ${t('Qty')} ${bagToast.quantity}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissBagToast}
                  aria-label={t('Dismiss added to bag notice')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-lg text-[var(--zenith-ink-muted)] transition hover:text-[var(--zenith-ink)]"
                >
                  ×
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openBag('bag')}
                  className="min-h-11 min-w-24 flex-1 border border-[var(--zenith-border)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition hover:bg-[var(--zenith-surface)]"
                >
                  {t('View Bag')}
                </button>
                <button
                  type="button"
                  onClick={() => openBag('checkout')}
                  className="min-h-11 min-w-24 flex-1 bg-[var(--zenith-ink)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--zenith-bg)] transition hover:opacity-90"
                >
                  {t('Checkout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 inset-x-4 z-[80] mx-auto w-fit max-w-sm bg-[var(--zenith-ink)] px-5 py-2.5 text-xs tracking-wider text-[var(--zenith-bg)] shadow-[var(--shadow-md)]">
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