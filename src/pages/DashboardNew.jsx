import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import MainLayout from '@/components/layout/MainLayout';
import AppBreadcrumbs from '@/components/navigation/AppBreadcrumbs';
import DashboardCustomizer from '@/components/dashboard/DashboardCustomizer';
import DashboardGrid from '@/components/dashboard/DashboardGrid';
import TimeRangeSelector from '@/components/dashboard/TimeRangeSelector';
import ComparisonToggle from '@/components/dashboard/ComparisonToggle';
import FirstNKPrompt from '@/components/dashboard/FirstNKPrompt';
import OnboardingWidgets from '@/components/dashboard/OnboardingWidgets';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardNew() {
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('dashboard-widgets');
    return saved ? JSON.parse(saved) : [
      { id: 'kpi-total-costs', position: 0 },
      { id: 'kpi-tenant-count', position: 1 },
      { id: 'chart-costs', position: 2 },
      { id: 'recent-statements', position: 3 }
    ];
  });
  const [timeRange, setTimeRange] = useState('30D');
  const [comparisonEnabled, setComparisonEnabled] = useState(false);

  // Check if user is new (no statements yet)
  const { data: statements = [] } = useQuery({
    queryKey: ['operatingCostStatements'],
    queryFn: async () => {
      try {
        const result = await base44.entities.OperatingCostStatement.list();
        return result || [];
      } catch {
        return [];
      }
    }
  });

  const isNewUser = statements.length === 0;

  const handleRemoveWidget = (id) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const handleReorder = (newOrder) => {
    setWidgets(newOrder.map((w, idx) => ({ ...w, position: idx })));
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <AppBreadcrumbs items={[{ label: 'Dashboard' }]} />
          <div className="flex justify-between items-center mb-6">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent"
            >
              Dashboard
            </motion.h1>
            <DashboardCustomizer />
          </div>

          {/* Filters & Controls */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <TimeRangeSelector
              onRangeChange={(range) => setTimeRange(range.label)}
              defaultRange={timeRange}
            />
            <ComparisonToggle
              onToggle={setComparisonEnabled}
              label="Vorjahresvergleich"
            />
          </div>
        </div>

        {/* Onboarding for new users */}
        {isNewUser && (
          <OnboardingWidgets />
        )}

        {/* First NK Prompt - Show for new users */}
        {isNewUser && <FirstNKPrompt />}

        {/* Widget Grid */}
        <DashboardGrid
          widgets={widgets}
          onRemove={handleRemoveWidget}
          onReorder={handleReorder}
        />
      </div>
    </MainLayout>
  );
}