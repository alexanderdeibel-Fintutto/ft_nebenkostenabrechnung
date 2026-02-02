import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, CheckCircle, Eye, Tag, Share2, Lock } from 'lucide-react';

export default function TemplatePreviewModal({ template, onClose, onApply, onEdit }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value || 0);
  };

  const formatPercent = (value) => {
    return `${(value || 0).toFixed(2)}%`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Eye className="w-5 h-5 text-indigo-600" />
                <h2 className="text-xl font-semibold text-gray-900">{template.name}</h2>
                {template.is_public ? (
                  <Badge className="bg-green-100 text-green-700">
                    <Share2 className="w-3 h-3 mr-1" />
                    Öffentlich
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    <Lock className="w-3 h-3 mr-1" />
                    Privat
                  </Badge>
                )}
                {template.is_default && (
                  <Badge className="bg-blue-100 text-blue-700">Standard</Badge>
                )}
              </div>
              {template.description && (
                <p className="text-sm text-gray-600">{template.description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap gap-2 mt-3">
            <Badge variant="outline" className="bg-purple-50 text-purple-700">
              {template.category}
            </Badge>
            {template.tags && template.tags.map(tag => (
              <Badge key={tag} variant="outline" className="text-xs">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
            <div className="flex-1" />
            <span className="text-xs text-gray-500">
              Verwendet: {template.usage_count || 0}x
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Template Data Preview */}
          {template.template_data && (
            <>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  💰 Investitionsdaten
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <span className="text-sm text-gray-600">Kaufpreis</span>
                    <p className="font-semibold">{formatCurrency(template.template_data.kaufpreis)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Eigenkapital</span>
                    <p className="font-semibold">{formatCurrency(template.template_data.eigenkapital)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Kaltmiete/Monat</span>
                    <p className="font-semibold">{formatCurrency(template.template_data.kaltmiete)}</p>
                  </div>
                  {template.template_data.bundesland && (
                    <div>
                      <span className="text-sm text-gray-600">Bundesland</span>
                      <p className="font-semibold">{template.template_data.bundesland}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Laufende Kosten */}
              {(template.template_data.hausgeld || template.template_data.instandhaltung || template.template_data.mietausfallwagnis) && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    📋 Laufende Kosten
                  </h3>
                  <div className="grid grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                    {template.template_data.hausgeld && (
                      <div>
                        <span className="text-sm text-gray-600">Hausgeld</span>
                        <p className="font-semibold">{formatCurrency(template.template_data.hausgeld)}/Monat</p>
                      </div>
                    )}
                    {template.template_data.instandhaltung && (
                      <div>
                        <span className="text-sm text-gray-600">Instandhaltung</span>
                        <p className="font-semibold">{formatPercent(template.template_data.instandhaltung)}</p>
                      </div>
                    )}
                    {template.template_data.mietausfallwagnis && (
                      <div>
                        <span className="text-sm text-gray-600">Mietausfall</span>
                        <p className="font-semibold">{formatPercent(template.template_data.mietausfallwagnis)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Finanzierung */}
              {template.template_data.finanzierung_aktiv && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    🏦 Finanzierung
                  </h3>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                    <div>
                      <span className="text-sm text-gray-600">Zinssatz</span>
                      <p className="font-semibold">{formatPercent(template.template_data.zinssatz)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Tilgungssatz</span>
                      <p className="font-semibold">{formatPercent(template.template_data.tilgungssatz)}</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Checklist Preview */}
          {template.checklist && template.checklist.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Standard-Checkliste
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                {template.checklist.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked={item.completed} disabled className="rounded" />
                    <span className={item.completed ? 'line-through text-gray-500' : 'text-gray-700'}>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          {template.comments && template.comments.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">💬 Hinweise</h3>
              <div className="space-y-2">
                {template.comments.map((comment, idx) => (
                  <div key={idx} className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <p className="text-sm text-blue-900">{comment.text}</p>
                    {comment.author && (
                      <p className="text-xs text-blue-700 mt-1">— {comment.author}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Creator Info */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Erstellt von: {template.created_by}</span>
              <span>Version: {template.version || 1}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex gap-3">
            {onEdit && (
              <Button
                onClick={() => onEdit(template)}
                variant="outline"
                className="flex-1"
              >
                Bearbeiten
              </Button>
            )}
            <Button
              onClick={() => onApply(template)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              Vorlage anwenden
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}