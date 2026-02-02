import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft } from 'lucide-react';

export default function Datenschutz() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Startseite
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Datenschutzerklärung</h1>

          <div className="prose prose-lg max-w-none space-y-6 text-gray-700">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Datenschutz auf einen Blick</h2>
              <p>
                Die folgenden Informationen geben einen einfachen Überblick darüber, was mit deinen personenbezogenen Daten passiert, wenn du unsere Website besuchst. Personenbezogene Daten sind alle Daten, mit denen du persönlich identifiziert werden kannst.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Allgemeine Hinweise</h2>
              <p>
                Wir nehmen den Schutz deiner persönlichen Daten sehr ernst. Wir behandeln deine personenbezogenen Daten vertraulich und entsprechend der gesetzlichen Datenschutzbestimmungen sowie dieser Datenschutzerklärung.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Datenerfassung auf unserer Website</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">Wer ist verantwortlich für die Datenerfassung?</h3>
              <p>
                Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten kannst du im Impressum dieser Website entnehmen.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">Wie erfassen wir deine Daten?</h3>
              <p>
                Deine Daten werden zum einen dadurch erhoben, dass du sie uns mitteilst. Hierbei kann es sich z.B. um Daten handeln, die du in ein Kontaktformular eingibst. Weitere Daten werden automatisch beim Besuch der Website durch unsere IT-Systeme erfasst.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">Wofür nutzen wir deine Daten?</h3>
              <p>
                Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten. Andere Daten können zur Analyse deines Nutzerverhaltens verwendet werden.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Kontakt zum Datenschutzbeauftragten</h2>
              <p>
                Wenn du Fragen zum Datenschutz hast, schreib uns gerne eine E-Mail an: datenschutz@vermietify.de
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. DSGVO-Rechte</h2>
              <p>
                Du hast das Recht auf:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Auskunft über deine gespeicherten Daten</li>
                <li>Berichtigung unrichtiger Daten</li>
                <li>Löschung deiner Daten</li>
                <li>Einschränkung der Verarbeitung</li>
                <li>Datenportabilität</li>
                <li>Widerspruch gegen die Verarbeitung</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Cookies</h2>
              <p>
                Unsere Website nutzt Cookies, um die Benutzerfreundlichkeit zu verbessern. Cookies sind kleine Textdateien, die auf deinem Computer oder Mobilgerät gespeichert werden. Du kannst die Verwendung von Cookies jederzeit in deinen Browsereinstellungen deaktivieren.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Sicherheit</h2>
              <p>
                Wir setzen technische und organisatorische Sicherheitsmaßnahmen ein, um deine Daten vor zufälligen oder vorsätzlichen Manipulationen, Verlust, Zerstörung oder vor dem Zugriff unberufener Personen zu schützen. Unsere Sicherheitsmaßnahmen werden entsprechend der technologischen Entwicklung fortlaufend verbessert.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}