import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, Search, Filter, Eye, Edit2, Trash2, Copy, Share2, 
  Check, X, Folder, Tag, Users, Star, TrendingUp, History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuth from '../components/useAuth';
import CreateTemplateModal from '../components/templates/CreateTemplateModal';
import ShareTemplateModal from '../components/templates/ShareTemplateModal';
import TemplateVersionHistory from '../components/templates/TemplateVersionHistory';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import RoleGuard, { useRole } from '../components/RoleGuard';

const CATEGORIES = {
  wohnung: { label: 'Wohnung', icon: '🏢', color: 'blue' },
  haus: { label: 'Haus', icon: '🏠', color: 'green' },
  gewerbe: { label: 'Gewerbe', icon: '🏪', color: 'purple' },
  neubau: { label: 'Neubau', icon: '🏗️', color: 'orange' },
  bestand: { label: 'Bestand', icon: '📦', color: 'gray' },
  sanierung: { label: 'Sanierung', icon: '🔧', color: 'red' },
  custom: { label: 'Eigene', icon: '⭐', color: 'indigo' }
};

export default function TemplateManager() {
  const { user } = useAuth();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTemplate, setEditTemplate] = useState(null);
  const [shareTemplate, setShareTemplate] = useState(null);
  const [viewFilter, setViewFilter] = useState('all'); // all, mine, shared, popular
  const [showVersionHistory, setShowVersionHistory] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    loadTemplates();

    // Real-time updates
    const unsubscribe = base44.entities.ScenarioTemplate.subscribe((event) => {
      if (event.type === 'create') {
        setTemplates(prev => [event.data, ...prev]);
      } else if (event.type === 'update') {
        setTemplates(prev => prev.map(t => t.id === event.id ? event.data : t));
      } else if (event.type === 'delete') {
        setTemplates(prev => prev.filter(t => t.id !== event.id));
      }
    });

    return () => unsubscribe();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await base44.entities.ScenarioTemplate.list('-created_date');
      setTemplates(data);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    
    let matchesView = true;
    if (viewFilter === 'mine') {
      matchesView = template.created_by === user?.email;
    } else if (viewFilter === 'shared') {
      matchesView = template.is_public || template.shared_with?.includes(user?.email);
    } else if (viewFilter === 'popular') {
      matchesView = (template.usage_count || 0) > 0;
    }

    return matchesSearch && matchesCategory && matchesView;
  });

  // Sort by usage if popular view
  const sortedTemplates = viewFilter === 'popular'
    ? [...filteredTemplates].sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0))
    : filteredTemplates;

  const handleUseTemplate = async (template) => {
    try {
      // Increment usage count
      await base44.entities.ScenarioTemplate.update(template.id, {
        usage_count: (template.usage_count || 0) + 1
      });

      // Navigate to Tool with pre-filled data
      const data = {
        formInputs: template.template_data,
        fromTemplate: template.name
      };
      const encoded = encodeURIComponent(JSON.stringify(data));
      navigate(`${createPageUrl('Tool')}?data=${encoded}`);
    } catch (error) {
      console.error('Error using template:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Vorlage wirklich löschen?')) return;
    
    try {
      await base44.entities.ScenarioTemplate.delete(id);
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Fehler beim Löschen');
    }
  };

  const handleDuplicate = async (template) => {
    try {
      await base44.entities.ScenarioTemplate.create({
        name: `${template.name} (Kopie)`,
        description: template.description,
        category: template.category,
        template_data: template.template_data,
        tags: template.tags,
        is_public: false
      });
      alert('✅ Vorlage dupliziert!');
    } catch (error) {
      console.error('Error duplicating template:', error);
    }
  };

  const groupedByCategory = sortedTemplates.reduce((acc, template) => {
    const cat = template.category || 'custom';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(template);
    return acc;
  }, {});

  const handleRestoreVersion = async (version) => {
    try {
      await base44.entities.ScenarioTemplate.update(version.template_id, {
        name: version.name,
        description: version.description,
        template_data: version.template_data,
        category: version.category,
        checklist: version.checklist,
        comments: version.comments,
        tags: version.tags,
        version: version.version_number
      });

      await base44.entities.TemplateVersion.update(version.id, { is_active: true });

      const allVersions = await base44.entities.TemplateVersion.filter({
        template_id: version.template_id
      });
      for (const v of allVersions) {
        if (v.id !== version.id) {
          await base44.entities.TemplateVersion.update(v.id, { is_active: false });
        }
      }

      setShowVersionHistory(null);
      loadTemplates();
      alert('✅ Version wiederhergestellt!');
    } catch (error) {
      console.error('Error restoring version:', error);
      alert('Fehler beim Wiederherstellen');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Szenario-Vorlagen</h1>
            <p className="text-gray-600 mt-1">
              {filteredTemplates.length} Vorlagen verfügbar
            </p>
          </div>
          <RoleGuard permission="can_create_scenarios">
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Neue Vorlage
            </Button>
          </RoleGuard>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Vorlagen durchsuchen..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={viewFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setViewFilter('all')}
                size="sm"
              >
                Alle
              </Button>
              <Button
                variant={viewFilter === 'mine' ? 'default' : 'outline'}
                onClick={() => setViewFilter('mine')}
                size="sm"
              >
                Meine
              </Button>
              <Button
                variant={viewFilter === 'shared' ? 'default' : 'outline'}
                onClick={() => setViewFilter('shared')}
                size="sm"
              >
                <Users className="w-4 h-4 mr-1" />
                Geteilt
              </Button>
              <Button
                variant={viewFilter === 'popular' ? 'default' : 'outline'}
                onClick={() => setViewFilter('popular')}
                size="sm"
              >
                <Star className="w-4 h-4 mr-1" />
                Beliebt
              </Button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                !selectedCategory
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Alle Kategorien
            </button>
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(selectedCategory === key ? null : key)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  selectedCategory === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-white rounded-xl border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Keine Vorlagen gefunden</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByCategory).map(([categoryKey, categoryTemplates]) => {
              const category = CATEGORIES[categoryKey];
              return (
                <div key={categoryKey}>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span className="text-2xl">{category.icon}</span>
                    {category.label}
                    <Badge variant="outline">{categoryTemplates.length}</Badge>
                  </h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoryTemplates.map((template, idx) => (
                      <motion.div
                        key={template.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group"
                      >
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900">{template.name}</h3>
                              {template.is_public && (
                                <Badge variant="outline" className="mt-1">
                                  <Users className="w-3 h-3 mr-1" />
                                  Öffentlich
                                </Badge>
                              )}
                            </div>
                            {template.usage_count > 0 && (
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <TrendingUp className="w-4 h-4" />
                                {template.usage_count}
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {template.description || 'Keine Beschreibung'}
                          </p>

                          {template.tags && template.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {template.tags.slice(0, 3).map(tag => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {template.checklist && template.checklist.length > 0 && (
                            <div className="text-xs text-gray-500 mb-2">
                              ✓ {template.checklist.length} Checklisten-Punkte
                            </div>
                          )}

                          {template.version && template.version > 1 && (
                            <div className="text-xs text-gray-500 mb-2">
                              📌 Version {template.version}
                            </div>
                          )}

                          <div className="text-xs text-gray-500">
                            Erstellt von {template.created_by === user?.email ? 'dir' : template.created_by}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="border-t border-gray-100 p-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            onClick={() => setPreviewTemplate(template)}
                            size="sm"
                            variant="outline"
                            title="Vorschau"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => handleUseTemplate(template)}
                            size="sm"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Verwenden
                          </Button>
                          {template.created_by === user?.email && (
                            <>
                              <Button
                                onClick={() => {
                                  setEditTemplate(template);
                                  setShowCreateModal(true);
                                }}
                                size="sm"
                                variant="outline"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => setShareTemplate(template)}
                                size="sm"
                                variant="outline"
                              >
                                <Share2 className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => setShowVersionHistory(template.id)}
                                size="sm"
                                variant="outline"
                                title="Versionshistorie"
                              >
                                <History className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            onClick={() => handleDuplicate(template)}
                            size="sm"
                            variant="outline"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          {template.created_by === user?.email && (
                            <Button
                              onClick={() => handleDelete(template.id)}
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modals */}
        {showCreateModal && (
          <CreateTemplateModal
            template={editTemplate}
            onClose={() => {
              setShowCreateModal(false);
              setEditTemplate(null);
            }}
            onSave={() => {
              setShowCreateModal(false);
              setEditTemplate(null);
              loadTemplates();
            }}
          />
        )}

        {shareTemplate && (
          <ShareTemplateModal
            template={shareTemplate}
            onClose={() => setShareTemplate(null)}
          />
        )}

        {showVersionHistory && (
          <TemplateVersionHistory
            templateId={showVersionHistory}
            onRestoreVersion={handleRestoreVersion}
            onClose={() => setShowVersionHistory(null)}
          />
        )}

        {previewTemplate && (
          <TemplatePreviewModal
            template={previewTemplate}
            onClose={() => setPreviewTemplate(null)}
            onApply={(template) => {
              setPreviewTemplate(null);
              handleUseTemplate(template);
            }}
            onEdit={(template) => {
              setPreviewTemplate(null);
              setEditTemplate(template);
              setShowCreateModal(true);
            }}
          />
        )}
      </div>
    </div>
  );
}