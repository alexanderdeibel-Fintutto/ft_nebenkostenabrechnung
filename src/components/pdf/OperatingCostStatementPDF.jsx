import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Table, TableCell, TableRow } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.5,
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    borderBottom: '2px solid #7c3aed',
    paddingBottom: 15,
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  companyInfo: {
    textAlign: 'right',
    fontSize: 9,
    color: '#666',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 11,
    color: '#666',
    marginBottom: 20,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: '#f3f4f6',
    padding: 6,
    marginBottom: 8,
    color: '#1f2937',
  },
  table: {
    marginBottom: 15,
  },
  tableHeader: {
    backgroundColor: '#7c3aed',
    color: '#fff',
    fontWeight: 'bold',
    padding: 6,
    fontSize: 9,
  },
  tableRow: {
    display: 'flex',
    flexDirection: 'row',
    borderBottom: '1px solid #e5e7eb',
    padding: 6,
  },
  tableCell: {
    flex: 1,
    padding: 6,
    fontSize: 9,
  },
  footer: {
    marginTop: 30,
    paddingTop: 15,
    borderTop: '1px solid #e5e7eb',
    fontSize: 8,
    color: '#999',
    textAlign: 'center',
  },
  highlight: {
    backgroundColor: '#fef3c7',
    padding: 6,
    marginBottom: 10,
  },
  bold: {
    fontWeight: 'bold',
  },
  right: {
    textAlign: 'right',
  },
});

export function OperatingCostStatementPDF({ statement, property, tenantResult, tenant }) {
  const totalCosts = tenantResult?.total_costs || 0;
  const totalPrepayments = tenantResult?.total_prepayments || 0;
  const result = tenantResult?.result || 0;
  const isRefund = result < 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>FinTuttO</Text>
            <Text style={styles.subtitle}>Nebenkostenabrechnung</Text>
          </View>
          <View style={styles.companyInfo}>
            <Text>Abrechnungsjahr: {statement?.accounting_year}</Text>
            <Text>Vom: {new Date(statement?.period_start).toLocaleDateString('de-DE')}</Text>
            <Text>Bis: {new Date(statement?.period_end).toLocaleDateString('de-DE')}</Text>
          </View>
        </View>

        {/* Tenant Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mieterinformation</Text>
          <View style={styles.tableRow}>
            <View style={{ flex: 2 }}>
              <Text><Text style={styles.bold}>Name:</Text> {tenant?.last_name}, {tenant?.first_name}</Text>
              <Text><Text style={styles.bold}>Einheit:</Text> {property?.name}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text><Text style={styles.bold}>Fläche:</Text> {tenantResult?.sqm || 'N/A'} m²</Text>
              <Text><Text style={styles.bold}>Personen:</Text> {tenantResult?.persons || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Cost Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kostenaufstellung</Text>
          <View style={styles.highlight}>
            <View style={styles.tableRow}>
              <View style={{ flex: 2 }}>
                <Text style={styles.bold}>Gesamtbetriebskosten:</Text>
              </View>
              <View style={{ flex: 1, ...styles.right }}>
                <Text style={styles.bold}>{totalCosts.toFixed(2)} €</Text>
              </View>
            </View>
            <View style={styles.tableRow}>
              <View style={{ flex: 2 }}>
                <Text style={styles.bold}>Gezahlte Vorauszahlungen:</Text>
              </View>
              <View style={{ flex: 1, ...styles.right }}>
                <Text style={styles.bold}>-{totalPrepayments.toFixed(2)} €</Text>
              </View>
            </View>
            <View style={{ ...styles.tableRow, backgroundColor: isRefund ? '#dcfce7' : '#fed7aa' }}>
              <View style={{ flex: 2 }}>
                <Text style={styles.bold}>{isRefund ? 'Guthaben:' : 'Nachzahlung:'}</Text>
              </View>
              <View style={{ flex: 1, ...styles.right }}>
                <Text style={styles.bold}>{Math.abs(result).toFixed(2)} €</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cost Details */}
        {tenantResult?.cost_details && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detaillierte Kostenaufschlüsselung</Text>
            {Object.entries(tenantResult.cost_details).map(([key, value]) => (
              <View key={key} style={styles.tableRow}>
                <View style={{ flex: 2 }}>
                  <Text>{key}</Text>
                </View>
                <View style={{ flex: 1, ...styles.right }}>
                  <Text>{(value || 0).toFixed(2)} €</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Abrechnung erstellt von FinTuttO • {new Date().toLocaleDateString('de-DE')}</Text>
        </View>
      </Page>
    </Document>
  );
}

export default OperatingCostStatementPDF;