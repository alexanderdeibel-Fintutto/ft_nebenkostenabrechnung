import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, AlertCircle } from 'lucide-react';

export default function DocumentUrgencyBadge({ urgency }) {
  if (!urgency) return null;

  const configs = {
    critical: {
      color: 'bg-red-600',
      icon: AlertTriangle,
      label: 'Kritisch'
    },
    urgent: {
      color: 'bg-orange-600',
      icon: AlertCircle,
      label: 'Dringend'
    },
    normal: {
      color: 'bg-blue-600',
      icon: null,
      label: 'Normal'
    },
    low: {
      color: 'bg-gray-600',
      icon: null,
      label: 'Niedrig'
    }
  };

  const config = configs[urgency] || configs.normal;
  const Icon = config.icon;

  return (
    <Badge className={config.color}>
      {Icon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}