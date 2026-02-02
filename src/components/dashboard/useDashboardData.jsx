import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function useDashboardData() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    
    // Real-time subscription
    const unsubscribe = base44.entities.Scenario.subscribe((event) => {
      if (event.type === 'create') {
        setScenarios(prev => [event.data, ...prev]);
      } else if (event.type === 'update') {
        setScenarios(prev => prev.map(s => s.id === event.id ? event.data : s));
      } else if (event.type === 'delete') {
        setScenarios(prev => prev.filter(s => s.id !== event.id));
      }
    });

    return () => unsubscribe();
  }, []);

  const loadData = async () => {
    try {
      const data = await base44.entities.Scenario.list('-created_date');
      setScenarios(data);
    } catch (error) {
      console.error('Error loading scenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = calculateStats(scenarios);

  return {
    scenarios,
    stats,
    loading,
    refresh: loadData
  };
}

function calculateStats(scenarios) {
  if (!scenarios.length) {
    return {
      total: 0,
      avgBruttoRendite: 0,
      avgNettoRendite: 0,
      totalInvestment: 0,
      positiveCount: 0,
      negativeCount: 0,
      recentTrend: 'neutral'
    };
  }

  const total = scenarios.length;
  const bruttoSum = scenarios.reduce((sum, s) => sum + (s.results?.bruttoRendite_gesamt || 0), 0);
  const nettoSum = scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0);
  const investmentSum = scenarios.reduce((sum, s) => sum + (s.results?.gesamtinvestition || 0), 0);
  
  const positiveCount = scenarios.filter(s => (s.results?.nettoRendite || 0) > 3).length;
  const negativeCount = scenarios.filter(s => (s.results?.nettoRendite || 0) < 2).length;

  // Trend calculation (last 5 vs previous 5)
  const recent = scenarios.slice(0, 5);
  const previous = scenarios.slice(5, 10);
  const recentAvg = recent.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / Math.max(recent.length, 1);
  const previousAvg = previous.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / Math.max(previous.length, 1);
  
  let recentTrend = 'neutral';
  if (recentAvg > previousAvg + 0.5) recentTrend = 'up';
  else if (recentAvg < previousAvg - 0.5) recentTrend = 'down';

  return {
    total,
    avgBruttoRendite: bruttoSum / total,
    avgNettoRendite: nettoSum / total,
    totalInvestment: investmentSum,
    positiveCount,
    negativeCount,
    recentTrend,
    bestScenario: scenarios.reduce((best, s) => 
      (s.results?.nettoRendite || 0) > (best?.results?.nettoRendite || 0) ? s : best
    , null),
    worstScenario: scenarios.reduce((worst, s) => 
      (s.results?.nettoRendite || 999) < (worst?.results?.nettoRendite || 999) ? s : worst
    , null)
  };
}