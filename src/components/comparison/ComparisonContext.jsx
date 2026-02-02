import React, { createContext, useContext, useState, useEffect } from 'react';

const ComparisonContext = createContext();

export function ComparisonProvider({ children }) {
  const [comparisonProperties, setComparisonProperties] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('propertyComparison');
    if (saved) {
      try {
        setComparisonProperties(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load comparison data:', e);
      }
    }
  }, []);

  // Save to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('propertyComparison', JSON.stringify(comparisonProperties));
  }, [comparisonProperties]);

  const addToComparison = (property) => {
    // Check if already exists
    const exists = comparisonProperties.find(p => p.id === property.id);
    if (exists) {
      return { success: false, message: 'Diese Immobilie ist bereits im Vergleich' };
    }

    // Limit to 4 properties
    if (comparisonProperties.length >= 4) {
      return { success: false, message: 'Maximal 4 Immobilien können verglichen werden' };
    }

    setComparisonProperties(prev => [...prev, property]);
    return { success: true, message: 'Immobilie zum Vergleich hinzugefügt' };
  };

  const removeFromComparison = (propertyId) => {
    setComparisonProperties(prev => prev.filter(p => p.id !== propertyId));
  };

  const clearComparison = () => {
    setComparisonProperties([]);
  };

  const isInComparison = (propertyId) => {
    return comparisonProperties.some(p => p.id === propertyId);
  };

  return (
    <ComparisonContext.Provider
      value={{
        comparisonProperties,
        addToComparison,
        removeFromComparison,
        clearComparison,
        isInComparison,
        count: comparisonProperties.length
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within ComparisonProvider');
  }
  return context;
}