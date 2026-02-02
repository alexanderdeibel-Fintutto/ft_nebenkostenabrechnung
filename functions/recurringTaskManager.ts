import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    
    const { action, recurringTaskId } = body;
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (action === 'create') {
      // Neue wiederkehrende Task erstellen
      const result = await base44.asServiceRole.entities.RecurringTask.create({
        org_id: user.id,
        title: body.title,
        description: body.description,
        frequency: body.frequency, // 'daily', 'weekly', 'monthly', 'yearly'
        building_id: body.building_id,
        unit_id: body.unit_id,
        priority: body.priority || 'normal',
        due_day_of_month: body.due_day_of_month, // Für monatliche Tasks
        last_created_date: null,
        is_active: true,
        created_by: user.id
      });
      
      return Response.json({ success: true, data: result });
    }

    if (action === 'execute') {
      // Prüfe fällige wiederkehrende Tasks
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: recurringTasks } = await base44.asServiceRole.entities.RecurringTask.list();
      
      const created = [];

      for (const task of recurringTasks || []) {
        if (!task.is_active) continue;

        let shouldCreate = false;
        const lastCreated = task.last_created_date ? new Date(task.last_created_date) : null;

        // Prüfe Häufigkeit
        if (task.frequency === 'monthly' && task.due_day_of_month) {
          shouldCreate = today.getDate() === task.due_day_of_month &&
            (!lastCreated || lastCreated.getMonth() !== today.getMonth());
        } else if (task.frequency === 'weekly') {
          shouldCreate = !lastCreated || 
            (today - lastCreated) >= 7 * 24 * 60 * 60 * 1000;
        } else if (task.frequency === 'daily') {
          shouldCreate = !lastCreated || 
            (today - lastCreated) >= 24 * 60 * 60 * 1000;
        }

        if (shouldCreate) {
          // Neue Task erstellen
          const newTask = await base44.asServiceRole.entities.Task.create({
            org_id: task.org_id,
            building_id: task.building_id,
            unit_id: task.unit_id,
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: 'open',
            task_type: 'recurring',
            recurring_task_id: task.id,
            created_by: task.created_by
          });

          // Automatisch Conversation erstellen
          await base44.asServiceRole.entities.Conversation.create({
            org_id: task.org_id,
            conversation_type: 'task',
            title: `Aufgabe: ${task.title}`,
            task_id: newTask.id,
            building_id: task.building_id,
            created_by: task.created_by
          });

          // Last created date aktualisieren
          await base44.asServiceRole.entities.RecurringTask.update(task.id, {
            last_created_date: today.toISOString()
          });

          created.push(newTask);
        }
      }

      return Response.json({ success: true, created_count: created.length, created });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Recurring task error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});