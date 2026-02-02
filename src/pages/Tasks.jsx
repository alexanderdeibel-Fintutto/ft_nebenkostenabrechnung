import React, { useState } from 'react';
import DamageReportForm from '../components/tasks/DamageReportForm';
import TaskList from '../components/tasks/TaskList';
import ChatView from '../components/messaging/ChatView';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft } from 'lucide-react';

export default function Tasks() {
  const [view, setView] = useState('list'); // 'list', 'create', 'chat'
  const [selectedTask, setSelectedTask] = useState(null);

  function handleTaskSelect(task) {
    setSelectedTask(task);
    setView('chat');
  }

  function handleCreateSuccess(task) {
    setView('list');
    if (task) {
      setSelectedTask(task);
      setView('chat');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          {view !== 'list' && (
            <Button
              variant="ghost"
              onClick={() => setView('list')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zurück
            </Button>
          )}
          
          {view === 'list' && (
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Aufgaben & Meldungen</h1>
                <p className="text-gray-600 mt-1">
                  Verwalten Sie Schadensmeldungen und Aufgaben
                </p>
              </div>
              <Button
                onClick={() => setView('create')}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-5 h-5 mr-2" />
                Schadensmeldung
              </Button>
            </div>
          )}
        </div>

        {/* Content */}
        {view === 'list' && (
          <TaskList onTaskSelect={handleTaskSelect} />
        )}

        {view === 'create' && (
          <div className="max-w-2xl mx-auto">
            <DamageReportForm onSuccess={handleCreateSuccess} />
          </div>
        )}

        {view === 'chat' && selectedTask && (
          <div className="bg-white rounded-lg shadow-lg h-[calc(100vh-200px)]">
            <ChatView
              conversationId={selectedTask.conversations?.[0]?.id}
              conversation={{
                title: selectedTask.title,
                task_status: selectedTask.status
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}