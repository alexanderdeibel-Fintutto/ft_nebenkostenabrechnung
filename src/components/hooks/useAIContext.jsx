import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function useAIContext() {
  const [context, setContext] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [systemPrompts, setSystemPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadContext();
  }, []);

  const loadContext = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('loadAIContext', {});
      
      if (response.data?.success) {
        setContext(response.data.appContext);
        setPersonas(response.data.personas);
        setSystemPrompts(response.data.systemPrompts);
      } else {
        setError('Kontext konnte nicht geladen werden');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    context,
    personas,
    systemPrompts,
    loading,
    error,
    reload: loadContext
  };
}

export function getPersonaForUserType(userType, userTier, personas) {
  const personaMap = {
    landlord: userTier === 'premium' ? 'vermieter_pro' : 'vermieter_free',
    tenant: 'mieter',
    caretaker: 'hausmeister',
    manager: 'hausverwaltung'
  };

  const personaId = personaMap[userType] || 'vermieter_free';
  return personas.find(p => p.id === personaId) || personas[0];
}