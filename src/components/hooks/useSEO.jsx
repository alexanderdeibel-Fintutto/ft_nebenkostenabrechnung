import React from 'react';

// Hook für dynamische SEO Meta-Tags und Canonical URLs pro Seite
export function useSEO(seoConfig = {}) {
  const {
    title = 'FinTuttO - Mietrendite-Rechner',
    description = 'Berechne kostenlos die Mietrendite deiner Immobilie',
    keywords = 'Mietrendite, Rendite berechnen',
    canonical = 'https://mietrendite-rechner.fintutto.de/',
    ogTitle = title,
    ogDescription = description,
    ogImage = 'https://mietrendite-rechner.fintutto.de/og-image.png',
    ogType = 'website',
    twitterTitle = title,
    twitterDescription = description
  } = seoConfig;

  React.useEffect(() => {
    // Update Title
    document.title = title;

    // Update Meta Tags
    const updateOrCreateMeta = (key, value, isProperty = false) => {
      const attrName = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attrName}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', value);
    };

    updateOrCreateMeta('description', description);
    updateOrCreateMeta('keywords', keywords);
    updateOrCreateMeta('og:title', ogTitle, true);
    updateOrCreateMeta('og:description', ogDescription, true);
    updateOrCreateMeta('og:image', ogImage, true);
    updateOrCreateMeta('og:type', ogType, true);
    updateOrCreateMeta('og:url', canonical, true);
    updateOrCreateMeta('twitter:title', twitterTitle);
    updateOrCreateMeta('twitter:description', twitterDescription);
    updateOrCreateMeta('twitter:image', ogImage);

    // Update Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;
  }, [title, description, keywords, canonical, ogTitle, ogDescription, ogImage, ogType, twitterTitle, twitterDescription]);
}