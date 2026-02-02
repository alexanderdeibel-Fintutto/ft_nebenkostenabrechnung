import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { email, type, data } = body;

    if (!email || !type) {
      return Response.json({ error: 'Email and type required' }, { status: 400 });
    }

    let subject = '';
    let body_content = '';

    switch (type) {
      case 'scenario_shared':
        subject = `${data.sharedBy} hat ein Szenario geteilt`;
        body_content = `Hallo!\n\n${data.sharedBy} hat das Szenario "${data.scenarioTitle}" mit dir geteilt.\n\nRendite: ${data.yield}%\n\nSieh dir es an: ${data.link}`;
        break;

      case 'comment_added':
        subject = `Neuer Kommentar zu "${data.scenarioTitle}"`;
        body_content = `${data.authorName} hat kommentiert:\n\n"${data.comment}"\n\nAntworte hier: ${data.link}`;
        break;

      case 'team_member_joined':
        subject = `${data.memberName} ist dem Team beigetreten`;
        body_content = `${data.memberName} (${data.memberEmail}) hat dein Team "${data.teamName}" beigetreten.`;
        break;

      case 'daily_digest':
        subject = '📊 FinTuttO Tages-Zusammenfassung';
        body_content = `Hallo!\n\nDeine tägliche Zusammenfassung:\n- Neue Szenarien: ${data.scenarioCount}\n- Team-Updates: ${data.teamUpdates}\n- Markt-Alerts: ${data.marketAlerts}\n\nAlles im Detail: ${data.link}`;
        break;

      default:
        subject = 'Benachrichtigung von FinTuttO';
        body_content = data.message || 'Du hast eine neue Benachrichtigung';
    }

    await base44.integrations.Core.SendEmail({
      to: email,
      subject,
      body: body_content
    });

    return Response.json({
      success: true,
      message: `Email to ${email} sent`
    });
  } catch (error) {
    console.error('Email send error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});