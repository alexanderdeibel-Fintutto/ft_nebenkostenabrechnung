import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, Calendar, Download, RefreshCw, Loader2, Share2, 
  ExternalLink, Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import ShareFilters from '../components/documents/ShareFilters';
import SharePagination, { usePagination } from '../components/documents/SharePagination';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function SharedDocumentsCrossApp() {
  const [sharedDocs, setSharedDocs] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [activeTab, setActiveTab] = useState('list');

  const {
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedDocs
  } = usePagination(filteredDocs, 10);

  useEffect(() => {
    loadSharedDocuments();
  }, []);

  const loadSharedDocuments = async () => {
    setLoading(true);
    try {
      // Lade Dokumente, die mit dem User geteilt wurden
      const response = await base44.functions.invoke('listSharedDocuments', {
        includeStats: true
      });

      if (response.data?.success) {
        setSharedDocs(response.data.documents || []);
        applyFilters(response.data.documents || [], filters);
      }
    } catch (error) {
      console.error('Error loading shared documents:', error);
      setSharedDocs([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (docs, filterObj) => {
    let filtered = docs;

    if (filterObj.app && filterObj.app !== 'all') {
      filtered = filtered.filter(d => d.source_app === filterObj.app);
    }

    if (filterObj.access_level && filterObj.access_level !== 'all') {
      filtered = filtered.filter(d => d.access_level === filterObj.access_level);
    }

    if (filterObj.search) {
      filtered = filtered.filter(d =>
        d.document_title?.toLowerCase().includes(filterObj.search.toLowerCase()) ||
        d.source_app?.toLowerCase().includes(filterObj.search.toLowerCase())
      );
    }

    setFilteredDocs(filtered);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    applyFilters(sharedDocs, newFilters);
  };

  const handleAcceptDocument = async (docId) => {
    try {
      const response = await base44.functions.invoke('validateCrossAppAccess', {
        documentId: docId
      });

      if (response.data?.success) {
        loadSharedDocuments();
      }
    } catch (error) {
      console.error('Error accepting document:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={createPageUrl('MyDocuments')} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900">Geteilte Dokumente</span>
            </Link>
          </div>
          <Button onClick={loadSharedDocuments} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Aktualisieren
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mit mir geteilte Dokumente</h1>
          <p className="text-gray-600">Dokumente die von anderen Apps mit dir geteilt wurden</p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="list">Liste ({filteredDocs.length})</TabsTrigger>
            <TabsTrigger value="stats">Statistiken</TabsTrigger>
          </TabsList>

          {/* List Tab */}
          <TabsContent value="list" className="space-y-4">
            {/* Filter */}
            <Card>
              <CardContent className="pt-6">
                <ShareFilters
                  shares={sharedDocs}
                  onFilterChange={handleFilterChange}
                />
              </CardContent>
            </Card>

            {/* Documents */}
            {paginatedDocs.length === 0 ? (
              <Card className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">Keine geteilten Dokumente gefunden</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {paginatedDocs.map((doc) => (
                  <Card key={doc.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        {/* Document Info */}
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <FileText className="h-5 w-5 text-purple-600 mt-1 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 truncate">
                                {doc.document_title}
                              </h3>
                              <div className="flex flex-wrap gap-2 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  {doc.source_app}
                                </Badge>
                                <Badge
                                  variant={doc.access_level === 'read' ? 'secondary' : 'default'}
                                  className="text-xs"
                                >
                                  {doc.access_level === 'read' ? 'Lesezugriff' : 'Bearbeitung'}
                                </Badge>
                              </div>
                              {doc.shared_at && (
                                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Geteilt am{' '}
                                  {format(new Date(doc.shared_at), 'd. MMM yyyy', { locale: de })}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 sm:flex-col">
                          {doc.status === 'pending' && (
                            <Button
                              onClick={() => handleAcceptDocument(doc.id)}
                              size="sm"
                              className="w-full sm:w-auto"
                            >
                              <Share2 className="h-4 w-4 mr-2" />
                              Akzeptieren
                            </Button>
                          )}
                          {doc.document_url && (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              className="w-full sm:w-auto"
                            >
                              <a
                                href={doc.document_url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Öffnen
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Pagination */}
            {filteredDocs.length > 10 && (
              <SharePagination
                items={filteredDocs}
                itemsPerPage={10}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                showInfo={true}
              />
            )}
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Gesamte Dokumente</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-purple-600">{sharedDocs.length}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Aktiv</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">
                    {sharedDocs.filter(d => d.status === 'active').length}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Wartend</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-yellow-600">
                    {sharedDocs.filter(d => d.status === 'pending').length}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Apps Distribution */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Nach Apps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from(new Set(sharedDocs.map(d => d.source_app))).map(app => (
                  <div key={app} className="flex justify-between items-center pb-2 border-b last:border-0">
                    <span className="text-sm">{app}</span>
                    <Badge>
                      {sharedDocs.filter(d => d.source_app === app).length}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}