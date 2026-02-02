import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Database optimization strategies
const optimizations = {
  // Archive old scenarios (> 1 year)
  archiveOldScenarios: async (base44) => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const oldScenarios = await base44.asServiceRole.entities.Scenario.filter({
      is_archived: false,
      created_date: { $lt: oneYearAgo.toISOString() }
    });

    for (const scenario of oldScenarios) {
      await base44.asServiceRole.entities.Scenario.update(scenario.id, {
        is_archived: true
      });
    }

    return { archived: oldScenarios.length };
  },

  // Clean up old error logs
  cleanErrorLogs: async (base44) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const oldErrors = await base44.asServiceRole.entities.ErrorLog.filter({
      timestamp: { $lt: thirtyDaysAgo.toISOString() }
    });

    for (const error of oldErrors) {
      await base44.asServiceRole.entities.ErrorLog.delete(error.id);
    }

    return { deleted: oldErrors.length };
  },

  // Remove duplicate calculations
  removeDuplicateCalculations: async (base44) => {
    const calculations = await base44.asServiceRole.entities.UserDocument.filter({
      document_type: 'calculation'
    });

    const seen = new Map();
    const duplicates = [];

    for (const calc of calculations) {
      const key = `${calc.user_id}_${calc.source_app}_${calc.input_data}`;
      if (seen.has(key)) {
        duplicates.push(calc.id);
      } else {
        seen.set(key, calc.id);
      }
    }

    for (const dupId of duplicates) {
      await base44.asServiceRole.entities.UserDocument.delete(dupId);
    }

    return { duplicates_removed: duplicates.length };
  },

  // Optimize storage
  optimizeStorage: async (base44) => {
    const results = {
      archived: await optimizations.archiveOldScenarios(base44),
      cleaned: await optimizations.cleanErrorLogs(base44),
      duplicates: await optimizations.removeDuplicateCalculations(base44)
    };

    return results;
  }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { action } = await req.json();

    if (!optimizations[action]) {
      return Response.json({ error: 'Unknown optimization' }, { status: 400 });
    }

    const result = await optimizations[action](base44);

    return Response.json({ success: true, result });
  } catch (error) {
    console.error('Optimization error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});