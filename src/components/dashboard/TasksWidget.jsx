import React, { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '../services/messaging';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function TasksWidget() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ open: 0, in_progress: 0, completed: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      const user = await getCurrentUser();
      
      if (!user) {
        setTasks([]);
        setLoading(false);
        return;
      }
      
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('org_id', user.id)
        .in('status', ['open', 'in_progress'])
        .order('created_at', { ascending: false })
        .limit(5);

      setTasks(data || []);
      
      // Stats berechnen
      const open = data?.filter(t => t.status === 'open').length || 0;
      const in_progress = data?.filter(t => t.status === 'in_progress').length || 0;
      const completed = 0; // Nur aktive Tasks laden
      
      setStats({ open, in_progress, completed });
    } catch (error) {
      console.error('Error loading tasks:', error);
      setTasks([]);
      setStats({ open: 0, in_progress: 0, completed: 0 });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-orange-600" />
          Aufgaben
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(createPageUrl('Tasks'))}
        >
          Alle <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 text-blue-600">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium">Offen</span>
            </div>
            <div className="text-2xl font-bold text-blue-700 mt-1">
              {stats.open}
            </div>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">In Arbeit</span>
            </div>
            <div className="text-2xl font-bold text-yellow-700 mt-1">
              {stats.in_progress}
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        {loading ? (
          <div className="text-center text-gray-500 py-4">Laden...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Keine offenen Aufgaben</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => (
              <div
                key={task.id}
                onClick={() => navigate(createPageUrl('Tasks'))}
                className="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        className={
                          task.status === 'open' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }
                      >
                        {task.status === 'open' ? 'Offen' : 'In Arbeit'}
                      </Badge>
                      {task.priority === 'urgent' && (
                        <Badge className="bg-red-100 text-red-800">
                          Dringend
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}