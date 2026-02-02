import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Search, ChevronRight, Mail, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      category: 'Allgemein',
      items: [
        { q: 'Was ist FinTuttO?', a: 'FinTuttO ist ein Online-Tool für professionelle Immobilien-Analysen und finanzielle Bewertungen.' },
        { q: 'Ist FinTuttO kostenlos?', a: 'Ja, FinTuttO bietet kostenlose Basisfunktionen. Premium-Module sind kostenpflichtig.' },
        { q: 'Welche Zahlungsmethoden werden akzeptiert?', a: 'Wir akzeptieren Stripe, PayPal, Klarna und SEPA-Transfers.' }
      ]
    },
    {
      category: 'Technisch',
      items: [
        { q: 'Wie speichere ich meine Berechnung?', a: 'Klicke auf "Szenario speichern" in den Ergebnissen. Du brauchst einen Account.' },
        { q: 'Kann ich meine Daten exportieren?', a: 'Ja, du kannst PDF oder Excel-Formate herunterladen.' },
        { q: 'Ist meine Dateneingabe sicher?', a: 'Ja, alle Daten werden verschlüsselt übertragen und sicher gespeichert.' }
      ]
    },
    {
      category: 'Abo & Premium',
      items: [
        { q: 'Wie kündige ich mein Abo?', a: 'Gehe zu Einstellungen > Abonnement und klicke auf "Kündigen".' },
        { q: 'Gibt es eine Geld-zurück-Garantie?', a: 'Ja, 30 Tage Geld-zurück-Garantie auf alle Premium-Module.' },
        { q: 'Was passiert mit meinen Daten nach Kündigung?', a: 'Deine Daten bleiben erhalten, aber du verlierst Zugriff auf Premium-Features.' }
      ]
    }
  ];

  const filteredFaqs = searchQuery.trim() === '' ? faqs : faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">🤝 Hilfecenter</h1>
          <p className="text-gray-600">Finde Antworten auf häufig gestellte Fragen oder kontaktiere unseren Support.</p>
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Suche nach Fragen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
        </motion.div>

        {/* FAQs */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-8 mb-12">
          {filteredFaqs.map((category, catIdx) => (
            <div key={catIdx}>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{category.category}</h2>
              <div className="space-y-3">
                {category.items.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    <Card className="glass hover:shadow-lg transition-shadow">
                      <CardContent className="py-4 px-6">
                        <details className="group">
                          <summary className="flex cursor-pointer items-center justify-between font-semibold text-gray-900">
                            <span>{item.q}</span>
                            <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                          </summary>
                          <p className="mt-3 text-gray-600 text-sm">{item.a}</p>
                        </details>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Contact */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="grid md:grid-cols-2 gap-6">
          <Card className="glass border-indigo-200">
            <CardContent className="py-8 px-6 flex flex-col items-center text-center">
              <Mail className="w-8 h-8 text-indigo-600 mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">E-Mail Support</h3>
              <p className="text-gray-600 mb-4">Schreib uns eine E-Mail</p>
              <a href="mailto:support@fintutto.de" className="text-indigo-600 hover:text-indigo-700 font-medium">
                support@fintutto.de
              </a>
            </CardContent>
          </Card>

          <Card className="glass border-indigo-200">
            <CardContent className="py-8 px-6 flex flex-col items-center text-center">
              <Phone className="w-8 h-8 text-indigo-600 mb-4" />
              <h3 className="font-semibold text-gray-900 mb-2">Telefonischer Support</h3>
              <p className="text-gray-600 mb-4">Ruf uns an Mo-Fr 9-17 Uhr</p>
              <a href="tel:+493012345678" className="text-indigo-600 hover:text-indigo-700 font-medium">
                +49 30 123456789
              </a>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}