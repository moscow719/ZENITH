import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const TABS = ['Details', 'Materials', 'Size & Fit', 'Shipping & Returns'];

const COLOR_PALETTE = {
  oat: '#DDD4C3',
  sand: '#C6B79E',
  linen: '#E5DFD2',
  stone: '#BEB8AC',
  cream: '#F0EBDD',
  espresso: '#3B2B23',
  umber: '#806451',
  charcoal: '#4B4D50',
  obsidian: '#1B1B1D',
  black: '#1B1B1D',
  moss: '#53604F',
  forest: '#2B3E32',
  slate: '#8894A0',
  terracotta: '#9E5A42',
};

const toColorOptions = (product) => {
  const providedColors = Array.isArray(product.colors)
    ? product.colors
    : Array.isArray(product.variants)
      ? product.variants
      : [];

  if (providedColors.length > 0) {
    return providedColors.map((color, index) => {
      const name = typeof color === 'string'
        ? color
        : color.name || color.colorName || color.color || `Color ${index + 1}`;
      const hex = typeof color === 'object'
        ? color.hex || color.colorHex
        : null;
      const paletteKey = name.toLowerCase().split(/[\s-]/)[0];
      return {
        name,
        nameAr: typeof color === 'object' ? color.nameAr || color.labelAr : '',
        hex: hex || COLOR_PALETTE[paletteKey] || '#B8B1A5',
        sizes: typeof color === 'object' && Array.isArray(color.sizes) ? color.sizes : null,
      };
    });
  }

  const inferredName =
    product.colorName ||
    product.color ||
    product.title?.split(/[—–]/).pop()?.trim() ||
    'Original';
  const paletteKey = inferredName.toLowerCase().split(/[\s-]/)[0];
  return [{ name: inferredName, hex: COLOR_PALETTE[paletteKey] || '#B8B1A5' }];
};

const formatList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return [];
};

const getProductBadge = (product) => {
  if (product.isNewArrival) return 'New Arrival';
  if (product.createdAt) {
    const createdAt = new Date(product.createdAt).getTime();
    if (Number.isFinite(createdAt) && Date.now() - createdAt < 30 * 24 * 60 * 60 * 1000) {
      return 'New Arrival';
    }
  }
  return product.isFeatured ? 'Featured' : product.categoryName || 'ZENITH Essential';
};

const TrustMark = ({ title, children }) => (
  <div className="flex items-center gap-2 border border-[#141413]/10 bg-white/45 px-2.5 py-3 sm:flex-col sm:gap-2 sm:px-3 sm:text-center">
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDE7DC] text-[#44413B]">
      {children}
    </span>
    <span className="text-[8px] font-semibold uppercase leading-3 tracking-[0.11em] sm:text-[9px]">{title}</span>
  </div>
);

export default function ProductDetailsView() {
  const { language, t, formatPrice, productText, colorName } = useLanguage();
  const {
    products,
    productDetails: product,
    productDetailsLoading,
    closeProductDetails,
    openProductDetails,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useStore();
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColorName, setSelectedColorName] = useState('');
  const [activeTab, setActiveTab] = useState('Details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const imageList = useMemo(() => {
    if (!product) return [];
    return [...new Set([
      product.images?.front,
      product.images?.back,
      ...(Array.isArray(product.images?.gallery) ? product.images.gallery : []),
    ].filter(Boolean))];
  }, [product]);
  const colors = useMemo(() => (product ? toColorOptions(product) : []), [product]);
  const colorSignature = colors.map((color) => color.name).join('|');
  const sizeStockSignature = [
    ...(product?.sizes || []).map((entry) => `${entry.size}:${entry.stock}`),
    ...colors.flatMap((color) => (color.sizes || []).map((entry) => `${color.name}:${entry.size}:${entry.stock}`)),
  ].join('|');
  const activeColor = colors.find((color) => color.name === selectedColorName) || colors[0];
  const activeSizeEntries = Array.isArray(activeColor?.sizes) && activeColor.sizes.length > 0
    ? activeColor.sizes
    : product?.sizes;
  const hasSizeStock = Array.isArray(activeSizeEntries) && activeSizeEntries.length > 0;
  const stockForSize = (size) =>
    Number(activeSizeEntries?.find((entry) => entry.size === size)?.stock || 0);
  const defaultAvailableSize = hasSizeStock
    ? SIZE_OPTIONS.find((size) => stockForSize(size) > 0) || ''
    : 'M';
  const selectedSizeInStock = Boolean(selectedSize) &&
    (!hasSizeStock || stockForSize(selectedSize) > 0);
  const allSizesOutOfStock = hasSizeStock &&
    activeSizeEntries.every((entry) => Number(entry.stock) <= 0);
  const productId = product?.id || product?._id;
  const isWishlisted = wishlist.some((item) => item.id === productId);
  const compareAtPrice = Number(product?.compareAtPrice || 0);
  const currentPrice = Number(product?.price || 0);
  const isDiscounted = compareAtPrice > currentPrice;
  const discountPercent = isDiscounted
    ? Math.round(((compareAtPrice - currentPrice) / compareAtPrice) * 100)
    : 0;
  const rating = Number(product?.rating ?? product?.averageRating ?? 0);
  const reviews = Array.isArray(product?.reviews) ? product.reviews.length : Number(product?.reviewCount || 0);
  const materials = formatList(product?.materials || product?.material);
  const features = formatList(product?.features);
  const sameCategory = products.filter(
    (item) => item.id !== productId && item.slug !== product?.slug &&
      item.categoryName && item.categoryName === product?.categoryName
  );
  const relatedProducts = [...sameCategory, ...products.filter(
    (item) => item.id !== productId && item.slug !== product?.slug && !sameCategory.includes(item)
  )].slice(0, 4);

  useEffect(() => {
    if (!product) return undefined;

    setSelectedImage(imageList[0] || '');
    setSelectedColorName(colors[0]?.name || '');
    setActiveTab('Details');
    setSizeGuideOpen(false);
    setZoomOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return undefined;
  }, [colorSignature, product?.id, product?._id, product?.slug]);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(defaultAvailableSize);
  }, [defaultAvailableSize, productId, selectedColorName, sizeStockSignature]);

  useEffect(() => {
    if (!product) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false);
        else if (sizeGuideOpen) setSizeGuideOpen(false);
        else closeProductDetails();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeProductDetails, product, sizeGuideOpen, zoomOpen]);

  if (!product) return null;

  const activeImage = imageList.includes(selectedImage) ? selectedImage : imageList[0];
  const availableCount = hasSizeStock
    ? activeSizeEntries.reduce((sum, entry) => sum + Number(entry.stock || 0), 0)
    : Number(product.totalStock || 0);

  const handleAddToBag = () => {
    if (!selectedSizeInStock) return;
    addToCart(product, selectedSize, 1, activeColor);
  };

  const detailPoints = [
    ['Category', productText(product, 'categoryName') || t('ZENITH')],
    ['Reference', product.sku || '—'],
    ['Availability', availableCount > 0 ? t('{{count}} pieces across sizes', { count: availableCount }) : t('Check size availability')],
  ];
  if (product.fit) detailPoints.push(['Fit', product.fit]);
  if (product.material || product.materials) detailPoints.push(['Material', materials.join(', ') || String(product.material || '')]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F5F1EA] text-[#141413]">
      <header className="sticky top-0 z-30 border-b border-[#141413]/10 bg-[#F5F1EA]/95 backdrop-blur-md">
        <div className="mx-auto flex min-w-0 max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-7 lg:px-10">
          <div className="min-w-0">
            <p className="text-[8px] uppercase tracking-[0.24em] text-[var(--zenith-ink-muted)]">{t('ZENITH')}</p>
            <p className="atelier-serif truncate text-lg sm:text-xl">{t('Product Details')}</p>
          </div>
          <button
            type="button"
            onClick={closeProductDetails}
            aria-label={t('Close product details')}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#141413]/20 text-xl transition hover:bg-[#141413] hover:text-[#F5F1EA]"
          >
            ×
          </button>
        </div>
      </header>

      {productDetailsLoading && (
        <div className="border-b border-[#141413]/10 bg-[#EDE7DC] px-4 py-2 text-center text-[9px] uppercase tracking-[0.16em] text-[var(--zenith-ink-muted)]">
          {t('Refreshing product details…')}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-7 sm:pt-8 lg:px-10">
        <section className="grid min-w-0 grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-14">
          <div className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] gap-2 sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-4">
            <div className="flex max-h-[680px] flex-col gap-2 overflow-y-auto">
              {imageList.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={t('Show product image {{number}}', { number: index + 1 })}
                  aria-pressed={activeImage === image}
                  className={`aspect-[4/5] w-full overflow-hidden border transition ${
                    activeImage === image ? 'border-[#141413]' : 'border-[#141413]/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    width="800"
                    height="1000"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="relative min-h-[360px] overflow-hidden bg-[#EDE7DC] sm:min-h-[520px] lg:min-h-[640px]">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={productText(product, 'title')}
                  loading="eager"
                  decoding="async"
                  width="800"
                  height="1000"
                  className="h-full min-h-[360px] w-full object-cover object-center sm:min-h-[520px] lg:min-h-[640px]"
                />
              ) : (
                <div className="flex min-h-[360px] items-center justify-center text-[10px] uppercase tracking-[0.18em] text-[var(--zenith-ink-muted)] sm:min-h-[520px]">
                  {t('Product image unavailable')}
                </div>
              )}
              {activeColor && (
                <span className="absolute bottom-4 start-4 border border-white/50 bg-[#F5F1EA]/90 px-3 py-2 text-[9px] uppercase tracking-[0.15em] shadow-sm">
                  {colorName(activeColor)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                disabled={!activeImage}
                className="absolute end-3 top-3 min-h-11 border border-[#141413]/15 bg-[#F5F1EA]/90 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.15em] transition hover:bg-white disabled:opacity-40"
              >
                {t('Zoom image')}
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center py-1 lg:py-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#141413] px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#F5F1EA]">
                {t(getProductBadge(product))}
              </span>
              {product.categoryName && (
                <span className="text-[9px] uppercase tracking-[0.17em] text-[var(--zenith-ink-muted)]">
                  {productText(product, 'categoryName')}
                </span>
              )}
            </div>

            <h1 className="atelier-serif mt-4 text-4xl leading-[0.98] sm:text-5xl lg:text-6xl">
              {productText(product, 'title')}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] text-[var(--zenith-ink-muted)]">
              <span className="tracking-[0.12em] text-[#8B6D40]" aria-label={rating ? t('{{rating}} out of 5 stars', { rating }) : t('No ratings yet')}>
                {Array.from({ length: 5 }, (_, index) => rating >= index + 1 ? '★' : '☆').join('')}
              </span>
              <span>{rating > 0 ? t(reviews === 1 ? '{{count}} review' : '{{count}} reviews', { count: `${rating.toFixed(1)} · ${reviews}` }) : t('New · No reviews yet')}</span>
              {product.sku && <span className="border-s border-[#141413]/20 ps-2">{t('Ref.')} <bdi dir="ltr">{product.sku}</bdi></span>}
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <bdi dir="ltr" className="text-xl font-semibold tabular-nums">{formatPrice(currentPrice)}</bdi>
              {isDiscounted && (
                <>
                  <bdi dir="ltr" className="text-sm text-[var(--zenith-ink-muted)] line-through">{formatPrice(compareAtPrice)}</bdi>
                  <span className="border border-[#141413]/15 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.14em]">
                    {t('Save {{percent}}%', { percent: discountPercent })}
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--zenith-ink-muted)]">
              {language === 'ar'
                ? product.descriptionAr || product.translations?.ar?.description
                  ? product.descriptionAr || product.translations?.ar?.description
                  : t('A considered ZENITH piece, designed to become part of your everyday rotation.')
                : product.description || t('A considered ZENITH piece, designed to become part of your everyday rotation.')}
            </p>

            <div className="mt-6 border-t border-[#141413]/10 pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-semibold uppercase tracking-[0.17em]">{t('Color')}</span>
                <span className="text-[10px] text-[var(--zenith-ink-muted)]">{activeColor ? colorName(activeColor) : t('As shown')}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorName(color.name)}
                    aria-label={t('Select {{color}}', { color: colorName(color) })}
                    aria-pressed={selectedColorName === color.name}
                    title={colorName(color)}
                    className={`h-8 w-8 rounded-full transition ${
                      selectedColorName === color.name
                        ? 'ring-2 ring-[#F5F1EA] ring-offset-2 ring-offset-[#141413]'
                        : 'border border-[#141413]/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-[#141413]/10 pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-semibold uppercase tracking-[0.17em]">{t('Select size')}</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex min-h-11 items-center px-3 text-[9px] uppercase tracking-[0.13em] text-[var(--zenith-ink-muted)] underline underline-offset-4 transition hover:text-[#141413]"
                >
                  {t('Size Guide')}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {SIZE_OPTIONS.map((size) => {
                  const stock = stockForSize(size);
                  const unavailable = hasSizeStock && stock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      aria-label={unavailable ? t('{{size}}, out of stock', { size }) : t('Select size {{size}}', { size })}
                      className={`flex min-h-[54px] flex-col items-center justify-center border text-[10px] font-semibold transition ${
                        selectedSize === size
                          ? 'border-[#141413] bg-[#141413] text-[#F5F1EA]'
                          : 'border-[#141413]/20 hover:border-[#141413]'
                      } disabled:cursor-not-allowed disabled:opacity-30`}
                    >
                      <bdi dir="ltr" className={unavailable ? 'line-through' : ''}>{size}</bdi>
                      {unavailable && <span className="stock-label mt-0.5 whitespace-nowrap text-[7px] font-medium text-[var(--zenith-ink-muted)]">{t('Sold out')}</span>}
                    </button>
                  );
                })}
              </div>
              {hasSizeStock && (
                <p className="mt-2 text-[9px] text-[var(--zenith-ink-muted)]">
                  {selectedSizeInStock
                    ? t('{{count}} available in {{size}}', { count: stockForSize(selectedSize), size: selectedSize })
                    : t('{{size}} is currently unavailable', { size: selectedSize })}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={!selectedSizeInStock}
                className="min-h-14 w-full flex-1 bg-[#141413] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F5F1EA] transition hover:bg-[#343431] disabled:cursor-not-allowed disabled:opacity-40 sm:px-5 sm:tracking-[0.18em]"
              >
                {t('Add to Bag')}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-pressed={isWishlisted}
                aria-label={t(isWishlisted ? 'Remove from wishlist' : 'Add to wishlist')}
                className={`flex min-h-14 w-full shrink-0 items-center justify-center border text-xl transition sm:w-14 ${
                  isWishlisted
                    ? 'border-[#141413] bg-[#141413] text-[#F5F1EA]'
                    : 'border-[#141413]/20 hover:bg-[#EDE7DC]'
                }`}
              >
                {isWishlisted ? '♥' : '♡'}
              </button>
            </div>
            {allSizesOutOfStock && (
              <p role="status" className="mt-2 text-center text-xs font-medium text-[var(--zenith-ink-muted)]">
                {t('All sizes are currently out of stock')}
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2">
              <TrustMark title={t('Free Shipping')}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                </svg>
              </TrustMark>
              <TrustMark title={t('Easy Returns')}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M4 7v5h5M5 12a7 7 0 1 0 2-5" />
                </svg>
              </TrustMark>
              <TrustMark title={t('Secure Payment')}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="5" y="10" width="14" height="11" rx="1.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
                </svg>
              </TrustMark>
            </div>
          </div>
        </section>

        <section className="mt-14 border-t border-[#141413]/15 pt-8 sm:mt-20 sm:pt-10">
          <div className="flex gap-5 overflow-x-auto border-b border-[#141413]/15" role="tablist" aria-label={t('Product information')}>
            {TABS.map((tab) => (
              <button
                key={tab}
                id={`product-tab-${tab.replaceAll(' ', '-').toLowerCase()}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 border-b-2 px-1 pb-3 text-[9px] font-semibold uppercase tracking-[0.15em] transition sm:text-[10px] ${
                  activeTab === tab ? 'border-[#141413] text-[#141413]' : 'border-transparent text-[#858076] hover:text-[#141413]'
                }`}
              >
                {t(tab)}
              </button>
            ))}
          </div>

          <div role="tabpanel" aria-labelledby={`product-tab-${activeTab.replaceAll(' ', '-').toLowerCase()}`} className="grid gap-8 py-8 sm:grid-cols-2 sm:py-10 lg:gap-16">
            <div>
              <p className="text-[8px] uppercase tracking-[0.22em] text-[var(--zenith-ink-muted)]">{t(activeTab)}</p>
              <h2 className="atelier-serif mt-2 text-3xl">
                {activeTab === 'Details' && t('Made to be lived in.')}
                {activeTab === 'Materials' && t('The fabric story.')}
                {activeTab === 'Size & Fit' && t('Find your fit.')}
                {activeTab === 'Shipping & Returns' && t('From our studio to you.')}
              </h2>

              {activeTab === 'Details' && (
                <>
                  <p className="mt-3 text-sm leading-6 text-[var(--zenith-ink-muted)]">
                    {language === 'ar'
                      ? product.descriptionAr || product.translations?.ar?.description || t('A considered piece from the ZENITH collection.')
                      : product.description || t('A considered piece from the ZENITH collection.')}
                  </p>
                  <ul className="mt-5 divide-y divide-[#141413]/10 border-y border-[#141413]/10">
                    {features.map((feature) => <li key={feature} className="py-3 text-xs text-[#4F4B44]">{feature}</li>)}
                    {detailPoints.map(([label, value]) => (
                      <li key={label} className="flex justify-between gap-4 py-3 text-xs">
                        <span className="text-[var(--zenith-ink-muted)]">{t(label)}</span><span className="text-end font-medium">{label === 'Reference' && value !== '—' ? <bdi dir="ltr">{value}</bdi> : value}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {activeTab === 'Materials' && (
                materials.length > 0 ? (
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--zenith-ink-muted)]">
                    {materials.map((material) => <li key={material} className="border-b border-[#141413]/10 pb-3">{material}</li>)}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-[var(--zenith-ink-muted)]">
                    {t('Material details have not been added to this product record yet. Contact the studio if you need fabric information before ordering.')}
                  </p>
                )
              )}

              {activeTab === 'Size & Fit' && (
                <div className="mt-3 text-sm leading-6 text-[var(--zenith-ink-muted)]">
                  <p>{language === 'ar' && !product.fit ? t('Select your size above. Availability is shown for each size using current stock.') : product.fit || t('Select your size above. Availability is shown for each size using current stock.')}</p>
                  <button type="button" onClick={() => setSizeGuideOpen(true)} className="mt-4 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#141413] underline underline-offset-4">
                    {t('Open Size Guide')}
                  </button>
                </div>
              )}

              {activeTab === 'Shipping & Returns' && (
                <p className="mt-3 text-sm leading-6 text-[var(--zenith-ink-muted)]">
                  {t('Shipping cost and complimentary-shipping eligibility are confirmed at checkout for your delivery zone. For return or exchange questions, contact ZENITH before placing your order.')}
                </p>
              )}
            </div>

            <div className="relative min-h-64 overflow-hidden bg-[#EDE7DC] sm:min-h-80">
              {imageList[1] || imageList[0] ? (
                <img
                  src={imageList[1] || imageList[0]}
                  alt={`${productText(product, 'title')} detail`}
                  loading="lazy"
                  decoding="async"
                  width="800"
                  height="1000"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="flex min-h-64 items-center justify-center text-[9px] uppercase tracking-[0.15em] text-[var(--zenith-ink-muted)]">{t('ZENITH')}</div>
              )}
              <span className="absolute bottom-3 start-3 bg-[#F5F1EA]/90 px-3 py-2 text-[8px] uppercase tracking-[0.16em]">{t('A closer look')}</span>
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="border-t border-[#141413]/15 pt-8 sm:pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[8px] uppercase tracking-[0.22em] text-[var(--zenith-ink-muted)]">{t('Continue exploring')}</p>
                <h2 className="atelier-serif mt-1 text-3xl sm:text-4xl">{t('You May Also Like')}</h2>
              </div>
              <span className="hidden text-[9px] uppercase tracking-[0.16em] text-[var(--zenith-ink-muted)] sm:block">{t('Selected for you')}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {relatedProducts.map((related) => (
                <button
                  key={related.id || related.slug}
                  type="button"
                  onClick={() => openProductDetails(related)}
                  className="group min-w-0 text-start"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#EDE7DC]">
                    <img
                      src={related.images?.front || '/image_e98eb2.jpg'}
                      alt={productText(related, 'title')}
                      loading="lazy"
                      decoding="async"
                      width="800"
                      height="1000"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-3 line-clamp-1 text-[8px] uppercase tracking-[0.15em] text-[var(--zenith-ink-muted)]">{productText(related, 'categoryName')}</p>
                  <span className="mt-1 block line-clamp-2 font-serif text-base leading-tight sm:text-lg">{productText(related, 'title')}</span>
                  <bdi dir="ltr" className="mt-1 block text-xs font-semibold">{formatPrice(related.price)}</bdi>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#141413]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSizeGuideOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="size-guide-title" className="w-full max-w-md border border-[#141413]/15 bg-[#F5F1EA] p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#141413]/10 pb-4">
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-[var(--zenith-ink-muted)]">{t('ZENITH')}</p>
                <h2 id="size-guide-title" className="atelier-serif text-3xl">{t('Size Guide')}</h2>
              </div>
              <button type="button" onClick={() => setSizeGuideOpen(false)} aria-label={t('Close size guide')} className="flex h-11 w-11 items-center justify-center border border-[#141413]/20 text-lg">×</button>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--zenith-ink-muted)]">
              {t('Select the size you usually wear. Stock availability for this piece is shown beside each size on the product page.')}
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {SIZE_OPTIONS.map((size) => {
                const stock = stockForSize(size);
                const unavailable = hasSizeStock && stock <= 0;
                return (
                  <div key={size} className={`border p-2 text-center ${unavailable ? 'border-[#141413]/5 opacity-40' : 'border-[#141413]/15'}`}>
                    <p className="text-[10px] font-semibold"><bdi dir="ltr">{size}</bdi></p>
                    <p className="mt-1 text-[8px] text-[var(--zenith-ink-muted)]">{hasSizeStock ? (unavailable ? t('Sold out') : t('{{count}} left', { count: stock })) : '—'}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[9px] leading-4 text-[var(--zenith-ink-muted)]">{t('Exact garment measurements are not available for this product.')}</p>
          </section>
        </div>
      )}

      {zoomOpen && activeImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#141413]/95 p-4" onClick={() => setZoomOpen(false)}>
          <button type="button" onClick={() => setZoomOpen(false)} aria-label={t('Close image zoom')} className="absolute end-4 top-4 z-10 flex h-11 w-11 items-center justify-center border border-white/30 text-xl text-white">×</button>
          <img src={activeImage} alt={productText(product, 'title')} loading="eager" decoding="async" width="800" height="1000" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </div>
  );
}
