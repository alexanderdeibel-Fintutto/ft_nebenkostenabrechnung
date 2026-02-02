import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, ArrowRight, Sparkles } from 'lucide-react';

export default function FirstNKPrompt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Erste Nebenkostenabrechnung erstellen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">
            Starten Sie mit der Erstellung Ihrer ersten Nebenkostenabrechnung. Mit unserem Assistent können Sie schnell alle notwendigen Daten erfassen und automatisch verarbeiten.
          </p>
          <Link to={createPageUrl('Nebenkostenabrechnung')}>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2">
              <FileText className="w-4 h-4" />
              Nebenkostenabrechnung erstellen
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}