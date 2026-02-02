// Vordefinierte Templates für verschiedene Document-Typen
export const DOCUMENT_TEMPLATES = {
  nebenkostenabrechnung: {
    name: 'Nebenkostenabrechnung',
    description: 'Vorlage für NK-Abrechnungen',
    sections: ['header', 'tenant_info', 'cost_summary', 'cost_details', 'footer'],
    variables: {
      header: ['propertyName', 'accountingYear', 'periodStart', 'periodEnd'],
      tenant_info: ['tenantName', 'unitName', 'area', 'persons'],
      cost_summary: ['totalCosts', 'totalPrepayments', 'result'],
      cost_details: ['costBreakdown'],
    }
  },
  mietvertrag: {
    name: 'Mietvertrag',
    description: 'Vorlage für Mietverträge',
    sections: ['header', 'parties', 'property', 'terms', 'signature'],
    variables: {
      header: ['contractNumber', 'date'],
      parties: ['landlordName', 'tenantName'],
      property: ['address', 'area', 'rooms'],
      terms: ['rentAmount', 'startDate', 'endDate'],
    }
  },
  rechnung: {
    name: 'Rechnung',
    description: 'Vorlage für Rechnungen',
    sections: ['header', 'invoice_details', 'items', 'totals', 'payment'],
    variables: {
      invoice_details: ['invoiceNumber', 'date', 'dueDate'],
      items: ['description', 'quantity', 'price'],
      totals: ['subtotal', 'tax', 'total'],
    }
  },
  protokoll: {
    name: 'Protokoll',
    description: 'Vorlage für Protokolle',
    sections: ['header', 'attendees', 'agenda', 'decisions', 'signature'],
    variables: {
      header: ['date', 'location'],
      attendees: ['participants'],
      decisions: ['action_items'],
    }
  }
};

// Standard-Styles für alle Templates
export const TEMPLATE_STYLES = {
  colors: {
    primary: '#7c3aed',
    secondary: '#f97316',
    text: '#1f2937',
    lightText: '#666666',
    background: '#f9fafb',
    border: '#e5e7eb',
    success: '#22c55e',
    warning: '#f59e0b',
  },
  fonts: {
    heading: 'Helvetica Bold',
    body: 'Helvetica',
    small: 'Helvetica',
  },
  spacing: {
    margin: 15,
    padding: 10,
    lineHeight: 1.5,
  }
};

// Hilfsfunktion: Template-Validierung
export function validateTemplate(template) {
  if (!template.name || !template.sections || !template.variables) {
    throw new Error('Ungültige Template-Struktur');
  }
  return true;
}

// Hilfsfunktion: Variablen ersetzen
export function replaceVariables(text, variables) {
  let result = text;
  Object.entries(variables).forEach(([key, value]) => {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
  });
  return result;
}

export default DOCUMENT_TEMPLATES;