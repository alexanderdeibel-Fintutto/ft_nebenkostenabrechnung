import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ScenarioSimulatorWidget() {
  const [zins, setZins] = useState(3.5);
  const [miete, setMiete] = useState(1200);
  const [result, setResult] = useState(null);

  const handleSimulate = () => {
    const kaufpreis = 500000;
    const kosten = kaufpreis * 0.1;
    const jahresMiete = miete * 12;
    const jahresZinsen = (kaufpreis - 100000) * zins / 100;
    
    const result = {
      bruttoRendite: ((jahresMiete / (kaufpreis + kosten)) * 100).toFixed(2),
      nettoRendite: (((jahresMiete - jahresZinsen - 5000) / (kaufpreis + kosten)) * 100).toFixed(2)
    };
    
    setResult(result);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Schnell-Simulator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Zinssatz: {zins}%
              </label>
              <Slider
                value={[zins]}
                onValueChange={(v) => setZins(v[0])}
                min={1}
                max={8}
                step={0.1}
                className="w-full"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Monatliche Miete: €{miete}
              </label>
              <Slider
                value={[miete]}
                onValueChange={(v) => setMiete(v[0])}
                min={500}
                max={3000}
                step={50}
                className="w-full"
              />
            </div>

            <Button onClick={handleSimulate} className="w-full bg-purple-600 hover:bg-purple-700">
              💡 Simulieren
            </Button>

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-purple-50 rounded border border-purple-200"
              >
                <p className="text-sm text-gray-700">Brutto: <span className="font-bold text-purple-600">{result.bruttoRendite}%</span></p>
                <p className="text-sm text-gray-700 mt-1">Netto: <span className="font-bold text-green-600">{result.nettoRendite}%</span></p>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}