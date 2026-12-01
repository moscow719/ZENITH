export const DEFAULT_OG_IMAGE = '/image_e98eb2.jpg';
export const META_DESCRIPTION_MAX_LENGTH = 160;

export const SITE_META = {
  en: {
    siteName: 'Atelier Wardrobe',
    locale: 'en_US',
    homeTitle: 'Atelier Wardrobe — Heavyweight Sweatshirts and Knitwear',
    homeDescription:
      'Structured heavyweight sweatshirts, hoodies and knitwear. Explore the collection on an interactive 3D rack, pick your size and order online.',
    trackingTitle: 'Track Your Order',
    trackingDescription:
      'Check the status of your Atelier Wardrobe order with your order number and email or phone.',
  },
  ar: {
    siteName: 'أتيليه ووردروب',
    locale: 'ar_EG',
    homeTitle: 'أتيليه ووردروب — سويت شيرت وتريكو بخامات ثقيلة',
    homeDescription:
      'سويت شيرت وهوديز وتريكو بخامات ثقيلة وتصميم متين. استكشف المجموعة على رف ثلاثي الأبعاد، واختر مقاسك واطلب أونلاين.',
    trackingTitle: 'تتبّع طلبك',
    trackingDescription:
      'تابع حالة طلبك من أتيليه ووردروب باستخدام رقم الطلب والبريد الإلكتروني أو رقم الهاتف.',
  },
};

export const ADMIN_META = {
  siteName: 'Atelier Admin',
  description: 'Atelier Wardrobe store administration.',
  robots: 'noindex, nofollow',
};

export const getSiteMeta = (language) => SITE_META[language] || SITE_META.en;

export const formatPageTitle = (pageTitle, siteName) =>
  pageTitle ? `${pageTitle} | ${siteName}` : siteName;

export const truncateDescription = (text, maxLength = META_DESCRIPTION_MAX_LENGTH) => {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const clipped = normalized.slice(0, maxLength - 1);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}…`;
};
