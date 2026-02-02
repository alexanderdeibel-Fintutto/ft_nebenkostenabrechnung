import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Upload, Download, Loader } from 'lucide-react';

export default function DataMigrationPanel() {
  const [migrations, setMigrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('import');

  useEffect(() => {
    loadMigrations();
  }, []);

  const loadMigrations = async () => {
    try {
      const data = await base44.entities.DataMigration.list('-created_date', 20);
      setMigrations(data || []);
    } catch (error) {
      console.error('Failed to load migrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    pending: 'bg-gray-100 text-gray-800',
    running: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800'
  };

  const importMigrations = migrations.filter(m => m.migration_type === 'import');
  const exportMigrations = migrations.filter(m => m.migration_type === 'export');

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader className="h-5 w-5 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Data Migration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('import')}
            className={`pb-2 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'import'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Import ({importMigrations.length})
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-2 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'export'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Export ({exportMigrations.length})
          </button>
        </div>

        {/* Migration List */}
        <div className="space-y-2">
          {(activeTab === 'import' ? importMigrations : exportMigrations).map((migration) => (
            <div key={migration.id} className="p-3 bg-gray-50 rounded border">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{migration.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`text-xs ${statusColors[migration.status]}`}>
                      {migration.status}
                    </Badge>
                    {migration.progress && (
                      <span className="text-xs text-gray-600">
                        {migration.progress.processed_records}/{migration.progress.total_records} Datensätze
                      </span>
                    )}
                  </div>
                  {migration.target_entity && (
                    <p className="text-xs text-gray-600 mt-1">
                      → {migration.target_entity}
                    </p>
                  )}
                </div>
                {migration.result_file_url && (
                  <a href={migration.result_file_url} download>
                    <Button size="sm" variant="outline" className="gap-1">
                      <Download className="h-3 w-3" />
                      Download
                    </Button>
                  </a>
                )}
              </div>
            </div>
          ))}

          {(activeTab === 'import' ? importMigrations : exportMigrations).length === 0 && (
            <p className="text-xs text-gray-500 text-center py-8">
              Keine {activeTab === 'import' ? 'Import' : 'Export'}-Vorgänge
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}