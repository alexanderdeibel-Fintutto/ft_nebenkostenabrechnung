import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FINTUTTO_APPS, getAppConfig } from './config/appConfig';

const AppContext = createContext(null);

// Map pages to apps
const PAGE_APP_MAP = {
  'Dashboard': 'vermietify',
  'Tool': 'rechner',
  'ToolResult': 'rechner',
  'MietrechtAssistent': 'mietrecht',
  'Formulare': 'formulare',
  'HausmeisterDashboard': 'hausmeisterpro',
  'MieterDashboard': 'mieterportal',
  // Default pages go to current app or vermietify
  'Home': null,
  'Billing': null,
  'Profile': null,
  'Settings': null,
  'Register': null,
  'Onboarding': null
};

export function AppProvider({ children }) {
  const location = useLocation();
  const [currentAppId, setCurrentAppId] = useState('vermietify');
  const [userPreferredApp, setUserPreferredApp] = useState(null);

  // Detect current app from URL
  useEffect(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const pageName = pathSegments[0] || 'Home';
    
    const mappedApp = PAGE_APP_MAP[pageName];
    if (mappedApp) {
      setCurrentAppId(mappedApp);
    } else if (userPreferredApp) {
      setCurrentAppId(userPreferredApp);
    }
  }, [location.pathname, userPreferredApp]);

  const currentApp = getAppConfig(currentAppId);

  const switchApp = (appId) => {
    if (FINTUTTO_APPS[appId]) {
      setCurrentAppId(appId);
      setUserPreferredApp(appId);
    }
  };

  const value = {
    currentAppId,
    currentApp,
    allApps: FINTUTTO_APPS,
    switchApp,
    // Helper to get app-specific color
    getPrimaryColor: () => currentApp.color,
    getSecondaryColor: () => currentApp.colorSecondary
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export default AppContext;