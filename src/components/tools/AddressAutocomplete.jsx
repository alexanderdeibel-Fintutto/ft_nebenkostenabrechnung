import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Loader2, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';

export default function AddressAutocomplete({ onAddressSelect, initialValue = '' }) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validated, setValidated] = useState(false);
  const debounceRef = useRef(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setValidating(true);
    setValidated(false);

    try {
      const response = await base44.functions.invoke('validateAddress', {
        address: query
      });

      if (response.data.valid) {
        setValidated(true);
        onAddressSelect(response.data);
      } else {
        console.error('Address validation failed:', response.data);
        alert(response.data.message || 'Adresse konnte nicht validiert werden. Bitte versuche eine genauere Adresse mit Straße, Hausnummer und PLZ.');
      }
    } catch (error) {
      console.error('Address validation error:', error);
      alert('Fehler bei der Adressvalidierung');
    } finally {
      setValidating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setValidated(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder="z.B. Musterstraße 1, 10115 Berlin"
            className={`pr-10 ${validated ? 'border-green-500' : ''}`}
          />
          {validated && (
            <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-600" />
          )}
        </div>
        <Button
          onClick={handleSearch}
          disabled={!query.trim() || validating}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {validating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Suchen
            </>
          )}
        </Button>
      </div>

      {validated && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2"
        >
          <MapPin className="w-4 h-4" />
          <span>Adresse validiert</span>
        </motion.div>
      )}
    </div>
  );
}