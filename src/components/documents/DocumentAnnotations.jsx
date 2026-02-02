import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Highlighter, Trash2, MessageSquare, BookMarked } from 'lucide-react';

const ANNOTATION_COLORS = {
  yellow: '#fbbf24',
  red: '#ef4444',
  green: '#4ade80',
  blue: '#3b82f6',
  purple: '#a855f7'
};

export default function DocumentAnnotations({ documentId }) {
  const [annotations, setAnnotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState('yellow');
  const [selectedText, setSelectedText] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    loadAnnotations();
  }, [documentId]);

  const loadUser = async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
    } catch (error) {
      console.error('Failed to load user:', error);
    }
  };

  const loadAnnotations = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.DocumentAnnotation.filter({
        document_id: documentId
      }, '-created_date');
      setAnnotations(data || []);
    } catch (error) {
      console.error('Failed to load annotations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnotation = async () => {
    if (!selectedText.trim()) {
      alert('Bitte Text auswählen');
      return;
    }

    try {
      await base44.entities.DocumentAnnotation.create({
        document_id: documentId,
        author_email: user.email,
        author_name: user.full_name,
        annotation_type: 'highlight',
        selected_text: selectedText,
        color: selectedColor,
        is_visible: true
      });

      setSelectedText('');
      await loadAnnotations();
    } catch (error) {
      console.error('Failed to create annotation:', error);
    }
  };

  const handleDeleteAnnotation = async (annotationId) => {
    try {
      await base44.entities.DocumentAnnotation.update(annotationId, {
        is_visible: false
      });
      await loadAnnotations();
    } catch (error) {
      console.error('Failed to delete annotation:', error);
    }
  };

  if (loading) return <p className="text-xs text-gray-600">Lade Annotationen...</p>;

  const highlights = annotations.filter(a => a.annotation_type === 'highlight' && a.is_visible);

  return (
    <div className="space-y-3">
      {/* Annotation Toolbar */}
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardContent className="p-2">
          <p className="text-xs font-semibold mb-2">Highlights erstellen:</p>
          
          {/* Color Picker */}
          <div className="flex gap-1 mb-2">
            {Object.entries(ANNOTATION_COLORS).map(([name, color]) => (
              <button
                key={name}
                onClick={() => setSelectedColor(name)}
                className={`w-5 h-5 rounded border-2 ${
                  selectedColor === name ? 'border-gray-800' : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
                title={name}
              />
            ))}
          </div>

          {/* Text Input */}
          <textarea
            value={selectedText}
            onChange={(e) => setSelectedText(e.target.value)}
            placeholder="Text auswählen oder einfügen..."
            className="w-full p-2 border rounded text-xs resize-none"
            rows={2}
          />

          <Button
            onClick={handleCreateAnnotation}
            disabled={!selectedText.trim()}
            className="w-full mt-2 text-xs h-7"
          >
            <Highlighter className="h-3 w-3 mr-1" />
            Highlight erstellen
          </Button>
        </CardContent>
      </Card>

      {/* Highlights List */}
      {highlights.length > 0 && (
        <div>
          <p className="text-xs font-semibold mb-1 flex items-center gap-1">
            <BookMarked className="h-3 w-3" />
            Highlights ({highlights.length})
          </p>
          <div className="space-y-1">
            {highlights.map((anno) => (
              <Card key={anno.id} style={{ borderLeft: `4px solid ${ANNOTATION_COLORS[anno.color]}` }}>
                <CardContent className="p-2">
                  <div className="flex justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-semibold">{anno.author_name}</p>
                      <p className="text-xs text-gray-700 my-1 italic">"{anno.selected_text}"</p>
                      <p className="text-xs text-gray-500">
                        {new Date(anno.created_date).toLocaleDateString('de-DE')}
                      </p>
                    </div>
                    {anno.author_email === user?.email && (
                      <button
                        onClick={() => handleDeleteAnnotation(anno.id)}
                        className="text-red-400 hover:text-red-600 p-1 rounded"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {annotations.length === 0 && (
        <p className="text-xs text-gray-600 text-center py-4">Keine Annotationen vorhanden</p>
      )}
    </div>
  );
}