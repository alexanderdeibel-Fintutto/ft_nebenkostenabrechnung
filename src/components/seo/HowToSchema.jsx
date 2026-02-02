import React from 'react';

export default function HowToSchema() {
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "Wie berechne ich die Mietrendite meiner Immobilie?",
    "description": "Schritt-für-Schritt Anleitung zur Berechnung der Brutto- und Nettomietrendite mit dem FinTuttO Rechner",
    "image": "https://mietrendite-rechner.fintutto.de/og-image.png",
    "estimatedCost": {
      "@type": "PriceSpecification",
      "priceCurrency": "EUR",
      "price": "0"
    },
    "step": [
      {
        "@type": "HowToStep",
        "position": "1",
        "name": "Kaufpreis eingeben",
        "text": "Geben Sie den Kaufpreis der Immobilie in Euro ein (z.B. 500.000€)"
      },
      {
        "@type": "HowToStep",
        "position": "2",
        "name": "Monatsmiete eingeben",
        "text": "Geben Sie die monatliche Kaltmiete ein (z.B. 2.500€)"
      },
      {
        "@type": "HowToStep",
        "position": "3",
        "name": "Bundesland wählen",
        "text": "Wählen Sie das Bundesland aus, da die Grunderwerbsteuer regional unterschiedlich ist"
      },
      {
        "@type": "HowToStep",
        "position": "4",
        "name": "Schnell-Berechnung",
        "text": "Klicken Sie auf 'Berechnen' um die Brutto-Rendite und einen ersten Überblick zu erhalten"
      },
      {
        "@type": "HowToStep",
        "position": "5",
        "name": "Detail-Analyse starten",
        "text": "Klicken Sie 'Verfeinern' um detaillierte Informationen zu Nebenkosten, Finanzierung und Steuern zu erhalten"
      },
      {
        "@type": "HowToStep",
        "position": "6",
        "name": "Ergebnis exportieren",
        "text": "Exportieren Sie die Berechnung als PDF für Ihre Bank oder persönliche Unterlagen"
      }
    ]
  };

  return (
    <script 
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
    />
  );
}