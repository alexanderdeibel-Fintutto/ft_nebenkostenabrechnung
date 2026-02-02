import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Star, User } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { trackEvent } from '../analytics/EventTracker';

export default function TemplateMarketplace() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await base44.functions.invoke('syncTemplateMarketplace', {
        action: 'list'
      });
      
      if (response.data.success) {
        setTemplates(response.data.templates);
      }
    } catch (err) {
      console.error('Error loading marketplace:', err);
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async (templateId) => {
    try {
      const response = await base44.functions.invoke('syncTemplateMarketplace', {
        action: 'download',
        templateId
      });
      
      if (response.data.success) {
        toast.success('✅ Template heruntergeladen');
        trackEvent('template_downloaded', { templateId });
      }
    } catch (err) {
      toast.error('Fehler beim Download');
    }
  };

  const categories = ['all', 'wohnung', 'haus', 'gewerbe', 'sanierung'];

  const filtered = filter === 'all' 
    ? templates 
    : templates.filter(t => t.category === filter);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">📦 Template Marketplace</h1>
        <p className="text-gray-600">Entdecke Community-Templates für deinen nächsten Deal</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map(cat => (
          <Button
            key={cat}
            onClick={() => setFilter(cat)}
            variant={filter === cat ? 'default' : 'outline'}
            className={filter === cat ? 'bg-indigo-600 text-white' : ''}
          >
            {cat === 'all' ? 'Alle' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </Button>
        ))}
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="text-center py-12">⏳ Lädt Templates...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((template, idx) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="glass hover:shadow-lg transition-all h-full flex flex-col">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <h3 className="font-bold text-gray-900 mb-2">{template.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{template.preview}</p>

                  <div className="flex items-center justify-between mb-3 mt-auto">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-semibold text-gray-900">
                        {template.rating}
                      </span>
                    </div>
                    <span className="text-xs text-gray-600">
                      {template.downloads} Downloads
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-4 text-xs text-gray-600">
                    <User className="w-3 h-3" />
                    {template.author}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Badge className="bg-indigo-100 text-indigo-800">
                      {template.price === 0 ? 'Kostenlos' : `€${template.price.toFixed(2)}`}
                    </Badge>
                    <Button
                      onClick={() => downloadTemplate(template.id)}
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      {template.price > 0 ? 'Kaufen' : 'Nutzen'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}