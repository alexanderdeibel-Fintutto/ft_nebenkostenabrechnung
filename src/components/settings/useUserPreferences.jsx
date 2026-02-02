import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const defaultPreferences = {
  currency: 'EUR',
  region: 'Deutschland',
  language: 'de',
  units: {
    area: 'sqm',
    temperature: 'celsius'
  },
  notifications: {
    email_updates: true,
    market_alerts: false,
    calculation_reminders: true,
    newsletter: false
  },
  financial_goals: {
    target_yield: 4.0,
    max_cashflow_deficit: -500,
    min_equity_return: 10.0,
    investment_horizon: 10,
    risk_tolerance: 'moderate'
  },
  display_preferences: {
    show_advanced_metrics: false,
    compact_view: false,
    chart_type: 'bar'
  }
};

export function useUserPreferences() {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) {
        setLoading(false);
        return;
      }

      const userPrefs = await base44.entities.UserPreferences.filter({
        user_email: user.email
      });

      if (userPrefs.length > 0) {
        setPreferences({ ...defaultPreferences, ...userPrefs[0] });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (newPreferences) => {
    setSaving(true);
    try {
      const user = await base44.auth.me();
      if (!user) throw new Error('User not authenticated');

      const mergedPrefs = { ...preferences, ...newPreferences };

      const existing = await base44.entities.UserPreferences.filter({
        user_email: user.email
      });

      if (existing.length > 0) {
        await base44.entities.UserPreferences.update(existing[0].id, mergedPrefs);
      } else {
        await base44.entities.UserPreferences.create({
          user_email: user.email,
          ...mergedPrefs
        });
      }

      setPreferences(mergedPrefs);
      return { success: true };
    } catch (error) {
      console.error('Error saving preferences:', error);
      return { success: false, error: error.message };
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = async () => {
    return savePreferences(defaultPreferences);
  };

  return {
    preferences,
    loading,
    saving,
    savePreferences,
    resetToDefaults
  };
}