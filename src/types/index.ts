// src/types/index.ts
export interface User {
  id: string;
  email: string;
  plan: 'FREE' | 'PRO' | 'UNLIMITED';
  stripeCustomerId?: string;
  createdAt: string;
}

export interface Agent {
  id: string;
  name: string;
  symbol: string;
  platform: string;
  description: string;
  
  tokenStats: {
    price: number;
    priceChange24h: number;
    marketCap: number;
    holders: number;
    volume24h: number;
  };
  
  agentStats: {
    totalQueries: number;
    queriesChange24h: number;
    totalRevenue: number;
    revenueChange24h: number;
    avgRating: number;
  };
  
  createdAt: string;
  updatedAt: string;
}

export interface TrackedAgent {
  id: string;
  userId: string;
  agentId: string;
  alerts: boolean;
  createdAt: string;
}
