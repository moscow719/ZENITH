import React, { useMemo, useRef } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

export const SeasonalShelfSection = () => {
  const { t, formatPrice, productText } = useLanguage();
  const { products, wishlist, toggleWishlist, addToCart, openProductDetails } = useStore();
  const trackRef = useRef(null);

  const shelfProducts = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured);
    return (featured.length >= 3 ? featured : products).slice(0, 8);
  }, [products]);

  const handleScroll = (direction) => {
    const el = trackRef.current;
    if (!el) return;

    const isRtl = document.documentElement.dir === 'rtl';
    const step = Math.max(280, Math.round(el.clientWidth * 0.75));
    const delta = direction === 'next' ? step : -step;
    const signedDelta = isRtl ? -delta : delta;

    el.scrollBy({ left: signedDelta, behavior: 'smooth' });
  };

  if (!shelfProducts.length) return null;

  return (
    <section
      aria-labelledby="seasonal-shelf-heading"
      className="mx-auto max-w-7xl px-4 pb-14 pt-2 sm:px-6 sm:pb-20 lg:px-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 border-t border-[var(--zenith-border)] pt-10 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--zenith-ink-muted)]">
            {t('01 — IN SEASON')}
          </p>
          <h2
            id="seasonal-shelf-heading"
            style={{ fontSize: 'var(--text-section-title)', lineHeight: 1.15 }}
            className="font-serif font-semibold tracking-tight text-[var(--zenith-ink)]"
          >
            {t('Seasonal Edit')}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#catalog"
            className="inline-flex min-h-11 items-center justify-center border border-[var(--zenith-border)] bg-transparent px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--zenith-ink)] transition hover:border-[var(--zenith-ink)]"
          >
            {t('Shop All')}
          </a>

          <button
            type="button"
            onClick={() => handleScroll('prev')}
            aria-label={t('Previous items')}
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--zenith-border)] bg-[var(--zenith-surface)] text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)]"
          >
            <span aria-hidden="true" className="rtl-mirror">←</span>
          </button>

          <button
            type="button"
            onClick={() => handleScroll('next')}
            aria-label={t('Next items')}
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--zenith-border)] bg-[var(--zenith-surface)] text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)]"
          >
            <span aria-hidden="true" className="rtl-mirror">→</span>
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label={t('Horizontal seasonal products list')}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scroll-smooth sm:gap-6"
      >
        {shelfProducts.map((product, idx) => {
          const id = product.id || product._id;
          const isWishlisted = wishlist.some((w) => w.id === id);
          const imgSrc = product.images?.front || '/image_e98eb2.jpg';
          const defaultSize = Array.isArray(product.sizes) && product.sizes.length
            ? product.sizes[0]
            : 'M';

          return (
            <article
              key={id}
              className="flex w-[74%] shrink-0 snap-start flex-col justify-between border border-[var(--zenith-border)] bg-[var(--zenith-surface)] sm:w-[46%] md:w-[31%] lg:w-[calc(25%-1.125rem)]"
            >
              <div>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E3DDD2]">
                  <button
                    type="button"
                    onClick={() => openProductDetails(product)}
                    aria-label={t('View details for {{title}}', { title: productText(product, 'title') })}
                    className="block h-full w-full text-start"
                  >
                    <img
                      src={imgSrc}
                      alt={productText(product, 'title')}
                      loading="lazy"
                      decoding="async"
                      width="800"
                      height="1000"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>

                  {idx < 2 && (
                    <span className="pointer-events-none absolute top-2 start-2 bg-[var(--zenith-ink)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--zenith-bg)]">
                      {t('New')}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={t('Toggle wishlist')}
                    aria-pressed={isWishlisted}
                    className={`absolute top-2 end-2 flex h-11 w-11 items-center justify-center border text-base transition ${
                      isWishlisted
                        ? 'border-[var(--zenith-ink)] bg-[var(--zenith-ink)] text-[var(--zenith-bg)]'
                        : 'border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 text-[var(--zenith-ink)] hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)]'
                    }`}
                  >
                    {isWishlisted ? '♥' : '♡'}
                  </button>
                </div>

                <div className="p-3.5 pb-2 sm:p-4 sm:pb-2">
                  <p className="mb-1 text-xs font-medium text-[var(--zenith-ink-muted)]">
                    ★ 4.8
                  </p>
                  <h3 className="line-clamp-1 text-sm font-semibold text-[var(--zenith-ink)] sm:text-base">
                    <button
                      type="button"
                      onClick={() => openProductDetails(product)}
                      className="text-start transition hover:underline hover:underline-offset-4"
                    >
                      {productText(product, 'title')}
                    </button>
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--zenith-ink)]">
                    <bdi dir="ltr">{formatPrice(product.price)}</bdi>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3.5 pt-2 sm:p-4 sm:pt-2">
                <button
                  type="button"
                  onClick={() => openProductDetails(product)}
                  className="min-h-11 border border-[var(--zenith-border)] bg-transparent px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zenith-ink)] transition hover:border-[var(--zenith-ink)]"
                >
                  {t('Quick View')}
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(product, defaultSize, 1)}
                  className="min-h-11 bg-[var(--zenith-ink)] px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--zenith-bg)] transition hover:opacity-90"
                >
                  {t('Quick Add')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};