export interface Profile {
  id: string;
  email: string;
  plan: 'FREE' | 'PRO' | 'UNLIMITED';
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  name: string;
  symbol: string;
  platform: string;
  description: string;
  price: number;
  price_change_24h: number;
  market_cap: number;
  holders: number;
  volume_24h: number;
  total_queries: number;
  queries_change_24h: number;
  total_revenue: number;
  revenue_change_24h: number;
  avg_rating: number;
  created_at: string;
  updated_at: string;
}

export const PLAN_LIMITS = {
  FREE: { trackedAgents: 5, alertsPerDay: 0, historyDays: 1 },
  PRO: { trackedAgents: 50, alertsPerDay: 10, historyDays: 30 },
  UNLIMITED: { trackedAgents: Infinity, alertsPerDay: Infinity, historyDays: 90 },
} as const;
