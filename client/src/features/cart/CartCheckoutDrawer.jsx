import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';
import { storeApi } from '../../services/api';

const GOVERNORATES = [
  'Cairo',
  'Giza',
  'Alexandria',
  'Dakahlia',
  'Red Sea',
  'Beheira',
  'Fayoum',
  'Gharbia',
  'Ismailia',
  'Menofia',
  'Minya',
  'Qalyubia',
  'New Valley',
  'Suez',
  'Aswan',
  'Assiut',
  'Beni Suef',
  'Port Said',
  'Damietta',
  'Sharkia',
  'South Sinai',
  'Kafr El Sheikh',
  'Matrouh',
  'Luxor',
  'Qena',
  'North Sinai',
  'Sohag',
];

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const getFocusableElements = (container) => {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.offsetParent !== null
  );
};

const normalizeIdentityText = (value) =>
  value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const KNOWN_CITY_NAMES = new Set([
  'cairo',
  'القاهرة',
  'giza',
  'الجيزة',
  'alexandria',
  'الإسكندرية',
]);

export const CartCheckoutDrawer = ({ isOpen, initialStep = 'bag', onClose }) => {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();
  const { formatPrice, t } = useLanguage();

  const [step, setStep] = useState(initialStep === 'checkout' ? 'checkout' : 'cart');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [verificationChallengeId, setVerificationChallengeId] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [checkoutToken, setCheckoutToken] = useState('');

  const [customerInfo, setCustomerInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    governorate: 'Cairo',
    city: '',
    address: '',
    notes: '',
    paymentMethod: 'cod', // 'cod' | 'instapay' | 'vodafone_cash'
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 3500;
  const baseShippingFee =
    cart.length === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : 120;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount || 0 : 0;
  const total = Math.max(0, subtotal - discountAmount + baseShippingFee);

  const updateCustomerField = (field, value) => {
    setCustomerInfo((current) => ({ ...current, [field]: value }));
    if (field === 'email' || field === 'phone') {
      setVerificationChallengeId('');
      setVerificationCode('');
      setVerificationMessage('');
      setCheckoutToken('');
    }
  };

  const handleClose = useCallback(() => {
    if (step === 'receipt') {
      setStep('cart');
      setReceipt(null);
      setAppliedCoupon(null);
      setCouponCode('');
    }
    onClose?.();
    const previousFocus = previousFocusRef.current;
    if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
    previousFocusRef.current = null;
  }, [onClose, step]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (!previousFocusRef.current) previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const focusables = getFocusableElements(container);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) {
          event.preventDefault();
          container.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !container.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !container.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [handleClose, isOpen, step]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    if (!couponCode.trim()) return;

    setIsApplyingCoupon(true);
    try {
      const res = await storeApi.validateCoupon(couponCode.trim(), subtotal);
      setAppliedCoupon(res.coupon || res.data || res);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || t('Invalid or expired coupon code'));
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (
      !customerInfo.fullName.trim() ||
      !customerInfo.email.trim() ||
      !customerInfo.phone.trim() ||
      !customerInfo.city.trim() ||
      !customerInfo.address.trim()
    ) {
      setFormError(t('Please fill in all required shipping fields'));
      return;
    }

    const normalizedName = normalizeIdentityText(customerInfo.fullName);
    if (!/\p{L}/u.test(customerInfo.fullName)) {
      setFormError(t('Please enter a valid full name using letters'));
      return;
    }
    if (
      KNOWN_CITY_NAMES.has(normalizedName) ||
      normalizedName === normalizeIdentityText(customerInfo.city)
    ) {
      setFormError(t('Please enter your full name, not a city name'));
      return;
    }

    setIsSubmitting(true);
    try {
      let verifiedCheckoutToken = checkoutToken;
      if (!verificationChallengeId) {
        const response = await storeApi.requestCheckoutVerification({
          email: customerInfo.email.trim(),
          phone: customerInfo.phone.trim(),
        });
        if (!response?.challengeId) throw new Error(t('Please try again'));
        setVerificationChallengeId(response.challengeId);
        setVerificationCode('');
        setVerificationMessage(t('Verification code sent to your email.'));
        return;
      }

      if (!verifiedCheckoutToken) {
        const verification = await storeApi.verifyCheckoutVerification({
          challengeId: verificationChallengeId,
          email: customerInfo.email.trim(),
          phone: customerInfo.phone.trim(),
          code: verificationCode.trim(),
        });
        verifiedCheckoutToken = verification?.checkoutToken || '';
        if (!verifiedCheckoutToken) throw new Error(t('Please try again'));
        setCheckoutToken(verifiedCheckoutToken);
      }

      const payload = {
        customer: {
          fullName: customerInfo.fullName.trim(),
          email: customerInfo.email.trim(),
          phone: customerInfo.phone.trim(),
        },
        shippingAddress: {
          governorate: customerInfo.governorate,
          city: customerInfo.city.trim(),
          addressLine: customerInfo.address.trim(),
          notes: customerInfo.notes.trim(),
        },
        items: cart.map((item) => ({
          productId: item.productId,
          sku: item.sku,
          slug: item.slug,
          size: item.size || 'M',
          colorName: item.colorName || '',
          quantity: item.quantity,
        })),
        paymentMethod: customerInfo.paymentMethod,
        discountCode: appliedCoupon ? couponCode.trim() : undefined,
        checkoutToken: verifiedCheckoutToken,
      };

      const res = await storeApi.createOrder(payload);
      if (!res?.order) throw new Error(t('The server did not return a confirmed order'));
      setReceipt(res.order);
      clearCart();
      setStep('receipt');
    } catch (err) {
      setFormError(err.message || t('Failed to place order. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerificationCode = async () => {
    setFormError('');
    setVerificationMessage('');
    setIsSubmitting(true);
    try {
      const response = await storeApi.requestCheckoutVerification({
        email: customerInfo.email.trim(),
        phone: customerInfo.phone.trim(),
      });
      if (!response?.challengeId) throw new Error(t('Please try again'));
      setVerificationChallengeId(response.challengeId);
      setVerificationCode('');
      setCheckoutToken('');
      setVerificationMessage(t('Verification code sent to your email.'));
    } catch (error) {
      setFormError(error.message || t('Please try again'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  if (step === 'receipt' && receipt) {
    return (
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('Order confirmation')}
        className="fixed inset-0 z-[60] overflow-y-auto bg-[#F5F1EA] px-4 py-8 text-[#141413] outline-none sm:px-8 sm:py-12"
      >
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#141413]/10 bg-white p-6 shadow-xl sm:p-10">
          <div className="flex items-start justify-between gap-4 border-b border-[#141413]/10 pb-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-9 w-9 text-emerald-700" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#141413]/60">
                  {t('Order Confirmed')}
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl">
                  {t('Thank you for your order')}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('Close')}
              className="rounded-full border border-[#141413]/15 p-2 text-[#141413]/70 transition hover:bg-[#141413]/5 hover:text-[#141413]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-[#F5F1EA]/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="block text-xs text-[#141413]/60">{t('Order Number')}</span>
              <span className="font-mono font-semibold">
                {receipt.orderNumber || receipt._id || 'ZEN-CONFIRMED'}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#141413]/60">{t('Payment Method')}</span>
              <span className="font-medium capitalize">
                {receipt.paymentMethod || customerInfo.paymentMethod}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#141413]/60">{t('Shipping To')}</span>
              <span className="font-medium">
                {customerInfo.governorate}, {customerInfo.city}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#141413]/60">{t('Total Paid / Due')}</span>
              <span className="font-semibold">
                {formatPrice(receipt.total ?? total)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full bg-[#141413] px-7 py-3 text-sm font-medium text-[#F5F1EA] transition hover:bg-[#141413]/90"
            >
              {t('Continue Shopping')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'checkout') {
    return (
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('Secure Checkout')}
        className="fixed inset-0 z-[60] overflow-y-auto bg-[#F5F1EA] text-[#141413] outline-none"
      >
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
          <div className="flex items-center justify-between border-b border-[#141413]/15 pb-5">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#141413]/80 transition hover:text-[#141413]"
            >
              <ArrowRight className="h-4 w-4 rotate-180" />
              {t('Back to Cart')}
            </button>
            <h2 className="font-serif text-2xl sm:text-3xl">{t('Secure Checkout')}</h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('Close')}
              className="rounded-full border border-[#141413]/15 p-2 text-[#141413]/70 transition hover:bg-[#141413]/5 hover:text-[#141413]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={handleCheckoutSubmit}
            className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="space-y-6 rounded-2xl border border-[#141413]/10 bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="font-serif text-xl">{t('Shipping Details')}</h3>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}
              {verificationMessage ? (
                <p role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  {verificationMessage}
                </p>
              ) : null}
              {verificationChallengeId ? (
                <div>
                  <label htmlFor="checkout-verification-code" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Email verification code')} *
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="checkout-verification-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      dir="ltr"
                      maxLength={6}
                      required={!checkoutToken}
                      value={verificationCode}
                      onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="min-w-0 flex-1 rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm tracking-[0.3em] outline-none focus:border-[#141413]"
                    />
                    {!checkoutToken ? (
                      <button
                        type="button"
                        onClick={handleResendVerificationCode}
                        disabled={isSubmitting}
                        className="rounded-xl border border-[#141413]/20 px-4 py-2 text-xs font-medium hover:bg-[#141413]/5 disabled:opacity-50"
                      >
                        {t('Resend code')}
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-full-name" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Full Name')} *
                  </label>
                  <input
                    id="checkout-full-name"
                    type="text"
                    required
                    value={customerInfo.fullName}
                    autoComplete="name"
                    onChange={(e) => updateCustomerField('fullName', e.target.value)}
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Email')} *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={customerInfo.email}
                    autoComplete="email"
                    onChange={(e) => updateCustomerField('email', e.target.value)}
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-phone" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Phone Number')} *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customerInfo.phone}
                    autoComplete="tel"
                    onChange={(e) => updateCustomerField('phone', e.target.value)}
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-governorate" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Governorate')} *
                  </label>
                  <select
                    id="checkout-governorate"
                    value={customerInfo.governorate}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, governorate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  >
                    {GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        {t(gov)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-city" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('City / District')} *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={customerInfo.city}
                    autoComplete="address-level2"
                    onChange={(e) => updateCustomerField('city', e.target.value)}
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-payment-method" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                    {t('Payment Method')}
                  </label>
                  <select
                    id="checkout-payment-method"
                    value={customerInfo.paymentMethod}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        paymentMethod: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                  >
                    <option value="cod">{t('Cash on Delivery')}</option>
                    <option value="instapay">InstaPay</option>
                    <option value="vodafone_cash">Vodafone Cash</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                  {t('Street Address')} *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={customerInfo.address}
                  autoComplete="street-address"
                  onChange={(e) => updateCustomerField('address', e.target.value)}
                  className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="checkout-notes" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#141413]/70">
                  {t('Delivery Notes')}
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={customerInfo.notes}
                  onChange={(e) => updateCustomerField('notes', e.target.value)}
                  className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none focus:border-[#141413]"
                />
              </div>
            </div>

            <div className="h-fit space-y-5 rounded-2xl border border-[#141413]/10 bg-white p-6 shadow-sm lg:col-span-5">
              <h3 className="font-serif text-xl">{t('Order Summary')}</h3>

              <div className="max-h-60 space-y-3 overflow-y-auto border-b border-[#141413]/10 pb-4">
                {cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-[#141413]/60">
                        {item.size || 'M'} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#141413]/70">{t('Subtotal')}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>{t('Discount')}</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#141413]/70">{t('Shipping')}</span>
                  <span>
                    {baseShippingFee === 0 ? t('Free') : formatPrice(baseShippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#141413]/10 pt-3 text-base font-semibold">
                  <span>{t('Total')}</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full rounded-full bg-[#141413] py-3.5 text-sm font-medium text-[#F5F1EA] transition hover:bg-[#141413]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting
                  ? t('Processing checkout...')
                  : checkoutToken
                    ? t('Place Order')
                    : verificationChallengeId
                      ? t('Verify code and place order')
                      : t('Send verification code')}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-[#141413]/60">
                <ShieldCheck className="h-4 w-4" />
                <span>{t('Encrypted & verified checkout')}</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('Shopping Bag')}
        className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] text-[#141413] shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-[#141413]/10 px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl">{t('Shopping Bag')}</h2>
            <p className="text-xs text-[#141413]/60">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} {t('items')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('Close')}
            className="rounded-full border border-[#141413]/15 p-2 text-[#141413]/70 transition hover:bg-[#141413]/5 hover:text-[#141413]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Sparkles className="mb-3 h-8 w-8 text-[#141413]/40" />
              <p className="font-serif text-xl">{t('Your bag is empty')}</p>
              <p className="mt-1 text-sm text-[#141413]/60">
                {t('Explore our latest pieces to get started.')}
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 rounded-xl border border-[#141413]/10 bg-white p-3.5"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-20 w-16 rounded-lg object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-medium">{item.title}</h3>
                      <p className="text-xs text-[#141413]/60">
                        {t('Size')}: {item.size || 'M'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.key)
                      }
                      aria-label={t('Remove item')}
                      className="p-1 text-[#141413]/50 transition hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#141413]/20">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.key, -1)
                        }
                        aria-label={t('Decrease quantity')}
                        className="p-1.5 text-[#141413]/70 hover:text-[#141413]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.key, 1)
                        }
                        aria-label={t('Increase quantity')}
                        className="p-1.5 text-[#141413]/70 hover:text-[#141413]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="space-y-4 border-t border-[#141413]/10 bg-white px-6 py-5">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#141413]/40" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder={t('Coupon code')}
                  className="w-full rounded-xl border border-[#141413]/20 bg-[#FAF8F5] py-2 pr-3 pl-9 text-sm outline-none focus:border-[#141413]"
                />
              </div>
              <button
                type="submit"
                disabled={isApplyingCoupon}
                className="rounded-xl border border-[#141413] px-4 py-2 text-xs font-medium transition hover:bg-[#141413] hover:text-[#F5F1EA]"
              >
                {isApplyingCoupon ? '...' : t('Apply')}
              </button>
            </form>

            {couponError && (
              <p className="text-xs text-red-600">{couponError}</p>
            )}
            {appliedCoupon && (
              <p className="text-xs text-emerald-700">
                {t('Coupon applied')}: -{formatPrice(discountAmount)}
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#141413]/70">{t('Subtotal')}</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#141413]/60">
                <span>{t('Shipping')}</span>
                <span>
                  {baseShippingFee === 0 ? t('Free') : formatPrice(baseShippingFee)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="w-full rounded-full bg-[#141413] py-3.5 text-sm font-medium text-[#F5F1EA] transition hover:bg-[#141413]/90"
            >
              {t('Proceed to Checkout')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartCheckoutDrawer;