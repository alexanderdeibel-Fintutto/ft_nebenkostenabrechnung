import { useState, useEffect } from 'react';
import { checkPremiumAccess } from '../services/premiumService';

export function usePremiumAccess(moduleId, calculationId) {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAccess() {
      setLoading(true);
      const result = await checkPremiumAccess(moduleId, calculationId);
      setHasAccess(result.hasAccess);
      setLoading(false);
    }

    if (moduleId) {
      checkAccess();
    }
  }, [moduleId, calculationId]);

  return { hasAccess, loading };
}

export function usePremiumModules(calculationId) {
  const [modules, setModules] = useState({
    steuer: false,
    prognose: false,
    pdf: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAllAccess() {
      setLoading(true);
      const [steuerAccess, prognoseAccess, pdfAccess] = await Promise.all([
        checkPremiumAccess('steuer', calculationId),
        checkPremiumAccess('prognose', calculationId),
        checkPremiumAccess('pdf', calculationId)
      ]);

      setModules({
        steuer: steuerAccess.hasAccess,
        prognose: prognoseAccess.hasAccess,
        pdf: pdfAccess.hasAccess
      });
      setLoading(false);
    }

    checkAllAccess();
  }, [calculationId]);

  return { modules, loading };
}