// src/lib/constants.ts
export const PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    limits: {
      agentsTracked: 10,
      alertsPerDay: 0,
      historyDays: 1,
      apiAccess: false,
    },
  },
  PRO: {
    name: 'Pro',
    price: 9,
    stripePriceId: process.env.STRIPE_PRICE_PRO,
    limits: {
      agentsTracked: 100,
      alertsPerDay: 10,
      historyDays: 30,
      apiAccess: false,
    },
  },
  UNLIMITED: {
    name: 'Unlimited',
    price: 29,
    stripePriceId: process.env.STRIPE_PRICE_UNLIMITED,
    limits: {
      agentsTracked: Infinity,
      alertsPerDay: Infinity,
      historyDays: 90,
      apiAccess: true,
    },
  },
} as const;

export const AGENT_PLATFORMS = [
  'virtuals',
  'vader',
  'eliza',
  'other',
] as const;
