import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Service role to access all users
    const users = await base44.asServiceRole.entities.User.list();
    
    const now = new Date();
    const reminderDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    const dayAfter = new Date(reminderDate.getTime() + 24 * 60 * 60 * 1000);
    
    let successCount = 0;
    let errorCount = 0;
    const errors = [];
    
    for (const user of users) {
      try {
        // Skip if user doesn't have email
        if (!user.email) continue;
        
        // Check if user has a trial period that ends in ~7 days
        // This assumes trial_end_date field exists on User entity
        if (user.trial_end_date) {
          const trialEnd = new Date(user.trial_end_date);
          
          // If trial ends within the 7-day window
          if (trialEnd >= reminderDate && trialEnd < dayAfter) {
            const daysLeft = Math.ceil((trialEnd - now) / (24 * 60 * 60 * 1000));
            
            await base44.integrations.Core.SendEmail({
              to: user.email,
              subject: '⏰ Deine 14-Tage Trial endet bald',
              body: `Hallo ${user.full_name || 'Nutzer'},\n\nDeine kostenlose 14-Tage Trial endet in ${daysLeft} Tagen. Upgrade zu Premium für €29,99/Monat um alle Features zu behalten.\n\nViel Erfolg,\nFinTuttO Team`,
              from_name: 'NK-Abrechnung'
            });
            
            successCount++;
          }
        }
      } catch (error) {
        errorCount++;
        errors.push({
          email: user.email,
          error: error.message
        });
      }
    }
    
    return Response.json({
      success: true,
      sent: successCount,
      failed: errorCount,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Subscription renewal reminder error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});