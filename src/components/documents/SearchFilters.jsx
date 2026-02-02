import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';

export default function SearchFilters({ onFiltersChange, onSave }) {
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [documentTypes, setDocumentTypes] = useState([]);

  const handleAddTag = () => {
    if (newTag.trim()) {
      const updated = [...tags, newTag.trim()];
      setTags(updated);
      setNewTag('');
      onFiltersChange?.({
        tags: updated,
        dateRange,
        documentTypes
      });
    }
  };

  const handleRemoveTag = (tag) => {
    const updated = tags.filter(t => t !== tag);
    setTags(updated);
    onFiltersChange?.({
      tags: updated,
      dateRange,
      documentTypes
    });
  };

  return (
    <div className="space-y-3 p-3 bg-gray-50 rounded border">
      {/* Tags */}
      <div>
        <label className="text-xs font-semibold text-gray-700 block mb-1">
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            placeholder="Tag eingeben..."
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
            className="text-xs h-8 flex-1"
          />
          <Button
            onClick={handleAddTag}
            size="icon"
            className="h-8 w-8"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1">
          {tags.map(tag => (
            <Badge key={tag} className="bg-purple-600 text-xs">
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="ml-1"
              >
                <X className="h-2 w-2" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-semibold text-gray-700 block mb-1">
            Von
          </label>
          <Input
            type="date"
            value={dateRange.from}
            onChange={(e) => {
              const updated = { ...dateRange, from: e.target.value };
              setDateRange(updated);
              onFiltersChange?.({ tags, dateRange: updated, documentTypes });
            }}
            className="text-xs h-8"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-700 block mb-1">
            Bis
          </label>
          <Input
            type="date"
            value={dateRange.to}
            onChange={(e) => {
              const updated = { ...dateRange, to: e.target.value };
              setDateRange(updated);
              onFiltersChange?.({ tags, dateRange: updated, documentTypes });
            }}
            className="text-xs h-8"
          />
        </div>
      </div>

      <Button
        onClick={onSave}
        disabled={tags.length === 0 && !dateRange.from && !dateRange.to}
        className="w-full text-xs h-8"
      >
        Filter anwenden
      </Button>
    </div>
  );
}