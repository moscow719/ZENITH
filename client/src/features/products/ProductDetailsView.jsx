import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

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
  const [openSection, setOpenSection] = useState('details');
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
  const materials = formatList(product?.materials || product?.material);
  const features = formatList(product?.features);
  const sameCategory = products.filter(
    (item) => item.id !== productId && item.slug !== product?.slug &&
      item.categoryName && item.categoryName === product?.categoryName
  );
  const relatedProducts = [...sameCategory, ...products.filter(
    (item) => item.id !== productId && item.slug !== product?.slug && !sameCategory.includes(item)
  )].slice(0, 12);

  useEffect(() => {
    if (!product) return undefined;

    setSelectedImage(imageList[0] || '');
    setSelectedColorName(colors[0]?.name || '');
    setOpenSection('details');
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

  const activeIndex = Math.max(0, imageList.indexOf(selectedImage));
  const activeImage = imageList[activeIndex] || imageList[0];

  const handleNextImage = () => {
    if (imageList.length < 2) return;
    const nextIndex = (activeIndex + 1) % imageList.length;
    setSelectedImage(imageList[nextIndex]);
  };

  const handleAddToBag = () => {
    if (!selectedSizeInStock) return;
    addToCart(product, selectedSize, 1, activeColor);
  };

  const productDescription = language === 'ar'
    ? product.descriptionAr || product.translations?.ar?.description || t('A considered ZENITH piece, designed to become part of your everyday rotation.')
    : product.description || t('A considered ZENITH piece, designed to become part of your everyday rotation.');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#E6E7E8] text-black">
      {/* Top Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-[#E6E7E8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-8">
          <button
            type="button"
            onClick={closeProductDetails}
            className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/70 transition hover:text-black"
          >
            ← {t('Back to catalog')}
          </button>

          <span className="text-base font-semibold italic tracking-[0.26em] text-black">
            {t('ZENITH')}
          </span>

          <button
            type="button"
            onClick={closeProductDetails}
            aria-label={t('Close product details')}
            className="flex h-8 w-8 items-center justify-center border border-black/15 text-base text-black transition hover:border-black hover:bg-black hover:text-white"
          >
            ×
          </button>
        </div>
      </header>

      {productDetailsLoading && (
        <div className="border-b border-black/10 bg-[#E6E7E8] px-4 py-1.5 text-center text-[9px] uppercase tracking-[0.18em] text-black/55">
          {t('Refreshing product details…')}
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-4 pt-8 pb-12 sm:px-8 lg:px-12">
        {/* Main Editorial Split: Floating Details Card + Centered Product Image */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Floating Details Box */}
          <div className="order-2 border border-black/15 bg-[#ECECED] p-5 sm:p-6 lg:order-1 lg:col-span-4">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                {productText(product, 'title')}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-pressed={isWishlisted}
                aria-label={t(isWishlisted ? 'Remove from wishlist' : 'Add to wishlist')}
                className="text-sm text-black/75 transition hover:text-black"
              >
                {isWishlisted ? '♥' : '♡'}
              </button>
            </div>

            <div className="mt-2 flex items-baseline gap-2.5 text-[11px] font-medium text-black">
              <bdi dir="ltr">{formatPrice(currentPrice)}</bdi>
              {isDiscounted && (
                <bdi dir="ltr" className="text-[10px] text-black/45 line-through">
                  {formatPrice(compareAtPrice)}
                </bdi>
              )}
            </div>

            {/* Color Swatches if multiple */}
            {colors.length > 1 && (
              <div className="mt-4 pt-3 border-t border-black/10">
                <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.15em] text-black/60">
                  <span>{t('Color')}</span>
                  <span>{activeColor ? colorName(activeColor) : ''}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColorName(color.name)}
                      aria-label={t('Select {{color}}', { color: colorName(color) })}
                      aria-pressed={selectedColorName === color.name}
                      title={colorName(color)}
                      className={`h-6 w-6 rounded-full transition ${
                        selectedColorName === color.name
                          ? 'ring-1 ring-black ring-offset-2 ring-offset-[#ECECED]'
                          : 'border border-black/20 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes Row + Size Guide */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.15em] text-black/65">
                <span>{t('Size')}</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[9px] text-black/65 underline underline-offset-4 transition hover:text-black"
                >
                  {t('Size guide')}
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((size) => {
                  const stock = stockForSize(size);
                  const unavailable = hasSizeStock && stock <= 0;
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={isSelected}
                      aria-label={unavailable ? t('{{size}}, out of stock', { size }) : t('Select size {{size}}', { size })}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-medium transition ${
                        isSelected
                          ? 'border-black bg-black text-white'
                          : 'border-black/25 bg-transparent text-black hover:border-black'
                      } disabled:cursor-not-allowed disabled:opacity-25`}
                    >
                      <bdi dir="ltr" className={unavailable ? 'line-through' : ''}>{size}</bdi>
                    </button>
                  );
                })}
              </div>

              {hasSizeStock && (
                <p className="mt-2 text-[9px] text-black/55">
                  {selectedSizeInStock
                    ? t('{{count}} available in {{size}}', { count: stockForSize(selectedSize), size: selectedSize })
                    : t('{{size}} is currently unavailable', { size: selectedSize })}
                </p>
              )}
            </div>

            {/* Add to Bag Button */}
            <div className="mt-5">
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={!selectedSizeInStock}
                className="h-9 w-full bg-[#B5B7BA] text-[10px] font-medium uppercase tracking-[0.18em] text-black transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('Add to Bag')}
              </button>
              {allSizesOutOfStock && (
                <p role="status" className="mt-2 text-center text-[10px] text-black/60">
                  {t('All sizes are currently out of stock')}
                </p>
              )}
            </div>

            {/* Quick Status Bullets */}
            <ul className="mt-5 space-y-1.5 border-t border-black/10 pt-4 text-[9px] uppercase tracking-[0.1em] text-black/75">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span>{t('FREE DELIVERY ON ORDERS OVER 2,500 EGP')}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
                <span>{t('Shipping cost and complimentary-shipping eligibility are confirmed at checkout for your delivery zone.')}</span>
              </li>
            </ul>

            {/* Accordions: Details & Shipping */}
            <div className="mt-4 divide-y divide-black/10 border-y border-black/10 text-[9px] uppercase tracking-[0.15em]">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'details' ? '' : 'details')}
                  className="flex w-full items-center justify-between py-2.5 text-start font-medium text-black"
                >
                  <span>{t('Details')}</span>
                  <span>{openSection === 'details' ? '−' : '+'}</span>
                </button>
                {openSection === 'details' && (
                  <div className="pb-3 text-[10px] font-normal normal-case tracking-normal leading-relaxed text-black/70">
                    {product.categoryName && <p>{t('Category')}: {productText(product, 'categoryName')}</p>}
                    {product.fit && <p>{t('Fit')}: {product.fit}</p>}
                    {materials.length > 0 && <p>{t('Material')}: {materials.join(', ')}</p>}
                    {features.map((f) => <p key={f}>• {f}</p>)}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'shipping' ? '' : 'shipping')}
                  className="flex w-full items-center justify-between py-2.5 text-start font-medium text-black"
                >
                  <span>{t('Shipping Info')}</span>
                  <span>{openSection === 'shipping' ? '−' : '+'}</span>
                </button>
                {openSection === 'shipping' && (
                  <div className="pb-3 text-[10px] font-normal normal-case tracking-normal leading-relaxed text-black/70">
                    {t('For return or exchange questions, contact ZENITH before placing your order.')}
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Description Block */}
            <div className="mt-4 text-[10px] leading-relaxed text-black/70">
              <p>{productDescription}</p>
            </div>
          </div>

          {/* Right/Center: Main Product Image + Arrow */}
          <div className="relative order-1 flex min-h-[380px] items-center justify-center lg:order-2 lg:col-span-8 lg:min-h-[540px]">
            {activeImage ? (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={t('Zoom image')}
                className="group relative flex h-full max-h-[540px] w-full cursor-zoom-in items-center justify-center"
              >
                <img
                  src={activeImage}
                  alt={productText(product, 'title')}
                  loading="eager"
                  decoding="async"
                  width="800"
                  height="1000"
                  className="max-h-[520px] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            ) : (
              <div className="flex h-80 items-center justify-center text-[10px] uppercase tracking-[0.2em] text-black/45">
                {t('Product image unavailable')}
              </div>
            )}

            {imageList.length > 1 && (
              <button
                type="button"
                onClick={handleNextImage}
                aria-label={t('Show product image {{number}}', { number: ((activeIndex + 1) % imageList.length) + 1 })}
                className="absolute end-0 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-lg text-black/60 transition hover:text-black sm:end-2"
              >
                ›
              </button>
            )}
          </div>
        </section>

        {/* Bottom Strip: YOU MAY ALSO LIKE */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-6">
            <h2 className="mb-5 text-center text-[9px] font-medium uppercase tracking-[0.22em] text-black/70">
              {t('You May Also Like')}
            </h2>

            <div className="flex gap-4 overflow-x-auto pb-3">
              {relatedProducts.map((related) => (
                <button
                  key={related.id || related.slug || related._id}
                  type="button"
                  onClick={() => openProductDetails(related)}
                  className="group flex h-24 w-20 shrink-0 items-center justify-center bg-transparent transition sm:h-28 sm:w-24"
                  title={productText(related, 'title')}
                >
                  <img
                    src={related.images?.front || '/image_e98eb2.jpg'}
                    alt={productText(related, 'title')}
                    loading="lazy"
                    decoding="async"
                    width="200"
                    height="250"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSizeGuideOpen(false);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="size-guide-title" className="w-full max-w-md border border-black/15 bg-[#E6E7E8] p-5 text-black shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-3">
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-black/50">{t('ZENITH')}</p>
                <h2 id="size-guide-title" className="text-sm font-semibold uppercase tracking-[0.16em]">{t('Size Guide')}</h2>
              </div>
              <button type="button" onClick={() => setSizeGuideOpen(false)} aria-label={t('Close size guide')} className="flex h-8 w-8 items-center justify-center border border-black/20 text-base">×</button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-black/65">
              {t('Select the size you usually wear. Stock availability for this piece is shown beside each size on the product page.')}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {SIZE_OPTIONS.map((size) => {
                const stock = stockForSize(size);
                const unavailable = hasSizeStock && stock <= 0;
                return (
                  <div key={size} className={`border p-2 text-center ${unavailable ? 'border-black/10 opacity-40' : 'border-black/20'}`}>
                    <p className="text-[10px] font-semibold"><bdi dir="ltr">{size}</bdi></p>
                    <p className="mt-1 text-[8px] text-black/60">{hasSizeStock ? (unavailable ? t('Sold out') : t('{{count}} left', { count: stock })) : '—'}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[9px] text-black/55">{t('Exact garment measurements are not available for this product.')}</p>
          </section>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomOpen && activeImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoomOpen(false)}>
          <button type="button" onClick={() => setZoomOpen(false)} aria-label={t('Close image zoom')} className="absolute end-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-white/30 text-lg text-white">×</button>
          <img src={activeImage} alt={productText(product, 'title')} loading="eager" decoding="async" width="800" height="1000" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </div>
  );
}