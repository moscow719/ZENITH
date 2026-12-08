import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';

const STAR_VALUES = [1, 2, 3, 4, 5];

const resolveApiBaseUrl = () => {
  const raw =
    (typeof import.meta !== 'undefined' &&
      (import.meta.env?.VITE_API_URL || import.meta.env?.VITE_API_BASE_URL)) ||
    '';
  return String(raw).trim().replace(/\/+$/, '');
};

const TRUST_HIGHLIGHTS = [
  {
    key: 'cash-on-delivery',
    labelKey: 'CASH ON DELIVERY',
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <rect x="2.5" y="6" width="19" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path strokeLinecap="round" d="M6 10h.01M18 14h.01" />
      </svg>
    ),
  },
  {
    key: 'fast-delivery',
    labelKey: '2-5 DAY DELIVERY',
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" />
        <circle cx="7.5" cy="17.5" r="1.75" />
        <circle cx="17.5" cy="17.5" r="1.75" />
      </svg>
    ),
  },
  {
    key: 'easy-exchanges',
    labelKey: 'EASY EXCHANGES',
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h13l-3-3m6 9H7l3 3" />
      </svg>
    ),
  },
  {
    key: 'free-replacement',
    labelKey: 'FREE REPLACEMENT',
    icon: (
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.5 12.2 2.3 2.3 4.7-4.8" />
      </svg>
    ),
  },
];

const ERROR_KEY_MAP = {
  REVIEW_AUTHOR_REQUIRED: 'Please enter your name',
  REVIEW_AUTHOR_TOO_LONG: 'Name is too long',
  REVIEW_RATING_INVALID: 'Please select a valid star rating',
  REVIEW_COMMENT_REQUIRED: 'Please write your review comment',
  REVIEW_COMMENT_TOO_SHORT: 'Review comment must be at least 5 characters',
  REVIEW_COMMENT_TOO_LONG: 'Review comment is too long',
  REVIEW_RATE_LIMIT_EXCEEDED: 'Too many reviews submitted. Please try again later',
};

export const CustomerReviewsSection = () => {
  const { t, productText } = useLanguage();
  const { products, showToast } = useStore();
  const apiBaseUrl = resolveApiBaseUrl();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ averageRating: 0, totalCount: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [productId, setProductId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadReviews = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/reviews?limit=15`);
        if (!response.ok) return;
        const data = await response.json();
        if (cancelled) return;
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        if (data.summary) {
          setSummary({
            averageRating: Number(data.summary.averageRating) || 0,
            totalCount: Number(data.summary.totalCount) || 0,
          });
        }
      } catch {
        // Keep empty state gracefully if API is unreachable
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [apiBaseUrl]);

  useEffect(() => {
    if (reviews.length <= 1 || formOpen) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % reviews.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [reviews.length, formOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = authorName.trim();
    const trimmedComment = comment.trim();
    if (!trimmedName) {
      showToast(t('Please enter your name'));
      return;
    }
    if (trimmedComment.length < 5) {
      showToast(t('Review comment must be at least 5 characters'));
      return;
    }

    setSubmitting(true);
    try {
      const selectedProduct = products.find((item) => item._id === productId);
      const response = await fetch(`${apiBaseUrl}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          authorName: trimmedName,
          productId: selectedProduct?._id || '',
          productTitle: selectedProduct?.title || t('ZENITH COLLECTION'),
          orderNumber: orderNumber.trim(),
          rating,
          comment: trimmedComment,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const messageKey = ERROR_KEY_MAP[payload.message] || 'Could not submit review';
        showToast(t(messageKey));
        return;
      }

      if (payload.review) {
        setReviews((prev) => [payload.review, ...prev]);
        setActiveIndex(0);
      }
      if (payload.summary) {
        setSummary({
          averageRating: Number(payload.summary.averageRating) || rating,
          totalCount: Number(payload.summary.totalCount) || 1,
        });
      }

      setAuthorName('');
      setProductId('');
      setOrderNumber('');
      setRating(5);
      setComment('');
      setFormOpen(false);
      showToast(t('Thank you for sharing your review'));
    } catch {
      showToast(t('Could not submit review'));
    } finally {
      setSubmitting(false);
    }
  };

  const activeReview = reviews[activeIndex] || null;
  const displayedAverage = summary.totalCount > 0 ? summary.averageRating.toFixed(1) : '5.0';

  return (
    <section
      aria-label={t('Customer reviews and store guarantees')}
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl border border-[#141413]/12 bg-[#EFEAE1] px-6 py-10 text-center shadow-sm sm:px-12 sm:py-12">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#6D28D9]">
          {t('CUSTOMER REVIEWS')}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
          <div className="flex items-center gap-1 text-amber-500" aria-hidden="true">
            {STAR_VALUES.map((star) => (
              <svg key={star} className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <bdi dir="ltr" className="text-xs font-extrabold tracking-wider text-[#141413] sm:text-sm">
            {displayedAverage} | {summary.totalCount} {t('REVIEWS')}
          </bdi>
        </div>

        <div className="mx-auto mt-7 min-h-[124px] max-w-2xl">
          {loading ? (
            <p className="text-sm text-[#6E6A63]">{t('Loading reviews...')}</p>
          ) : activeReview ? (
            <div>
              <blockquote className="text-base font-medium leading-relaxed text-[#141413] sm:text-xl">
                “{activeReview.comment}”
              </blockquote>

              <div className="mt-5 flex flex-col items-center gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-[#141413]">
                    {activeReview.authorName}
                  </span>
                  {activeReview.verifiedPurchase && (
                    <span className="rounded-full bg-[#141413] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5F1EA]">
                      {t('Verified Buyer')}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
                  {activeReview.productTitle}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#5C5852]">
              {t('No reviews yet. Be the first to share your experience with our pieces.')}
            </p>
          )}
        </div>

        {reviews.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {reviews.map((review, index) => (
              <button
                key={review._id || index}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={t('Review {{n}}', { n: index + 1 })}
                aria-pressed={activeIndex === index}
                className={`h-2 rounded-full transition-all ${
                  activeIndex === index
                    ? 'w-7 bg-[#6D28D9]'
                    : 'w-2 bg-[#141413]/20 hover:bg-[#141413]/40'
                }`}
              />
            ))}
          </div>
        )}

        <div className="mt-7">
          <button
            type="button"
            onClick={() => setFormOpen((open) => !open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#141413]/15 bg-[#F5F1EA] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#141413] transition hover:border-[#141413] hover:bg-white"
          >
            {formOpen ? t('Close Review Form') : t('Write a Review')}
          </button>
        </div>

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 max-w-xl rounded-2xl border border-[#141413]/12 bg-[#F5F1EA] p-5 text-start shadow-sm sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#4E4B45]">
                  {t('Your Name')} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={t('e.g. Youssef')}
                  className="min-h-11 w-full rounded-xl border border-[#141413]/15 bg-white px-3.5 text-sm text-[#141413] outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#4E4B45]">
                  {t('Piece (Optional)')}
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-[#141413]/15 bg-white px-3.5 text-sm text-[#141413] outline-none focus:border-[#6D28D9]"
                >
                  <option value="">{t('General Store Experience')}</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {productText(product, 'title') || product.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#4E4B45]">
                  {t('Rating')} *
                </span>
                <div className="flex items-center gap-1.5">
                  {STAR_VALUES.map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={t('{{count}} stars', { count: star })}
                      aria-pressed={rating >= star}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                        rating >= star
                          ? 'border-amber-400 bg-amber-50 text-amber-500'
                          : 'border-[#141413]/10 bg-white text-[#9E9A92]'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#4E4B45]">
                  {t('Order Number (Optional)')}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder={t('For Verified Buyer badge')}
                  className="min-h-11 w-full rounded-xl border border-[#141413]/15 bg-white px-3.5 text-sm text-[#141413] outline-none focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#4E4B45]">
                {t('Your Review')} *
              </label>
              <textarea
                required
                rows={3}
                minLength={5}
                maxLength={600}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('Share your feedback about fit, fabric quality, or delivery...')}
                className="w-full rounded-xl border border-[#141413]/15 bg-white p-3.5 text-sm text-[#141413] outline-none focus:border-[#6D28D9]"
              />
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 rounded-xl bg-[#141413] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#F5F1EA] transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting ? t('Submitting...') : t('Submit Review')}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="mt-6 rounded-3xl border border-[#141413]/12 bg-[#EFEAE1] px-6 py-6 shadow-sm sm:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_HIGHLIGHTS.map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-3.5 text-[#141413]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#6D28D9]/10 text-[#6D28D9]">
                {item.icon}
              </span>
              <span className="text-xs font-extrabold uppercase tracking-[0.12em]">
                {t(item.labelKey)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};