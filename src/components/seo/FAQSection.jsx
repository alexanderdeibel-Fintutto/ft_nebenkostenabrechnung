import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqItems = [
    {
      question: "Was ist die Bruttomietrendite?",
      answer: "Die Bruttomietrendite berechnet sich aus der Jahresmiete geteilt durch den Kaufpreis mal 100. Sie gibt einen ersten Überblick, berücksichtigt aber keine Nebenkosten oder Finanzierung. Eine Bruttomietrendite von 5% bedeutet, dass die Jahresmiete 5% des Kaufpreises ausmacht."
    },
    {
      question: "Was ist eine gute Mietrendite?",
      answer: "Eine Bruttomietrendite ab 5% gilt als gut, ab 6% als sehr gut. Bei der Nettomietrendite sind Werte ab 3,5% akzeptabel und ab 4,5% gut. Die ideale Rendite hängt von Lage, Objektzustand, Alter und persönlicher Strategie ab. In Großstädten sind oft niedrigere Renditen akzeptabel, weil der Wertzuwachs höher ist."
    },
    {
      question: "Was ist der Unterschied zwischen Brutto- und Nettomietrendite?",
      answer: "Die Bruttomietrendite berücksichtigt nur Kaufpreis und Mieteinnahmen. Die Nettomietrendite zieht zusätzlich alle Kosten ab: Kaufnebenkosten (Grunderwerbsteuer, Makler, Notar), Instandhaltung (~1% p.a.), Verwaltungskosten, Versicherung, Mietausfallrisiko und ggf. Finanzierungskosten. Sie zeigt die echte Rendite nach Kosten."
    },
    {
      question: "Was ist die Eigenkapitalrendite?",
      answer: "Die Eigenkapitalrendite zeigt, wie viel Rendite du auf dein eingesetztes Eigenkapital erzielst. Durch den Hebeleffekt bei Finanzierung kann die EK-Rendite höher sein als die Objektrendite. Z.B. mit 30% EK und 4% Zinsen kann eine 4% Objektrendite zu 10%+ EK-Rendite führen."
    },
    {
      question: "Wie hoch sind die Kaufnebenkosten?",
      answer: "Kaufnebenkosten betragen je nach Bundesland 7-15% des Kaufpreises und setzen sich zusammen aus: Grunderwerbsteuer (3,5-6,5%), Notarkosten (~1,5%), Grundbuchkosten (~0,5%) und ggf. Maklergebühren (bis 7,14%). Der Durchschnitt liegt bei etwa 11% in den meisten Bundesländern."
    },
    {
      question: "Wie wichtig ist die Lage einer Immobilie?",
      answer: "Die Lage ist entscheidend für Rendite, Risiko und Wertzuwachs. Zentrale Lagen bieten oft niedrigere Brutto-Renditen, aber höhere Wertsteigerung und Mietzuwachs. Randlagen bieten höhere Brutto-Renditen, aber geringeres Wertzuwachspotential. Der Rechner hilft dir, Objekte verschiedener Lagen zu vergleichen."
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Häufige Fragen zur Mietrendite</h2>
          <p className="text-gray-600">Alles, was du wissen musst</p>
        </div>

        <div className="space-y-3">
          {faqItems.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <span className="font-semibold text-gray-900 text-left">{item.question}</span>
                <ChevronDown 
                  className={`w-5 h-5 text-gray-600 transition-transform flex-shrink-0 ml-4 ${
                    openIndex === index ? 'transform rotate-180' : ''
                  }`}
                />
              </button>
              
              {openIndex === index && (
                <div className="px-6 py-4 bg-white text-gray-700 border-t border-gray-200">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}