import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const PRICING_CACHE_TTL = 5 * 60 * 1000; // 5 Minuten
let pricingCache = {};
let cacheTimestamp = 0;

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://aaefocdqgdgexkcrjhks.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

async function loadPricingFromDB(appId) {
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('v_app_pricing')
      .select('*')
      .eq('app_id', appId)
      .eq('livemode', true)
      .order('sort_order');

    if (error) {
      console.error('Pricing load error:', error);
      return null;
    }

    return data || [];
  } catch (err) {
    console.error('Fehler beim Laden der Preise:', err);
    return null;
  }
}

export function usePricing(appId = 'ft_calc_nebenkostenabrechnung') {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      const now = Date.now();

      // Cache-Validierung
      if (pricingCache[appId] && (now - cacheTimestamp) < PRICING_CACHE_TTL) {
        setData(pricingCache[appId]);
        setLoading(false);
        return;
      }

      const result = await loadPricingFromDB(appId);

      if (result) {
        const processed = result.map(tier => ({
          ...tier,
          savingsPercent: tier.monthly_price && tier.yearly_price
            ? Math.round((1 - tier.yearly_price / (tier.monthly_price * 12)) * 100)
            : 0
        }));
        pricingCache[appId] = processed;
        cacheTimestamp = now;
        setData(processed);
      } else {
        setError('Preise konnten nicht geladen werden');
      }

      setLoading(false);
    }

    fetch();
  }, [appId]);

  return { data, loading, error };
}