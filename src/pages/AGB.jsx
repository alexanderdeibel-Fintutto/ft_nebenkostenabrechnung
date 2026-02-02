import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft } from 'lucide-react';

export default function AGB() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Startseite
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Allgemeine Geschäftsbedingungen (AGB)</h1>

          <div className="prose prose-lg max-w-none space-y-6 text-gray-700">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Geltungsbereich und Vertragspartner</h2>
              <p>
                Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für alle Leistungen zwischen FinTuttO (nachfolgend „Anbieter") und dem Nutzer (nachfolgend „Kunde") bezüglich der Nutzung der Website und Services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Nutzungsbedingungen</h2>
              <p>
                Der Kunde erklärt sich damit einverstanden, die Website nur für rechtmäßige Zwecke zu nutzen und keine Aktivitäten durchzuführen, die die Website oder deren Betrieb beeinträchtigen könnten.
              </p>
              <p className="mt-4">
                Der Kunde garantiert, dass die bereitgestellten Informationen wahrheitsgemäß und vollständig sind.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Kostenlose Services</h2>
              <p>
                FinTuttO stellt verschiedene kostenlose Services zur Verfügung. Diese dienen zu Informationszwecken und ersetzen keine professionelle Beratung durch Steuerberater, Rechtsanwälte oder Finanzberater.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Premium-Services</h2>
              <p>
                Für Premium-Services gelten folgende Bedingungen:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-4">
                <li>Premium-Features sind kostenpflichtig</li>
                <li>Der Preis wird vor dem Kauf angezeigt</li>
                <li>Die Zahlung erfolgt über sichere Zahlungsgateway</li>
                <li>Ein Widerrufsrecht besteht gemäß gesetzlicher Regelungen</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Haftung und Haftungsbeschränkung</h2>
              <p>
                FinTuttO übernimmt keine Haftung für:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-4">
                <li>Fehler oder Ungenauigkeiten in den Berechnungen oder Daten</li>
                <li>Indirekte oder Folgeschäden aus der Nutzung der Services</li>
                <li>Verluste durch Datenverlust oder Sicherheitsverletzungen</li>
                <li>Schäden durch externe Links oder Drittinhalte</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Haftungsausschluss für Berechungen</h2>
              <p>
                Die berechneten Ergebnisse dienen nur zu Informationszwecken. Sie stellen keine Finanzberatung, Rechtsberatung oder Steuerberatung dar. Für wichtige Entscheidungen empfehlen wir, professionelle Berater zu konsultieren.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Änderungsvorbehalt</h2>
              <p>
                FinTuttO behält sich das Recht vor, diese AGB jederzeit zu ändern. Die Änderungen werden auf der Website veröffentlicht. Die Fortsetzung der Nutzung gilt als Zustimmung zu den geänderten AGB.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Geistiges Eigentum</h2>
              <p>
                Alle Inhalte der Website (Texte, Grafiken, Code, etc.) sind geschützt und dürfen ohne Zustimmung nicht vervielfältigt oder verbreitet werden.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Anwendbares Recht</h2>
              <p>
                Diese AGB unterliegen deutschem Recht. Ausschließlicher Gerichtsstand ist Berlin.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Schlussbestimmungen</h2>
              <p>
                Sollte eine Bestimmung dieser AGB unwirksam sein, bleiben die übrigen Bestimmungen gültig. Der Kunde verpflichtet sich, diese AGB einzuhalten.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}