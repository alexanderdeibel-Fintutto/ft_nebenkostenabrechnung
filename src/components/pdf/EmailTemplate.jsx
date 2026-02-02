import React from 'react';

export function OperatingCostEmailTemplate({ tenant, property, result, isRefund, suggestedPrepayment }) {
  const resultAmount = Math.abs(result);

  return (
    <div style={{
      fontFamily: 'Arial, sans-serif',
      maxWidth: '600px',
      margin: '0 auto',
      backgroundColor: '#f9fafb',
      padding: '20px',
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#7c3aed',
        color: '#fff',
        padding: '20px',
        textAlign: 'center',
        borderRadius: '8px 8px 0 0',
      }}>
        <h1 style={{ margin: '0', fontSize: '24px' }}>Nebenkostenabrechnung</h1>
        <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>2025</p>
      </div>

      {/* Body */}
      <div style={{
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '0 0 8px 8px',
      }}>
        <p>Liebe/r {tenant?.first_name},</p>
        
        <p>anbei erhalten Sie Ihre Nebenkostenabrechnung für das Jahr 2025.</p>

        {/* Summary Box */}
        <div style={{
          backgroundColor: isRefund ? '#dcfce7' : '#fed7aa',
          border: `2px solid ${isRefund ? '#22c55e' : '#f97316'}`,
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '20px',
          textAlign: 'center',
        }}>
          <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
            {isRefund ? 'Sie erhalten Guthaben:' : 'Sie zahlen nach:'}
          </p>
          <h2 style={{
            margin: '10px 0 0 0',
            fontSize: '32px',
            color: isRefund ? '#22c55e' : '#f97316',
          }}>
            {resultAmount.toFixed(2)} €
          </h2>
        </div>

        {/* Details */}
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '15px',
          borderRadius: '6px',
          marginBottom: '20px',
        }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Objektdaten:</p>
          <p style={{ margin: '5px 0' }}><strong>Objekt:</strong> {property?.name}</p>
          <p style={{ margin: '5px 0' }}><strong>Mieter:</strong> {tenant?.last_name}, {tenant?.first_name}</p>
          {suggestedPrepayment && (
            <p style={{ margin: '5px 0' }}>
              <strong>Empfohlene neue Vorauszahlung:</strong> {suggestedPrepayment.toFixed(2)} € / Monat
            </p>
          )}
        </div>

        <p style={{ marginBottom: '20px' }}>
          Für Fragen zu Ihrer Abrechnung wenden Sie sich bitte an Ihren Vermieter.
        </p>

        <p>Mit freundlichen Grüßen,<br/>FinTuttO</p>
      </div>

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        fontSize: '12px',
        color: '#999',
        marginTop: '20px',
        paddingTop: '10px',
        borderTop: '1px solid #e5e7eb',
      }}>
        <p style={{ margin: '0' }}>© 2025 FinTuttO. Alle Rechte vorbehalten.</p>
      </div>
    </div>
  );
}

export default OperatingCostEmailTemplate;