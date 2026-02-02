import React, { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '../services/messaging';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  Clock, 
  CheckCircle, 
  MessageSquare,
  Home,
  AlertTriangle 
} from 'lucide-react';

export default function TaskList({ onTaskSelect }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTasks();
  }, [filter]);

  async function loadTasks() {
    setLoading(true);
    const user = await getCurrentUser();
    
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }
    
    let query = supabase
      .from('tasks')
      .select(`
        *,
        conversations (
          id,
          unread_count:conversation_members!inner(unread_count)
        )
      `)
      .eq('org_id', user.id)
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data, error } = await query;
    setTasks(data || []);
    setLoading(false);
  }

  const statusConfig = {
    open: { label: 'Offen', color: 'bg-blue-100 text-blue-800', icon: Clock },
    in_progress: { label: 'In Bearbeitung', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
    completed: { label: 'Erledigt', color: 'bg-green-100 text-green-800', icon: CheckCircle }
  };

  const priorityConfig = {
    low: { label: 'Niedrig', color: 'bg-gray-100 text-gray-800' },
    normal: { label: 'Normal', color: 'bg-blue-100 text-blue-800' },
    high: { label: 'Hoch', color: 'bg-orange-100 text-orange-800' },
    urgent: { label: 'Dringend', color: 'bg-red-100 text-red-800' }
  };

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'open', 'in_progress', 'completed'].map(status => (
          <Button
            key={status}
            onClick={() => setFilter(status)}
            variant={filter === status ? 'default' : 'outline'}
            size="sm"
          >
            {status === 'all' ? 'Alle' : statusConfig[status]?.label}
          </Button>
        ))}
      </div>

      {/* Task List */}
      {loading ? (
        <div className="text-center py-8 text-gray-500">Laden...</div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">Keine Aufgaben gefunden</p>
          </CardContent>
        </Card>
      ) : (
        tasks.map(task => {
          const StatusIcon = statusConfig[task.status]?.icon || Clock;
          const unreadCount = task.conversations?.[0]?.unread_count?.[0]?.unread_count || 0;

          return (
            <Card
              key={task.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => onTaskSelect(task)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    task.status === 'completed' ? 'bg-green-50' :
                    task.priority === 'urgent' ? 'bg-red-50' : 'bg-blue-50'
                  }`}>
                    <StatusIcon className={`w-5 h-5 ${
                      task.status === 'completed' ? 'text-green-600' :
                      task.priority === 'urgent' ? 'text-red-600' : 'text-blue-600'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium">{task.title}</h3>
                      {unreadCount > 0 && (
                        <Badge className="bg-purple-600 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          {unreadCount}
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {task.description}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <Badge className={statusConfig[task.status]?.color}>
                        {statusConfig[task.status]?.label}
                      </Badge>
                      <Badge className={priorityConfig[task.priority]?.color}>
                        {priorityConfig[task.priority]?.label}
                      </Badge>
                      {task.building_id && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Home className="w-3 h-3" />
                          Objekt
                        </Badge>
                      )}
                      <span className="text-xs text-gray-500 ml-auto">
                        {new Date(task.created_at).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}