import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Star, Copy, Edit, Trash2, Search, Plus, Loader } from 'lucide-react';

export default function DocumentTemplateLibrary({ onSelectTemplate }) {
  const [templates, setTemplates] = useState([]);
  const [filteredTemplates, setFilteredTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [creatingFromTemplate, setCreatingFromTemplate] = useState(null);

  const categories = [
    'all',
    'mietvertrag',
    'nebenkostenabrechnung',
    'protokoll',
    'rechnung',
    'bescheid',
    'bericht',
    'sonstiges'
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchTerm, selectedCategory]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.DocumentTemplate.filter({
        archived: false
      }, '-usage_count', 100);
      setTemplates(data || []);
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(term) ||
        t.description?.toLowerCase().includes(term) ||
        t.tags?.some(tag => tag.toLowerCase().includes(term))
      );
    }

    setFilteredTemplates(filtered);
  };

  const handleUseTemplate = async (template) => {
    setCreatingFromTemplate(template.id);
    try {
      const response = await base44.functions.invoke('createDocumentFromTemplate', {
        templateId: template.id
      });

      if (response.data.success && onSelectTemplate) {
        onSelectTemplate(response.data.document);
      }

      // Update usage count
      await base44.entities.DocumentTemplate.update(template.id, {
        usage_count: (template.usage_count || 0) + 1,
        last_used_at: new Date().toISOString()
      });

      await loadTemplates();
    } catch (error) {
      console.error('Failed to create document from template:', error);
    } finally {
      setCreatingFromTemplate(null);
    }
  };

  const handleToggleFavorite = async (template) => {
    try {
      await base44.entities.DocumentTemplate.update(template.id, {
        is_favorite: !template.is_favorite
      });
      await loadTemplates();
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!confirm('Template wirklich löschen?')) return;

    try {
      await base44.entities.DocumentTemplate.update(templateId, {
        archived: true
      });
      await loadTemplates();
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  };

  const getCategoryLabel = (cat) => {
    const labels = {
      'all': 'Alle',
      'mietvertrag': 'Mietverträge',
      'nebenkostenabrechnung': 'Nebenkostenabrechnung',
      'protokoll': 'Protokolle',
      'rechnung': 'Rechnungen',
      'bescheid': 'Bescheide',
      'bericht': 'Berichte',
      'sonstiges': 'Sonstiges'
    };
    return labels[cat] || cat;
  };

  if (loading) {
    return <p className="text-xs text-gray-600">Lade Template-Bibliothek...</p>;
  }

  return (
    <div className="space-y-3">
      {/* Search & Filter */}
      <Card>
        <CardContent className="p-3 space-y-2">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Template suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border rounded text-xs"
              />
            </div>
            <Button variant="outline" className="text-xs h-8">
              <Plus className="h-3 w-3 mr-1" />
              Neu
            </Button>
          </div>

          <div className="flex gap-1 flex-wrap">
            {categories.map(cat => (
              <Button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                className="text-xs h-7"
              >
                {getCategoryLabel(cat)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600">Keine Templates gefunden</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {filteredTemplates.map((template) => (
            <Card
              key={template.id}
              className="hover:shadow-md transition cursor-pointer relative"
            >
              {/* Thumbnail */}
              {template.thumbnail_url && (
                <div className="h-24 bg-gray-200 rounded-t overflow-hidden">
                  <img
                    src={template.thumbnail_url}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <CardContent className="p-2">
                <div className="flex items-start justify-between mb-1">
                  <div className="flex-1">
                    <h3 className="text-xs font-bold truncate">{template.name}</h3>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(template);
                    }}
                    className="ml-1"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        template.is_favorite
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex gap-1 flex-wrap mb-2">
                  <Badge variant="secondary" className="text-xs">
                    {template.category}
                  </Badge>
                  {template.usage_count > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {template.usage_count}x
                    </Badge>
                  )}
                </div>

                <div className="flex gap-1">
                  <Button
                    onClick={() => handleUseTemplate(template)}
                    disabled={creatingFromTemplate === template.id}
                    className="flex-1 text-xs h-6"
                    size="sm"
                  >
                    {creatingFromTemplate === template.id ? (
                      <>
                        <Loader className="h-3 w-3 mr-1 animate-spin" />
                        Erstelle...
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Verwenden
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-xs h-6 px-2"
                    size="sm"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-xs h-6 px-2 text-red-600 hover:text-red-700"
                    size="sm"
                    onClick={() => handleDeleteTemplate(template.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Stats */}
      <Card className="bg-blue-50 border-blue-300">
        <CardContent className="p-2">
          <div className="grid grid-cols-3 gap-2 text-xs text-center">
            <div>
              <p className="text-gray-600">Total</p>
              <p className="font-bold text-blue-600">{templates.length}</p>
            </div>
            <div>
              <p className="text-gray-600">Favoriten</p>
              <p className="font-bold text-purple-600">
                {templates.filter(t => t.is_favorite).length}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Verwendungen</p>
              <p className="font-bold text-green-600">
                {templates.reduce((sum, t) => sum + (t.usage_count || 0), 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}