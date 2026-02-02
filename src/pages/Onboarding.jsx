import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Building2, User, Target, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function Onboarding() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [step, setStep] = useState(1);
    const totalSteps = 3;
    
    const [formData, setFormData] = useState({
        // Step 1: Persönliche Daten
        first_name: '',
        last_name: '',
        salutation: 'Du',
        // Step 2: Nutzungsart
        user_type: 'vermieter', // vermieter, mieter, hausmeister, steuerberater
        company_name: '',
        // Step 3: Ziele & Start
        primary_goal: 'verwaltung', // verwaltung, buchhaltung, kommunikation, alles
        property_count: '1-3',
        how_found: ''
    });

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const isAuth = await base44.auth.isAuthenticated();
                if (!isAuth) {
                    navigate(createPageUrl('Register'));
                    return;
                }
                
                const user = await base44.auth.me();
                if (user?.is_onboarding_complete) {
                    navigate(createPageUrl('Dashboard'));
                    return;
                }
                
                // Prefill name if available
                if (user?.full_name) {
                    const parts = user.full_name.split(' ');
                    setFormData(prev => ({
                        ...prev,
                        first_name: parts[0] || '',
                        last_name: parts.slice(1).join(' ') || ''
                    }));
                }
            } catch (error) {
                console.error('Auth check error:', error);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const nextStep = () => {
        if (step === 1 && (!formData.first_name || !formData.last_name)) {
            toast.error('Bitte gib deinen Namen ein');
            return;
        }
        if (step < totalSteps) setStep(step + 1);
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            await base44.auth.updateMe({
                first_name: formData.first_name,
                last_name: formData.last_name,
                salutation: formData.salutation,
                user_type: formData.user_type,
                company_name: formData.company_name,
                primary_goal: formData.primary_goal,
                property_count: formData.property_count,
                how_found: formData.how_found,
                is_onboarding_complete: true,
                onboarding_completed_at: new Date().toISOString()
            });

            // Send welcome email
            try {
                await base44.functions.invoke('sendWelcomeEmail', {
                    firstName: formData.first_name,
                    userType: formData.user_type
                });
            } catch (emailError) {
                console.warn('Welcome email failed:', emailError);
            }

            toast.success(`Willkommen bei FinTuttO, ${formData.first_name}!`);
            navigate(createPageUrl('Dashboard'));
        } catch (error) {
            toast.error(error.message || 'Fehler beim Speichern');
        } finally {
            setSaving(false);
        }
    };

    const userTypes = [
        { value: 'vermieter', label: 'Vermieter', icon: Building2, desc: 'Ich vermiete Immobilien' },
        { value: 'mieter', label: 'Mieter', icon: User, desc: 'Ich bin Mieter' },
        { value: 'hausmeister', label: 'Hausmeister', icon: Target, desc: 'Ich betreue Objekte' },
        { value: 'steuerberater', label: 'Steuerberater', icon: Target, desc: 'Ich berate Immobilienbesitzer' }
    ];

    const goals = [
        { value: 'verwaltung', label: 'Objekte verwalten' },
        { value: 'buchhaltung', label: 'Finanzen & Buchhaltung' },
        { value: 'kommunikation', label: 'Mieter-Kommunikation' },
        { value: 'alles', label: 'Alles zusammen' }
    ];

    const propertyCounts = [
        { value: '1-3', label: '1-3 Objekte' },
        { value: '4-10', label: '4-10 Objekte' },
        { value: '11-50', label: '11-50 Objekte' },
        { value: '50+', label: 'Über 50 Objekte' }
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    <p className="text-gray-600">Laden...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
                <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Willkommen bei FinTuttO!</CardTitle>
                    <CardDescription>
                        {step === 1 && 'Erzähl uns etwas über dich'}
                        {step === 2 && 'Wie möchtest du FinTuttO nutzen?'}
                        {step === 3 && 'Fast geschafft!'}
                    </CardDescription>
                    <div className="pt-4">
                        <Progress value={(step / totalSteps) * 100} className="h-2" />
                        <p className="text-xs text-gray-500 mt-2">Schritt {step} von {totalSteps}</p>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Step 1: Persönliche Daten */}
                        {step === 1 && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name">Vorname</Label>
                                        <Input
                                            id="first_name"
                                            placeholder="Max"
                                            value={formData.first_name}
                                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">Nachname</Label>
                                        <Input
                                            id="last_name"
                                            placeholder="Mustermann"
                                            value={formData.last_name}
                                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Wie sollen wir dich ansprechen?</Label>
                                    <RadioGroup
                                        value={formData.salutation}
                                        onValueChange={(value) => setFormData({ ...formData, salutation: value })}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="Du" id="du" />
                                            <Label htmlFor="du" className="cursor-pointer">Du</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="Sie" id="sie" />
                                            <Label htmlFor="sie" className="cursor-pointer">Sie</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Nutzungsart */}
                        {step === 2 && (
                            <div className="space-y-4">
                                <Label>Ich bin...</Label>
                                <div className="grid grid-cols-2 gap-3">
                                    {userTypes.map((type) => (
                                        <button
                                            key={type.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, user_type: type.value })}
                                            className={`p-4 rounded-lg border-2 text-left transition-all ${
                                                formData.user_type === type.value
                                                    ? 'border-blue-600 bg-blue-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <type.icon className={`w-5 h-5 mb-2 ${formData.user_type === type.value ? 'text-blue-600' : 'text-gray-400'}`} />
                                            <p className="font-medium">{type.label}</p>
                                            <p className="text-xs text-gray-500">{type.desc}</p>
                                        </button>
                                    ))}
                                </div>

                                {(formData.user_type === 'vermieter' || formData.user_type === 'steuerberater') && (
                                    <div className="space-y-2 pt-2">
                                        <Label htmlFor="company_name">Firma (optional)</Label>
                                        <Input
                                            id="company_name"
                                            placeholder="Meine Hausverwaltung GmbH"
                                            value={formData.company_name}
                                            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 3: Ziele */}
                        {step === 3 && (
                            <div className="space-y-4">
                                {formData.user_type === 'vermieter' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label>Mein Hauptziel</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {goals.map((goal) => (
                                                    <button
                                                        key={goal.value}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, primary_goal: goal.value })}
                                                        className={`p-3 rounded-lg border text-sm transition-all ${
                                                            formData.primary_goal === goal.value
                                                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                                : 'border-gray-200 hover:border-gray-300'
                                                        }`}
                                                    >
                                                        {goal.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Anzahl deiner Objekte</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {propertyCounts.map((count) => (
                                                    <button
                                                        key={count.value}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, property_count: count.value })}
                                                        className={`p-3 rounded-lg border text-sm transition-all ${
                                                            formData.property_count === count.value
                                                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                                : 'border-gray-200 hover:border-gray-300'
                                                        }`}
                                                    >
                                                        {count.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="how_found">Wie hast du von uns erfahren? (optional)</Label>
                                    <Input
                                        id="how_found"
                                        placeholder="z.B. Google, Empfehlung..."
                                        value={formData.how_found}
                                        onChange={(e) => setFormData({ ...formData, how_found: e.target.value })}
                                    />
                                </div>

                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-green-800">Bereit zum Start!</p>
                                            <p className="text-sm text-green-600">Dein kostenloses Konto wird jetzt eingerichtet.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Navigation */}
                        <div className="flex gap-3 pt-4">
                            {step > 1 && (
                                <Button type="button" variant="outline" onClick={prevStep} className="flex-1">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Zurück
                                </Button>
                            )}
                            
                            {step < totalSteps ? (
                                <Button type="button" onClick={nextStep} className="flex-1 bg-blue-600 hover:bg-blue-700">
                                    Weiter
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            ) : (
                                <Button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-700">
                                    {saving ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Wird eingerichtet...
                                        </>
                                    ) : (
                                        <>
                                            Los geht's!
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}