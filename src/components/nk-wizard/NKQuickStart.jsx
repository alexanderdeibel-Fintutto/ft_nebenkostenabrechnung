import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, FileUp, BookOpen, Sparkles } from 'lucide-react';

export default function NKQuickStart({ onStartWizard, onImport }) {
  const [selectedTab, setSelectedTab] = useState('quick');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <Tabs defaultValue="quick" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="quick">
            <Zap className="w-4 h-4 mr-2" />
            Quick Start
          </TabsTrigger>
          <TabsTrigger value="import">
            <FileUp className="w-4 h-4 mr-2" />
            Importieren
          </TabsTrigger>
          <TabsTrigger value="learn">
            <BookOpen className="w-4 h-4 mr-2" />
            Anleitung
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quick">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-50/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  Geführter Assistent
                </CardTitle>
                <CardDescription>
                  Schritt-für-Schritt Anleitung mit Tipps und Best Practices
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={onStartWizard}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  Assistent starten
                </Button>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-50/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileUp className="w-5 h-5 text-purple-600" />
                  Daten importieren
                </CardTitle>
                <CardDescription>
                  Excel/CSV hochladen und automatisch einlesen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={onImport}
                  variant="outline"
                  className="w-full"
                >
                  Datei hochladen
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="import">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Vorbereitete Dateien hochladen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Sie können Excel- oder CSV-Dateien mit bereits erfassten Daten hochladen. Unterstützte Formate:
              </p>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>Mietverträge mit Einzugsdatum und Mietfläche</li>
                <li>Nebenkostenabrechnungen aus dem Vorjahr</li>
                <li>Zählerstände (Wasser, Gas, Heizung)</li>
              </ul>
              <Button
                onClick={onImport}
                className="w-full bg-purple-600 hover:bg-purple-700 mt-4"
              >
                Datei auswählen
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learn">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Wie funktioniert eine NK-Abrechnung?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-gray-600">
              <p>
                Eine Nebenkostenabrechnung nach deutschem Recht (BetrKV) teilt die gemeinsamen Kosten einer Immobilie gerecht auf alle Mieter auf.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Die 8 Schritte:</h4>
                <ol className="list-decimal list-inside space-y-1 text-blue-900">
                  <li>Objekt und Zeitraum festlegen</li>
                  <li>Mietverträge eintragen</li>
                  <li>Betriebskosten erfassen</li>
                  <li>Direktkosten hinzufügen</li>
                  <li>Heizkosten berechnen</li>
                  <li>Ergebnisse prüfen</li>
                  <li>Vorschau und Korrekturen</li>
                  <li>An Mieter versenden</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}