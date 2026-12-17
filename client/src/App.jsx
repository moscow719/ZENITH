import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { useLanguage } from './context/LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';
import { StoreFooter } from './components/StoreFooter';
import { IntroSplash } from './components/IntroSplash';
// import { HeroSlideshow } from './components/HeroSlideshow';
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
// const SeasonalShelfSection = lazy(() =>
//   import('./features/catalog/SeasonalShelfSection').then((module) => ({
//     default: module.SeasonalShelfSection,
//   }))
// );
// const CustomerReviewsSection = lazy(() =>
//   import('./features/reviews/CustomerReviewsSection').then((module) => ({
//     default: module.CustomerReviewsSection,
//   }))
// );
const CartCheckoutDrawer = lazy(() =>
  import('./features/cart/CartCheckoutDrawer').then((module) => ({ default: module.CartCheckoutDrawer }))
);
const ProductDetailsView = lazy(() => import('./features/products/ProductDetailsView'));
const OrderTrackingView = lazy(() => import('./features/orders/OrderTrackingView'));
const AdminApp = lazy(() => import('./features/admin/AdminApp'));

const StoreSectionFallback = ({ label, className }) => (
  <section className={`flex items-center justify-center bg-[#E6E7E8] text-black/60 ${className}`}>
    <span className="animate-pulse text-[11px] uppercase tracking-[0.22em]">{label}</span>
  </section>
);

const OverlayFallback = ({ label }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#E6E7E8] text-black">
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
    <div className="flex min-h-screen min-w-0 max-w-full flex-col overflow-x-clip bg-[#E6E7E8] text-[#111111]">
      <IntroSplash />

      {/* Header Editorial Minimal */}
      <header className="sticky top-0 z-40 w-full bg-[#E6E7E8]/95 backdrop-blur-sm">
        {/* Top Announcement Bar */}
        <div className="overflow-hidden border-b border-black/10 py-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-black/75">
          <div className="flex whitespace-nowrap justify-center gap-8 px-4">
            <span>{t('FREE DELIVERY ON ORDERS OVER 2,500 EGP')}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">{t('NEW COLLECTION AVAILABLE NOW')}</span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">{t('WORLDWIDE SHIPPING')}</span>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="mx-auto max-w-[1600px] px-4 pt-4 pb-3 sm:px-8">
          <div className="grid grid-cols-3 items-center">
            {/* Left: Mobile Menu Button (or spacer on desktop) */}
            <div className="flex items-center justify-start">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={t('Toggle navigation menu')}
                className="flex h-9 w-9 items-center justify-center text-black transition hover:opacity-60 md:hidden"
              >
                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                  )}
                </svg>
              </button>
            </div>

            {/* Center: Brand Logo */}
            <div className="flex items-center justify-center">
              <a
                href="#catalog"
                className="text-center text-lg font-semibold italic tracking-[0.28em] text-black transition hover:opacity-70 sm:text-xl"
              >
                {t('ZENITH')}
              </a>
            </div>

            {/* Right: Bag & Language */}
            <div className="flex items-center justify-end gap-3 sm:gap-4">
              <button
                type="button"
                className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-black transition hover:opacity-60"
                aria-label={t('Open bag, {{count}} items', { count: totalBagItems })}
                onClick={() => openBag('bag')}
              >
                <span className="hidden sm:inline">{t('Bag')}</span>
                <span>({totalBagItems})</span>
              </button>
              <LanguageSwitcher />
            </div>
          </div>

          {/* Desktop Centered Navigation Links */}
          <nav
            aria-label={t('Main navigation')}
            className="mt-3 hidden items-center justify-center gap-6 text-[10px] font-medium uppercase tracking-[0.18em] text-black/80 md:flex"
          >
            <a href="#catalog" className="transition hover:text-black">
              {t('Shop All')}
            </a>
            <a href="#catalog" className="transition hover:text-black">
              {t('Lookbook')}
            </a>
            <a href="#about" className="transition hover:text-black">
              {t('About')}
            </a>
            <button
              type="button"
              onClick={() => {
                dismissBagToast();
                openOrderTracking();
              }}
              className="uppercase tracking-[0.18em] transition hover:text-black"
            >
              {t('Track Order')}
            </button>
          </nav>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-y border-black/10 bg-[#E6E7E8] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-black">
              <a
                href="#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1"
              >
                {t('Shop All')}
              </a>
              <a
                href="#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1"
              >
                {t('Lookbook')}
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1"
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
                className="py-1 text-start uppercase tracking-[0.18em]"
              >
                {t('Track Order')}
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 bg-[#E6E7E8]">
        {/* <HeroSlideshow /> */}
        <Suspense fallback={<StoreSectionFallback label={t('Loading the collection')} className="min-h-[50vh]" />}>
          <CatalogSection />
        </Suspense>
        {/* <Suspense fallback={<StoreSectionFallback label={t('Loading the collection')} className="min-h-[28vh]" />}>
          <SeasonalShelfSection />
        </Suspense>
        <div id="customer-reviews">
          <Suspense fallback={<StoreSectionFallback label={t('Loading reviews')} className="min-h-[28vh]" />}>
            <CustomerReviewsSection />
          </Suspense>
        </div> */}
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
          className="fixed bottom-4 inset-x-4 z-[70] mx-auto max-w-md border border-black/15 bg-white p-3 text-black shadow-lg sm:bottom-6 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <img
              src={bagToast.image}
              alt=""
              loading="eager"
              decoding="async"
              width="64"
              height="80"
              className="h-20 w-16 shrink-0 bg-[#E6E7E8] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-black/50">
                    {t('Added to your bag')}
                  </p>
                  <p className="mt-1 line-clamp-1 font-serif text-lg leading-tight">
                    {productText(bagToast, 'title')}
                  </p>
                  <p className="mt-1 text-xs text-black/60">
                    {t('Size')} <bdi dir="ltr">{bagToast.size}</bdi>
                    {bagToast.colorName ? ` · ${colorName(bagToast.colorName)}` : ''}
                    {bagToast.quantity > 1 ? ` · ${t('Qty')} ${bagToast.quantity}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissBagToast}
                  aria-label={t('Dismiss added to bag notice')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-lg text-black/50 transition hover:text-black"
                >
                  ×
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openBag('bag')}
                  className="min-h-11 min-w-24 flex-1 border border-black/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition hover:bg-black/5"
                >
                  {t('View Bag')}
                </button>
                <button
                  type="button"
                  onClick={() => openBag('checkout')}
                  className="min-h-11 min-w-24 flex-1 bg-black px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-90"
                >
                  {t('Checkout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 inset-x-4 z-[80] mx-auto w-fit max-w-sm bg-black px-5 py-2.5 text-xs tracking-wider text-white shadow-md">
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