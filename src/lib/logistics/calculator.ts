export interface DeliveryQuote {
  provider: 'Uber' | 'DoorDash' | 'Pickup';
  cost: number;
  etaMinutes: number;
  distanceMiles: number;
}

export interface Coupon {
  code: string;
  discount: number; // Percentage or fixed amount
  description: string;
}

export class LogisticsEngine {
  // Mock calculation based on "distance" (random for now)
  static async getDeliveryQuotes(zipCode: string): Promise<DeliveryQuote[]> {
    const distance = Math.floor(Math.random() * 15) + 1; // 1-15 miles
    
    const uberBase = 5.00;
    const uberPerMile = 1.50;
    
    const dashBase = 3.50;
    const dashPerMile = 1.80;

    return [
      {
        provider: 'Uber',
        cost: parseFloat((uberBase + (distance * uberPerMile)).toFixed(2)),
        etaMinutes: distance * 3 + 5,
        distanceMiles: distance
      },
      {
        provider: 'DoorDash',
        cost: parseFloat((dashBase + (distance * dashPerMile)).toFixed(2)),
        etaMinutes: distance * 4 + 2,
        distanceMiles: distance
      },
      {
        provider: 'Pickup',
        cost: 0,
        etaMinutes: distance * 2, // Driving time
        distanceMiles: distance
      }
    ];
  }

  static async findCoupons(store: string): Promise<Coupon[]> {
    // Mock coupon database
    const coupons: Record<string, Coupon[]> = {
      'bestbuy': [{ code: 'TECHSAVE20', discount: 20, description: '$20 off orders over $100' }],
      'newegg': [{ code: 'EGGHUNT10', discount: 10, description: '10% off components' }],
      'bhphoto': [{ code: 'SHIPFREE', discount: 5, description: '$5 shipping credit' }]
    };

    return coupons[store.toLowerCase()] || [];
  }
}
