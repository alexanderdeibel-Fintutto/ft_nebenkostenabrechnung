import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Compares two document versions and generates a detailed diff
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, versionFromId, versionToId } = await req.json();

    if (!documentId || !versionFromId || !versionToId) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Get both versions
    const versions = await base44.asServiceRole.entities.DocumentVersion.filter({
      document_id: documentId,
      id: { $in: [versionFromId, versionToId] }
    });

    const versionFrom = versions?.find(v => v.id === versionFromId);
    const versionTo = versions?.find(v => v.id === versionToId);

    if (!versionFrom || !versionTo) {
      return Response.json({ error: 'One or both versions not found' }, { status: 404 });
    }

    const startTime = Date.now();

    // Generate diff
    const contentChanges = compareContent(versionFrom, versionTo);
    const metadataChanges = compareMetadata(versionFrom, versionTo);

    const totalChanges = contentChanges.length + (Object.keys(metadataChanges).length > 0 ? 1 : 0);
    const additions = contentChanges.filter(c => c.change_type === 'added').length;
    const deletions = contentChanges.filter(c => c.change_type === 'removed').length;
    const modifications = contentChanges.filter(c => c.change_type === 'modified').length;

    // Determine impact
    let changeImpact = 'minor';
    if (totalChanges > 10) changeImpact = 'major';
    else if (totalChanges > 5) changeImpact = 'moderate';

    // Generate AI analysis if significant changes
    let aiAnalysis = null;
    if (totalChanges > 3) {
      const analysisPrompt = `Analyze these document changes and provide a brief 1-2 sentence summary:
        Total changes: ${totalChanges}
        Added: ${additions}, Deleted: ${deletions}, Modified: ${modifications}
        Key changes: ${contentChanges.slice(0, 3).map(c => c.field_name).join(', ')}`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: analysisPrompt
      });

      aiAnalysis = aiResponse || 'Changes detected and analyzed';
    }

    // Calculate time between versions
    const timeFrom = new Date(versionFrom.created_date);
    const timeTo = new Date(versionTo.created_date);
    const timeBetweenMinutes = Math.round((Math.abs(timeTo - timeFrom) / (1000 * 60)));

    // Calculate significance
    const significanceScore = Math.min(1, totalChanges / 20);

    // Create diff record
    const diff = await base44.asServiceRole.entities.DocumentVersionDiff.create({
      document_id: documentId,
      version_from_id: versionFromId,
      version_to_id: versionToId,
      comparison_type: 'side_by_side',
      changes_summary: {
        total_changes: totalChanges,
        additions,
        deletions,
        modifications,
        metadata_changes: Object.keys(metadataChanges).length
      },
      content_changes: contentChanges,
      metadata_changes: metadataChanges,
      author_from: versionFrom.created_by,
      author_to: versionTo.created_by,
      created_at_from: versionFrom.created_date,
      created_at_to: versionTo.created_date,
      time_between_versions_minutes: timeBetweenMinutes,
      significance_score: significanceScore,
      change_impact: changeImpact,
      ai_analysis: aiAnalysis,
      comparison_generated_at: new Date().toISOString()
    });

    // Log comparison
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: documentId,
      activity_type: 'accessed',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: `Versionsvergleich durchgeführt (${versionFromId} → ${versionToId})`,
      metadata: {
        total_changes: totalChanges,
        change_impact: changeImpact
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      diff: diff,
      processingTime: Date.now() - startTime
    });
  } catch (error) {
    console.error('Version comparison error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function compareContent(versionFrom, versionTo) {
  const changes = [];

  // Compare basic fields
  const fieldsToCompare = ['name', 'document_type', 'notes', 'date'];

  fieldsToCompare.forEach(field => {
    const oldValue = versionFrom[field];
    const newValue = versionTo[field];

    if (oldValue !== newValue) {
      const changeType = !oldValue ? 'added' : !newValue ? 'removed' : 'modified';
      changes.push({
        change_type: changeType,
        field_name: field.charAt(0).toUpperCase() + field.slice(1),
        old_value: oldValue || '',
        new_value: newValue || '',
        similarity_score: calculateSimilarity(oldValue || '', newValue || '')
      });
    }
  });

  // Compare tags
  const oldTags = versionFrom.tags || [];
  const newTags = versionTo.tags || [];

  oldTags.forEach(tag => {
    if (!newTags.includes(tag)) {
      changes.push({
        change_type: 'removed',
        field_name: 'Tags',
        old_value: tag,
        new_value: '',
        similarity_score: 0
      });
    }
  });

  newTags.forEach(tag => {
    if (!oldTags.includes(tag)) {
      changes.push({
        change_type: 'added',
        field_name: 'Tags',
        old_value: '',
        new_value: tag,
        similarity_score: 0
      });
    }
  });

  return changes;
}

function compareMetadata(versionFrom, versionTo) {
  const changes = {};

  // Compare tags separately
  const oldTags = versionFrom.tags || [];
  const newTags = versionTo.tags || [];
  const addedTags = newTags.filter(t => !oldTags.includes(t));
  const removedTags = oldTags.filter(t => !newTags.includes(t));

  if (addedTags.length > 0 || removedTags.length > 0) {
    changes.tags = {
      added: addedTags,
      removed: removedTags
    };
  }

  // Compare document type
  if (versionFrom.document_type !== versionTo.document_type) {
    changes.category_changed = true;
    changes.old_category = versionFrom.document_type;
    changes.new_category = versionTo.document_type;
  }

  return changes;
}

function calculateSimilarity(str1, str2) {
  if (str1 === str2) return 1;
  if (!str1 || !str2) return 0;

  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1;

  const editDistance = getEditDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function getEditDistance(s1, s2) {
  const costs = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
}