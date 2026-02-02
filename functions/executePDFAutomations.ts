import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active automations
    const automations = await base44.asServiceRole.entities.PDFAutomation.filter({
      enabled: true
    });

    let processed = 0;
    let errors = 0;

    for (const automation of automations) {
      try {
        const now = new Date();
        const nextRun = new Date(automation.nextRun);

        // Check if it's time to run
        if (nextRun <= now) {
          // Execute automation
          const result = await base44.asServiceRole.functions.invoke('generatePDFAutomation', {
            automationId: automation.id,
            pdfType: automation.template,
            data: automation.calculationData,
            design: automation.design,
            advancedSettings: automation.advancedSettings
          });

          // Update automation
          await base44.asServiceRole.entities.PDFAutomation.update(automation.id, {
            lastRun: new Date().toISOString(),
            nextRun: calculateNextRun(automation).toISOString(),
            executionCount: (automation.executionCount || 0) + 1,
            status: 'active'
          });

          processed++;
        }
      } catch (error) {
        console.error(`Error executing automation ${automation.id}:`, error);
        
        // Log error
        await base44.asServiceRole.entities.PDFAutomation.update(automation.id, {
          status: 'error',
          lastError: error.message
        });

        errors++;
      }
    }

    return Response.json({
      success: true,
      processed,
      errors,
      total: automations.length
    });
  } catch (error) {
    console.error('PDF Automations Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function calculateNextRun(automation) {
  const now = new Date();
  let nextRun = new Date(now);

  if (automation.triggerType === 'daily') {
    const [hours, mins] = automation.time.split(':');
    nextRun.setHours(parseInt(hours), parseInt(mins), 0);
    if (nextRun <= now) nextRun.setDate(nextRun.getDate() + 1);
  } else if (automation.triggerType === 'weekly') {
    nextRun.setDate(nextRun.getDate() + ((automation.dayOfWeek + 7 - nextRun.getDay()) % 7));
    const [hours, mins] = automation.time.split(':');
    nextRun.setHours(parseInt(hours), parseInt(mins), 0);
  } else if (automation.triggerType === 'monthly') {
    nextRun.setDate(automation.dayOfMonth);
    const [hours, mins] = automation.time.split(':');
    nextRun.setHours(parseInt(hours), parseInt(mins), 0);
    if (nextRun <= now) nextRun.setMonth(nextRun.getMonth() + 1);
  }

  return nextRun;
}