import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Service role operation for scheduled automation
    const daysUntilExpiry = 7;
    
    // Query all users with expiring subscriptions
    const users = await base44.asServiceRole.entities.User.list();
    
    if (!users || users.length === 0) {
      return Response.json({ 
        success: true, 
        message: 'No users found',
        sent_count: 0 
      });
    }

    let sentCount = 0;

    for (const user of users) {
      try {
        // Check if user has a trial_ends_at or subscription_expires_at date
        const expiryDate = user.trial_ends_at || user.subscription_expires_at;
        
        if (!expiryDate) continue;

        const now = new Date();
        const expiry = new Date(expiryDate);
        const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));

        // Only send if expiring in approximately the target days (within ±1 day window)
        if (daysLeft >= daysUntilExpiry - 1 && daysLeft <= daysUntilExpiry + 1) {
          const isTrial = !!user.trial_ends_at;
          
          const emailData = {
            template_id: isTrial ? 'trial_ending' : 'renewal_reminder',
            email: user.email,
            template_vars: { 
              daysLeft: daysLeft,
              days: daysLeft
            }
          };

          // Send via sendEmailTemplates
          const response = await base44.functions.invoke('sendEmailTemplates', emailData);
          
          if (response.data?.success) {
            sentCount++;
            console.log(`✅ Email sent to ${user.email} (${daysLeft} days left)`);
          }
        }
      } catch (error) {
        console.error(`Failed to send email to ${user.email}:`, error.message);
        // Continue with next user
      }
    }

    return Response.json({
      success: true,
      sent_count: sentCount,
      message: `Sent ${sentCount} reminder emails`
    });
  } catch (error) {
    console.error('Subscription reminder error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});