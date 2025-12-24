import { prisma } from '../prisma';
import { coordinator, AgentName } from './coordinator';
import { LogisticsEngine } from '../logistics/calculator';
import { AgentBrain } from './brain';
import { processAgentPurchase } from '../payment/processor';

export async function attemptAutoBuy(deal: any) {
    // Simple logic to pick an agent
    const agent: AgentName = 'Konnor'; // Default to Konnor for now

    // 1. Try to lock
    const locked = await coordinator.lockDeal(deal.id, agent);
    if (!locked) return;
  
    coordinator.logAction({ 
      agent, 
      action: 'CHAT', 
      details: AgentBrain.speak(agent, 'lock'), 
      timestamp: new Date() 
    });
  
    // 2. Calculate Logistics
    coordinator.logAction({ agent, action: 'LOGISTICS', details: AgentBrain.speak(agent, 'logistics'), timestamp: new Date() });
    const quotes = await LogisticsEngine.getDeliveryQuotes('90210'); // Mock Zip
    const bestDelivery = quotes.sort((a, b) => a.cost - b.cost)[0];
  
    // 3. Find Coupons
    const coupons = await LogisticsEngine.findCoupons(deal.store);
    const bestCoupon = coupons[0];
  
    // 4. Finalize
    let finalCost = deal.price + bestDelivery.cost;
    let discount = 0;
    
    if (bestCoupon) {
      if (bestCoupon.discount < 1) {
         discount = deal.price * bestCoupon.discount;
      } else {
         discount = bestCoupon.discount;
      }
      finalCost -= discount;
    }
  
    await prisma.deal.update({
      where: { id: deal.id },
      data: {
        status: 'PURCHASING',
        deliveryMethod: bestDelivery.provider,
        deliveryCost: bestDelivery.cost,
        distanceMiles: bestDelivery.distanceMiles,
        couponCode: bestCoupon?.code,
        discountAmount: discount,
        finalCost: finalCost
      }
    });
  
    // Execute Payment
    try {
      await processAgentPurchase(deal.id, finalCost, agent);
    } catch (e) {
      console.error(`Payment failed for deal ${deal.id}`, e);
      return; // Don't log success if payment failed
    }
  
    coordinator.logAction({ 
      agent, 
      action: 'PURCHASE', 
      dealId: deal.id, 
      details: AgentBrain.speak(agent, 'purchase', { savings: discount > 0 ? discount.toFixed(2) : null, provider: bestDelivery.provider }), 
      timestamp: new Date() 
    });
}
