import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Loader2, Lock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(false);
    const [showPasswordReset, setShowPasswordReset] = useState(false);
    const [magicLinkSent, setMagicLinkSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Bitte gib deine E-Mail-Adresse ein');
            return;
        }

        setLoading(true);
        try {
            // Sende Magic Link
            const response = await base44.functions.invoke('sendMagicLink', {
                email,
                results: {},
                consent: true
            });

            if (response.data?.success) {
                setMagicLinkSent(true);
                toast.success('Magic Link wurde versendet! Prüfe dein E-Mail-Postfach.');
            } else {
                toast.error(response.data?.error || 'Fehler beim Versand des Magic Links');
            }
        } catch (error) {
            console.error('Magic Link Error:', error);
            toast.error(error.message || 'Fehler beim Versand des Magic Links');
        } finally {
            setLoading(false);
        }
    };



    if (magicLinkSent) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
                <Card className="w-full max-w-md text-center">
                    <CardContent className="pt-12 pb-12 space-y-4">
                        <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
                        <h2 className="text-2xl font-bold">Magic Link versendet!</h2>
                        <p className="text-gray-600">
                            Wir haben einen Bestätigungslink an <span className="font-semibold">{email}</span> gesendet.
                        </p>
                        <p className="text-sm text-gray-500">
                            Der Link ist 30 Minuten gültig. Prüfe auch deinen Spam-Ordner.
                        </p>
                        <Button 
                            onClick={() => {
                                setMagicLinkSent(false);
                                setEmail('');
                            }} 
                            variant="outline"
                            className="w-full"
                        >
                            Andere E-Mail verwenden
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-2xl">T</span>
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">FinTuttO</CardTitle>
                    <CardDescription>
                        {isLogin ? 'Melde dich an' : 'Erstelle dein Konto'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Toggle */}
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            type="button"
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                !isLogin
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Neu hier?
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                isLogin
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            Schon dabei?
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-3">
                            <Input
                                type="email"
                                placeholder="deine@email.de"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                className="w-full"
                            />
                            {isLogin && (
                                <Input
                                    type="password"
                                    placeholder="Passwort"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                    className="w-full"
                                />
                            )}
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    {isLogin ? 'Melde an...' : 'Sende Magic Link...'}
                                </>
                            ) : (
                                <>
                                    <Mail className="w-4 h-4 mr-2" />
                                    Magic Link senden
                                </>
                            )}
                        </Button>
                    </form>


                </CardContent>
            </Card>
        </div>
    );
}