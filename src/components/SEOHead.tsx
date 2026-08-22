import { useEffect } from 'react';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  isPrivate?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  keywords?: string;
}

const DEFAULT_TITLE = 'TO PAY — Pembayaran Digital Cepat, Aman & Mudah';
const DEFAULT_DESCRIPTION =
  'TO PAY adalah platform pembayaran digital untuk transaksi, transfer, top up, QRIS, dan kebutuhan pembayaran online dengan pengalaman yang cepat, aman, dan mudah.';
const DEFAULT_OG_IMAGE = 'https://topay.id/og-image.svg';

export function getCanonicalUrl(path: string = '/'): string {
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${origin}${cleanPath}`;
  }
  return `https://topay.id${path.startsWith('/') ? path : `/${path}`}`;
}

export function SEOHead({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalPath = '/',
  isPrivate = false,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  keywords,
}: SEOProps) {
  useEffect(() => {
    // 1. Update Document Title
    document.title = title;

    // 2. Update Meta Description
    const metaDesc = document.getElementById('seo-meta-description') || document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }

    // 3. Update Canonical Tag
    const canonicalTag = document.getElementById('seo-canonical') || document.querySelector('link[rel="canonical"]');
    const fullCanonical = getCanonicalUrl(canonicalPath);
    if (canonicalTag) {
      canonicalTag.setAttribute('href', fullCanonical);
    }

    // 4. Update Meta Robots (Index/Follow vs Noindex/Nofollow for private pages)
    const robotsTag = document.getElementById('seo-robots') || document.querySelector('meta[name="robots"]');
    if (robotsTag) {
      if (isPrivate) {
        robotsTag.setAttribute('content', 'noindex, nofollow, noarchive');
      } else {
        robotsTag.setAttribute('content', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
      }
    }

    // 5. Update Open Graph Tags
    const ogTitle = document.getElementById('seo-og-title') || document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.getElementById('seo-og-description') || document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    const ogUrl = document.getElementById('seo-og-url') || document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', fullCanonical);

    const ogImg = document.getElementById('seo-og-image') || document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute('content', ogImage);

    // 6. Update Twitter Card Tags
    const twitterTitle = document.getElementById('seo-twitter-title') || document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', title);

    const twitterDesc = document.getElementById('seo-twitter-description') || document.querySelector('meta[name="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute('content', description);

    const twitterImg = document.getElementById('seo-twitter-image') || document.querySelector('meta[name="twitter:image"]');
    if (twitterImg) twitterImg.setAttribute('content', ogImage);

    // 7. Update Keywords if provided
    if (keywords) {
      const keywordsTag = document.querySelector('meta[name="keywords"]');
      if (keywordsTag) {
        keywordsTag.setAttribute('content', keywords);
      }
    }
  }, [title, description, canonicalPath, isPrivate, ogType, ogImage, keywords]);

  return null;
}
