import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Users, Wallet, Target, Flame, BarChart3, FileText, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase, updateOperatingCostStatement } from '@/components/services/supabaseClient';

import Step1BuildingPeriod from './Step1BuildingPeriod';
import Step2Contracts from './Step2Contracts';
import Step3Costs from './Step3Costs';
import Step4DirectCosts from './Step4DirectCosts';
import Step5HeatingCosts from './Step5HeatingCosts';
import Step6Results from './Step6Results';
import Step7Preview from './Step7Preview';
import Step8Send from './Step8Send';
import NKDataImporter from './NKDataImporter';
import NKChangeTracking from './NKChangeTracking';
import NKScenarioComparison from './NKScenarioComparison';
import NKAnalyticsDashboard from './NKAnalyticsDashboard';
import NKAuditTrail from './NKAuditTrail';
import NKBatchCorrection from './NKBatchCorrection';
import NKVersionControl from './NKVersionControl';
import NKApprovalWorkflow from './NKApprovalWorkflow';

const STEPS = [
  { id: 'building', label: 'Objekt & Zeitraum', icon: Building2 },
  { id: 'contracts', label: 'Mietverträge', icon: Users },
  { id: 'costs', label: 'Kosten', icon: Wallet },
  { id: 'direct', label: 'Direktkosten', icon: Target },
  { id: 'heating', label: 'Heizkosten', icon: Flame },
  { id: 'results', label: 'Ergebnis', icon: BarChart3 },
  { id: 'preview', label: 'Vorschau', icon: FileText },
  { id: 'send', label: 'Versand', icon: Send }
];

export default function NKWizard({ statementId, onComplete, onClose }) {
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    property_id: '',
    period_start: '',
    period_end: '',
    selected_units: [],
    contracts: [],
    vacancies: [],
    costs: {},
    direct_costs: {},
    heating_data: {
      base_percentage: 30,
      consumption_percentage: 70,
      readings: {}
    }
  });

  const queryClient = useQueryClient();

  // Load user and draft
  useEffect(() => {
    const loadUser = async () => {
      const u = await base44.auth.me();
      setUser(u);
    };
    loadUser();

    if (statementId) {
      loadDraft(statementId);
    }
  }, [statementId]);

  const loadDraft = async (id) => {
    try {
      const { data: statement, error } = await supabase
        .from('operating_cost_statements')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      if (statement && statement.draft_data) {
        setFormData(JSON.parse(statement.draft_data));
        setCurrentStep(statement.current_step || 0);
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
  };

  // Save draft mutation
  const saveDraftMutation = useMutation({
    mutationFn: async () => {
      const data = {
        property_id: formData.property_id,
        accounting_year: new Date(formData.period_start).getFullYear(),
        period_start: formData.period_start,
        period_end: formData.period_end,
        status: 'draft',
        draft_data: JSON.stringify(formData),
        current_step: currentStep
      };

      if (statementId) {
        const { data: result, error } = await supabase
          .from('operating_cost_statements')
          .update(data)
          .eq('id', statementId)
          .select();
        
        if (error) throw error;
        return result?.[0];
      } else {
        const { data: result, error } = await supabase
          .from('operating_cost_statements')
          .insert([data])
          .select();
        
        if (error) throw error;
        return result?.[0];
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operatingCostStatements'] });
    }
  });

  const handleDataChange = (stepData) => {
    setFormData(prev => ({ ...prev, ...stepData }));
  };

  const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const renderStep = () => {
    const props = {
      data: formData,
      onDataChange: handleDataChange,
      onNext: handleNext,
      onBack: handleBack,
      onSaveDraft: () => saveDraftMutation.mutate(),
      isSaving: saveDraftMutation.isPending
    };

    switch (currentStep) {
      case 0:
        return (
          <>
            <Step1BuildingPeriod {...props} />
            <div className="mt-6">
              <NKDataImporter onDataImported={(data) => {
                if (data.contracts_imported > 0) {
                  toast.success(`${data.contracts_imported} Verträge importiert`);
                }
              }} />
            </div>
          </>
        );
      case 1:
        return <Step2Contracts {...props} />;
      case 2:
        return <Step3Costs {...props} />;
      case 3:
        return <Step4DirectCosts {...props} />;
      case 4:
        return <Step5HeatingCosts {...props} />;
      case 5:
        return (
          <>
            <Step6Results {...props} />
            <div className="mt-6 space-y-6">
              <NKAnalyticsDashboard statementId={statementId} />
              <NKScenarioComparison statementId={statementId} />
            </div>
          </>
        );
      case 6:
        return (
          <>
            <Step7Preview {...props} />
            <div className="mt-6 space-y-6">
              <NKChangeTracking changes={props.changes} />
              <NKBatchCorrection statementId={statementId} onApply={() => loadDraft(statementId)} />
              <NKVersionControl statementId={statementId} onRestore={() => loadDraft(statementId)} />
              <NKAuditTrail statementId={statementId} />
              <NKApprovalWorkflow statementId={statementId} userRole={user?.role} />
            </div>
          </>
        );
      case 7:
        return <Step8Send {...props} onComplete={onComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30">
      <div className="max-w-6xl mx-auto py-8 px-4">
        {/* Progress Stepper */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index < currentStep;
              const isCurrent = index === currentStep;
              const isUpcoming = index > currentStep;

              return (
                <div key={step.id} className="flex flex-col items-center flex-1">
                  <motion.div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all ${
                      isCompleted
                        ? 'bg-green-500 text-white'
                        : isCurrent
                        ? 'bg-purple-600 text-white ring-4 ring-purple-200'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <span
                    className={`text-xs font-medium text-center hidden md:block ${
                      isCurrent ? 'text-purple-600' : isUpcoming ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    {step.label}
                  </span>

                  {/* Progress line */}
                  {index < STEPS.length - 1 && (
                    <div
                      className={`absolute w-32 h-1 top-6 left-[calc(50%+28px)] ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                      style={{ width: '8rem' }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress text */}
          <div className="text-center text-sm text-gray-600">
            Schritt {currentStep + 1} von {STEPS.length}: {STEPS[currentStep].label}
          </div>
        </div>

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-8"
        >
          <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}