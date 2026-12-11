import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const CATEGORIES = ['All', 'Sweatshirts', 'Hoodies', 'Crewnecks'];
const SIZES = ['S', 'M', 'L', 'XL'];

export const CatalogSection = () => {
  const { t, formatPrice, productText } = useLanguage();
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    openProductDetails,
    catalogHasMore,
    catalogLoadingMore,
    catalogLoadMoreError,
    loadMoreCatalogProducts,
  } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState({});

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => (p.categoryName || '').toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'featured') {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return list;
  }, [products, selectedCategory, sortBy]);

  const handleSizeSelect = (prodId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [prodId]: size }));
  };

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[var(--zenith-border)] pb-6 lg:mb-10 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--zenith-ink-muted)]">
            {t('ZENITH | OFFICIAL STORE')}
          </p>
          <h2
            style={{ fontSize: 'var(--text-section-title)', lineHeight: 1.15 }}
            className="font-serif font-semibold tracking-tight text-[var(--zenith-ink)]"
          >
            {t('Curated Pieces')}
          </h2>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:justify-end">
          <div
            role="group"
            aria-label={t('Product categories')}
            className="flex w-full max-w-full flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    active
                      ? 'border-[var(--zenith-ink)] bg-[var(--zenith-ink)] text-[var(--zenith-bg)]'
                      : 'border-[var(--zenith-border)] bg-transparent text-[var(--zenith-ink)] hover:border-[var(--zenith-ink)]'
                  }`}
                >
                  {cat === 'All' ? t('All') : t(cat)}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center">
            <select
              aria-label={t('Sort products')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-11 w-full border border-[var(--zenith-border)] bg-[var(--zenith-surface)] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--zenith-ink)] sm:w-auto"
            >
              <option value="featured">{t('Sort: Featured')}</option>
              <option value="price_asc">{t('Price: Low to High')}</option>
              <option value="price_desc">{t('Price: High to Low')}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {filteredProducts.map((product) => {
          const id = product.id || product._id;
          const isHovered = hoveredId === id;
          const activeSize = selectedSizes[id] || 'M';
          const isWishlisted = wishlist.some((w) => w.id === id);
          const displayImg =
            isHovered && product.images?.back
              ? product.images.back
              : product.images?.front || '/image_e98eb2.jpg';

          return (
            <article
              key={id}
              onMouseEnter={() => setHoveredId(id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group flex min-w-0 flex-col justify-between border border-[var(--zenith-border)] bg-[var(--zenith-surface)] transition"
            >
              <div>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E3DDD2]">
                  <button
                    type="button"
                    onClick={() => openProductDetails(product)}
                    aria-label={t('View details for {{title}}', { title: productText(product, 'title') })}
                    className="block h-full w-full cursor-zoom-in text-start"
                  >
                    <img
                      src={displayImg}
                      alt={productText(product, 'title')}
                      loading="lazy"
                      decoding="async"
                      width="800"
                      height="1000"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={t('Toggle wishlist')}
                    aria-pressed={isWishlisted}
                    className={`absolute top-2 end-2 flex h-11 w-11 items-center justify-center border text-base transition sm:top-3 sm:end-3 ${
                      isWishlisted
                        ? 'border-[var(--zenith-ink)] bg-[var(--zenith-ink)] text-[var(--zenith-bg)]'
                        : 'border-[var(--zenith-border)] bg-[var(--zenith-bg)]/95 text-[var(--zenith-ink)] hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)]'
                    }`}
                  >
                    {isWishlisted ? '♥' : '♡'}
                  </button>

                  {product.isFeatured && (
                    <span className="pointer-events-none absolute top-2 start-2 bg-[var(--zenith-ink)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--zenith-bg)] sm:top-3 sm:start-3">
                      {t('Featured')}
                    </span>
                  )}
                </div>

                <div className="p-3 pb-2 sm:p-4 sm:pb-2">
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--zenith-ink-muted)]">
                    {productText(product, 'categoryName')}
                  </p>
                  <h3 className="text-sm font-semibold leading-snug text-[var(--zenith-ink)] sm:text-base">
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

              <div className="space-y-2.5 p-3 pt-2 sm:space-y-3 sm:p-4 sm:pt-2">
                <div role="group" aria-label={t('Select size')} className="grid grid-cols-2 gap-1 sm:grid-cols-4 sm:gap-1.5">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleSizeSelect(id, sz)}
                      aria-pressed={activeSize === sz}
                      className={`min-h-11 px-1 text-xs font-semibold border transition ${
                        activeSize === sz
                          ? 'border-[var(--zenith-ink)] bg-[var(--zenith-ink)] text-[var(--zenith-bg)]'
                          : 'border-[var(--zenith-border)] bg-transparent text-[var(--zenith-ink)] hover:border-[var(--zenith-ink)]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, activeSize, 1)}
                  className="min-h-11 w-full bg-[var(--zenith-ink)] px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--zenith-bg)] transition hover:opacity-90"
                >
                  {t('Add to Bag')}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {catalogLoadMoreError ? (
        <p role="alert" className="mt-6 text-center text-sm text-red-700">
          {t(catalogLoadMoreError)}
        </p>
      ) : null}

      {catalogHasMore ? (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={loadMoreCatalogProducts}
            disabled={catalogLoadingMore}
            className="inline-flex min-h-11 items-center justify-center border border-[var(--zenith-ink)]/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--zenith-ink)] transition hover:bg-[var(--zenith-ink)] hover:text-[var(--zenith-bg)] disabled:cursor-wait disabled:opacity-60"
          >
            {catalogLoadingMore ? t('Loading...') : t('Load more products')}
          </button>
        </div>
      ) : null}
    </section>
  );
};