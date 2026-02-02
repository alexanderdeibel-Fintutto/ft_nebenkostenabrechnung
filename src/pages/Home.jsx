import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles, Zap, Shield, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import APP_CONFIG from '@/components/config/appConfig';

// ═══════════════════════════════════════════════════════════════════════════
// TEMPLATE LANDING PAGE
// ═══════════════════════════════════════════════════════════════════════════
//
// ANLEITUNG:
// Diese Landing Page nutzt APP_CONFIG für:
// - Titel, Beschreibung, Tagline
// - Pricing-Tiers mit Preisen
// - Features und Benefits
//
// Passe APP_CONFIG an, um die Landing Page zu individualisieren!
//
// ═══════════════════════════════════════════════════════════════════════════

export default function Home() {
  const tiers = Object.entries(APP_CONFIG.tiers).filter(([key]) => key !== 'free');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-block mb-6"
            >
              <Badge className="px-4 py-2 text-sm bg-blue-100 text-blue-700 border-blue-200">
                <Sparkles className="w-4 h-4 mr-2" />
                {APP_CONFIG.displayName} v{APP_CONFIG.version}
              </Badge>
            </motion.div>

            {/* Heading */}
            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              {APP_CONFIG.displayName}
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-600 mb-4 max-w-3xl mx-auto">
              {APP_CONFIG.tagline}
            </p>
            
            <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto">
              {APP_CONFIG.description}
            </p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link to={createPageUrl('Register')}>
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6">
                  <Zap className="w-5 h-5 mr-2" />
                  Kostenlos starten
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  Zum Dashboard
                </Button>
              </Link>
            </motion.div>

            {/* Trust Badge */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-gray-500 mt-8"
            >
              🔒 Sicher • 🚀 Schnell • ✨ Einfach
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Warum {APP_CONFIG.shortName}?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Alles was du brauchst, um erfolgreich zu sein.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="w-8 h-8" />}
              title="Schnell & Einfach"
              description="Intuitiv bedienbar, ohne Einarbeitung sofort loslegen."
              delay={0.1}
            />
            
            <FeatureCard
              icon={<Shield className="w-8 h-8" />}
              title="Sicher & DSGVO"
              description="Deine Daten sind bei uns sicher und DSGVO-konform."
              delay={0.2}
            />
            
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8" />}
              title="Leistungsstark"
              description="Professionelle Features für ambitionierte Nutzer."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Preise & Pakete
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Wähle das Paket, das zu dir passt. Jederzeit kündbar.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {tiers.map(([tierKey, tier], index) => (
              <PricingCard
                key={tierKey}
                tier={tier}
                tierKey={tierKey}
                popular={tierKey === 'premium'}
                delay={index * 0.1}
              />
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-gray-600 mt-12"
          >
            💳 Alle Preise inkl. MwSt. • ✓ Keine versteckten Kosten • 🔄 Monatlich kündbar
          </motion.p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Bereit loszulegen?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Starte jetzt kostenlos und überzeuge dich selbst!
            </p>
            <Link to={createPageUrl('Register')}>
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6">
                <Sparkles className="w-5 h-5 mr-2" />
                Jetzt kostenlos testen
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">{APP_CONFIG.displayName}</h3>
              <p className="text-gray-400 text-sm">
                {APP_CONFIG.description}
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Produkt</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to={createPageUrl('Dashboard')} className="hover:text-white">Dashboard</Link></li>
                <li><Link to={createPageUrl('Billing')} className="hover:text-white">Preise</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Rechtliches</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {APP_CONFIG.navigation.footer.map((item) => (
                  <li key={item.path}>
                    <Link to={createPageUrl(item.label)} className="hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Kontakt</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>{APP_CONFIG.contact.company}</li>
                <li>{APP_CONFIG.contact.email}</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm text-gray-400">
            <p>© {new Date().getFullYear()} {APP_CONFIG.contact.company}. Alle Rechte vorbehalten.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}

// Helper Components
function FeatureCard({ icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
    >
      <Card className="glass hover:shadow-xl transition-all h-full">
        <CardContent className="p-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 text-white">
            {icon}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
          <p className="text-gray-600">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function PricingCard({ tier, tierKey, popular, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
    >
      <Card className={`glass hover:shadow-xl transition-all h-full ${popular ? 'border-2 border-blue-500 relative' : ''}`}>
        {popular && (
          <div className="absolute -top-4 left-1/2 -translate-x-1/2">
            <Badge className="bg-blue-600 text-white px-4 py-1">
              ⭐ Beliebteste Wahl
            </Badge>
          </div>
        )}
        
        <CardHeader>
          <CardTitle className="text-2xl">{tier.name}</CardTitle>
          <CardDescription>{tier.description}</CardDescription>
          <div className="mt-4">
            <span className="text-4xl font-bold text-gray-900">€{tier.price.monthly}</span>
            <span className="text-gray-600">/Monat</span>
            {tier.price.yearly > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                oder €{tier.price.yearly}/Jahr (2 Monate gratis)
              </p>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <Link to={createPageUrl('Register')}>
            <Button 
              className={`w-full mb-6 ${popular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
              variant={popular ? 'default' : 'outline'}
            >
              {tierKey === 'free' ? 'Kostenlos starten' : 'Jetzt upgraden'}
            </Button>
          </Link>
          
          <ul className="space-y-3">
            {tier.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-gray-600">
                <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  );
}