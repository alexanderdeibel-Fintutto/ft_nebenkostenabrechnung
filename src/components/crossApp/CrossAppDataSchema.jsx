/**
 * Standardisiertes Datenformat für alle FinTuttO Apps
 * Ensures consistency when syncing documents across apps
 */

export const CROSS_APP_SCHEMA = {
  version: '1.0.0',
  
  // Base document structure
  document: {
    id: 'string',
    name: 'string',
    type: 'string', // document_type
    sourceApp: 'string',
    createdAt: 'datetime',
    createdBy: 'string',
    updatedAt: 'datetime',
    description: 'string?',
    tags: 'string[]',
    accessLevel: 'view|comment|edit'
  },

  // Data payload structure
  payload: {
    metadata: {
      source_app: 'string',
      target_app: 'string',
      sync_timestamp: 'datetime',
      version: 'string'
    },
    
    data: {
      // Mietrendite Rechner format
      mietrendite_rechner: {
        property: {
          address: 'string',
          city: 'string',
          zip: 'string',
          area_sqm: 'number',
          construction_year: 'number'
        },
        calculation: {
          purchase_price: 'number',
          rental_income: 'number',
          expenses: 'number',
          net_yield: 'number'
        }
      },

      // Vermietify format
      vermietify: {
        properties: {
          id: 'string',
          name: 'string',
          address: 'string'
        },
        analysis: {
          yield_percent: 'number',
          cash_flow: 'number',
          roi: 'number'
        }
      },

      // Hausmeister Pro format
      hausmeisterpro: {
        building: {
          units: 'number',
          total_area: 'number',
          property_id: 'string'
        },
        maintenance: {
          tasks: 'object[]',
          costs: 'number'
        }
      },

      // Steuerberater Connect format
      stb_connect: {
        financial: {
          income: 'number',
          expenses: 'number',
          depreciation: 'number'
        },
        tax_data: {
          net_income: 'number',
          tax_base: 'number'
        }
      }
    }
  }
};

/**
 * Transformer functions für jede App
 */
export const transformers = {
  /**
   * Transform generic format zu Vermietify
   */
  toVermietify: (doc) => {
    return {
      type: 'property_analysis',
      property: {
        address: doc.payload.data?.mietrendite_rechner?.property?.address,
        area: doc.payload.data?.mietrendite_rechner?.property?.area_sqm
      },
      financial: {
        purchase_price: doc.payload.data?.mietrendite_rechner?.calculation?.purchase_price,
        annual_income: doc.payload.data?.mietrendite_rechner?.calculation?.rental_income
      },
      source_document: doc.id
    };
  },

  /**
   * Transform generic format zu Hausmeister Pro
   */
  toHausmeisterPro: (doc) => {
    return {
      type: 'building_data',
      building: {
        address: doc.payload.data?.mietrendite_rechner?.property?.address,
        units: 1
      },
      sync_source: doc.id
    };
  },

  /**
   * Transform generic format zu Steuerberater
   */
  toStbConnect: (doc) => {
    return {
      type: 'financial_data',
      year: new Date(doc.createdAt).getFullYear(),
      income: {
        rental: doc.payload.data?.mietrendite_rechner?.calculation?.rental_income
      },
      expenses: {
        operating: doc.payload.data?.mietrendite_rechner?.calculation?.expenses
      },
      source_document: doc.id
    };
  },

  /**
   * Transform Vermietify zu generic
   */
  fromVermietify: (data) => {
    return {
      payload: {
        data: {
          mietrendite_rechner: {
            property: {
              address: data.property?.address,
              area_sqm: data.property?.area
            },
            calculation: {
              purchase_price: data.financial?.purchase_price,
              rental_income: data.financial?.annual_income
            }
          }
        }
      }
    };
  }
};

/**
 * Validiere Dokument gegen Schema
 */
export function validateCrossAppDocument(doc, appId) {
  const errors = [];

  // Check required fields
  if (!doc.id) errors.push('Missing document id');
  if (!doc.name) errors.push('Missing document name');
  if (!doc.sourceApp) errors.push('Missing sourceApp');
  
  // App-specific validation
  const appSchema = CROSS_APP_SCHEMA.payload.data[appId];
  if (!appSchema) {
    errors.push(`Unknown app: ${appId}`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Merge data from multiple sources
 */
export function mergeDocuments(documents) {
  return {
    sources: documents.map(d => ({ app: d.sourceApp, docId: d.id })),
    merged_at: new Date().toISOString(),
    data: documents.reduce((acc, doc) => {
      return {
        ...acc,
        [doc.sourceApp]: doc.payload.data?.[doc.sourceApp]
      };
    }, {})
  };
}

export default {
  CROSS_APP_SCHEMA,
  transformers,
  validateCrossAppDocument,
  mergeDocuments
};