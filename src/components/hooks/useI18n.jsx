import { useContext, createContext, useState } from 'react';

const I18nContext = createContext();

export function I18nProvider({ children, defaultLang = 'de' }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || defaultLang;
  });

  const switchLanguage = (lang) => {
    localStorage.setItem('language', lang);
    setLanguage(lang);
  };

  const value = {
    language,
    switchLanguage,
    t: (key) => useTranslation(key, language)
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

// Translations
const translations = {
  de: {
    common: {
      save: 'Speichern',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      edit: 'Bearbeiten',
      close: 'Schließen',
      loading: 'Wird geladen...',
      error: 'Fehler',
      success: 'Erfolgreich',
      search: 'Suchen',
      language: 'Sprache'
    },
    dashboard: {
      title: 'Dashboard',
      welcome: 'Willkommen',
      totalCosts: 'Gesamtkosten',
      tenantCount: 'Mieteranzahl',
      recentStatements: 'Aktuelle Abrechnungen'
    },
    statements: {
      title: 'NK-Abrechnungen',
      create: 'Neue Abrechnung',
      period: 'Zeitraum',
      status: 'Status',
      tenant: 'Mieter',
      amount: 'Betrag'
    },
    settings: {
      title: 'Einstellungen',
      language: 'Sprache',
      theme: 'Design',
      notifications: 'Benachrichtigungen'
    }
  },
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      search: 'Search',
      language: 'Language'
    },
    dashboard: {
      title: 'Dashboard',
      welcome: 'Welcome',
      totalCosts: 'Total Costs',
      tenantCount: 'Number of Tenants',
      recentStatements: 'Recent Statements'
    },
    statements: {
      title: 'Operating Cost Statements',
      create: 'New Statement',
      period: 'Period',
      status: 'Status',
      tenant: 'Tenant',
      amount: 'Amount'
    },
    settings: {
      title: 'Settings',
      language: 'Language',
      theme: 'Theme',
      notifications: 'Notifications'
    }
  },
  fr: {
    common: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      close: 'Fermer',
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      search: 'Rechercher',
      language: 'Langue'
    },
    dashboard: {
      title: 'Tableau de bord',
      welcome: 'Bienvenue',
      totalCosts: 'Coûts totaux',
      tenantCount: 'Nombre de locataires',
      recentStatements: 'Relevés récents'
    },
    statements: {
      title: 'Déclarations de charges',
      create: 'Nouveau relevé',
      period: 'Période',
      status: 'Statut',
      tenant: 'Locataire',
      amount: 'Montant'
    },
    settings: {
      title: 'Paramètres',
      language: 'Langue',
      theme: 'Thème',
      notifications: 'Notifications'
    }
  }
};

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    return { language: 'de', t: (key) => useTranslation(key, 'de'), switchLanguage: () => {} };
  }
  return context;
}

export function useTranslation(key, lang = 'de') {
  const parts = key.split('.');
  let translation = translations[lang];
  
  for (const part of parts) {
    translation = translation?.[part];
  }
  
  return translation || key;
}

export function createI18n(lang = 'de') {
  return {
    t: (key) => useTranslation(key, lang),
    lang,
    availableLanguages: Object.keys(translations),
    translations
  };
}