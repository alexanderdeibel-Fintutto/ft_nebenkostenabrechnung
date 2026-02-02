import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export function AITestWidget() {
  const [prompt, setPrompt] = useState('Was ist eine Nebenkostenabrechnung?');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function testAI() {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await base44.functions.invoke('aiCoreService', {
        action: 'chat',
        prompt: prompt,
        userId: 'test@example.com',
        featureKey: 'chat',
      });

      if (response.data?.success) {
        setResult({
          success: true,
          content: response.data.content,
          usage: response.data.usage,
          model: response.data.model,
          response_time: response.data.response_time_ms,
          budget_remaining: response.data.budget_remaining,
        });
        toast.success('AI-Test erfolgreich');
      } else {
        setResult({
          success: false,
          error: response.data?.error || 'Unbekannter Fehler',
        });
        toast.error('AI-Test fehlgeschlagen');
      }
    } catch (error) {
      setResult({
        success: false,
        error: error.message,
      });
      toast.error(`Fehler: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🧪 AI Service Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Test-Prompt</label>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Geben Sie eine Frage ein..."
            rows={3}
          />
        </div>

        <Button onClick={testAI} disabled={loading} className="w-full">
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          AI Service testen
        </Button>

        {result && (
          <div className="mt-4 p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              {result.success ? (
                <Badge className="bg-green-500">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Erfolgreich
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <XCircle className="w-3 h-3 mr-1" />
                  Fehler
                </Badge>
              )}
            </div>

            {result.success ? (
              <>
                <div className="mb-3 p-3 bg-gray-50 rounded text-sm">
                  <strong>Antwort:</strong>
                  <p className="mt-1 whitespace-pre-wrap">{result.content}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Modell:</span>
                    <span className="ml-2 font-mono">{result.model}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Antwortzeit:</span>
                    <span className="ml-2">{result.response_time}ms</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Input Tokens:</span>
                    <span className="ml-2">{result.usage?.input_tokens}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Output Tokens:</span>
                    <span className="ml-2">{result.usage?.output_tokens}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cache Read:</span>
                    <span className="ml-2 text-green-600">{result.usage?.cache_read_tokens}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Kosten:</span>
                    <span className="ml-2">€{result.usage?.cost_eur?.toFixed(4)}</span>
                  </div>
                  {result.usage?.savings_eur > 0 && (
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Ersparnis:</span>
                      <span className="ml-2 text-green-600 font-medium">
                        €{result.usage.savings_eur.toFixed(4)} ({result.usage.savings_percent}%)
                      </span>
                    </div>
                  )}
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Budget verbleibend:</span>
                    <span className="ml-2">€{result.budget_remaining?.toFixed(2)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-3 bg-red-50 rounded text-sm text-red-800">
                <strong>Fehler:</strong>
                <p className="mt-1">{result.error}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}