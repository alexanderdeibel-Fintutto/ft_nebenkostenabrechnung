import React, { useState } from 'react';
import { Reorder, AnimatePresence } from 'framer-motion';
import DraggableWidget from './DraggableWidget';
import KPICard from './widgets/KPICard';
import CostsChart from './widgets/CostsChart';
import RecentStatements from './widgets/RecentStatements';
import AnomaliesAlert from './widgets/AnomaliesAlert';

const WIDGET_COMPONENTS = {
  'kpi-total-costs': KPICard,
  'kpi-tenant-count': KPICard,
  'chart-costs': CostsChart,
  'chart-distribution': () => <div>Distribution Chart</div>,
  'recent-statements': RecentStatements,
  'anomalies': AnomaliesAlert,
  'tasks': () => <div>Tasks Widget</div>,
  'activity-feed': () => <div>Activity Feed</div>
};

const getWidgetComponent = (id) => {
  const Component = WIDGET_COMPONENTS[id];
  if (!Component) return null;
  
  if (id === 'kpi-total-costs') return <Component title="Gesamtkosten" value={45230} currency />;
  if (id === 'kpi-tenant-count') return <Component title="Mieter" value={24} />;
  if (typeof Component === 'function') return <Component />;
  return Component;
};

export default function DashboardGrid({ widgets, onRemove, onReorder }) {
  return (
    <Reorder.Group
      axis="y"
      values={widgets}
      onReorder={onReorder}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {widgets.map(widget => (
        <Reorder.Item key={widget.id} value={widget}>
          <DraggableWidget
            id={widget.id}
            title={widget.id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            onRemove={onRemove}
          >
            {getWidgetComponent(widget.id)}
          </DraggableWidget>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}