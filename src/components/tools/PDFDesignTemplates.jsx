import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Zeitgenössisch & elegant',
    colors: { primary: '#6366f1', secondary: '#f97316', accent: '#06b6d4' },
    preview: {
      bg: 'from-indigo-600 to-purple-600',
      accent: 'indigo'
    }
  },
  {
    id: 'classic',
    name: 'Klassisch',
    description: 'Professionell & zeitlos',
    colors: { primary: '#1f2937', secondary: '#3b82f6', accent: '#10b981' },
    preview: {
      bg: 'from-gray-800 to-gray-900',
      accent: 'slate'
    }
  },
  {
    id: 'minimal',
    name: 'Minimalistisch',
    description: 'Clean & fokussiert',
    colors: { primary: '#ffffff', secondary: '#000000', accent: '#ef4444' },
    preview: {
      bg: 'from-white to-gray-50',
      accent: 'red'
    }
  },
  {
    id: 'corporate',
    name: 'Unternehmensblau',
    description: 'Seriös & vertrauenswürdig',
    colors: { primary: '#003366', secondary: '#0066cc', accent: '#ffa500' },
    preview: {
      bg: 'from-blue-900 to-blue-800',
      accent: 'blue'
    }
  },
  {
    id: 'green',
    name: 'Nachhaltig',
    description: 'Eco-freundlich & modern',
    colors: { primary: '#10b981', secondary: '#059669', accent: '#f59e0b' },
    preview: {
      bg: 'from-emerald-600 to-green-700',
      accent: 'emerald'
    }
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm & einladend',
    colors: { primary: '#ea580c', secondary: '#f97316', accent: '#fbbf24' },
    preview: {
      bg: 'from-orange-500 to-red-600',
      accent: 'orange'
    }
  }
];

export default function PDFDesignTemplates({ onSelectTemplate, selectedTemplate }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Design-Vorlagen</h3>
      <div className="grid md:grid-cols-3 gap-4">
        {TEMPLATES.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card
              onClick={() => onSelectTemplate(template)}
              className={`cursor-pointer transition-all ${
                selectedTemplate?.id === template.id
                  ? 'ring-2 ring-indigo-500 shadow-lg'
                  : 'hover:shadow-md'
              }`}
            >
              <CardContent className="p-0">
                <div
                  className={`h-24 bg-gradient-to-br ${template.preview.bg} rounded-t-lg relative`}
                >
                  {selectedTemplate?.id === template.id && (
                    <div className="absolute top-2 right-2 bg-indigo-500 text-white rounded-full p-1">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-gray-900">{template.name}</h4>
                  <p className="text-sm text-gray-600">{template.description}</p>
                  <div className="flex gap-1 mt-3">
                    {['primary', 'secondary', 'accent'].map(key => (
                      <div
                        key={key}
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: template.colors[key] }}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export { TEMPLATES };