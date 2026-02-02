import React, { createContext, useState, useEffect } from 'react';

export const ColorThemeContext = createContext();

const THEMES = {
  default: {
    primary: '#a855f7',
    accent: '#f59e0b',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444'
  },
  ocean: {
    primary: '#0ea5e9',
    accent: '#06b6d4',
    success: '#06b6d4',
    warning: '#f59e0b',
    error: '#ef4444'
  },
  forest: {
    primary: '#059669',
    accent: '#10b981',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444'
  },
  sunset: {
    primary: '#f97316',
    accent: '#fb923c',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444'
  },
  midnight: {
    primary: '#6366f1',
    accent: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444'
  }
};

export function ColorThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('color-theme');
    return saved || 'default';
  });

  useEffect(() => {
    const colors = THEMES[theme];
    const root = document.documentElement;

    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    localStorage.setItem('color-theme', theme);
  }, [theme]);

  const switchTheme = (themeName) => {
    if (THEMES[themeName]) {
      setTheme(themeName);
    }
  };

  return (
    <ColorThemeContext.Provider value={{ theme, switchTheme, availableThemes: Object.keys(THEMES) }}>
      <style>{`
        :root {
          --color-primary: ${THEMES[theme].primary};
          --color-accent: ${THEMES[theme].accent};
          --color-success: ${THEMES[theme].success};
          --color-warning: ${THEMES[theme].warning};
          --color-error: ${THEMES[theme].error};
        }
      `}</style>
      {children}
    </ColorThemeContext.Provider>
  );
}

export function useColorTheme() {
  const context = React.useContext(ColorThemeContext);
  if (!context) {
    throw new Error('useColorTheme must be used within ColorThemeProvider');
  }
  return context;
}