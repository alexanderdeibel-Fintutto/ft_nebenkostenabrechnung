import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { FolderPlus, FilePlus, Download, Trash2, FolderOpen, Grid3x3, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DocumentManager() {
  const [folders, setFolders] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [currentFolder, setCurrentFolder] = useState('root');
  const [viewMode, setViewMode] = useState('grid');
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFolderStructure();
    loadDocuments();
  }, [currentFolder]);

  const loadFolderStructure = async () => {
    try {
      const saved = localStorage.getItem('document_folders');
      if (saved) {
        setFolders(JSON.parse(saved));
      } else {
        setFolders([
          { id: 'root', name: 'Alle Dokumente', parent: null, icon: '📁' },
          { id: 'calc', name: 'Berechnungen', parent: 'root', icon: '📊' },
          { id: 'templates', name: 'Vorlagen', parent: 'root', icon: '📋' },
          { id: 'contracts', name: 'Verträge', parent: 'root', icon: '📄' }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const docs = await base44.entities.UserDocument.list('-updated_date', 100);
      setDocuments(docs?.filter(d => (d.folder || 'root') === currentFolder) || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const createFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder = {
      id: Date.now().toString(),
      name: newFolderName,
      parent: currentFolder,
      icon: '📁'
    };
    const updated = [...folders, newFolder];
    setFolders(updated);
    localStorage.setItem('document_folders', JSON.stringify(updated));
    setNewFolderName('');
    setShowNewFolder(false);
  };

  const deleteFolder = (folderId) => {
    if (!confirm('Ordner wirklich löschen?')) return;
    const updated = folders.filter(f => f.id !== folderId && f.parent !== folderId);
    setFolders(updated);
    localStorage.setItem('document_folders', JSON.stringify(updated));
  };

  const moveDocumentToFolder = async (docId, folderId) => {
    await base44.entities.UserDocument.update(docId, { folder: folderId });
    await loadDocuments();
  };

  const getBreadcrumbs = () => {
    const path = [];
    let current = currentFolder;
    while (current) {
      const folder = folders.find(f => f.id === current);
      if (folder) {
        path.unshift(folder);
        current = folder.parent;
      } else {
        break;
      }
    }
    return path;
  };

  const subFolders = folders.filter(f => f.parent === currentFolder);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Dokumentenverwaltung</h1>
          <div className="flex gap-2">
            <Button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              variant="outline"
              size="sm"
            >
              {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3x3 className="w-4 h-4" />}
            </Button>
            <Button onClick={() => setShowNewFolder(true)} size="sm">
              <FolderPlus className="w-4 h-4 mr-2" /> Ordner
            </Button>
          </div>
        </div>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          {getBreadcrumbs().map((folder, idx) => (
            <motion.button
              key={folder.id}
              onClick={() => setCurrentFolder(folder.id)}
              className={`px-3 py-1 rounded-lg transition-colors ${
                folder.id === currentFolder ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
              whileHover={{ scale: 1.05 }}
            >
              {folder.icon} {folder.name}
            </motion.button>
          ))}
        </div>

        {/* New Folder Input */}
        {showNewFolder && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-white rounded-lg border border-indigo-200"
          >
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ordnername..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createFolder()}
                autoFocus
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <Button onClick={createFolder} size="sm">Erstellen</Button>
              <Button onClick={() => setShowNewFolder(false)} variant="outline" size="sm">Abbrechen</Button>
            </div>
          </motion.div>
        )}

        {/* Folders Grid */}
        {subFolders.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Unterordner</h2>
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 gap-4' : 'space-y-2'}>
              <AnimatePresence>
                {subFolders.map(folder => (
                  <motion.div
                    key={folder.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setCurrentFolder(folder.id)}
                    className={`p-4 rounded-lg cursor-pointer transition-all hover:shadow-lg ${
                      viewMode === 'grid'
                        ? 'bg-white border border-gray-200 text-center'
                        : 'flex items-center justify-between bg-white border border-gray-200 px-4 py-3'
                    }`}
                  >
                    <div className={viewMode === 'grid' ? 'text-center' : 'flex items-center gap-3'}>
                      <span className="text-3xl">{folder.icon}</span>
                      <div>
                        <p className="font-semibold">{folder.name}</p>
                        <p className="text-xs text-gray-500">{documents.filter(d => d.folder === folder.id).length} Dateien</p>
                      </div>
                    </div>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFolder(folder.id);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Documents */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Dokumente ({documents.length})</h2>
          {documents.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Keine Dokumente in diesem Ordner</p>
              </CardContent>
            </Card>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2'}>
              <AnimatePresence>
                {documents.map(doc => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`p-4 rounded-lg border border-gray-200 bg-white hover:shadow-lg transition-all ${
                      viewMode === 'list' ? 'flex items-center justify-between' : ''
                    }`}
                  >
                    <div className={viewMode === 'list' ? 'flex-1' : ''}>
                      <p className="font-semibold text-sm">{doc.title}</p>
                      <p className="text-xs text-gray-500">{doc.document_type}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(doc.created_date).toLocaleDateString('de-DE')}</p>
                    </div>
                    {doc.pdf_url && (
                      <Button variant="ghost" size="sm" className="text-indigo-600" asChild>
                        <a href={doc.pdf_url} target="_blank" rel="noopener noreferrer">
                          <Download className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}