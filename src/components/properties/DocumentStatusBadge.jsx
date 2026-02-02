import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, XCircle, FileText } from 'lucide-react';

export default function DocumentStatusBadge({ status }) {
  const statusConfig = {
    draft: { label: 'Entwurf', icon: FileText, color: 'bg-gray-100 text-gray-800' },
    review: { label: 'Zur Überprüfung', icon: Clock, color: 'bg-yellow-100 text-yellow-800' },
    approved: { label: 'Genehmigt', icon: CheckCircle, color: 'bg-green-100 text-green-800' },
    rejected: { label: 'Abgelehnt', icon: XCircle, color: 'bg-red-100 text-red-800' }
  };

  const config = statusConfig[status] || statusConfig.draft;
  const Icon = config.icon;

  return (
    <Badge className={`gap-1 ${config.color}`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </Badge>
  );
}