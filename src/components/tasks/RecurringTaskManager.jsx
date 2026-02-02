import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Repeat, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RecurringTaskManager({ buildingId, onTaskCreated }) {
  const [recurringTasks, setRecurringTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    frequency: 'monthly',
    due_day_of_month: 1,
    priority: 'normal'
  });

  useEffect(() => {
    loadRecurringTasks();
  }, [buildingId]);

  async function loadRecurringTasks() {
    try {
      const tasks = await base44.entities.RecurringTask.filter({
        building_id: buildingId
      });
      setRecurringTasks(tasks);
    } catch (error) {
      console.error('Error loading recurring tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateRecurring() {
    if (!formData.title.trim()) {
      toast.error('Titel erforderlich');
      return;
    }

    try {
      const result = await base44.functions.invoke('recurringTaskManager', {
        action: 'create',
        title: formData.title,
        description: formData.description,
        frequency: formData.frequency,
        building_id: buildingId,
        due_day_of_month: formData.frequency === 'monthly' ? formData.due_day_of_month : null,
        priority: formData.priority
      });

      if (result.data?.id) {
        toast.success('Wiederkehrende Aufgabe erstellt');
        setFormData({ title: '', description: '', frequency: 'monthly', due_day_of_month: 1, priority: 'normal' });
        setOpenDialog(false);
        loadRecurringTasks();
      }
    } catch (error) {
      console.error('Error creating recurring task:', error);
      toast.error('Fehler beim Erstellen');
    }
  }

  async function handleDelete(taskId) {
    try {
      await base44.entities.RecurringTask.delete(taskId);
      toast.success('Aufgabe gelöscht');
      loadRecurringTasks();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  }

  const frequencyLabels = {
    daily: 'Täglich',
    weekly: 'Wöchentlich',
    monthly: 'Monatlich',
    yearly: 'Jährlich'
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Repeat className="w-5 h-5 text-purple-600" />
          Wiederkehrende Aufgaben
        </CardTitle>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Neue
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Wiederkehrende Aufgabe erstellen</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Titel</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="z.B. Monatliche Inspektion"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Beschreibung</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Details..."
                  className="resize-none h-20"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Häufigkeit</label>
                <Select value={formData.frequency} onValueChange={(value) => setFormData({...formData, frequency: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Täglich</SelectItem>
                    <SelectItem value="weekly">Wöchentlich</SelectItem>
                    <SelectItem value="monthly">Monatlich</SelectItem>
                    <SelectItem value="yearly">Jährlich</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.frequency === 'monthly' && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Tag im Monat</label>
                  <Input
                    type="number"
                    min="1"
                    max="28"
                    value={formData.due_day_of_month}
                    onChange={(e) => setFormData({...formData, due_day_of_month: parseInt(e.target.value)})}
                  />
                </div>
              )}

              <div>
                <label className="text-sm font-medium mb-1 block">Priorität</label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Niedrig</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">Hoch</SelectItem>
                    <SelectItem value="urgent">Dringend</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleCreateRecurring} className="w-full">
                Erstellen
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="text-center text-gray-500 py-4">Laden...</div>
        ) : recurringTasks.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            <p>Keine wiederkehrenden Aufgaben</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recurringTasks.map(task => (
              <div
                key={task.id}
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium">{task.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(task.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge>{frequencyLabels[task.frequency]}</Badge>
                  {task.frequency === 'monthly' && (
                    <Badge variant="outline">Tag {task.due_day_of_month}</Badge>
                  )}
                  <Badge 
                    className={
                      task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                      task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }
                  >
                    {task.priority}
                  </Badge>
                </div>

                {task.last_created_date && (
                  <p className="text-xs text-gray-500 mt-2">
                    Letzte Erstellung: {new Date(task.last_created_date).toLocaleDateString('de-DE')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}