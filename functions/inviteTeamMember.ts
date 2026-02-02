import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { teamId, email, role = 'member' } = body;

    if (!teamId || !email) {
      return Response.json({ error: 'Team ID and email required' }, { status: 400 });
    }

    // Get team
    const team = await base44.entities.Team.filter({ id: teamId });
    if (!team.length) {
      return Response.json({ error: 'Team not found' }, { status: 404 });
    }

    const teamData = team[0];

    // Check if user is owner or admin
    const userRole = teamData.members.find(m => m.email === user.email)?.role;
    if (!['owner', 'admin'].includes(userRole)) {
      return Response.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Add member
    const updatedMembers = [
      ...teamData.members,
      {
        email,
        role,
        joined_date: new Date().toISOString()
      }
    ];

    await base44.entities.Team.update(teamId, { members: updatedMembers });

    // Send invitation email
    await base44.integrations.Core.SendEmail({
      to: email,
      subject: `Du bist eingeladen! ${teamData.name}`,
      body: `Hallo!\n\n${user.full_name} hat dich zu "${teamData.name}" eingeladen.\n\nRolle: ${role}\n\nBist du bereit? Komm zur App!`
    });

    return Response.json({
      success: true,
      message: `${email} zum Team eingeladen`,
      teamMembers: updatedMembers.length
    });
  } catch (error) {
    console.error('Invite error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});