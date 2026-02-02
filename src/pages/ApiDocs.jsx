import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code, Key, Book, Terminal, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

const API_BASE = window.location.origin;

const ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/scenarios',
    description: 'Liste alle Szenarien auf',
    permissions: ['read_scenarios'],
    params: [
      { name: 'limit', type: 'integer', description: 'Max. Anzahl (Standard: 50)' },
      { name: 'offset', type: 'integer', description: 'Offset für Pagination' },
      { name: 'archived', type: 'boolean', description: 'Archivierte anzeigen' }
    ],
    response: {
      data: [{ id: 'xxx', title: 'Szenario 1', inputs: {}, results: {} }],
      meta: { total: 10, limit: 50, offset: 0 }
    }
  },
  {
    method: 'GET',
    path: '/api/scenarios?id={id}',
    description: 'Einzelnes Szenario abrufen',
    permissions: ['read_scenarios'],
    params: [
      { name: 'id', type: 'string', description: 'Szenario-ID' }
    ],
    response: {
      data: { id: 'xxx', title: 'Szenario 1', inputs: {}, results: {} }
    }
  },
  {
    method: 'POST',
    path: '/api/scenarios',
    description: 'Neues Szenario erstellen',
    permissions: ['write_scenarios'],
    body: {
      title: 'string (required)',
      description: 'string',
      inputs: 'object (required)',
      results: 'object (required)',
      premiumResults: 'object',
      property_address: 'string',
      tags: 'array'
    },
    response: {
      data: { id: 'xxx', title: 'Neues Szenario', created_date: '2026-01-23' },
      message: 'Scenario created successfully'
    }
  },
  {
    method: 'PUT',
    path: '/api/scenarios?id={id}',
    description: 'Szenario aktualisieren',
    permissions: ['write_scenarios'],
    params: [{ name: 'id', type: 'string', description: 'Szenario-ID' }],
    body: { title: 'string', description: 'string', inputs: 'object' },
    response: {
      data: { id: 'xxx', title: 'Aktualisiertes Szenario' },
      message: 'Scenario updated successfully'
    }
  },
  {
    method: 'DELETE',
    path: '/api/scenarios?id={id}',
    description: 'Szenario löschen',
    permissions: ['write_scenarios'],
    params: [{ name: 'id', type: 'string', description: 'Szenario-ID' }],
    response: { message: 'Scenario deleted successfully' }
  },
  {
    method: 'GET',
    path: '/api/templates',
    description: 'Liste alle Vorlagen auf',
    permissions: ['read_templates'],
    params: [
      { name: 'category', type: 'string', description: 'Filter nach Kategorie' },
      { name: 'limit', type: 'integer', description: 'Max. Anzahl' }
    ],
    response: {
      data: [{ id: 'xxx', name: 'Vorlage 1', category: 'wohnung', template_data: {} }],
      meta: { total: 5, limit: 50 }
    }
  },
  {
    method: 'GET',
    path: '/api/templates?id={id}',
    description: 'Einzelne Vorlage abrufen',
    permissions: ['read_templates'],
    params: [{ name: 'id', type: 'string', description: 'Vorlagen-ID' }],
    response: {
      data: { id: 'xxx', name: 'Vorlage 1', template_data: {} }
    }
  },
  {
    method: 'POST',
    path: '/api/templates',
    description: 'Neue Vorlage erstellen',
    permissions: ['write_templates'],
    body: {
      name: 'string (required)',
      description: 'string',
      category: 'string',
      template_data: 'object (required)',
      is_public: 'boolean',
      tags: 'array'
    },
    response: {
      data: { id: 'xxx', name: 'Neue Vorlage' },
      message: 'Template created successfully'
    }
  },
  {
    method: 'GET',
    path: '/api/permissions',
    description: 'Berechtigungsinformationen abrufen',
    permissions: [],
    response: {
      data: {
        user: { email: 'user@example.com', role: 'admin' },
        api_key: { name: 'Produktions-API', permissions: [] },
        permissions: { base: [], api_key: [], effective: [] }
      }
    }
  }
];

export default function ApiDocs() {
  const [expandedEndpoint, setExpandedEndpoint] = useState(null);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert('✅ Code kopiert!');
  };

  const getMethodColor = (method) => {
    const colors = {
      GET: 'bg-green-100 text-green-700',
      POST: 'bg-blue-100 text-blue-700',
      PUT: 'bg-orange-100 text-orange-700',
      DELETE: 'bg-red-100 text-red-700'
    };
    return colors[method] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Book className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">API-Dokumentation</h1>
          </div>
          <p className="text-gray-600 mb-4">
            REST-API für externe Systemintegrationen mit FinTuttO Tools
          </p>
          <Link to={createPageUrl('ApiKeyManager')}>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Key className="w-4 h-4 mr-2" />
              API-Keys verwalten
            </Button>
          </Link>
        </div>

        {/* Quick Start */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            Schnellstart
          </h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">1. API-Key erstellen</h3>
              <p className="text-sm text-gray-600">
                Erstelle einen API-Key im <Link to={createPageUrl('ApiKeyManager')} className="text-indigo-600 hover:underline">API-Key Manager</Link> mit den benötigten Berechtigungen.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">2. Authentifizierung</h3>
              <p className="text-sm text-gray-600 mb-2">Füge den API-Key im Header jeder Anfrage hinzu:</p>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm relative">
                <button
                  onClick={() => copyCode('X-API-Key: fto_your_api_key_here')}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <pre>X-API-Key: fto_your_api_key_here</pre>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">3. Beispiel-Request (cURL)</h3>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-xs relative">
                <button
                  onClick={() => copyCode(`curl -X GET "${API_BASE}/api/scenarios" \\
  -H "X-API-Key: fto_your_api_key_here" \\
  -H "Content-Type: application/json"`)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <pre>{`curl -X GET "${API_BASE}/api/scenarios" \\
  -H "X-API-Key: fto_your_api_key_here" \\
  -H "Content-Type: application/json"`}</pre>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-2">4. JavaScript/TypeScript Beispiel</h3>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-xs relative">
                <button
                  onClick={() => copyCode(`const response = await fetch('${API_BASE}/api/scenarios', {
  headers: {
    'X-API-Key': 'fto_your_api_key_here',
    'Content-Type': 'application/json'
  }
});
const data = await response.json();`)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <pre>{`const response = await fetch('${API_BASE}/api/scenarios', {
  headers: {
    'X-API-Key': 'fto_your_api_key_here',
    'Content-Type': 'application/json'
  }
});
const data = await response.json();`}</pre>
              </div>
            </div>
          </div>
        </div>

        {/* Endpoints */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">API-Endpunkte</h2>
          
          {ENDPOINTS.map((endpoint, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <button
                onClick={() => setExpandedEndpoint(expandedEndpoint === idx ? null : idx)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge className={getMethodColor(endpoint.method)}>
                    {endpoint.method}
                  </Badge>
                  <code className="text-sm font-mono">{endpoint.path}</code>
                </div>
                <span className="text-sm text-gray-600">{endpoint.description}</span>
              </button>
              
              {expandedEndpoint === idx && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  {endpoint.permissions.length > 0 && (
                    <div className="mb-4">
                      <span className="text-sm font-medium text-gray-700">Erforderliche Berechtigungen:</span>
                      <div className="flex gap-2 mt-1">
                        {endpoint.permissions.map(perm => (
                          <Badge key={perm} variant="outline">{perm}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {endpoint.params && (
                    <div className="mb-4">
                      <span className="text-sm font-medium text-gray-700 mb-2 block">Parameter:</span>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Name</th>
                            <th className="text-left py-2">Typ</th>
                            <th className="text-left py-2">Beschreibung</th>
                          </tr>
                        </thead>
                        <tbody>
                          {endpoint.params.map(param => (
                            <tr key={param.name} className="border-b">
                              <td className="py-2 font-mono">{param.name}</td>
                              <td className="py-2 text-gray-600">{param.type}</td>
                              <td className="py-2 text-gray-600">{param.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {endpoint.body && (
                    <div className="mb-4">
                      <span className="text-sm font-medium text-gray-700 mb-2 block">Request Body:</span>
                      <div className="bg-gray-900 text-gray-100 rounded-lg p-3 font-mono text-xs">
                        <pre>{JSON.stringify(endpoint.body, null, 2)}</pre>
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="text-sm font-medium text-gray-700 mb-2 block">Response:</span>
                    <div className="bg-gray-900 text-gray-100 rounded-lg p-3 font-mono text-xs">
                      <pre>{JSON.stringify(endpoint.response, null, 2)}</pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Error Codes */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">HTTP-Statuscodes</h2>
          <div className="space-y-2 text-sm">
            <div className="flex gap-3">
              <Badge className="bg-green-100 text-green-700">200</Badge>
              <span>OK - Anfrage erfolgreich</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-blue-100 text-blue-700">201</Badge>
              <span>Created - Ressource erfolgreich erstellt</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-orange-100 text-orange-700">400</Badge>
              <span>Bad Request - Ungültige Anfrage</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-red-100 text-red-700">401</Badge>
              <span>Unauthorized - Ungültiger oder fehlender API-Key</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-red-100 text-red-700">403</Badge>
              <span>Forbidden - Fehlende Berechtigung</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-red-100 text-red-700">404</Badge>
              <span>Not Found - Ressource nicht gefunden</span>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-red-100 text-red-700">500</Badge>
              <span>Internal Server Error - Serverfehler</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}