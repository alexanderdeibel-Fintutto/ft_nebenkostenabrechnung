import { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '../services/messaging';

export function useCentralData() {
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      
      if (!user) {
        setError('User not authenticated');
        setLoading(false);
        return;
      }

      // Properties (buildings) laden
      const { data: buildingsData, error: buildingsError } = await supabase
        .from('buildings')
        .select('*')
        .eq('org_id', user.id)
        .order('created_at', { ascending: false });

      if (buildingsError) throw buildingsError;

      // Units laden
      const { data: unitsData, error: unitsError } = await supabase
        .from('units')
        .select('*')
        .eq('org_id', user.id)
        .order('name');

      if (unitsError) throw unitsError;

      // Tenants laden
      const { data: tenantsData, error: tenantsError } = await supabase
        .from('tenants')
        .select('*')
        .eq('org_id', user.id)
        .order('last_name');

      if (tenantsError) throw tenantsError;

      setProperties(buildingsData || []);
      setUnits(unitsData || []);
      setTenants(tenantsData || []);
      setError(null);
    } catch (err) {
      console.error('Error loading central data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    properties,
    units,
    tenants,
    loading,
    error,
    reload: loadData
  };
}