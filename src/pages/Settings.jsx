import React, { useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Bell, Lock, Globe, Trash2 } from 'lucide-react';

export default function Settings() {
    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        marketing: false
    });

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Einstellungen</h1>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Bell className="w-5 h-5" />
                                    Benachrichtigungen
                                </CardTitle>
                                <CardDescription>
                                    Verwalte deine Benachrichtigungseinstellungen
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="email-notif">E-Mail-Benachrichtigungen</Label>
                                    <Switch
                                        id="email-notif"
                                        checked={notifications.email}
                                        onCheckedChange={(checked) => 
                                            setNotifications({...notifications, email: checked})
                                        }
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="push-notif">Push-Benachrichtigungen</Label>
                                    <Switch
                                        id="push-notif"
                                        checked={notifications.push}
                                        onCheckedChange={(checked) => 
                                            setNotifications({...notifications, push: checked})
                                        }
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="marketing">Marketing-E-Mails</Label>
                                    <Switch
                                        id="marketing"
                                        checked={notifications.marketing}
                                        onCheckedChange={(checked) => 
                                            setNotifications({...notifications, marketing: checked})
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Lock className="w-5 h-5" />
                                    Sicherheit
                                </CardTitle>
                                <CardDescription>
                                    Verwalte deine Sicherheitseinstellungen
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Button variant="outline" className="w-full justify-start">
                                    Passwort ändern
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    Zwei-Faktor-Authentifizierung
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="w-5 h-5" />
                                    Sprache & Region
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <Label>Sprache</Label>
                                    <Button variant="outline" className="w-full justify-between">
                                        Deutsch 🇩🇪
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-red-200">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-red-600">
                                    <Trash2 className="w-5 h-5" />
                                    Gefahrenzone
                                </CardTitle>
                                <CardDescription>
                                    Irreversible Aktionen
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="destructive" className="w-full">
                                    Account löschen
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
}