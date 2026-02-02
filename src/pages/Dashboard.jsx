import React, { useState, useEffect } from 'react';
import DocumentMetricsWidget from '../components/dashboard/DocumentMetricsWidget';
import PendingApprovalsWidget from '../components/dashboard/PendingApprovalsWidget';
import RecentSyncWidget from '../components/dashboard/RecentSyncWidget';
import WorkflowsWidget from '../components/dashboard/WorkflowsWidget';
import IntegrationErrorsWidget from '../components/dashboard/IntegrationErrorsWidget';
import DashboardCustomizer from '../components/dashboard/DashboardCustomizer';

const WIDGET_COMPONENTS = {
  metrics: DocumentMetricsWidget,
  approvals: PendingApprovalsWidget,
  sync: RecentSyncWidget,
  workflows: WorkflowsWidget,
  errors: IntegrationErrorsWidget
};

export default function Dashboard() {
  const [visibleWidgets, setVisibleWidgets] = useState(['metrics', 'approvals', 'sync', 'workflows', 'errors']);

  useEffect(() => {
    // Load saved dashboard configuration from localStorage
    const saved = localStorage.getItem('dashboard_widgets');
    if (saved) {
      try {
        setVisibleWidgets(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading dashboard config:', e);
      }
    }
  }, []);

  const handleWidgetsChange = (newWidgets) => {
    setVisibleWidgets(newWidgets);
    localStorage.setItem('dashboard_widgets', JSON.stringify(newWidgets));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">Überblick über Ihre Dokumentenverwaltung und Integrationen</p>
          </div>
          <DashboardCustomizer visibleWidgets={visibleWidgets} onWidgetsChange={handleWidgetsChange} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleWidgets.includes('metrics') && <DocumentMetricsWidget />}
          {visibleWidgets.includes('approvals') && <PendingApprovalsWidget />}
          {visibleWidgets.includes('sync') && <RecentSyncWidget />}
          {visibleWidgets.includes('workflows') && <WorkflowsWidget />}
          {visibleWidgets.includes('errors') && <IntegrationErrorsWidget />}
        </div>

        {visibleWidgets.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
            <p className="text-gray-600 mb-4">Keine Widgets angezeigt</p>
            <DashboardCustomizer visibleWidgets={visibleWidgets} onWidgetsChange={handleWidgetsChange} />
          </div>
        )}
      </div>
    </div>
  );
}