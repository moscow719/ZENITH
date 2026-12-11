import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { storeApi } from '../../services/api';
import { getLocalizedColorName, getLocalizedProductText, useLanguage } from '../../context/LanguageContext';

const ORDER_STAGES = [
  { value: 'pending', label: 'Received' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Preparing' },
  { value: 'shipped', label: 'On its way' },
  { value: 'delivered', label: 'Delivered' },
];

const PAYMENT_METHODS = {
  cod: 'Cash on Delivery',
  whatsapp: 'WhatsApp confirmation',
  card: 'Card',
  wallet: 'Wallet',
};

const PAYMENT_STATUS = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

const formatDate = (value, language) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

const formatStatus = (value = '', t = (text) => text) =>
  t(value.charAt(0).toUpperCase() + value.slice(1).toLowerCase());

const OrderProgress = ({ status }) => {
  const { t } = useLanguage();
  const normalizedStatus = String(status || '').toLowerCase();
  const currentIndex = ORDER_STAGES.findIndex((stage) => stage.value === normalizedStatus);

  return (
    <section className="border-y border-[#141413]/10 py-6 sm:py-8" aria-label={t('Order progress')}>
      {normalizedStatus === 'cancelled' && (
        <div className="mb-6 border border-rose-900/15 bg-rose-950/[0.04] px-4 py-3 text-sm text-rose-950">
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em]">{t('Order cancelled')}</p>
          <p className="mt-1 text-xs leading-5 text-rose-950/75">
            {t('This order is no longer moving through the delivery stages. Contact the studio if you need help.')}
          </p>
        </div>
      )}

      <ol className="grid grid-cols-5">
        {ORDER_STAGES.map((stage, index) => {
          const reached = currentIndex >= index;
          const completed = currentIndex > index || normalizedStatus === 'delivered';
          const current = currentIndex === index;
          return (
            <li key={stage.value} className="relative flex min-w-0 flex-col items-center text-center">
              {index < ORDER_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute start-1/2 top-[13px] h-px w-full ${
                    currentIndex > index ? 'bg-[#141413]' : 'bg-[#141413]/15'
                  }`}
                />
              )}
              <span
                aria-current={current ? 'step' : undefined}
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-[9px] font-semibold transition sm:h-8 sm:w-8 ${
                  completed
                    ? 'border-[#141413] bg-[#141413] text-[#F5F1EA]'
                    : current
                      ? 'border-[#141413] bg-[#F5F1EA] text-[#141413] ring-4 ring-[#141413]/10'
                      : reached
                        ? 'border-[#141413] bg-[#141413] text-[#F5F1EA]'
                        : 'border-[#141413]/20 bg-[#F5F1EA] text-[var(--zenith-ink-muted)]'
                }`}
              >
                {completed ? '✓' : String(index + 1).padStart(2, '0')}
              </span>
              <span className={`mt-2 px-0.5 text-[7px] uppercase leading-3 tracking-[0.04em] sm:text-[9px] sm:tracking-[0.1em] ${reached ? 'font-semibold text-[#141413]' : 'text-[var(--zenith-ink-muted)]'}`}>
                {t(stage.label)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default function OrderTrackingView() {
  const { language, t, formatPrice } = useLanguage();
  const { orderTrackingSession, closeOrderTracking } = useStore();
  const [orderNumber, setOrderNumber] = useState('');
  const [verificationType, setVerificationType] = useState('email');
  const [verificationValue, setVerificationValue] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const lookupOrder = useCallback(async ({ orderNumber: submittedNumber, type, value }) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const cleanNumber = submittedNumber.trim();
    const cleanValue = value.trim();
    if (!cleanNumber || !cleanValue) {
      setLoading(false);
      setOrder(null);
      setError('Enter your order number and the email or phone used at checkout.');
      return;
    }

    if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanValue)) {
      setLoading(false);
      setOrder(null);
      setError('Enter a valid email address.');
      return;
    }
    if (type === 'phone' && cleanValue.replace(/\D/g, '').length < 7) {
      setLoading(false);
      setOrder(null);
      setError('Enter a valid phone number.');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const verification = {
        orderNumber: cleanNumber,
        [type]: cleanValue,
      };
      const response = await storeApi.trackOrder(verification);
      if (requestIdRef.current === requestId) {
        setOrder(response.order || null);
      }
    } catch (requestError) {
      if (requestIdRef.current === requestId) {
        const isNotFound = String(requestError.message || '').toLowerCase().includes('order not found');
        setError(
          isNotFound
            ? "We couldn't find a matching order. Check your order number and verification details."
            : 'Order tracking is temporarily unavailable. Please try again in a moment.'
        );
      }
    } finally {
      if (requestIdRef.current === requestId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!orderTrackingSession) return undefined;

    const initialOrderNumber = orderTrackingSession.orderNumber || '';
    const initialType = orderTrackingSession.phone ? 'phone' : 'email';
    const initialValue = orderTrackingSession.phone || orderTrackingSession.email || '';
    setOrderNumber(initialOrderNumber);
    setVerificationType(initialType);
    setVerificationValue(initialValue);
    setOrder(null);
    setError('');

    if (initialOrderNumber && initialValue) {
      lookupOrder({
        orderNumber: initialOrderNumber,
        type: initialType,
        value: initialValue,
      });
    }

    return () => {
      requestIdRef.current += 1;
    };
  }, [orderTrackingSession?.requestId, lookupOrder]);

  useEffect(() => {
    if (!orderTrackingSession) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeOrderTracking();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [orderTrackingSession?.requestId, closeOrderTracking]);

  if (!orderTrackingSession) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    lookupOrder({
      orderNumber,
      type: verificationType,
      value: verificationValue,
    });
  };

  const discount = order?.discount || {};
  const paymentStatus = String(order?.paymentStatus || '').toLowerCase();

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#F5F1EA] text-[#141413]">
      <header className="sticky top-0 z-20 border-b border-[#141413]/10 bg-[#F5F1EA]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-7 sm:py-4">
          <div>
            <p className="text-[8px] uppercase tracking-[0.24em] text-[var(--zenith-ink-muted)]">{t('ZENITH')}</p>
            <h1 className="atelier-serif text-xl sm:text-2xl">{t('Order Tracking')}</h1>
          </div>
          <button
            type="button"
            onClick={closeOrderTracking}
            aria-label={t('Close order tracking')}
            className="flex h-10 w-10 items-center justify-center border border-[#141413]/20 text-xl transition hover:bg-[#141413] hover:text-[#F5F1EA]"
          >
            ×
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:px-7 sm:pb-20 sm:pt-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[8px] uppercase tracking-[0.24em] text-[var(--zenith-ink-muted)]">{t('A little closer to your door')}</p>
          <h2 className="atelier-serif mt-2 text-4xl sm:text-5xl">{t('Follow your order.')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-5 text-[var(--zenith-ink-muted)]">
            {t('Enter your order reference and the email or phone number used at checkout to see its latest status.')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-7 max-w-3xl border border-[#141413]/10 bg-[#EDE7DC]/60 p-4 shadow-sm sm:mt-9 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr_auto] sm:items-end">
            <label className="block text-[9px] font-semibold uppercase tracking-[0.16em]">
              {t('Order Number')}
              <input
                type="text"
                dir="ltr"
                required
                autoComplete="off"
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
                placeholder="ATL-…"
                className="mt-2 w-full border border-[#141413]/15 bg-[#F5F1EA] px-3 py-3 text-sm normal-case tracking-normal outline-none transition placeholder:text-[var(--zenith-ink-muted)] focus:border-[#141413]/50"
              />
            </label>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">{t('Verify with')}</span>
                <div className="flex border border-[#141413]/15 p-0.5" role="group" aria-label={t('Verification type')}>
                  {['email', 'phone'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={verificationType === type}
                      onClick={() => {
                        requestIdRef.current += 1;
                        setLoading(false);
                        setOrder(null);
                        setVerificationType(type);
                        setVerificationValue('');
                        setError('');
                      }}
                      className={`px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] transition ${
                        verificationType === type ? 'bg-[#141413] text-[#F5F1EA]' : 'text-[var(--zenith-ink-muted)] hover:text-[#141413]'
                      }`}
                    >
                      {t(type)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="sr-only" htmlFor="tracking-verification">
                {t(verificationType === 'email' ? 'Email used at checkout' : 'Phone used at checkout')}
              </label>
              <input
                id="tracking-verification"
                type={verificationType === 'email' ? 'email' : 'tel'}
                inputMode={verificationType === 'phone' ? 'tel' : 'email'}
                autoComplete={verificationType === 'email' ? 'email' : 'tel'}
                required
                dir={verificationType === 'email' || verificationType === 'phone' ? 'ltr' : undefined}
                value={verificationValue}
                onChange={(event) => setVerificationValue(event.target.value)}
                placeholder={t(verificationType === 'email' ? 'Email used at checkout' : 'Phone used at checkout')}
                className="w-full border border-[#141413]/15 bg-[#F5F1EA] px-3 py-3 text-sm outline-none transition placeholder:text-xs placeholder:text-[var(--zenith-ink-muted)] focus:border-[#141413]/50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 bg-[#141413] px-5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F5F1EA] transition hover:bg-[#343431] disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? t('Checking…') : t('Find Order')}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-4 border-s-2 border-rose-800 bg-rose-950/[0.04] px-3 py-2.5 text-xs leading-5 text-rose-950">
              {t(error)}
            </p>
          )}
        </form>

        {loading && (
          <div role="status" className="mx-auto mt-8 max-w-3xl border border-[#141413]/10 bg-white/40 px-5 py-6 text-center">
            <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[#141413]/20 border-t-[#141413] align-middle" />
            <span className="ms-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--zenith-ink-muted)]">{t('Finding your order')}</span>
          </div>
        )}

        {order && !loading && (
          <section className="mx-auto mt-8 max-w-5xl border border-[#141413]/10 bg-white/35 p-4 sm:mt-10 sm:p-7 lg:p-9">
            <div className="flex flex-col justify-between gap-3 border-b border-[#141413]/10 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-[var(--zenith-ink-muted)]">{t('Order reference')}</p>
                <h2 dir="ltr" className="atelier-serif mt-1 text-2xl sm:text-3xl">{order.orderNumber}</h2>
              </div>
              <span className="w-fit border border-[#141413]/15 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.15em]">
                {formatStatus(order.status, t)}
              </span>
            </div>

            <OrderProgress status={order.status} />

            <div className="grid gap-8 pt-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
              <div>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.19em] text-[var(--zenith-ink-muted)]">{t('Your selection')}</p>
                    <h3 className="atelier-serif mt-1 text-2xl">{t('Order Items')}</h3>
                  </div>
                  <span className="text-[9px] text-[var(--zenith-ink-muted)]">{t('{{count}} pieces', { count: order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0 })}</span>
                </div>

                <div className="divide-y divide-[#141413]/10 border-y border-[#141413]/10">
                  {(order.items || []).map((item, index) => (
                    <article key={`${item.title}-${index}`} className="flex gap-3 py-4 sm:gap-4">
                      <img
                        src={item.image || '/image_e98eb2.jpg'}
                        alt={getLocalizedProductText(item, 'title', language)}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        width="80"
                        height="100"
                        className="h-20 w-16 shrink-0 bg-[#EDE7DC] object-cover sm:h-24 sm:w-20"
                      />
                      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <div>
                          <h4 className="font-serif text-base leading-tight sm:text-lg">{getLocalizedProductText(item, 'title', language)}</h4>
                          <p className="mt-1 text-[9px] text-[var(--zenith-ink-muted)]">
                            {t('Size')} <bdi dir="ltr">{item.size}</bdi>{item.colorName ? ` · ${getLocalizedColorName(item.colorName, language)}` : ''} · {t('Qty')} <bdi dir="ltr">{item.quantity}</bdi>
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold tabular-nums">
                          {formatPrice(Number(item.price || 0) * Number(item.quantity || 0))}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 border-b border-[#141413]/10 pb-6 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.17em] text-[var(--zenith-ink-muted)]">{t('Delivery address')}</p>
                    <p className="mt-1 font-medium">{t(order.shippingCity)}{order.shippingGovernorate ? `، ${t(order.shippingGovernorate)}` : ''}</p>
                    {order.shippingAddress && <p className="mt-1 text-[10px] text-[var(--zenith-ink-muted)]">{order.shippingAddress}</p>}
                  </div>
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.17em] text-[var(--zenith-ink-muted)]">{t('Payment')}</p>
                    <p className="mt-1 font-medium">{t(PAYMENT_METHODS[order.paymentMethod] || formatStatus(order.paymentMethod))}</p>
                    <span className={`mt-1 inline-flex border px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] ${
                      paymentStatus === 'paid' ? 'border-emerald-900/20 bg-emerald-950/[0.04] text-emerald-900' :
                        paymentStatus === 'failed' || paymentStatus === 'refunded' ? 'border-rose-900/20 bg-rose-950/[0.04] text-rose-900' :
                          'border-[#141413]/15 text-[var(--zenith-ink-muted)]'
                    }`}>
                      {t(PAYMENT_STATUS[paymentStatus] || formatStatus(paymentStatus))}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 text-[9px] text-[var(--zenith-ink-muted)] sm:grid-cols-2">
                  <p>{t('Placed · {{date}}', { date: formatDate(order.createdAt, language) })}</p>
                  <p className="sm:text-end">{t('Last updated · {{date}}', { date: formatDate(order.updatedAt, language) })}</p>
                </div>
              </div>

              <aside className="h-fit border border-[#141413]/10 bg-[#EDE7DC]/65 p-4 sm:p-5">
                <p className="text-[8px] uppercase tracking-[0.19em] text-[var(--zenith-ink-muted)]">{t('At a glance')}</p>
                <h3 className="atelier-serif mt-1 text-2xl">{t('Summary')}</h3>
                <div className="mt-5 space-y-3 text-xs">
                  <div className="flex justify-between gap-3"><span className="text-[var(--zenith-ink-muted)]">{t('Subtotal')}</span><bdi dir="ltr">{formatPrice(order.subtotal || 0)}</bdi></div>
                  <div className="flex justify-between gap-3"><span className="text-[var(--zenith-ink-muted)]">{t('Shipping')}</span><bdi dir="ltr">{Number(order.shippingFee || 0) === 0 ? t('Complimentary') : formatPrice(order.shippingFee)}</bdi></div>
                  {Number(discount.amount || 0) > 0 && (
                    <div className="flex justify-between gap-3 text-emerald-900">
                      <span>{t('Discount')}{discount.code ? ` · ${discount.code}` : ''}</span>
                      <bdi dir="ltr">−{formatPrice(discount.amount)}</bdi>
                    </div>
                  )}
                  <div className="flex justify-between gap-3 border-t border-[#141413]/15 pt-3 text-sm font-semibold">
                    <span>{t('Total')}</span><bdi dir="ltr">{formatPrice(order.total || 0)}</bdi>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
