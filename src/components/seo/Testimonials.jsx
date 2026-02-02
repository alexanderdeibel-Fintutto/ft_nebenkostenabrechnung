import React from 'react';
import { Star } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      text: "Endlich ein Rechner der auch die Finanzierung berücksichtigt! Habe damit 3 Objekte verglichen und das Beste gefunden.",
      author: "Thomas M.",
      role: "Immobilieninvestor",
      rating: 5,
      initials: "TM"
    },
    {
      text: "Super einfach zu bedienen. Die PDF-Analyse hat meine Bank überzeugt. Kredit wurde genehmigt!",
      author: "Sandra K.",
      role: "Erstkäuferin",
      rating: 5,
      initials: "SK"
    },
    {
      text: "Als Steuerberater empfehle ich den Rechner meinen Mandanten. Die Berechnungen sind korrekt und hilfreich.",
      author: "Dr. Michael H.",
      role: "Steuerberater",
      rating: 5,
      initials: "MH"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Das sagen unsere Nutzer</h2>
          <p className="text-gray-600">Über 10.000 Berechnungen pro Monat</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex gap-1 mb-3">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              
              <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">
                "{t.text}"
              </p>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                  {t.initials}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{t.author}</div>
                  <div className="text-gray-500 text-xs">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}