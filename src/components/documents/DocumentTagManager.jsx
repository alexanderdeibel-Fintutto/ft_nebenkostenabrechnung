import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';

export default function DocumentTagManager({ document, tags = [], onAddTag, onRemoveTag }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTag, setNewTag] = useState('');

  const handleAddTag = () => {
    if (newTag.trim()) {
      onAddTag(document.id, newTag);
      setNewTag('');
      setIsAdding(false);
    }
  };

  const suggestedTags = [
    'Wichtig',
    'Mieter',
    'Instandhaltung',
    'Makler',
    'Versicherung',
    'Vertrag',
    'Abrechnung'
  ];

  return (
    <div className="space-y-2">
      <div className="flex gap-1 flex-wrap">
        {tags.map(tag => (
          <Badge key={tag} variant="secondary" className="text-xs">
            {tag}
            <button
              onClick={() => onRemoveTag(document.id, tag)}
              className="ml-1 hover:text-red-600"
            >
              <X className="h-2 w-2" />
            </button>
          </Badge>
        ))}
      </div>

      {isAdding ? (
        <div className="flex gap-1">
          <input
            autoFocus
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTag();
              if (e.key === 'Escape') setIsAdding(false);
            }}
            placeholder="Tag eingeben..."
            className="flex-1 px-2 py-1 border rounded text-xs"
          />
          <Button size="sm" onClick={handleAddTag} className="h-6">
            OK
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsAdding(true)}
          className="text-xs h-6 w-full"
        >
          <Plus className="h-3 w-3 mr-1" />
          Tag hinzufügen
        </Button>
      )}

      {/* Suggestions */}
      {isAdding && (
        <div className="flex gap-1 flex-wrap pt-1 border-t">
          {suggestedTags
            .filter(tag => !tags.includes(tag))
            .map(tag => (
              <button
                key={tag}
                onClick={() => {
                  onAddTag(document.id, tag);
                  setNewTag('');
                  setIsAdding(false);
                }}
                className="text-xs px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded transition"
              >
                + {tag}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}