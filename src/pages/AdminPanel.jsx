import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SystemMetricsDashboard from '../components/admin/SystemMetricsDashboard';
import ErrorLogViewer from '../components/admin/ErrorLogViewer';
import SupabaseMigrationPanel from '../components/admin/SupabaseMigrationPanel';
import { Shield, Loader } from 'lucide-react';

export default function AdminPanel() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (currentUser?.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(currentUser);
    } catch (error) {
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-100 rounded-lg">
            <Shield className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-sm text-gray-600">System-Überwachung & Verwaltung</p>
          </div>
        </div>

        {/* System Metrics */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">System-Metriken</h2>
          <SystemMetricsDashboard />
        </div>

        {/* Supabase Migration */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Supabase-Migration</h2>
          <SupabaseMigrationPanel />
        </div>

        {/* Error Logs */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Fehlerprotokolle</h2>
          <ErrorLogViewer />
        </div>
      </div>
    </div>
  );
}