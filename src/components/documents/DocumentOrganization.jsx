import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Star, Archive, Trash2, FolderPlus, Tag } from 'lucide-react';

export default function DocumentOrganization({ documents = [], onUpdate }) {
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [bulkAction, setBulkAction] = useState(null);

  const handleToggleFavorite = (docId, isFavorite) => {
    onUpdate(docId, { is_favorite: !isFavorite });
  };

  const handleArchive = (docId) => {
    onUpdate(docId, { archived: true });
  };

  const handleDelete = (docId) => {
    // Trigger delete
  };

  const handleBulkFavorite = () => {
    selectedDocs.forEach(id => {
      const doc = documents.find(d => d.id === id);
      if (doc) {
        onUpdate(id, { is_favorite: !doc.is_favorite });
      }
    });
    setSelectedDocs([]);
  };

  const handleBulkArchive = () => {
    selectedDocs.forEach(id => {
      onUpdate(id, { archived: true });
    });
    setSelectedDocs([]);
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      {selectedDocs.length > 0 && (
        <div className="flex gap-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-xs font-medium flex items-center">
            {selectedDocs.length} ausgewählt
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleBulkFavorite}
            className="text-xs h-7"
          >
            <Star className="h-3 w-3 mr-1" />
            Favorit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleBulkArchive}
            className="text-xs h-7"
          >
            <Archive className="h-3 w-3 mr-1" />
            Archivieren
          </Button>
        </div>
      )}

      {/* Document List */}
      <div className="space-y-2">
        {documents.map(doc => (
          <Card key={doc.id} className={doc.archived ? 'opacity-60' : ''}>
            <CardContent className="p-3">
              <div className="flex items-start gap-2">
                <Checkbox
                  checked={selectedDocs.includes(doc.id)}
                  onCheckedChange={() => {
                    setSelectedDocs(prev =>
                      prev.includes(doc.id)
                        ? prev.filter(x => x !== doc.id)
                        : [...prev, doc.id]
                    );
                  }}
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-medium truncate">{doc.name}</p>
                    {doc.is_favorite && (
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                    )}
                    {doc.archived && (
                      <Badge variant="outline" className="text-xs">Archiviert</Badge>
                    )}
                  </div>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {doc.tags?.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleToggleFavorite(doc.id, doc.is_favorite)}
                    className="p-1 hover:bg-gray-100 rounded transition"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        doc.is_favorite
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => handleArchive(doc.id)}
                    className="p-1 hover:bg-gray-100 rounded transition"
                  >
                    <Archive className="h-4 w-4 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-1 hover:bg-gray-100 rounded transition"
                  >
                    <Trash2 className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}