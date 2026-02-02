import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Calendar, AlertTriangle, Clock, RefreshCw, Trash2 } from 'lucide-react';
import { format, addDays, isPast } from 'date-fns';
import { de } from 'date-fns/locale';

export default function ShareExpirationManager({ share, onUpdate, onRevoke }) {
  const [open, setOpen] = useState(false);
  const [expirationType, setExpirationType] = useState(
    share?.expiration_type || 'never'
  );
  const [customDays, setCustomDays] = useState(
    share?.days_until_expiry || 7
  );
  const [autoExtend, setAutoExtend] = useState(share?.auto_extend || false);
  const [extendDays, setExtendDays] = useState(share?.auto_extend_days || 7);

  const isExpired = share?.expires_at && isPast(new Date(share.expires_at));
  const daysRemaining = share?.days_until_expiry;

  const handleSave = async () => {
    let expiresAt = null;

    if (expirationType !== 'never') {
      const days = expirationType === 'custom' ? customDays : parseInt(expirationType);
      expiresAt = addDays(new Date(), days).toISOString();
    }

    const updates = {
      share_id: share.id,
      expires_at: expiresAt,
      expiration_type: expirationType,
      days_until_expiry: parseInt(expirationType) || customDays,
      auto_extend: autoExtend,
      auto_extend_days: autoExtend ? extendDays : null
    };

    onUpdate(updates);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-xs">
          <Calendar className="h-3 w-3 mr-1" />
          {isExpired ? 'Abgelaufen' : daysRemaining ? `${daysRemaining}d` : 'Kein Ablauf'}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ablauf verwalten</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Status */}
          {share?.expires_at && (
            <Card className={isExpired ? 'border-red-300 bg-red-50' : 'border-yellow-300 bg-yellow-50'}>
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  {isExpired ? (
                    <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="text-sm">
                    <p className="font-medium">
                      {isExpired ? 'Abgelaufen' : 'Läuft ab am'}
                    </p>
                    <p className="text-xs text-gray-700">
                      {format(new Date(share.expires_at), 'd. MMMM yyyy HH:mm', { locale: de })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Expiration Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Ablauf in</label>
            <Select value={expirationType} onValueChange={setExpirationType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="never">Nie (unbegrenzt)</SelectItem>
                <SelectItem value="7">7 Tagen</SelectItem>
                <SelectItem value="14">14 Tagen</SelectItem>
                <SelectItem value="30">30 Tagen</SelectItem>
                <SelectItem value="90">90 Tagen</SelectItem>
                <SelectItem value="custom">Benutzerdefiniert</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Days */}
          {expirationType === 'custom' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Tage</label>
              <input
                type="number"
                min="1"
                max="365"
                value={customDays}
                onChange={(e) => setCustomDays(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border rounded-md text-sm"
              />
            </div>
          )}

          {/* Auto-Extend */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoExtend"
                checked={autoExtend}
                onChange={(e) => setAutoExtend(e.target.checked)}
                className="h-4 w-4"
              />
              <label htmlFor="autoExtend" className="text-sm font-medium cursor-pointer">
                Automatisch verlängern bei Zugriff
              </label>
            </div>

            {autoExtend && (
              <div className="ml-6 space-y-2">
                <label className="text-xs font-medium text-gray-600">Um wie viele Tage?</label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={extendDays}
                  onChange={(e) => setExtendDays(parseInt(e.target.value) || 7)}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleSave} className="flex-1">
              <Calendar className="h-4 w-4 mr-2" />
              Speichern
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onRevoke(share.id);
                setOpen(false);
              }}
              size="sm"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}