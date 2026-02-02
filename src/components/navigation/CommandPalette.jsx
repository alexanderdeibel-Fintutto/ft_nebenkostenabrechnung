import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Clock, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const COMMANDS = [
  { id: 'calc', label: '🧮 Neue Berechnung', page: 'Tool', category: 'Haupt', keywords: ['rechner', 'berechnung', 'neu'] },
  { id: 'saved', label: '💾 Gespeicherte Berechnungen', page: 'SavedCalculations', category: 'Haupt', keywords: ['gespeichert', 'übersicht'] },
  { id: 'watchlist', label: '👀 Watchlist', page: 'Watchlist', category: 'Haupt', keywords: ['beobachten', 'immobilien'] },
  { id: 'compare', label: '⚖️ Vergleichen', page: 'ComparisonMode', category: 'Analyse', keywords: ['vergleich', 'szenarien'] },
  { id: 'dashboard', label: '📊 Dashboard', page: 'Dashboard', category: 'Übersicht', keywords: ['start', 'übersicht'] },
  { id: 'templates', label: '📋 Vorlagen', page: 'TemplateManager', category: 'Verwaltung', keywords: ['templates', 'vorlagen'] },
  { id: 'automation', label: '⚙️ PDF-Automatisierung', page: 'Tool', hash: 'automation', category: 'Automatisierung', keywords: ['pdf', 'auto'] },
  { id: 'settings', label: '🔧 Einstellungen', page: 'UserSettings', category: 'Profil', keywords: ['einstellungen', 'profil'] },
  { id: 'analytics', label: '📈 Analytics', page: 'Analytics', category: 'Analyse', keywords: ['statistik', 'auswertung'] },
  { id: 'docs', label: '📄 Dokumente', page: 'MyDocuments', category: 'Verwaltung', keywords: ['dokumente', 'dateien'] }
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);
  const [recentCommands, setRecentCommands] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('recent_commands');
    if (saved) setRecentCommands(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (!open) {
      setSearch('');
      setSelected(0);
    }
  }, [open]);

  const filteredCommands = COMMANDS.filter(cmd =>
    cmd.label.toLowerCase().includes(search.toLowerCase()) ||
    cmd.keywords.some(kw => kw.includes(search.toLowerCase()))
  );

  const handleSelect = (cmd) => {
    const url = cmd.hash ? `${createPageUrl(cmd.page)}#${cmd.hash}` : createPageUrl(cmd.page);
    navigate(url);
    
    // Save to recent
    const updated = [cmd.id, ...recentCommands.filter(id => id !== cmd.id)].slice(0, 5);
    setRecentCommands(updated);
    localStorage.setItem('recent_commands', JSON.stringify(updated));
    
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter' && filteredCommands[selected]) {
      e.preventDefault();
      handleSelect(filteredCommands[selected]);
    }
  };

  const recentItems = COMMANDS.filter(cmd => recentCommands.includes(cmd.id));

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg hover:bg-white transition-all text-sm text-gray-600"
      >
        <Search className="w-4 h-4" />
        Suche...
        <kbd className="ml-2 px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs">⌘K</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-50"
            >
              <div className="glass rounded-xl shadow-2xl overflow-hidden">
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-gray-200">
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Funktion suchen..."
                    className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-400"
                    autoFocus
                  />
                  <kbd className="px-2 py-1 bg-gray-100 border border-gray-200 rounded text-xs text-gray-600">
                    ESC
                  </kbd>
                </div>

                {/* Results */}
                <div className="max-h-96 overflow-y-auto">
                  {search === '' && recentItems.length > 0 && (
                    <div className="p-2">
                      <div className="px-3 py-2 text-xs font-medium text-gray-500 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Kürzlich verwendet
                      </div>
                      {recentItems.map((cmd, idx) => (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selected === idx}
                          onClick={() => handleSelect(cmd)}
                        />
                      ))}
                    </div>
                  )}

                  {filteredCommands.length > 0 ? (
                    <div className="p-2">
                      {search !== '' && (
                        <div className="px-3 py-2 text-xs font-medium text-gray-500">
                          {filteredCommands.length} Ergebnis{filteredCommands.length !== 1 && 'se'}
                        </div>
                      )}
                      {filteredCommands.map((cmd, idx) => (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selected === idx}
                          onClick={() => handleSelect(cmd)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      Keine Ergebnisse gefunden
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white border rounded">↑↓</kbd>
                      Navigieren
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white border rounded">↵</kbd>
                      Auswählen
                    </span>
                  </div>
                  <span className="text-gray-400">⌘K um zu öffnen</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function CommandItem({ command, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors ${
        isSelected ? 'bg-indigo-50 text-indigo-900' : 'hover:bg-gray-50 text-gray-700'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-lg">{command.label.split(' ')[0]}</span>
        <div>
          <div className="font-medium">{command.label.split(' ').slice(1).join(' ')}</div>
          <div className="text-xs text-gray-500">{command.category}</div>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100" />
    </button>
  );
}