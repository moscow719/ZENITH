import { useEffect } from 'react';

const upsertMetaTag = (attribute, key, content) => {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!content) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  if (element.getAttribute('content') !== content) element.setAttribute('content', content);
};

const toAbsoluteUrl = (value) => {
  if (!value) return '';
  try {
    return new URL(value, window.location.origin).href;
  } catch {
    return '';
  }
};

/**
 * Keeps document.title plus description, robots, Open Graph and Twitter card
 * tags in sync with the current SPA view.
 */
export function useDocumentMeta({
  title,
  description,
  image,
  type = 'website',
  siteName,
  locale,
  robots = 'index, follow',
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const imageUrl = toAbsoluteUrl(image);
    const pageUrl = `${window.location.origin}${window.location.pathname}`;

    if (title) document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', robots);

    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:image', imageUrl);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('property', 'og:site_name', siteName);
    upsertMetaTag('property', 'og:locale', locale);

    upsertMetaTag('name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', imageUrl);
  }, [title, description, image, type, siteName, locale, robots]);
}
