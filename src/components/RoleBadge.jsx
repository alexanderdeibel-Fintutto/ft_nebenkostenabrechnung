import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Shield, ShieldCheck, Eye } from 'lucide-react';

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    icon: Shield,
    className: 'bg-red-100 text-red-800 border-red-200'
  },
  standard: {
    label: 'Standard',
    icon: ShieldCheck,
    className: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  readonly: {
    label: 'Nur Ansicht',
    icon: Eye,
    className: 'bg-gray-100 text-gray-800 border-gray-200'
  }
};

export default function RoleBadge({ role, showIcon = true }) {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.standard;
  const Icon = config.icon;

  return (
    <Badge className={`${config.className} border`}>
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </Badge>
  );
}