import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const CATEGORIES = ['All', 'Sweatshirts', 'Hoodies', 'Crewnecks'];

export const CatalogSection = () => {
  const { t, formatPrice, productText } = useLanguage();
  const {
    products,
    openProductDetails,
    catalogHasMore,
    catalogLoadingMore,
    catalogLoadMoreError,
    loadMoreCatalogProducts,
  } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [hoveredId, setHoveredId] = useState(null);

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

  return (
    <section id="catalog" className="mx-auto max-w-[1440px] bg-[#E6E7E8] px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
      {/* Subtle Filter & Sort Bar */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 border-b border-black/10 pb-5 sm:flex-row">
        <div
          role="group"
          aria-label={t('Product categories')}
          className="flex w-full flex-nowrap items-center justify-start gap-5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap pb-1 text-[11px] font-medium uppercase tracking-[0.18em] transition ${
                  active
                    ? 'border-b border-black text-black'
                    : 'text-black/50 hover:text-black'
                }`}
              >
                {cat === 'All' ? t('All') : t(cat)}
              </button>
            );
          })}
        </div>

        <div className="flex w-full shrink-0 items-center justify-end sm:w-auto">
          <select
            aria-label={t('Sort products')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="cursor-pointer border-b border-black/20 bg-transparent py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-black/80 outline-none transition hover:border-black"
          >
            <option value="featured">{t('Sort: Featured')}</option>
            <option value="price_asc">{t('Price: Low to High')}</option>
            <option value="price_desc">{t('Price: High to Low')}</option>
          </select>
        </div>
      </div>

      {/* Editorial 4-Column Product Grid */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 sm:gap-y-16 lg:grid-cols-4">
        {filteredProducts.map((product, index) => {
          const id = product.id || product._id;
          const isHovered = hoveredId === id;
          const displayImg =
            isHovered && product.images?.back
              ? product.images.back
              : product.images?.front || '/image_e98eb2.jpg';

          return (
            <article
              key={id}
              onMouseEnter={() => setHoveredId(id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group flex min-w-0 flex-col"
            >
              {/* Sequential Numbering */}
              <span className="mb-2 text-[10px] font-medium tracking-[0.1em] text-black/55">
                {index + 1}.
              </span>

              {/* Clean Product Image */}
              <button
                type="button"
                onClick={() => openProductDetails(product)}
                aria-label={t('View details for {{title}}', { title: productText(product, 'title') })}
                className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-transparent"
              >
                <img
                  src={displayImg}
                  alt={productText(product, 'title')}
                  loading="lazy"
                  decoding="async"
                  width="800"
                  height="1000"
                  className="h-full w-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </button>

              {/* Minimal Title & Price */}
              <div className="mt-4 flex flex-col items-center text-center">
                <h3 className="text-[11px] font-medium uppercase leading-snug tracking-[0.12em] text-black">
                  <button
                    type="button"
                    onClick={() => openProductDetails(product)}
                    className="transition hover:opacity-60"
                  >
                    {productText(product, 'title')}
                  </button>
                </h3>
                <p className="mt-1 text-[10px] font-normal tracking-[0.1em] text-black/65">
                  <bdi dir="ltr">{formatPrice(product.price)}</bdi>
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {catalogLoadMoreError ? (
        <p role="alert" className="mt-8 text-center text-xs text-red-700">
          {t(catalogLoadMoreError)}
        </p>
      ) : null}

      {catalogHasMore ? (
        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={loadMoreCatalogProducts}
            disabled={catalogLoadingMore}
            className="inline-flex min-h-10 items-center justify-center border border-black/25 bg-transparent px-8 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-black transition hover:border-black hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-50"
          >
            {catalogLoadingMore ? t('Loading...') : t('Load more products')}
          </button>
        </div>
      ) : null}
    </section>
  );
};