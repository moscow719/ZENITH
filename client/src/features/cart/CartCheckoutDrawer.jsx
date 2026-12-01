import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { storeApi } from '../../services/api';
import { getLocalizedProductText, useLanguage } from '../../context/LanguageContext';

const GOVERNORATES = [
  { name: 'Cairo', fee: 12 },
  { name: 'Giza', fee: 12 },
  { name: 'Alexandria', fee: 15 },
  { name: 'Dakahlia', fee: 18 },
  { name: 'Sharqia', fee: 18 },
];
const KNOWN_CITY_NAMES = [
  ...GOVERNORATES.map(({ name }) => name),
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'الشرقية',
];
const FALLBACK_SHIPPING_FEE = 15;

const normalizeName = (value) => String(value || '')
  .normalize('NFKC')
  .toLocaleLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();

const inputClassName =
  'w-full border border-[#141413]/15 bg-white/65 px-4 py-3 text-sm text-[#141413] outline-none transition placeholder:text-[#8B867D] focus:border-[#141413]/50 focus:bg-white';

export const CartCheckoutDrawer = ({ isOpen, onClose, initialStep = 'bag' }) => {
  const { language, t, formatPrice, productText, colorName } = useLanguage();
  const {
    cart,
    products,
    subtotal,
    couponCode,
    discountAmount,
    freeShippingThreshold,
    freeShippingProgress,
    remainingForFreeShipping,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyCoupon,
    showToast,
    openOrderTracking,
  } = useStore();

  const [step, setStep] = useState('bag');
  const [promoInput, setPromoInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    governorate: 'Cairo',
    city: '',
    addressLine: '',
    notes: '',
    paymentMethod: 'cod',
  });

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const discountedSubtotal = useMemo(
    () => Math.max(0, Number((subtotal - discountAmount).toFixed(2))),
    [subtotal, discountAmount]
  );
  const shippingFee = useMemo(() => {
    if (cart.length === 0 || discountedSubtotal >= freeShippingThreshold) return 0;
    const zone = GOVERNORATES.find((item) => item.name === formData.governorate);
    return zone ? zone.fee : FALLBACK_SHIPPING_FEE;
  }, [cart.length, discountedSubtotal, freeShippingThreshold, formData.governorate]);
  const finalTotal = useMemo(
    () => Number((discountedSubtotal + shippingFee).toFixed(2)),
    [discountedSubtotal, shippingFee]
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    setStep(initialStep === 'checkout' ? 'checkout' : 'bag');
    setReceipt(null);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [initialStep, isOpen, onClose]);

  useEffect(() => {
    setPromoInput(couponCode || '');
  }, [couponCode]);

  const handlePromoSubmit = async (event) => {
    event.preventDefault();
    await applyCoupon(promoInput);
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const buildWhatsAppUrl = (orderObj) => {
    const itemsText = (orderObj.items || cart)
      .map(
        (item) =>
          `- ${getLocalizedProductText(item, 'title', language)} (${t('Size')} ${item.size}${item.colorName ? `، ${colorName(item.colorName)}` : ''}) ×${item.quantity} — ${formatPrice(item.price * item.quantity)}`
      )
      .join('\n');

    const message = [
      `*${t('Atelier Wardrobe — Order Confirmation')}*`,
      t('Order #: {{number}}', { number: orderObj.orderNumber }),
      t('Name: {{name}}', { name: orderObj.customer.fullName }),
      t('Phone: {{phone}}', { phone: orderObj.customer.phone }),
      t('Address: {{address}}', { address: `${t(orderObj.shippingAddress.governorate)}, ${orderObj.shippingAddress.city} — ${orderObj.shippingAddress.addressLine}` }),
      t('Items'),
      itemsText,
      t('Subtotal: {{price}}', { price: formatPrice(orderObj.subtotal) }),
      orderObj.discountAmount > 0
        ? `${t('Discount')} (${orderObj.discountCode || 'PROMO'}): -${formatPrice(orderObj.discountAmount)}`
        : null,
      t('Shipping: {{price}}', { price: Number(orderObj.shippingFee) === 0 ? t('FREE') : formatPrice(orderObj.shippingFee) }),
      `*${t('Total: {{price}}', { price: formatPrice(orderObj.total) })}*`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  const handleCheckoutSubmit = async (event) => {
    event.preventDefault();

    const fullName = formData.fullName.trim();
    const city = formData.city.trim();
    if (!fullName || !formData.email.trim() || !formData.phone.trim()) {
      showToast(t('Please fill in your name, email, and phone number'));
      return;
    }

    if (!/\p{L}/u.test(fullName)) {
      showToast(t('Please enter a valid full name using letters'));
      return;
    }

    const normalizedName = normalizeName(fullName);
    const normalizedCity = normalizeName(city);
    const knownCities = KNOWN_CITY_NAMES.map(normalizeName);
    if (knownCities.includes(normalizedName) || (normalizedCity && normalizedName === normalizedCity)) {
      showToast(t('Please enter your full name, not a city name'));
      return;
    }

    if (!city || !formData.addressLine.trim()) {
      showToast(t('Please enter your city and street address'));
      return;
    }

    setSubmitting(true);
    const customer = {
      fullName,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    };
    const shippingAddress = {
      governorate: formData.governorate,
      city,
      addressLine: formData.addressLine.trim(),
      notes: formData.notes.trim(),
    };

    try {
      const orderItems = cart.map((item) => {
        const matchedProduct = products.find((product) =>
          [product._id, product.id].some(
            (id) => id && String(id) === String(item.productId)
          ) ||
          (item.sku && product.sku === item.sku) ||
          (item.slug && product.slug === item.slug)
        );
        const productReference = matchedProduct?._id || item.productId;
        const productSku = item.sku || matchedProduct?.sku;
        const productSlug = item.slug || matchedProduct?.slug;

        if (!productReference && !productSku && !productSlug) {
          throw new Error(t('A bag item is no longer available. Remove it and add it again.'));
        }

        return {
          product: productReference,
          sku: productSku,
          slug: productSlug,
          size: item.size,
          colorName: item.colorName || '',
          quantity: item.quantity,
          image: item.image,
        };
      });
      const payload = {
        customer,
        shippingAddress,
        items: orderItems,
        discountCode: couponCode || undefined,
        paymentMethod: formData.paymentMethod,
      };

      const response = await storeApi.createOrder(payload);
      if (!response.order) {
        throw new Error(t('The server did not return a confirmed order'));
      }

      setReceipt(response.order);
      clearCart();
      setStep('receipt');
      showToast(t('Order placed successfully'));
    } catch (error) {
      showToast(t('Order failed: {{message}}', { message: error.message || t('Please try again') }), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const closeFlow = () => {
    setReceipt(null);
    setStep('bag');
    onClose();
  };

  if (!isOpen) return null;

  const progressBar = (
    <div className="border-y border-[#141413]/10 bg-[#EDE7DC]/70 px-5 py-4 sm:px-7">
      <div className="mb-2 flex items-center justify-between gap-3 text-[11px]">
        <span className="text-[#6E6A63]">
          {remainingForFreeShipping === 0 && subtotal > 0
            ? t('Complimentary shipping unlocked')
            : t('Add {{price}} for complimentary shipping', { price: formatPrice(remainingForFreeShipping) })}
        </span>
        <span className="font-semibold tabular-nums">{freeShippingProgress}%</span>
      </div>
      <div
        className="h-1 w-full overflow-hidden bg-[#141413]/10"
        role="progressbar"
        aria-label={t('Progress toward free shipping')}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={freeShippingProgress}
      >
        <div
          className="h-full bg-[#141413] transition-all duration-500"
          style={{ width: `${freeShippingProgress}%` }}
        />
      </div>
    </div>
  );

  const orderTotals = (compact = false) => (
    <div className={`space-y-2 text-xs ${compact ? '' : 'border-t border-[#141413]/10 pt-4'}`}>
      <div className="flex justify-between text-[#6E6A63]">
        <span>{t('Subtotal')}</span>
        <bdi dir="ltr">{formatPrice(subtotal)}</bdi>
      </div>
      {discountAmount > 0 && (
        <div className="flex justify-between text-emerald-800">
          <span>{t('Discount ({{code}})', { code: couponCode })}</span>
          <bdi dir="ltr">−{formatPrice(discountAmount)}</bdi>
        </div>
      )}
      <div className="flex justify-between text-[#6E6A63]">
        <span>{t('Shipping · {{governorate}}', { governorate: t(formData.governorate) })}</span>
        <bdi dir="ltr">{shippingFee === 0 ? t('Complimentary') : formatPrice(shippingFee)}</bdi>
      </div>
      <div className="flex justify-between border-t border-[#141413]/15 pt-3 text-sm font-semibold">
        <span>{t('Total')}</span>
        <bdi dir="ltr">{formatPrice(finalTotal)}</bdi>
      </div>
    </div>
  );

  const closeButton = (
    <button
      type="button"
      onClick={closeFlow}
      aria-label={t('Close shopping bag')}
      className="flex h-10 w-10 items-center justify-center border border-[#141413]/20 text-xl transition hover:bg-[#141413] hover:text-[#F5F1EA]"
    >
      ×
    </button>
  );

  if (step === 'checkout') {
    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#F5F1EA] text-[#141413]">
        <header className="sticky top-0 z-20 border-b border-[#141413]/10 bg-[#F5F1EA]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-7 lg:px-10">
            <button
              type="button"
              onClick={() => setStep('bag')}
              className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#6E6A63] transition hover:text-[#141413]"
            >
              <><span className="rtl-mirror inline-block" aria-hidden="true">←</span> {t('Back to Bag')}</>
            </button>
            <div className="text-center">
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#6E6A63]">
                {t('Atelier Wardrobe')}
              </p>
              <h1 className="atelier-serif text-xl sm:text-2xl">{t('Secure Checkout')}</h1>
            </div>
            <button
              type="button"
              onClick={closeFlow}
              className="text-right text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6E6A63] transition hover:text-[#141413]"
            >
              {t('Continue Shopping')}
            </button>
          </div>
          {progressBar}
        </header>

        <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-7 sm:px-7 sm:py-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14 lg:px-10">
          <section className="min-w-0">
            <div className="mb-7">
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#8A847A]">
                {t('Stage 03 · Delivery')}
              </p>
              <h2 className="atelier-serif mt-1 text-3xl sm:text-4xl">{t('Where should we send it?')}</h2>
              <p className="mt-2 max-w-xl text-xs leading-5 text-[#6E6A63]">
                {t('Share your delivery details and we’ll prepare your Atelier Wardrobe pieces with care.')}
              </p>
            </div>

            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em] sm:col-span-2">
                  {t('Full Name')}
                  <input
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    dir="auto"
                    required
                    value={formData.fullName}
                    onChange={handleFieldChange}
                    className={inputClassName}
                    placeholder={t('Your full name')}
                  />
                </label>
                <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {t('Email Address')}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    dir="ltr"
                    required
                    value={formData.email}
                    onChange={handleFieldChange}
                    className={inputClassName}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {t('Phone Number')}
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    dir="ltr"
                    required
                    value={formData.phone}
                    onChange={handleFieldChange}
                    className={inputClassName}
                    placeholder={t('Your phone number')}
                  />
                </label>
              </div>

              <div className="border-t border-[#141413]/10 pt-5">
                <h3 className="atelier-serif text-2xl">{t('Delivery address')}</h3>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    {t('Governorate')}
                    <select
                      name="governorate"
                      value={formData.governorate}
                      onChange={handleFieldChange}
                      className={inputClassName}
                    >
                      {GOVERNORATES.map((zone) => (
                        <option key={zone.name} value={zone.name}>
                          {t(zone.name)} · {formatPrice(zone.fee)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    {t('City')}
                    <input
                      type="text"
                      name="city"
                      autoComplete="address-level2"
                      dir="auto"
                      required
                      value={formData.city}
                      onChange={handleFieldChange}
                      className={inputClassName}
                      placeholder={t('City or district')}
                    />
                  </label>
                  <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em] sm:col-span-2">
                    {t('Street Address')}
                    <input
                      type="text"
                      name="addressLine"
                      autoComplete="street-address"
                      dir="auto"
                      required
                      value={formData.addressLine}
                      onChange={handleFieldChange}
                      className={inputClassName}
                      placeholder={t('Building, street and apartment')}
                    />
                  </label>
                  <label className="space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em] sm:col-span-2">
                    {t('Delivery Notes')} <span className="font-normal normal-case tracking-normal">· {t('Optional')}</span>
                    <textarea
                      name="notes"
                      rows="3"
                      value={formData.notes}
                      onChange={handleFieldChange}
                      className={`${inputClassName} resize-y`}
                      dir="auto"
                      placeholder={t('Anything our courier should know?')}
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-[#141413]/10 pt-5">
                <h3 className="atelier-serif text-2xl">{t('Payment')}</h3>
                <label className="mt-4 block space-y-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {t('Payment Method')}
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleFieldChange}
                    className={inputClassName}
                  >
                    <option value="cod">{t('Cash on Delivery')}</option>
                    <option value="whatsapp">{t('Confirm via WhatsApp')}</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || cart.length === 0}
                className="w-full bg-[#141413] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5F1EA] transition hover:bg-[#343431] disabled:cursor-not-allowed disabled:opacity-50 sm:hidden"
              >
                {submitting ? t('Preparing your order…') : t('Place Order · {{price}}', { price: formatPrice(finalTotal) })}
              </button>
            </form>
          </section>

          <aside className="h-fit border border-[#141413]/10 bg-[#EDE7DC]/70 p-5 sm:p-6 lg:sticky lg:top-36">
            <div className="flex items-end justify-between border-b border-[#141413]/10 pb-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#6E6A63]">{t('Your selection')}</p>
                <h2 className="atelier-serif text-2xl">{t('Order Summary')}</h2>
              </div>
              <span className="text-xs text-[#6E6A63]">{t('{{count}} pieces', { count: itemCount })}</span>
            </div>
            <div className="max-h-64 space-y-4 overflow-y-auto py-5">
              {cart.map((item, index) => (
                <div key={item.key} className="flex gap-3">
                  <div className="relative h-20 w-16 shrink-0 bg-[#E3DDD2]">
                    <img
                      src={item.image}
                      alt={productText(item, 'title')}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      width="64"
                      height="80"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141413] px-1 text-[9px] text-[#F5F1EA]">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between gap-2 text-xs">
                    <div>
                      <p className="line-clamp-2 font-medium">{productText(item, 'title')}</p>
                      <p className="mt-1 text-[10px] text-[#6E6A63]">
                        {t('Size')} <bdi dir="ltr">{item.size}</bdi>{item.colorName ? ` · ${colorName(item.colorName)}` : ''}
                      </p>
                    </div>
                    <bdi dir="ltr" className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</bdi>
                  </div>
                </div>
              ))}
            </div>
            {orderTotals()}
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || cart.length === 0}
              className="mt-5 hidden w-full bg-[#141413] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5F1EA] transition hover:bg-[#343431] disabled:cursor-not-allowed disabled:opacity-50 sm:block"
            >
              {submitting ? 'Preparing your order…' : 'Place Order'}
            </button>
            <p className="mt-3 text-center text-[9px] leading-4 text-[#777167]">
              {t('Your order total is confirmed securely before it reaches our studio.')}
            </p>
          </aside>
        </main>
      </div>
    );
  }

  if (step === 'receipt' && receipt) {
    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#F5F1EA] px-4 py-8 text-[#141413] sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <header className="flex items-center justify-between border-b border-[#141413]/15 pb-5">
            <div>
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#6E6A63]">{t('Atelier Wardrobe')}</p>
              <p className="atelier-serif text-2xl">{t('Order confirmation')}</p>
            </div>
            {closeButton}
          </header>

          <main className="py-10 sm:py-14">
            <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-800">{t('Order received')}</p>
            <h1 className="atelier-serif mt-2 text-4xl sm:text-5xl">{t('Thank you, {{name}}.', { name: receipt.customer.fullName })}</h1>
            <p className="mt-3 text-sm text-[#6E6A63]">
              {t('Your reference is')} <bdi dir="ltr" className="font-semibold text-[#141413]">{receipt.orderNumber}</bdi>.
            </p>

            <div className="mt-8 grid gap-8 border-y border-[#141413]/15 py-7 sm:grid-cols-[1fr_280px]">
              <div className="space-y-4">
                <h2 className="atelier-serif text-2xl">{t('Pieces in your order')}</h2>
                {receipt.items.map((item, index) => (
                  <div key={`${item.product || item.title}-${index}`} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={productText(item, 'title')}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      width="48"
                      height="64"
                      className="h-16 w-12 bg-[#E3DDD2] object-cover"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-medium">{productText(item, 'title')}</p>
                      <p className="mt-1 text-[#6E6A63]">
                        {t('Size')} <bdi dir="ltr">{item.size}</bdi>{item.colorName ? ` · ${colorName(item.colorName)}` : ''} · {t('Qty')} <bdi dir="ltr">{item.quantity}</bdi>
                      </p>
                    </div>
                    <bdi dir="ltr" className="text-xs font-medium">{formatPrice(item.price * item.quantity)}</bdi>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-xs">
                <h2 className="atelier-serif mb-4 text-2xl">{t('Summary')}</h2>
                <div className="flex justify-between"><span>{t('Subtotal')}</span><bdi dir="ltr">{formatPrice(receipt.subtotal)}</bdi></div>
                {receipt.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>{t('Discount ({{code}})', { code: receipt.discountCode })}</span>
                    <bdi dir="ltr">−{formatPrice(receipt.discountAmount)}</bdi>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t('Shipping')}</span>
                  <bdi dir="ltr">{Number(receipt.shippingFee) === 0 ? t('Complimentary') : formatPrice(receipt.shippingFee)}</bdi>
                </div>
                <div className="mt-3 flex justify-between border-t border-[#141413]/15 pt-3 text-sm font-semibold">
                  <span>{t('Total')}</span><bdi dir="ltr">{formatPrice(receipt.total)}</bdi>
                </div>
                <p className="pt-3 text-[10px] leading-4 text-[#6E6A63]">
                  {receipt.customer.fullName} · <bdi dir="ltr">{receipt.customer.phone}</bdi><br />
                  {t(receipt.shippingAddress.governorate)}، {receipt.shippingAddress.city}, {receipt.shippingAddress.addressLine}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(receipt)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-[#141413] px-4 py-4 text-center text-[9px] font-semibold uppercase tracking-[0.15em] text-[#F5F1EA] transition hover:bg-[#343431]"
              >
                {t('Send Order on WhatsApp')}
              </a>
              <button
                type="button"
                onClick={() => openOrderTracking({
                  orderNumber: receipt.orderNumber,
                  email: receipt.customer.email,
                })}
                className="flex-1 border border-[#141413] px-4 py-4 text-[9px] font-semibold uppercase tracking-[0.15em] transition hover:bg-[#EDE7DC]"
              >
                {t('Track This Order')}
              </button>
              <button
                type="button"
                onClick={closeFlow}
                className="flex-1 border border-[#141413]/25 px-4 py-4 text-[9px] font-semibold uppercase tracking-[0.15em] transition hover:bg-[#EDE7DC]"
              >
                {t('Continue Shopping')}
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#141413]/60 p-2 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeFlow();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        className="flex max-h-[94dvh] min-h-0 w-full max-w-6xl flex-col overflow-hidden border border-[#F5F1EA]/50 bg-[#F5F1EA] text-[#141413] shadow-[0_30px_100px_rgba(0,0,0,0.3)] sm:max-h-[90dvh]"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.24em] text-[#6E6A63]">{t('Atelier Wardrobe')}</p>
            <h1 id="bag-title" className="atelier-serif text-2xl sm:text-3xl">
              {t('Your Bag')} <bdi dir="ltr" className="font-sans text-xs text-[#6E6A63]">({itemCount})</bdi>
            </h1>
          </div>
          {closeButton}
        </header>

        {progressBar}

        {cart.length === 0 ? (
          <div className="flex min-h-[300px] flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <p className="text-[9px] uppercase tracking-[0.24em] text-[#8A847A]">{t('A considered collection')}</p>
            <h2 className="atelier-serif mt-3 text-3xl">{t('Your bag is waiting.')}</h2>
            <p className="mt-2 max-w-sm text-xs leading-5 text-[#6E6A63]">
              {t('Discover a piece that feels like it was made for you, then find it here.')}
            </p>
            <button
              type="button"
              onClick={closeFlow}
              className="mt-6 border border-[#141413] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition hover:bg-[#141413] hover:text-[#F5F1EA]"
            >
              {t('Continue Shopping')}
            </button>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_350px] lg:overflow-hidden">
            <div className="min-w-0 px-4 py-4 sm:px-7 sm:py-6 lg:overflow-y-auto">
              <div className="mb-4 hidden grid-cols-[minmax(0,1fr)_110px_100px] gap-4 border-b border-[#141413]/15 pb-3 text-[9px] uppercase tracking-[0.18em] text-[#8A847A] sm:grid">
                <span>{t('Selected pieces')}</span>
                <span>{t('Quantity')}</span>
                <span className="text-right">{t('Price')}</span>
              </div>
              <div className="divide-y divide-[#141413]/10">
                {cart.map((item, index) => (
                  <article key={item.key} className="flex gap-3 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_110px_100px] sm:items-center sm:gap-4 sm:py-5">
                    <div className="flex min-w-0 flex-1 gap-3 sm:gap-4">
                      <img
                        src={item.image}
                        alt={productText(item, 'title')}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        width="96"
                        height="128"
                        className="h-28 w-20 shrink-0 bg-[#E3DDD2] object-cover sm:h-32 sm:w-24"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                        <div>
                          <h2 className="line-clamp-2 font-serif text-lg leading-tight sm:text-xl">{productText(item, 'title')}</h2>
                          <p className="mt-1 text-[10px] text-[#6E6A63]">
                            {t('Size')} <bdi dir="ltr">{item.size}</bdi>{item.colorName ? ` · ${colorName(item.colorName)}` : ''}
                          </p>
                          <bdi dir="ltr" className="mt-2 text-xs font-medium sm:hidden">{formatPrice(item.price * item.quantity)}</bdi>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="w-fit text-[9px] uppercase tracking-[0.16em] text-[#8A847A] underline underline-offset-4 transition hover:text-[#141413]"
                        >
                          {t('Remove')}
                        </button>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end justify-center gap-2 sm:items-start">
                      <span className="text-[9px] uppercase tracking-[0.15em] text-[#8A847A] sm:hidden">{t('Qty')}</span>
                      <div className="inline-flex h-9 items-center border border-[#141413]/20">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -1)}
                          aria-label={t('Decrease quantity of {{title}}', { title: productText(item, 'title') })}
                          className="h-full w-8 text-base transition hover:bg-[#EDE7DC]"
                        >
                          −
                        </button>
                        <bdi dir="ltr" className="w-7 text-center text-xs tabular-nums">{item.quantity}</bdi>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, 1)}
                          aria-label={t('Increase quantity of {{title}}', { title: productText(item, 'title') })}
                          className="h-full w-8 text-base transition hover:bg-[#EDE7DC]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <p className="hidden text-right text-sm font-medium tabular-nums sm:block">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <aside className="border-t border-[#141413]/10 bg-[#EDE7DC]/65 px-5 py-5 sm:px-7 lg:overflow-y-auto lg:border-l lg:border-t-0 lg:px-6 lg:py-7">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#8A847A]">{t('The final details')}</p>
              <h2 className="atelier-serif mt-1 text-2xl">{t('Order Summary')}</h2>

              <form onSubmit={handlePromoSubmit} className="mt-5">
                <label htmlFor="bag-promo" className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em]">
                  {t('Promotion code')}
                </label>
                <div className="flex">
                  <input
                    id="bag-promo"
                    type="text"
                    dir="ltr"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    placeholder={t('Enter code')}
                    className="min-w-0 flex-1 border border-r-0 border-[#141413]/20 bg-[#F5F1EA] px-3 py-3 text-xs uppercase outline-none placeholder:normal-case placeholder:text-[#8A847A] focus:border-[#141413]/50"
                  />
                  <button
                    type="submit"
                    className="border border-[#141413]/25 px-4 text-[9px] font-semibold uppercase tracking-[0.14em] transition hover:bg-[#141413] hover:text-[#F5F1EA]"
                  >
                    {t('Apply')}
                  </button>
                </div>
              </form>

              <div className="mt-6">{orderTotals()}</div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-6 w-full bg-[#141413] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5F1EA] transition hover:bg-[#343431]"
              >
                {t('Proceed to Checkout')}
              </button>
              <button
                type="button"
                onClick={closeFlow}
                className="mt-3 w-full py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#6E6A63] transition hover:text-[#141413]"
              >
                {t('Continue Shopping')}
              </button>
              <p className="mt-4 text-center text-[9px] leading-4 text-[#8A847A]">
                {t('Shipping and final totals are confirmed when your order is placed.')}
              </p>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
};
