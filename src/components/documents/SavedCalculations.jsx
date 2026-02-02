import React, { useState } from 'react';
import useDocuments from '../hooks/useDocuments';
import { useRealtimeShares } from '../hooks/useRealtimeShares';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, Download, Trash2, Calendar, TrendingUp, 
  Building2, RefreshCw, Loader2, Share2, BarChart3
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import ShareFilters from './ShareFilters';
import ShareErrorHandler from './ShareErrorHandler';
import ShareMessageDialog from './ShareMessageDialog';
import ShareAnalyticsDashboard from './ShareAnalyticsDashboard';
import SharePagination, { usePagination } from './SharePagination';

export default function SavedCalculations() {
  const { documents, loading, error, refresh, archiveDocument } = useDocuments();
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [filters, setFilters] = useState({});
  const [operationError, setOperationError] = useState(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('documents');
  
  // Get shares for selected doc
  const { shares: docShares = [], error: sharesError } = useRealtimeShares(selectedDocId);
  
  // Pagination für Shares
  const {
    currentPage: sharePage,
    setCurrentPage: setSharePage,
    paginatedItems: paginatedShares
  } = usePagination(filteredShares, 5);

  const handleArchive = async (docId) => {
    if (!confirm('Berechnung wirklich löschen?')) return;
    
    try {
      const result = await archiveDocument(docId);
      if (result.success) {
        refresh();
        setOperationError(null);
      }
    } catch (err) {
      setOperationError(err);
    }
  };

  const handleShareMessage = async (data) => {
    try {
      // TODO: Integrate with backend to send share with message
      console.log('Share with message:', data);
      setShareDialogOpen(false);
      refresh();
    } catch (err) {
      setOperationError(err);
    }
  };

  // Filter shares basierend auf Filter-State
  const filteredShares = docShares.filter((share) => {
    if (filters.app && filters.app !== 'all' && share.target_app !== filters.app) return false;
    if (filters.accessLevel && filters.accessLevel !== 'all' && share.access_level !== filters.accessLevel) return false;
    if (filters.status && filters.status !== 'all' && share.status !== filters.status) return false;
    if (filters.search) {
      const search = filters.search.toLowerCase();
      return share.target_app?.toLowerCase().includes(search) || 
             share.target_user_email?.toLowerCase().includes(search);
    }
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-gray-600">Lade Berechnungen...</span>
      </div>
    );
  }

  if (error) {
    return (
      <ShareErrorHandler 
        error={error}
        onRetry={refresh}
        onDismiss={() => setOperationError(null)}
      />
    );
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Noch keine gespeicherten Berechnungen</p>
          <p className="text-sm text-gray-400">
            Berechnungen mit PDF-Export werden hier automatisch gespeichert
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-900">
          Meine Berechnungen ({documents.length})
        </h2>
        <Button onClick={refresh} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Aktualisieren
        </Button>
      </div>

      {/* Share Message Dialog */}
      <ShareMessageDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        onSubmit={handleShareMessage}
        documentTitle={documents.find(d => d.id === selectedDocId)?.title || ''}
      />

      {/* Error Handler */}
      {operationError && (
        <ShareErrorHandler 
          error={operationError}
          onRetry={() => setOperationError(null)}
          onDismiss={() => setOperationError(null)}
        />
      )}

      <div className="grid gap-4">
        {documents.map((doc) => {
          const docShareCount = docShares?.length || 0;
          const isSelected = selectedDocId === doc.id;

          return (
            <div key={doc.id} className="space-y-4">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-base sm:text-lg truncate">{doc.title}</CardTitle>
                        <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1">
                          <Calendar className="h-3 w-3 text-gray-400 flex-shrink-0" />
                          <span className="text-xs sm:text-sm text-gray-500 truncate">
                            {format(new Date(doc.created_at), 'dd. MMMM yyyy', { locale: de })}
                          </span>
                          {doc.is_premium && (
                            <Badge variant="secondary" className="text-xs">Premium</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Share Badge */}
                    {docShareCount > 0 && (
                      <Badge variant="secondary" className="flex items-center gap-1 whitespace-nowrap text-xs sm:text-sm">
                        <Share2 className="h-3 w-3" />
                        {docShareCount}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 flex flex-wrap gap-2">
                    {doc.pdf_url && (
                      <Button
                        onClick={() => window.open(doc.pdf_url, '_blank')}
                        size="sm"
                        variant="outline"
                        className="text-xs sm:text-sm gap-1 sm:gap-2"
                      >
                        <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden sm:inline">PDF</span>
                      </Button>
                    )}
                    <Button
                      onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                      size="sm"
                      variant={isSelected ? "default" : "outline"}
                      className="text-xs sm:text-sm gap-1 sm:gap-2"
                    >
                      <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Teilen</span>
                    </Button>
                  </div>
                  <Button
                    onClick={() => handleArchive(doc.id)}
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 w-full sm:w-auto justify-center sm:justify-start"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>

                {/* Quick-View Ergebnisse */}
                {doc.result_data && (
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {doc.result_data.bruttoRendite_gesamt && (
                        <div className="bg-blue-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Bruttomietrendite</p>
                          <p className="text-lg font-bold text-blue-600">
                            {(doc.result_data.bruttoRendite_gesamt * 100).toFixed(2)}%
                          </p>
                        </div>
                      )}
                      {doc.result_data.nettoRendite && (
                        <div className="bg-green-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Nettomietrendite</p>
                          <p className="text-lg font-bold text-green-600">
                            {(doc.result_data.nettoRendite * 100).toFixed(2)}%
                          </p>
                        </div>
                      )}
                      {doc.result_data.eigenkapitalrendite && (
                        <div className="bg-purple-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Eigenkapitalrendite</p>
                          <p className="text-lg font-bold text-purple-600">
                            {(doc.result_data.eigenkapitalrendite * 100).toFixed(2)}%
                          </p>
                        </div>
                      )}
                      {doc.result_data.netto_cashflow && (
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Cashflow (Jahr)</p>
                          <p className="text-lg font-bold text-gray-900">
                            {doc.result_data.netto_cashflow.toLocaleString('de-DE')} €
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                )}

                {/* Synced Apps */}
                {doc.synced_to_apps && doc.synced_to_apps.length > 0 && (
                  <CardContent className="pt-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Building2 className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      <span className="text-xs sm:text-sm text-gray-500">Sync:</span>
                      {doc.synced_to_apps.map(app => (
                        <Badge key={app} variant="outline" className="text-xs">
                          {app}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>

            {/* Share Management Panel - Only show when selected */}
            {isSelected && docShareCount > 0 && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-sm sm:text-base">Freigaben ({filteredShares.length})</CardTitle>
                  </div>
                  <Button
                    onClick={() => setShareDialogOpen(true)}
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Mit Nachricht teilen
                  </Button>
                </CardHeader>

                {/* Tabs für Ansichten */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mx-4 mb-4">
                    <TabsTrigger value="list" className="text-xs sm:text-sm">Liste</TabsTrigger>
                    <TabsTrigger value="analytics" className="text-xs sm:text-sm flex items-center gap-1">
                      <BarChart3 className="h-3 w-3" />
                      Analytics
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="list">
                    <CardContent className="space-y-3">
                      {sharesError && (
                        <ShareErrorHandler 
                          error={sharesError}
                          onDismiss={() => {}}
                        />
                      )}
                      
                      <ShareFilters 
                        onFilterChange={setFilters}
                        shares={docShares}
                      />

                      {filteredShares.length === 0 ? (
                        <p className="text-xs sm:text-sm text-muted-foreground py-4 text-center">
                          Keine Freigaben mit den aktuellen Filtern
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {paginatedShares.map((share) => (
                            <div 
                              key={share.id} 
                              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 bg-white rounded border text-xs sm:text-sm"
                            >
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{share.target_user_email}</p>
                                <p className="text-muted-foreground truncate">{share.target_app}</p>
                              </div>
                              <Badge variant="outline" className="text-xs w-fit">
                                {share.access_level}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Pagination */}
                      {filteredShares.length > 5 && (
                        <SharePagination
                          items={filteredShares}
                          itemsPerPage={5}
                          currentPage={sharePage}
                          onPageChange={setSharePage}
                          showInfo={true}
                        />
                      )}
                    </CardContent>
                  </TabsContent>

                  <TabsContent value="analytics">
                    <CardContent>
                      <ShareAnalyticsDashboard shares={filteredShares} />
                    </CardContent>
                  </TabsContent>
                </Tabs>
              </Card>
            )}
            </div>
          );
        })}
      </div>
    </div>
  );
}