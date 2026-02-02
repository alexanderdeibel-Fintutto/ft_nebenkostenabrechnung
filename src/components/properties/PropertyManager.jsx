import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import LoadingSpinner from '@/components/LoadingSpinner';
import BuildingForm from './BuildingForm';
import BuildingCard from './BuildingCard';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

export default function PropertyManager() {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: buildings, isLoading, refetch } = useQuery({
    queryKey: ['user_buildings'],
    queryFn: async () => {
      const response = await fetch('/api/functions/v1/manageSuabaseObjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'list_user_buildings'
        })
      });
      const result = await response.json();
      return result.buildings || [];
    }
  });

  const handleDelete = async (buildingId) => {
    if (!confirm('Gebäude wirklich löschen?')) return;

    try {
      // Delete from Supabase
      const response = await fetch('/api/functions/v1/manageSuabaseObjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_building',
          buildingId
        })
      });

      if (!response.ok) {
        toast.error('Fehler beim Löschen');
        return;
      }

      toast.success('Gebäude gelöscht');
      refetch();
    } catch (error) {
      toast.error('Fehler beim Löschen des Gebäudes');
    }
  };

  const filteredBuildings = buildings?.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.address.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Meine Objekte</h2>
          <p className="text-gray-600">Verwalte deine Immobilien zentral</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          Neues Objekt
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Nach Objekt suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Form */}
      {showForm && (
        <BuildingForm 
          onSuccess={() => {
            setShowForm(false);
            refetch();
          }}
        />
      )}

      {/* Buildings List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBuildings.length > 0 ? (
          filteredBuildings.map(building => (
            <BuildingCard
              key={building.id}
              building={building}
              onEdit={() => {}} // TODO: Edit modal
              onDelete={handleDelete}
            />
          ))
        ) : (
          <Card className="col-span-full p-8 text-center">
            <p className="text-gray-600">Noch keine Objekte erstellt</p>
            <Button onClick={() => setShowForm(true)} variant="outline" className="mt-4">
              Erstes Objekt erstellen
            </Button>
          </Card>
        )}
      </div>

      {/* Summary */}
      {buildings && buildings.length > 0 && (
        <Card className="p-6 bg-gradient-to-r from-purple-50 to-blue-50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-purple-600">{buildings.length}</p>
              <p className="text-sm text-gray-600">Objekte</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {buildings.reduce((sum, b) => sum + (b.units?.length || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Einheiten</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {buildings.reduce((sum, b) => sum + (b.units?.reduce((u, un) => u + (un.tenants?.length || 0), 0) || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Mieter</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}