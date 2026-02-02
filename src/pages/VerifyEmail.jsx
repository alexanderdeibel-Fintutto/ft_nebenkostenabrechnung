import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, XCircle, Loader2, Calculator, 
  Mail, ArrowRight, RefreshCw 
} from 'lucide-react';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Kein Token gefunden. Bitte fordere einen neuen Link an.');
      return;
    }

    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      setStatus('loading');
      const response = await base44.functions.invoke('verifyEmailAndSendResults', { token });
      
      if (response.data?.success) {
        setStatus('success');
        setMessage(response.data.message);
        setEmail(response.data.email);
      } else {
        setStatus('error');
        setMessage(response.data?.error || 'Ein Fehler ist aufgetreten.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setStatus('error');
      setMessage('Ein Fehler ist aufgetreten. Bitte versuche es erneut.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">FinTuttO</span>
          </Link>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {status === 'loading' && (
            <>
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">
                E-Mail wird verifiziert...
              </h1>
              <p className="text-gray-600">
                Einen Moment bitte.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">
                ✅ E-Mail bestätigt!
              </h1>
              <p className="text-gray-600 mb-6">
                Du kannst dich jetzt anmelden.
              </p>
              <Link to={createPageUrl('DashboardNew')}>
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Zum Dashboard
                </Button>
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">
                Verifizierung fehlgeschlagen
              </h1>
              <p className="text-gray-600 mb-6">
                {message}
              </p>
              <Link to={createPageUrl('Register')}>
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Zurück zur Anmeldung
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          <a href="/impressum" className="hover:text-indigo-600">Impressum</a>
          {' · '}
          <a href="/datenschutz" className="hover:text-indigo-600">Datenschutz</a>
        </div>
      </div>
    </div>
  );
}