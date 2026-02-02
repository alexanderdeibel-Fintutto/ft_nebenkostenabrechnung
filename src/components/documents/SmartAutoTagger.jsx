import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Loader, Zap, CheckCircle, X, Sparkles } from 'lucide-react';

export default function SmartAutoTagger({ documentId, onTagsUpdate }) {
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approvedTags, setApprovedTags] = useState([]);

  const handleGenerateTags = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('generateAutoTags', {
        documentId
      });

      if (response.data.tags) {
        setSuggestedTags(response.data.tags);
      }
    } catch (error) {
      console.error('Failed to generate tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTag = async (tag) => {
    setApprovedTags([...approvedTags, tag]);
    
    try {
      await base44.entities.AutoTag.update(tag.id, {
        user_approved: true,
        feedback_timestamp: new Date().toISOString()
      });
      
      if (onTagsUpdate) {
        onTagsUpdate([...approvedTags, tag]);
      }
    } catch (error) {
      console.error('Failed to approve tag:', error);
      setApprovedTags(approvedTags.filter(t => t.id !== tag.id));
    }
  };

  const handleRejectTag = async (tag) => {
    try {
      await base44.entities.AutoTag.update(tag.id, {
        user_rejected: true,
        feedback_timestamp: new Date().toISOString()
      });
      
      setSuggestedTags(suggestedTags.filter(t => t.id !== tag.id));
    } catch (error) {
      console.error('Failed to reject tag:', error);
    }
  };

  return (
    <Card>
      <CardHeader className="p-3 pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          AI Tag-Vorschläge
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 space-y-2">
        {suggestedTags.length === 0 ? (
          <Button
            onClick={handleGenerateTags}
            disabled={loading}
            className="w-full text-xs h-8"
            variant="outline"
          >
            {loading ? (
              <Loader className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <Zap className="h-3 w-3 mr-1" />
            )}
            Tags generieren
          </Button>
        ) : (
          <div className="space-y-2">
            {suggestedTags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between gap-2 p-2 bg-purple-50 rounded border border-purple-200"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge className="text-xs bg-purple-600">
                      {tag.tag}
                    </Badge>
                    <span className="text-xs text-gray-600">
                      {(tag.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {tag.tag_source.replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    onClick={() => handleApproveTag(tag)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button
                    onClick={() => handleRejectTag(tag)}
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                  >
                    <X className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
            <Button
              onClick={handleGenerateTags}
              variant="outline"
              className="w-full text-xs h-7"
            >
              Mehr Tags generieren
            </Button>
          </div>
        )}

        {approvedTags.length > 0 && (
          <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
            <p className="text-xs font-semibold text-green-900 mb-1">
              ✓ Genehmigt ({approvedTags.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {approvedTags.map((tag) => (
                <Badge key={tag.id} className="bg-green-600 text-xs">
                  {tag.tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}