import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { AlertCircle, Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

/**
 * LimitGate - Zeigt Upgrade-Modal wenn Limit erreicht
 */
export function LimitReachedModal({ 
  isOpen, 
  onClose, 
  limitType = 'objects',
  currentTier = 'free',
  suggestedTier = 'starter'
}) {
  const limitMessages = {
    objects: {
      title: 'Objekt-Limit erreicht',
      description: 'Du hast die maximale Anzahl an Objekten für deinen aktuellen Plan erreicht.',
      benefit: 'mehr Objekte verwalten'
    },
    units: {
      title: 'Einheiten-Limit erreicht',
      description: 'Du hast die maximale Anzahl an Einheiten für deinen aktuellen Plan erreicht.',
      benefit: 'mehr Einheiten anlegen'
    },
    documents: {
      title: 'Dokument-Limit erreicht',
      description: 'Du hast die maximale Anzahl an Dokumenten für deinen aktuellen Plan erreicht.',
      benefit: 'unbegrenzt Dokumente speichern'
    },
    tasks_per_month: {
      title: 'Aufgaben-Limit erreicht',
      description: 'Du hast diesen Monat bereits die maximale Anzahl an Aufgaben erstellt.',
      benefit: 'unbegrenzt Aufgaben erstellen'
    },
    queries_per_day: {
      title: 'Tägliches Limit erreicht',
      description: 'Du hast heute bereits die maximale Anzahl an Anfragen gestellt.',
      benefit: 'mehr Anfragen pro Tag'
    }
  };

  const message = limitMessages[limitType] || limitMessages.objects;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-orange-600" />
          </div>
          <DialogTitle>{message.title}</DialogTitle>
          <DialogDescription>{message.description}</DialogDescription>
        </DialogHeader>
        
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 my-4">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">
                Upgrade auf {suggestedTier.charAt(0).toUpperCase() + suggestedTier.slice(1)}
              </p>
              <p className="text-sm text-gray-600">
                Mit dem Upgrade kannst du {message.benefit}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Später
          </Button>
          <Link to={createPageUrl('Billing')} className="flex-1">
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Jetzt upgraden
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * LimitBanner - Inline-Warnung bei fast erreichtem Limit
 */
export function LimitWarningBanner({ 
  limitType, 
  current, 
  max, 
  onUpgrade 
}) {
  const percentage = max > 0 ? (current / max) * 100 : 0;
  
  if (percentage < 80 || max === -1) return null;

  const isAtLimit = current >= max;

  return (
    <div className={`rounded-lg p-4 mb-4 ${isAtLimit ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
      <div className="flex items-start gap-3">
        <AlertCircle className={`w-5 h-5 flex-shrink-0 ${isAtLimit ? 'text-red-600' : 'text-yellow-600'}`} />
        <div className="flex-1">
          <p className={`font-medium ${isAtLimit ? 'text-red-800' : 'text-yellow-800'}`}>
            {isAtLimit ? 'Limit erreicht' : 'Limit fast erreicht'}
          </p>
          <p className={`text-sm ${isAtLimit ? 'text-red-600' : 'text-yellow-600'}`}>
            {current} von {max} genutzt
          </p>
        </div>
        <Button 
          size="sm" 
          variant="outline"
          onClick={onUpgrade}
          className={isAtLimit ? 'border-red-300 text-red-700' : 'border-yellow-300 text-yellow-700'}
        >
          Upgrade
        </Button>
      </div>
    </div>
  );
}

export default { LimitReachedModal, LimitWarningBanner };