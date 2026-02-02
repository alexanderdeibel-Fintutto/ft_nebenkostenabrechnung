import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, Share2, MoreVertical } from 'lucide-react';
import { format } from 'date-fns';

export default function MobileDocumentCard({ document, onAction }) {
  return (
    <Card className="p-3 active:scale-98 transition-transform touch-manipulation">
      <div className="flex gap-3">
        {/* Icon */}
        <div className="flex-shrink-0">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-orange-500 flex items-center justify-center">
            <FileText className="h-6 w-6 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {document.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {format(new Date(document.created_date), 'dd.MM.yyyy')}
          </p>
          <div className="flex gap-1 mt-2 flex-wrap">
            {document.document_type && (
              <Badge className="text-xs bg-purple-100 text-purple-800">
                {document.document_type}
              </Badge>
            )}
            {document.tags?.slice(0, 2).map(tag => (
              <Badge key={tag} className="text-xs bg-gray-100 text-gray-800">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Actions */}
        <button
          onClick={() => onAction('menu', document)}
          className="flex-shrink-0 h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center touch-manipulation"
        >
          <MoreVertical className="h-4 w-4 text-gray-600" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 mt-3 pt-3 border-t">
        <button
          onClick={() => onAction('download', document)}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-xs font-medium text-gray-700 touch-manipulation"
        >
          <Download className="h-4 w-4" />
          Download
        </button>
        <button
          onClick={() => onAction('share', document)}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-purple-50 hover:bg-purple-100 text-xs font-medium text-purple-700 touch-manipulation"
        >
          <Share2 className="h-4 w-4" />
          Teilen
        </button>
      </div>
    </Card>
  );
}