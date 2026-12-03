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
    <section id="catalog" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-[#141413]/15 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#6E6A63] mb-2">
            {t('ATELIER WARDROBE — COLLECTION')}
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
            {t('Curated Pieces')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs uppercase tracking-wider transition border ${
                    active
                      ? 'bg-[#141413] text-[#F5F1EA] border-[#141413]'
                      : 'bg-transparent text-[#141413] border-[#141413]/25 hover:border-[#141413]'
                  }`}
                >
                  {cat === 'All' ? t('All') : t(cat)}
                </button>
              );
            })}
          </div>

          <select
            aria-label={t('Sort products')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-xs uppercase tracking-wider bg-[#EDE7DC] text-[#141413] border border-[#141413]/25 focus:outline-none"
          >
            <option value="featured">{t('Sort: Featured')}</option>
            <option value="price_asc">{t('Price: Low to High')}</option>
            <option value="price_desc">{t('Price: High to Low')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
              className="group bg-[#EDE7DC] border border-[#141413]/10 flex flex-col justify-between transition"
            >
              <div>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E3DDD2]">
                  <button
                    type="button"
                    onClick={() => openProductDetails(product)}
                    aria-label={t('View details for {{title}}', { title: productText(product, 'title') })}
                    className="block h-full w-full cursor-zoom-in text-left"
                  >
                    <img
                      src={displayImg}
                      alt={productText(product, 'title')}
                      loading="lazy"
                      decoding="async"
                      width="800"
                      height="1000"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={t('Toggle wishlist')}
                    className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center border text-sm transition ${
                      isWishlisted
                        ? 'bg-[#141413] text-[#F5F1EA] border-[#141413]'
                        : 'bg-[#F5F1EA]/90 text-[#141413] border-[#141413]/20 hover:bg-[#141413] hover:text-[#F5F1EA]'
                    }`}
                  >
                    {isWishlisted ? '♥' : '♡'}
                  </button>

                  {product.isFeatured && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] bg-[#141413] text-[#F5F1EA]">
                      {t('Featured')}
                    </span>
                  )}
                </div>

                <div className="p-4 pb-2">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E6A63] mb-1">
                    {productText(product, 'categoryName')}
                  </p>
                  <h3 className="text-base font-medium text-[#141413] leading-snug">
                    <button
                      type="button"
                      onClick={() => openProductDetails(product)}
                      className="text-left transition hover:underline hover:underline-offset-4"
                    >
                      {productText(product, 'title')}
                    </button>
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold text-[#141413]">
                    <bdi dir="ltr">{formatPrice(product.price)}</bdi>
                  </p>
                </div>
              </div>

              <div className="p-4 pt-2 space-y-3">
                <div className="flex items-center gap-1.5">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleSizeSelect(id, sz)}
                      className={`flex-1 py-1.5 text-xs font-medium border transition ${
                        activeSize === sz
                          ? 'bg-[#141413] text-[#F5F1EA] border-[#141413]'
                          : 'bg-transparent text-[#141413] border-[#141413]/20 hover:border-[#141413]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, activeSize, 1)}
                  className="w-full py-2.5 px-4 bg-[#141413] text-[#F5F1EA] text-xs uppercase tracking-[0.18em] hover:bg-[#2B2B29] transition"
                >
                  {t('Add to Bag')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {catalogLoadMoreError ? (
        <p role="alert" className="mt-5 text-center text-sm text-red-700">{catalogLoadMoreError}</p>
      ) : null}
      {catalogHasMore ? (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={loadMoreCatalogProducts}
            disabled={catalogLoadingMore}
            className="border border-[#141413]/30 px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#141413] transition hover:bg-[#141413] hover:text-[#F5F1EA] disabled:cursor-wait disabled:opacity-60"
          >
            {catalogLoadingMore ? t('Loading...') : t('Load more products')}
          </button>
        </div>
      ) : null}
    </section>
  );
};
