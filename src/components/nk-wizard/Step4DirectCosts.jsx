import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function Step4DirectCosts({ data, onDataChange, onNext, onBack, onSaveDraft, isSaving }) {
  const [directCosts, setDirectCosts] = useState(data.direct_costs || {});
  const [distributionMode, setDistributionMode] = useState('manual');

  const contracts = data.contracts || [];
  const vacancies = data.vacancies || [];
  const costItems = data.cost_items || [];

  // Filter only direct costs
  const directCostItems = costItems.filter(item => item.allocation_key === 'direct');
  
  if (directCostItems.length === 0) {
    // Skip this step if no direct costs
    useEffect(() => {
      onDataChange({ direct_costs: {} });
      onNext();
    }, []);
    return null;
  }

  const totalDays = (data.period_end && data.period_start) 
    ? Math.floor((new Date(data.period_end) - new Date(data.period_start)) / (1000 * 60 * 60 * 24)) + 1
    : 365;

  const allItems = [
    ...contracts.map(c => ({
      id: c.id,
      type: 'contract',
      name: `${c.tenant?.first_name} ${c.tenant?.last_name}`,
      days: c.days,
      factor: c.day_factor
    })),
    ...vacancies.map((v, idx) => ({
      id: `vacancy-${idx}`,
      type: 'vacancy',
      name: 'LEERSTAND',
      days: v.days,
      factor: v.day_factor
    }))
  ];

  const distributeCosts = (mode) => {
    const newDistribution = {};

    directCostItems.forEach(item => {
      const totalAmount = item.total_amount || 0;

      if (mode === 'even') {
        // Distribute equally
        const amountPerItem = totalAmount / allItems.length;
        allItems.forEach(target => {
          newDistribution[target.id] = (newDistribution[target.id] || 0) + amountPerItem;
        });
      } else if (mode === 'days') {
        // Distribute by days
        allItems.forEach(target => {
          const amountForTarget = totalAmount * (target.factor || 0);
          newDistribution[target.id] = (newDistribution[target.id] || 0) + amountForTarget;
        });
      }
    });

    setDirectCosts(newDistribution);
    toast.success(`Direktkosten ${mode === 'even' ? 'gleichmäßig' : 'nach Tagen'} verteilt`);
  };

  const updateAmount = (itemId, amount) => {
    setDirectCosts(prev => ({
      ...prev,
      [itemId]: parseFloat(amount) || 0
    }));
  };

  const getTotalDistributed = () => {
    return Object.values(directCosts).reduce((sum, val) => sum + (val || 0), 0);
  };

  const getTotalDirectCosts = () => {
    return directCostItems.reduce((sum, item) => sum + (item.total_amount || 0), 0);
  };

  const totalToDistribute = getTotalDirectCosts();
  const totalDistributed = getTotalDistributed();
  const isBalanced = Math.abs(totalDistributed - totalToDistribute) < 0.01;

  const handleNext = () => {
    if (!isBalanced) {
      toast.error(`Summen stimmen nicht überein: ${totalDistributed.toFixed(2)} € verteilt, ${totalToDistribute.toFixed(2)} € zu verteilen`);
      return;
    }
    onDataChange({ direct_costs: directCosts });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-purple-600" />
          Schritt 4: Direktkosten
        </h2>
        <p className="text-gray-600 mt-1">
          Verteile Direktkosten auf einzelne Mieter oder Leerstände
        </p>
      </div>

      {directCostItems.length === 0 ? (
        <Card className="border-blue-300 bg-blue-50">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-blue-800">Keine Direktkosten definiert. Dieser Schritt wird übersprungen.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Distribution Helpers */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Automatische Verteilung</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => distributeCosts('even')}
                  className="flex-1"
                >
                  Gleichmäßig verteilen
                </Button>
                <Button
                  variant="outline"
                  onClick={() => distributeCosts('days')}
                  className="flex-1"
                >
                  Nach Tagen verteilen
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Manual Distribution */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Manuelle Verteilung</h3>
              <div className="space-y-3">
                {allItems.map(item => (
                  <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500">
                        {item.days} Tage ({(item.factor * 100).toFixed(1)}%)
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">€</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={directCosts[item.id] || 0}
                        onChange={(e) => updateAmount(item.id, e.target.value)}
                        className="w-28"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className={isBalanced ? 'border-green-300' : 'border-red-300'}>
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Zu verteilen:</span>
                  <span className="font-semibold">{totalToDistribute.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between">
                  <span>Verteilt:</span>
                  <span className={`font-semibold ${isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                    {totalDistributed.toFixed(2)} €
                  </span>
                </div>
                {!isBalanced && (
                  <div className="text-sm text-red-600 pt-2">
                    ⚠️ Differenz: {(totalToDistribute - totalDistributed).toFixed(2)} €
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>← Zurück</Button>
          <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
            {isSaving ? 'Speichert...' : 'Speichern'}
          </Button>
        </div>
        <Button onClick={handleNext} disabled={!isBalanced && directCostItems.length > 0}>
          Weiter →
        </Button>
      </div>
    </div>
  );
}