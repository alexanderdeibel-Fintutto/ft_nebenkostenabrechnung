import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, MapPin, Loader } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function CreatePropertyModal({ isOpen, onClose, onPropertyCreated }) {
  const [step, setStep] = useState('form'); // 'form' | 'verify' | 'loading'
  const [formData, setFormData] = useState({
    name: '',
    street: '',
    house_number: '',
    zip_code: '',
    city: '',
    country: 'Deutschland'
  });
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const mapRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleVerifyAddress = async () => {
    if (!formData.street || !formData.house_number || !formData.zip_code || !formData.city) {
      toast.error('Bitte fülle alle Adressfelder aus');
      return;
    }

    setIsLoading(true);
    try {
      const response = await base44.functions.invoke('verifyAddressWithGoogleMaps', {
        street: formData.street,
        house_number: formData.house_number,
        zip_code: formData.zip_code,
        city: formData.city,
        country: formData.country
      });

      if (response.data?.verified) {
        setVerificationResult(response.data);
        setStep('verify');
        toast.success('Adresse verifiziert!');
      } else {
        const errorMsg = response.data?.error || 'Adresse konnte nicht verifiziert werden';
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Address verification error:', error);
      toast.error('Fehler bei der Adressverifizierung: ' + (error.message || 'Unbekannter Fehler'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProperty = async () => {
    if (!verificationResult || !formData.name) return;

    if (!formData.name.trim()) {
      toast.error('Objektname ist erforderlich');
      return;
    }

    setIsLoading(true);
    try {
      const property = await base44.entities.Property.create({
        name: formData.name.trim(),
        street: formData.street,
        house_number: formData.house_number,
        zip_code: formData.zip_code,
        city: formData.city,
        country: formData.country,
        latitude: verificationResult.latitude,
        longitude: verificationResult.longitude,
        google_place_id: verificationResult.place_id
      });

      toast.success('Objekt erfolgreich erstellt!');
      onPropertyCreated(property);
      
      setFormData({
        name: '',
        street: '',
        house_number: '',
        zip_code: '',
        city: '',
        country: 'Deutschland'
      });
      setVerificationResult(null);
      setStep('form');
      onClose();
    } catch (error) {
      console.error('Property creation error:', error);
      toast.error('Fehler beim Erstellen des Objekts: ' + (error.message || 'Unbekannter Fehler'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      street: '',
      house_number: '',
      zip_code: '',
      city: '',
      country: 'Deutschland'
    });
    setVerificationResult(null);
    setStep('form');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-purple-600" />
            Neues Objekt erstellen
          </DialogTitle>
          <DialogDescription>
            Gebe die Adresse ein und verifiziere sie über Google Maps
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'form' && (
            <>
              <div>
                <Label htmlFor="name" className="text-sm font-medium">Objektname *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="z.B. Mehrfamilienhaus Berlin"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="street" className="text-sm font-medium">Straße *</Label>
                <Input
                  id="street"
                  name="street"
                  placeholder="z.B. Berliner Straße"
                  value={formData.street}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="house_number" className="text-sm font-medium">Hausnummer *</Label>
                <Input
                  id="house_number"
                  name="house_number"
                  placeholder="z.B. 42"
                  value={formData.house_number}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="zip_code" className="text-sm font-medium">Postleitzahl *</Label>
                  <Input
                    id="zip_code"
                    name="zip_code"
                    placeholder="z.B. 10115"
                    value={formData.zip_code}
                    onChange={handleInputChange}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="city" className="text-sm font-medium">Stadt *</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="z.B. Berlin"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="mt-1"
                  />
                </div>
              </div>

              <Button
                onClick={handleVerifyAddress}
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {isLoading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Verifiziere...
                  </>
                ) : (
                  'Adresse verifizieren'
                )}
              </Button>
            </>
          )}

          {step === 'verify' && verificationResult && (
            <>
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm">✓</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-900 mb-1">Adresse verifiziert!</h4>
                      <p className="text-sm text-green-800">
                        {formData.street} {formData.house_number}, {formData.zip_code} {formData.city}
                      </p>
                      {verificationResult.formatted_address && (
                        <p className="text-xs text-green-700 mt-1">
                          {verificationResult.formatted_address}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep('form')}
                  className="flex-1"
                >
                  Zurück
                </Button>
                <Button
                  onClick={handleCreateProperty}
                  disabled={isLoading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Erstelle...
                    </>
                  ) : (
                    'Objekt erstellen'
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}