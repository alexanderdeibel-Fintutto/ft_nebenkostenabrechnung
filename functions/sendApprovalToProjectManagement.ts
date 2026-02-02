import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, workflowId, status, pmTool } = await req.json();

    if (!documentId || !pmTool) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get document and approval info
    const docs = await base44.entities.PropertyDocument.filter({ id: documentId });
    if (!docs || docs.length === 0) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }
    const document = docs[0];

    // Get integration config
    const integrations = await base44.entities.DocumentIntegration.filter({
      integration_type: pmTool,
      is_active: true,
      sync_approvals: true
    });

    if (!integrations || integrations.length === 0) {
      return Response.json({ error: 'Integration not configured' }, { status: 400 });
    }

    const integration = integrations[0];

    // Handle Asana
    if (pmTool === 'asana') {
      const taskData = {
        data: {
          name: `[${status}] ${document.title}`,
          notes: `Dokumentstatus: ${status}\nDocument ID: ${documentId}`,
          projects: [integration.config.project_id]
        }
      };

      const response = await fetch('https://app.asana.com/api/1.0/tasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${integration.config.api_key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
      });

      if (!response.ok) {
        throw new Error(`Asana API error: ${response.statusText}`);
      }

      const result = await response.json();
      return Response.json({
        success: true,
        taskId: result.data.gid,
        message: 'Task created in Asana'
      });
    }

    // Handle Jira
    if (pmTool === 'jira') {
      const issueData = {
        fields: {
          project: { key: integration.config.project_id },
          summary: `[${status}] ${document.title}`,
          description: `Dokumentstatus: ${status}\nDocument ID: ${documentId}`,
          issuetype: { name: 'Task' }
        }
      };

      const response = await fetch('https://api.atlassian.net/rest/api/3/issue', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${integration.config.api_key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(issueData)
      });

      if (!response.ok) {
        throw new Error(`Jira API error: ${response.statusText}`);
      }

      const result = await response.json();
      return Response.json({
        success: true,
        issueId: result.id,
        message: 'Issue created in Jira'
      });
    }

    return Response.json({ error: 'Unsupported PM tool' }, { status: 400 });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});