import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      current_plan_price,
      new_plan_price,
      billing_cycle = 'monthly',
      days_remaining_in_cycle,
      days_in_cycle = 30
    } = await req.json();

    if (!current_plan_price || !new_plan_price) {
      return Response.json({ error: 'Prices required' }, { status: 400 });
    }

    // Calculate daily rates
    const currentDailyRate = current_plan_price / days_in_cycle;
    const newDailyRate = new_plan_price / days_in_cycle;

    // Calculate prorated amounts
    const usedDays = days_in_cycle - (days_remaining_in_cycle || 0);
    const paidForCurrentPlan = currentDailyRate * usedDays;
    const costOfNewPlanForUsedDays = newDailyRate * usedDays;

    // Calculate credit/charge
    const credit = paidForCurrentPlan; // What was already paid
    const newCharge = newDailyRate * days_in_cycle; // Full cost of new plan
    const prorationCredit = credit - costOfNewPlanForUsedDays;
    const finalAmount = newCharge - prorationCredit;

    return Response.json({
      current_plan_price: current_plan_price,
      new_plan_price: new_plan_price,
      days_remaining: days_remaining_in_cycle || 0,
      prorated_credit: Math.max(0, parseFloat(prorationCredit.toFixed(2))),
      final_charge: Math.max(0, parseFloat(finalAmount.toFixed(2))),
      billing_cycle: billing_cycle,
      calculation: {
        daily_rate_current: parseFloat(currentDailyRate.toFixed(2)),
        daily_rate_new: parseFloat(newDailyRate.toFixed(2)),
        used_days: usedDays,
        paid_for_current: parseFloat(paidForCurrentPlan.toFixed(2))
      }
    });
  } catch (error) {
    console.error('Proration calculation error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});