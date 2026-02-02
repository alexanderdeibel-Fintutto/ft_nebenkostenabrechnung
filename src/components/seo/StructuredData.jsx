import React from 'react';

export default function StructuredData() {
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://mietrendite-rechner.fintutto.de/#app",
        "name": "FinTuttO Mietrendite-Rechner",
        "description": "Kostenloser Online-Rechner zur Berechnung der Mietrendite von Immobilien mit detaillierten Analysen",
        "url": "https://mietrendite-rechner.fintutto.de/",
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "Web Browser",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "EUR"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.8",
          "ratingCount": "247",
          "bestRating": "5",
          "worstRating": "1"
        },
        "author": {
          "@type": "Organization",
          "name": "FinTuttO GmbH",
          "url": "https://fintutto.de"
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Was ist die Bruttomietrendite?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Die Bruttomietrendite berechnet sich aus der Jahresmiete geteilt durch den Kaufpreis mal 100. Sie gibt einen ersten Überblick, berücksichtigt aber keine Nebenkosten oder Finanzierung."
            }
          },
          {
            "@type": "Question",
            "name": "Was ist eine gute Mietrendite?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Eine Bruttomietrendite ab 5% gilt als gut, ab 6% als sehr gut. Bei der Nettomietrendite sind Werte ab 3,5% akzeptabel und ab 4,5% gut. Die ideale Rendite hängt von Lage, Objektzustand und persönlicher Strategie ab."
            }
          },
          {
            "@type": "Question",
            "name": "Was ist der Unterschied zwischen Brutto- und Nettomietrendite?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Die Bruttomietrendite berücksichtigt nur Kaufpreis und Mieteinnahmen. Die Nettomietrendite zieht zusätzlich alle Kosten ab: Kaufnebenkosten, Instandhaltung, Verwaltung, Versicherung und ggf. Finanzierungskosten."
            }
          },
          {
            "@type": "Question",
            "name": "Was ist die Eigenkapitalrendite?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Die Eigenkapitalrendite zeigt, wie viel Rendite du auf dein eingesetztes Eigenkapital erzielst. Durch den Hebeleffekt bei Finanzierung kann die EK-Rendite höher sein als die Objektrendite."
            }
          },
          {
            "@type": "Question",
            "name": "Wie hoch sind die Kaufnebenkosten?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Kaufnebenkosten betragen je nach Bundesland 7-15% des Kaufpreises und setzen sich zusammen aus: Grunderwerbsteuer (3,5-6,5%), Notarkosten (~1,5%), Grundbuchkosten (~0,5%) und ggf. Maklergebühren (bis 7,14%)."
            }
          }
        ]
      },
      {
        "@type": "Organization",
        "@id": "https://fintutto.de/#organization",
        "name": "FinTuttO GmbH",
        "url": "https://fintutto.de",
        "logo": {
          "@type": "ImageObject",
          "url": "https://fintutto.de/logo.png"
        },
        "sameAs": [
          "https://www.linkedin.com/company/fintutto"
        ]
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "FinTuttO",
            "item": "https://fintutto.de"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Rechner",
            "item": "https://rechner.fintutto.de"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "Mietrendite-Rechner",
            "item": "https://mietrendite-rechner.fintutto.de"
          }
        ]
      }
    ]
  };

  React.useEffect(() => {
    // Dynamische Meta-Tags für SEO
    const updateMetaTags = () => {
      const tags = [
        { name: 'description', content: 'Berechne kostenlos die Mietrendite deiner Immobilie. Brutto- & Netto-Rendite, Cashflow, Eigenkapitalrendite, PDF-Export.' },
        { name: 'keywords', content: 'Mietrendite berechnen, Rendite Immobilie, Bruttomietrendite, Nettomietrendite, Eigenkapitalrendite, Cashflow Immobilie, Immobilien Rechner' },
        { name: 'robots', content: 'index, follow' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://mietrendite-rechner.fintutto.de/' },
        { property: 'og:title', content: 'Mietrendite-Rechner | Kostenlos Rendite berechnen' },
        { property: 'og:description', content: 'Berechne in 30 Sekunden, ob sich deine Immobilie lohnt. Brutto- & Netto-Rendite, Cashflow-Analyse, PDF-Export.' },
        { property: 'og:image', content: 'https://mietrendite-rechner.fintutto.de/og-image.png' },
        { property: 'og:locale', content: 'de_DE' },
        { property: 'og:site_name', content: 'FinTuttO' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Mietrendite-Rechner | Kostenlos Rendite berechnen' },
        { name: 'twitter:description', content: 'Berechne in 30 Sekunden, ob sich deine Immobilie lohnt.' },
        { name: 'twitter:image', content: 'https://mietrendite-rechner.fintutto.de/og-image.png' }
      ];

      tags.forEach(tag => {
        let element = document.querySelector(`meta[${tag.property ? 'property' : 'name'}="${tag.property || tag.name}"]`);
        if (!element) {
          element = document.createElement('meta');
          element.setAttribute(tag.property ? 'property' : 'name', tag.property || tag.name);
          document.head.appendChild(element);
        }
        element.setAttribute('content', tag.content);
      });

      // Canonical Link
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = 'https://mietrendite-rechner.fintutto.de/';
    };

    updateMetaTags();
  }, []);

  return (
    <script 
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />
  );
}