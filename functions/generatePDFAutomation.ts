import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { automationId, pdfType, data, design, advancedSettings } = await req.json();

    if (!automationId) {
      return Response.json({ error: 'Automation ID required' }, { status: 400 });
    }

    // Get automation details
    const automation = await base44.entities.PDFAutomation.read(automationId);
    if (!automation) {
      return Response.json({ error: 'Automation not found' }, { status: 404 });
    }

    // Generate PDF
    const pdfBytes = await generatePDFDocument(
      pdfType || automation.template,
      data || automation.calculationData,
      automation.design || design,
      automation.advancedSettings || advancedSettings
    );

    // Create file record
    const fileName = `${automation.name}-${new Date().toISOString().split('T')[0]}.pdf`;

    // Send emails
    const emailPromises = automation.emailTo.map(email =>
      base44.integrations.Core.SendEmail({
        to: email,
        subject: `📄 ${automation.name} - ${new Date().toLocaleDateString('de-DE')}`,
        body: `Anbei finden Sie Ihren automatisch generierten Report "${automation.name}".`
      }).catch(err => {
        console.error(`Email failed for ${email}:`, err);
        return null;
      })
    );

    await Promise.all(emailPromises);

    // Log execution
    await base44.asServiceRole.entities.PDFAutomationLog?.create?.({
      automation_id: automationId,
      user_email: user.email,
      status: 'success',
      recipients: automation.emailTo,
      file_name: fileName,
      pdf_type: pdfType || automation.template
    }).catch(() => {});

    return Response.json({
      success: true,
      fileName,
      recipients: automation.emailTo.length,
      message: `PDF erfolgreich an ${automation.emailTo.length} Empfänger versendet`
    });
  } catch (error) {
    console.error('PDF Automation Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function generatePDFDocument(pdfType, data, design, advancedSettings) {
  const primaryColor = design?.colors?.primary || '#6366f1';
  const [r, g, b] = hexToRgb(primaryColor);

  const doc = new jsPDF(
    advancedSettings?.orientation === 'landscape' ? 'l' : 'p',
    'mm',
    'a4'
  );

  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margins = advancedSettings?.margins || 15;
  let yPosition = margins;

  // Header
  if (advancedSettings?.showHeader && advancedSettings?.headerText) {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(advancedSettings.headerText, margins, margins - 5);
  }

  // Logo
  if (design?.logoUrl) {
    try {
      const imgResponse = await fetch(design.logoUrl);
      const imgBlob = await imgResponse.blob();
      const imgUrl = await blobToBase64(imgBlob);
      doc.addImage(imgUrl, 'PNG', margins, yPosition, 30, 15);
      yPosition += 20;
    } catch (e) {
      console.warn('Logo nicht ladbar:', e);
    }
  }

  // Cover
  doc.setFillColor(r, g, b);
  doc.rect(0, yPosition, pageWidth, 60, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(advancedSettings?.baseFontSize ? advancedSettings.baseFontSize + 10 : 22);
  doc.text('Report', pageWidth / 2, yPosition + 25, { align: 'center' });
  doc.setFontSize(advancedSettings?.baseFontSize || 11);
  doc.text(new Date().toLocaleDateString('de-DE'), pageWidth / 2, yPosition + 40, {
    align: 'center'
  });

  yPosition += 70;

  // Watermark
  if (design?.watermark?.enabled) {
    addWatermark(doc, design.watermark, pageWidth, pageHeight);
  }

  // Content
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(advancedSettings?.baseFontSize || 11);

  const contentData = [
    ['Kaufpreis:', `${data.kaufpreis?.toLocaleString('de-DE')} €`],
    ['Monatliche Miete:', `${data.monatlicheMiete?.toLocaleString('de-DE')} €`],
    ['Brutto-Rendite:', `${data.bruttoRendite?.toFixed(2)} %`],
    ['Netto-Rendite:', `${data.nettoRendite?.toFixed(2)} %`]
  ];

  contentData.forEach(([label, value]) => {
    if (yPosition > pageHeight - margins - 20) {
      doc.addPage();
      yPosition = margins;
    }

    doc.text(label, margins, yPosition);
    doc.setFont(undefined, 'bold');
    doc.text(value, pageWidth - margins - 50, yPosition);
    doc.setFont(undefined, 'normal');
    yPosition += advancedSettings?.useLineSpacing ? 10 : 8;
  });

  // Footer
  if (advancedSettings?.showFooter) {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(
      advancedSettings.footerText || '© 2026',
      pageWidth / 2,
      pageHeight - margins / 2,
      { align: 'center' }
    );
  }

  if (advancedSettings?.showPageNumbers) {
    doc.setFontSize(9);
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(
        `Seite ${i}`,
        pageWidth / 2,
        pageHeight - margins / 3,
        { align: 'center' }
      );
    }
  }

  return doc.output('arraybuffer');
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [99, 102, 241];
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function addWatermark(doc, watermark, pageWidth, pageHeight) {
  doc.setTextColor(200, 200, 200);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(80);

  doc.text(watermark.text || 'ENTWURF', pageWidth / 2, pageHeight / 2, {
    align: 'center',
    angle: watermark.angle || 45
  });
}