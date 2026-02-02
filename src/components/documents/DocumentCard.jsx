import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Share2, Download, Trash2, Share, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

/**
 * DocumentCard mit Share-Badge & Mobile-optimiert
 * Zeigt ob Dokument geteilt ist + Icon-Badge
 */
export default function DocumentCard({
  document,
  shareCount = 0,
  onDownload,
  onDelete,
  onShare,
  isDeleting = false,
  onCardClick
}) {
  const isShared = shareCount > 0;
  const documentDate = document.created_date ? new Date(document.created_date) : new Date();

  const getDocumentTypeLabel = (type) => {
    const types = {
      mietvertrag: 'Mietvertrag',
      nebenkostenabrechnung: 'NK-Abrechnung',
      protokoll: 'Protokoll',
      rechnung: 'Rechnung',
      bescheid: 'Bescheid',
      korrespondenz: 'Korrespondenz',
      foto: 'Foto',
      sonstiges: 'Sonstiges'
    };
    return types[type] || type;
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 flex flex-col h-full">
      <CardHeader className="pb-3 md:pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg truncate pr-2">{document.name}</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {format(documentDate, 'PPP', { locale: de })}
            </p>
          </div>

          {/* Share-Badge (Mobile: compact, Desktop: full) */}
          {isShared && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <Badge variant="secondary" className="flex items-center gap-1 text-xs sm:text-sm whitespace-nowrap">
                <Share className="h-3 w-3" />
                <span className="hidden sm:inline">{shareCount}</span>
                <span className="sm:hidden">{shareCount}</span>
              </Badge>
            </div>
          )}
        </div>

        {/* Dokument-Typ Badge */}
        <div className="flex flex-wrap gap-2 mt-3">
          <Badge variant="outline" className="text-xs">
            {getDocumentTypeLabel(document.document_type)}
          </Badge>
          {document.file_size && (
            <Badge variant="outline" className="text-xs">
              {(document.file_size / 1024).toFixed(2)} KB
            </Badge>
          )}
        </div>
      </CardHeader>

      {/* Status Indikator */}
      {document.access_status && (
        <div className="px-4 sm:px-6 py-2 bg-muted/50">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <div className={`h-2 w-2 rounded-full ${
              document.access_status === 'active' ? 'bg-green-500' :
              document.access_status === 'pending_activation' ? 'bg-yellow-500' :
              'bg-gray-400'
            }`} />
            <span className="capitalize">
              {document.access_status === 'active' ? 'Aktiv' :
               document.access_status === 'pending_activation' ? 'Ausstehend' :
               'Abgelaufen'}
            </span>
          </div>
        </div>
      )}

      <CardContent className="flex-1 pt-4">
        {document.notes && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
            {document.notes}
          </p>
        )}
      </CardContent>

      {/* Actions - Mobile responsive */}
      <div className="px-4 sm:px-6 py-3 border-t flex flex-col sm:flex-row gap-2 sm:gap-3">
        {onDownload && (
          <Button
            variant="outline"
            size="sm"
            onClick={onDownload}
            className="w-full sm:w-auto text-xs sm:text-sm gap-1 sm:gap-2"
            disabled={isDeleting}
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Download</span>
            <span className="sm:hidden">DL</span>
          </Button>
        )}

        {onShare && (
          <Button
            variant="outline"
            size="sm"
            onClick={onShare}
            className="w-full sm:w-auto text-xs sm:text-sm gap-1 sm:gap-2"
            disabled={isDeleting}
          >
            <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Teilen</span>
            <span className="sm:hidden">Teilen</span>
          </Button>
        )}

        {onDelete && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onDelete}
            disabled={isDeleting}
            className="w-full sm:w-auto text-xs sm:text-sm gap-1 sm:gap-2"
          >
            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Löschen</span>
            <span className="sm:hidden">X</span>
          </Button>
        )}
      </div>
    </Card>
  );
}