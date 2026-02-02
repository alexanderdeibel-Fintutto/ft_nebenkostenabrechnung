// Smart Error Message Generator
export const getSmartErrorMessage = (error, context = {}) => {
  // Network errors
  if (error.message.includes('Network') || error.message.includes('fetch')) {
    return {
      title: 'Verbindungsproblem',
      message: 'Überprüfen Sie Ihre Internetverbindung und versuchen Sie es später erneut.',
      suggestions: [
        'WiFi- oder Mobilfunkverbindung überprüfen',
        'Seite neu laden',
        'Später erneut versuchen'
      ]
    };
  }

  // Authentication errors
  if (error.status === 401 || error.message.includes('Unauthorized')) {
    return {
      title: 'Authentifizierung erforderlich',
      message: 'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.',
      suggestions: [
        'Seite neu laden',
        'Erneut anmelden',
        'Browser-Cache leeren'
      ]
    };
  }

  // Permission errors
  if (error.status === 403 || error.message.includes('Forbidden')) {
    return {
      title: 'Zugriff verweigert',
      message: 'Sie haben keine Berechtigung für diese Aktion.',
      suggestions: [
        'Mit einem anderen Konto anmelden',
        'Administrator kontaktieren',
        'Berechtigungen überprüfen'
      ]
    };
  }

  // Not found errors
  if (error.status === 404 || error.message.includes('Not Found')) {
    return {
      title: 'Nicht gefunden',
      message: 'Das angeforderte Element existiert nicht mehr oder wurde gelöscht.',
      suggestions: [
        'Zur Startseite zurückkehren',
        'Seite neu laden',
        'In der Liste suchen'
      ]
    };
  }

  // Server errors
  if (error.status >= 500) {
    return {
      title: 'Serverfehler',
      message: 'Der Server antwortet nicht. Unser Team wurde benachrichtigt.',
      suggestions: [
        'Später erneut versuchen',
        'Support kontaktieren',
        'Andere Funktion testen'
      ]
    };
  }

  // Validation errors
  if (error.status === 422 || error.message.includes('Validation')) {
    return {
      title: 'Ungültige Eingabe',
      message: error.message || 'Überprüfen Sie Ihre Eingabe und versuchen Sie es erneut.',
      suggestions: [
        'Erforderliche Felder überprüfen',
        'Datenformat überprüfen',
        'Längenbeschränkung überprüfen'
      ]
    };
  }

  // Timeout errors
  if (error.message.includes('timeout') || error.message.includes('Timeout')) {
    return {
      title: 'Anfrage-Timeout',
      message: 'Die Anfrage hat zu lange gedauert. Versuchen Sie es mit weniger Daten.',
      suggestions: [
        'Weniger Einträge laden',
        'Filter verwenden',
        'Später erneut versuchen'
      ]
    };
  }

  // Default error
  return {
    title: 'Fehler',
    message: error.message || 'Ein unerwarteter Fehler ist aufgetreten.',
    suggestions: [
      'Seite neu laden',
      'Später erneut versuchen',
      'Support kontaktieren'
    ]
  };
};