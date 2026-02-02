import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText, Clock, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function RecentTemplatesWidget() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentTemplates();
  }, []);

  const loadRecentTemplates = async () => {
    try {
      const data = await base44.entities.ScenarioTemplate.list('-updated_date', 5);
      setTemplates(data);
    } catch (error) {
      console.error('Error loading recent templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = async (template) => {
    const data = {
      formInputs: template.template_data,
      fromTemplate: template.name
    };
    const encoded = encodeURIComponent(JSON.stringify(data));
    navigate(`/Tool?data=${encoded}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {templates.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">Keine Vorlagen vorhanden</p>
        </div>
      ) : (
        templates.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
          >
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate">{template.name}</h4>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {new Date(template.updated_date).toLocaleDateString('de-DE')}
                {template.usage_count > 0 && (
                  <>
                    <span>•</span>
                    <TrendingUp className="w-3 h-3" />
                    <span>{template.usage_count}× verwendet</span>
                  </>
                )}
              </div>
            </div>
            <Button
              onClick={() => handleUseTemplate(template)}
              size="sm"
              variant="outline"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Verwenden
            </Button>
          </motion.div>
        ))
      )}
      <Button
        onClick={() => navigate('/TemplateManager')}
        variant="outline"
        className="w-full mt-2"
      >
        Alle Vorlagen anzeigen
      </Button>
    </div>
  );
}