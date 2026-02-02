import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [accentColor, setAccentColor] = useState('purple');

  useEffect(() => {
    // Detect system preference
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('theme');
    setTheme(saved || (isDark ? 'dark' : 'light'));

    // Apply theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accentColor, setAccentColor }}>
      <style>{`
        :root {
          --color-primary-50: #f3e8ff;
          --color-primary-100: #e9d5ff;
          --color-primary-500: #a855f7;
          --color-primary-600: #9333ea;
          --color-primary-700: #7e22ce;

          --color-accent-50: #fef3c7;
          --color-accent-500: #f59e0b;
          --color-accent-600: #d97706;

          --color-success-500: #10b981;
          --color-warning-500: #f59e0b;
          --color-error-500: #ef4444;

          --color-gray-50: #f9fafb;
          --color-gray-100: #f3f4f6;
          --color-gray-200: #e5e7eb;
          --color-gray-500: #6b7280;
          --color-gray-700: #374151;
          --color-gray-900: #111827;

          --gradient-primary: linear-gradient(135deg, #a855f7 0%, #f59e0b 100%);
          --gradient-secondary: linear-gradient(135deg, #f3e8ff 0%, #fef3c7 100%);
        }

        body.dark {
          --color-gray-50: #1f2937;
          --color-gray-100: #111827;
          --color-gray-200: #1f2937;
          --color-gray-500: #9ca3af;
          --color-gray-700: #e5e7eb;
          --color-gray-900: #f9fafb;
        }
      `}</style>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return React.useContext(ThemeContext);
}