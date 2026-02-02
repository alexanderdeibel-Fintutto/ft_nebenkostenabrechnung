import React, { useState, useEffect } from 'react';
import { Search, Loader, Clock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('search-history');
    return saved ? JSON.parse(saved) : [];
  });

  // Keyboard shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      // Simulate search results
      const mockResults = [
        { id: 1, title: 'NK-Abrechnung 2025', type: 'statement', match: 'text' },
        { id: 2, title: 'Kostenanalyse', type: 'report', match: 'title' }
      ];
      setResults(mockResults);

      // Save to history
      const newHistory = [searchQuery, ...searchHistory.filter(h => h !== searchQuery)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('search-history', JSON.stringify(newHistory));
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <>
      {/* Search Button */}
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="hidden lg:flex gap-2 w-48 justify-between"
      >
        <Search className="w-4 h-4" />
        <span className="text-sm text-gray-500">Suchen... Cmd+K</span>
      </Button>

      {/* Mobile Search Icon */}
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)} className="lg:hidden">
        <Search className="w-4 h-4" />
      </Button>

      {/* Search Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Input */}
              <div className="relative p-4 border-b border-gray-200 dark:border-gray-800">
                <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                <input
                  autoFocus
                  placeholder="Abrechnungen, Kosten, Berichte suchen..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (e.target.value) handleSearch(e.target.value);
                  }}
                  className="w-full pl-10 pr-4 py-2 bg-transparent focus:outline-none text-sm"
                />
              </div>

              {/* Results or History */}
              <div className="max-h-96 overflow-y-auto">
                {searching && (
                  <div className="flex items-center justify-center p-8 gap-2 text-gray-600">
                    <Loader className="w-4 h-4 animate-spin" />
                    Suche läuft...
                  </div>
                )}

                {!searching && query && results.length > 0 && (
                  <div className="p-2">
                    {results.map(result => (
                      <div
                        key={result.id}
                        className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer transition-colors"
                      >
                        <div className="font-medium text-sm">{result.title}</div>
                        <div className="text-xs text-gray-500">{result.type}</div>
                      </div>
                    ))}
                  </div>
                )}

                {!query && searchHistory.length > 0 && (
                  <div className="p-2">
                    <div className="text-xs font-semibold text-gray-500 px-3 py-2">Suchverlauf</div>
                    {searchHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">{item}</span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            const newHistory = searchHistory.filter(h => h !== item);
                            setSearchHistory(newHistory);
                            localStorage.setItem('search-history', JSON.stringify(newHistory));
                          }}
                          className="opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {!searching && query && results.length === 0 && (
                  <div className="text-center p-8 text-gray-500 text-sm">
                    Keine Ergebnisse gefunden
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}