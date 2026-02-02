import React, { useState } from 'react';
import { supabase } from '../services/messaging';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function TaskStatusManager({ task, onUpdate }) {
  const [updating, setUpdating] = useState(false);

  const statusConfig = {
    open: { label: 'Offen', color: 'bg-blue-100 text-blue-800', icon: Clock },
    in_progress: { label: 'In Bearbeitung', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
    completed: { label: 'Erledigt', color: 'bg-green-100 text-green-800', icon: CheckCircle }
  };

  async function handleStatusChange(newStatus) {
    setUpdating(true);
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ 
          status: newStatus,
          completed_at: newStatus === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', task.id);

      if (error) throw error;

      toast.success('Status aktualisiert');
      onUpdate?.();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Fehler beim Aktualisieren');
    } finally {
      setUpdating(false);
    }
  }

  const StatusIcon = statusConfig[task.status]?.icon || Clock;

  return (
    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2">
        <StatusIcon className="w-5 h-5" />
        <span className="text-sm font-medium">Status:</span>
      </div>
      
      <Select 
        value={task.status} 
        onValueChange={handleStatusChange}
        disabled={updating}
      >
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(statusConfig).map(([key, config]) => (
            <SelectItem key={key} value={key}>
              <div className="flex items-center gap-2">
                <config.icon className="w-4 h-4" />
                {config.label}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Badge className={statusConfig[task.status]?.color}>
        {statusConfig[task.status]?.label}
      </Badge>
    </div>
  );
}