import React, { useState } from 'react';
import { Mail, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function EmailGate({ onSubmit, onSkip, onClose }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    await onSubmit(email, consent);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full relative shadow-xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
          <Mail className="w-7 h-7 text-indigo-600" />
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Ergebnis per E-Mail erhalten
        </h3>
        <p className="text-gray-600 mb-6">
          Gib deine E-Mail ein – wir senden dir einen Bestätigungslink und danach deine Analyse.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="email"
              placeholder="deine@email.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
              required
            />
          </div>
          
          <div className="flex items-start gap-3">
            <Checkbox
              id="consent"
              checked={consent}
              onCheckedChange={setConsent}
              className="mt-1"
            />
            <Label htmlFor="consent" className="text-sm text-gray-600 cursor-pointer">
              Ich möchte den FinTuttO Newsletter mit Tipps für Vermieter erhalten.{' '}
              <a href="/datenschutz" className="text-indigo-600 hover:underline">
                Datenschutz
              </a>
            </Label>
          </div>
          
          <Button 
            type="submit"
            disabled={!email || loading}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 font-semibold"
          >
            {loading ? 'Wird gesendet...' : 'Bestätigungslink senden'}
          </Button>
        </form>
        
        <button
          onClick={onSkip}
          className="w-full mt-3 text-gray-500 text-sm hover:text-gray-700 transition-colors"
        >
          Überspringen (Ergebnis nicht speichern)
        </button>
      </div>
    </div>
  );
}