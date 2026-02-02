import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, History, Loader } from 'lucide-react';
import NKWizard from '../components/nk-wizard/NKWizard';
import NKWizardIntro from '../components/nk-wizard/NKWizardIntro';
import NKQuickStart from '../components/nk-wizard/NKQuickStart';
import { initializeCostTypes } from '@/functions/initializeCostTypes';
import { loadOperatingCostSummary } from '@/components/services/supabaseClient';
import { supabase } from '@/components/services/supabaseClient';

export default function Nebenkostenabrechnung() {
  const [showWizard, setShowWizard] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [selectedStatementId, setSelectedStatementId] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Initialize cost types on mount
  useEffect(() => {
    const init = async () => {
      try {
        await initializeCostTypes();
      } catch (error) {
        console.error('Error initializing cost types:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    init();
  }, []);

  // Load existing statements - Zentrale Supabase View
  const { data: statements = [], isLoading } = useQuery({
    queryKey: ['operatingCostStatements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('operating_cost_statements')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error loading statements:', error);
        return [];
      }
      return data || [];
    },
    enabled: !isInitializing
  });

  const handleStartNew = () => {
    setSelectedStatementId(null);
    setShowIntro(true);
  };

  const handleWizardStart = () => {
    setShowIntro(false);
    setShowWizard(true);
  };

  const handleResumeDraft = (statementId) => {
    setSelectedStatementId(statementId);
    setShowWizard(true);
  };

  const handleWizardComplete = () => {
    setShowWizard(false);
    setSelectedStatementId(null);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-gray-600">Initialisiere Kostenarten...</p>
        </div>
      </div>
    );
  }

  if (showIntro) {
    return (
      <NKWizardIntro
        onStart={handleWizardStart}
        onCancel={() => setShowIntro(false)}
      />
    );
  }

  if (showWizard) {
    return (
      <NKWizard
        statementId={selectedStatementId}
        onComplete={handleWizardComplete}
        onClose={() => setShowWizard(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Nebenkostenabrechnung</h1>
          <p className="text-gray-600">
            Erstelle und verwalte Nebenkostenabrechnungen für deine Immobilien nach deutschem Recht (BetrKV)
          </p>
        </motion.div>

        {/* Quick Start */}
        <NKQuickStart
          onStartWizard={handleStartNew}
          onImport={() => console.log('Import triggered')}
        />

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button onClick={handleStartNew} size="lg" className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-5 h-5 mr-2" />
            Neue Abrechnung
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600">{statements.length}</div>
              <div className="text-sm text-gray-600 mt-1">Abrechnungen gesamt</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600">
                {statements.filter(s => s.status === 'sent').length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Versendet</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-amber-600">
                {statements.filter(s => s.status === 'draft').length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Entwürfe</div>
            </CardContent>
          </Card>
        </div>

        {/* Statements List */}
        {isLoading ? (
          <div className="text-center py-12">
            <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-600" />
            <p className="text-gray-600">Lade Abrechnungen...</p>
          </div>
        ) : statements.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Noch keine Abrechnungen vorhanden</p>
              <Button onClick={handleStartNew} className="bg-purple-600 hover:bg-purple-700">
                Erste Abrechnung erstellen
              </Button>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {statements.map((statement, idx) => (
              <Card
                key={statement.id}
                className="hover:shadow-lg transition-all cursor-pointer"
                onClick={() => handleResumeDraft(statement.id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          Abrechnung {statement.period_start} - {statement.period_end}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          statement.status === 'draft'
                            ? 'bg-amber-100 text-amber-800'
                            : statement.status === 'calculated'
                            ? 'bg-blue-100 text-blue-800'
                            : statement.status === 'sent'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {statement.status === 'draft' && 'Entwurf'}
                          {statement.status === 'calculated' && 'Berechnet'}
                          {statement.status === 'sent' && 'Versendet'}
                          {statement.status === 'reviewed' && 'Überprüft'}
                          {statement.status === 'corrected' && 'Korrigiert'}
                        </span>
                      </div>

                      <div className="text-sm text-gray-600">
                        Objekt: {statement.property_id || 'N/A'} | Jahr: {statement.accounting_year}
                      </div>

                      {statement.status !== 'draft' && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Summe: </span>
                          <span className="text-purple-600 font-semibold">
                            EUR {(statement.total_costs || 0).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={e => {
                        e.stopPropagation();
                        handleResumeDraft(statement.id);
                      }}
                      variant="outline"
                    >
                      {statement.status === 'draft' ? 'Fortsetzen' : 'Ansehen'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}