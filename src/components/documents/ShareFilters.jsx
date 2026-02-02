import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X, Filter } from 'lucide-react';

/**
 * Share-Filterung & Suchkomponente
 * Filter nach: App, Access-Level, Status
 * Suche in: Document Name, Target App
 */
export default function ShareFilters({ onFilterChange, shares = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [appFilter, setAppFilter] = useState('all');
  const [accessLevelFilter, setAccessLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Get unique apps from shares
  const uniqueApps = [...new Set(shares.map(s => s.target_app))];

  const handleFilterChange = () => {
    onFilterChange({
      search: searchTerm,
      app: appFilter,
      accessLevel: accessLevelFilter,
      status: statusFilter
    });
  };

  React.useEffect(() => {
    handleFilterChange();
  }, [searchTerm, appFilter, accessLevelFilter, statusFilter]);

  const hasActiveFilters = searchTerm || appFilter !== 'all' || accessLevelFilter !== 'all' || statusFilter !== 'all';

  const clearFilters = () => {
    setSearchTerm('');
    setAppFilter('all');
    setAccessLevelFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-4">
      {/* Suchbox */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Suche in Dokumentnamen oder Apps..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 w-full"
        />
      </div>

      {/* Filter Toggle */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <Filter className="h-4 w-4" />
        Filter {hasActiveFilters && <span className="inline-block w-2 h-2 bg-primary rounded-full"></span>}
      </button>

      {/* Filter Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
          {/* App Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground">App</label>
            <Select value={appFilter} onValueChange={setAppFilter}>
              <SelectTrigger className="w-full h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Apps</SelectItem>
                {uniqueApps.map((app) => (
                  <SelectItem key={app} value={app}>
                    {app}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Access Level Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground">Zugriff</label>
            <Select value={accessLevelFilter} onValueChange={setAccessLevelFilter}>
              <SelectTrigger className="w-full h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Zugriffe</SelectItem>
                <SelectItem value="view">Nur Ansicht</SelectItem>
                <SelectItem value="comment">Mit Kommentaren</SelectItem>
                <SelectItem value="edit">Bearbeitung</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Status</SelectItem>
                <SelectItem value="active">Aktiv</SelectItem>
                <SelectItem value="expired">Abgelaufen</SelectItem>
                <SelectItem value="revoked">Widerrufen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="gap-2 h-8"
        >
          <X className="h-3 w-3" />
          Filter löschen
        </Button>
      )}
    </div>
  );
}