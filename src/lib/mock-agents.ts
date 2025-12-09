// src/lib/mock-agents.ts
import { Agent } from '@/types';

export const MOCK_AGENTS: Agent[] = [
  {
    id: '1',
    name: 'Research Bot Alpha',
    symbol: 'RBA',
    platform: 'virtuals',
    description: 'AI agent that analyzes crypto projects and provides research summaries',
    tokenStats: {
      price: 0.043,
      priceChange24h: 15.2,
      marketCap: 43000,
      holders: 89,
      volume24h: 12400,
    },
    agentStats: {
      totalQueries: 12340,
      queriesChange24h: 8.5,
      totalRevenue: 617,
      revenueChange24h: 12.3,
      avgRating: 4.2,
    },
    createdAt: '2024-01-15',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Alpha Scanner Pro',
    symbol: 'ALPHA',
    platform: 'virtuals',
    description: 'Scans social media for early alpha on crypto projects',
    tokenStats: {
      price: 0.12,
      priceChange24h: -3.2,
      marketCap: 120000,
      holders: 234,
      volume24h: 45000,
    },
    agentStats: {
      totalQueries: 56780,
      queriesChange24h: -2.1,
      totalRevenue: 2839,
      revenueChange24h: -5.4,
      avgRating: 4.5,
    },
    createdAt: '2024-01-10',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Trade Signal AI',
    symbol: 'SIGNAL',
    platform: 'vader',
    description: 'Generates trading signals based on technical analysis and sentiment',
    tokenStats: {
      price: 0.078,
      priceChange24h: 45.8,
      marketCap: 78000,
      holders: 156,
      volume24h: 89000,
    },
    agentStats: {
      totalQueries: 34560,
      queriesChange24h: 34.2,
      totalRevenue: 1728,
      revenueChange24h: 42.1,
      avgRating: 4.0,
    },
    createdAt: '2024-01-20',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Thread Writer',
    symbol: 'THREAD',
    platform: 'eliza',
    description: 'Writes viral Twitter threads about crypto topics',
    tokenStats: {
      price: 0.025,
      priceChange24h: 8.9,
      marketCap: 25000,
      holders: 67,
      volume24h: 5600,
    },
    agentStats: {
      totalQueries: 8900,
      queriesChange24h: 12.4,
      totalRevenue: 445,
      revenueChange24h: 15.2,
      avgRating: 4.3,
    },
    createdAt: '2024-01-25',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Yield Optimizer',
    symbol: 'YIELD',
    platform: 'virtuals',
    description: 'Finds best DeFi yields and suggests optimal strategies',
    tokenStats: {
      price: 0.089,
      priceChange24h: -1.2,
      marketCap: 89000,
      holders: 189,
      volume24h: 23000,
    },
    agentStats: {
      totalQueries: 23450,
      queriesChange24h: 5.6,
      totalRevenue: 1172,
      revenueChange24h: 3.2,
      avgRating: 4.6,
    },
    createdAt: '2024-01-12',
    updatedAt: new Date().toISOString(),
  },
];

export function getAgents(): Agent[] {
  // Добавляем небольшую рандомизацию для "живости"
  return MOCK_AGENTS.map(agent => ({
    ...agent,
    tokenStats: {
      ...agent.tokenStats,
      price: agent.tokenStats.price * (0.98 + Math.random() * 0.04),
      priceChange24h: agent.tokenStats.priceChange24h + (Math.random() - 0.5) * 2,
    },
    agentStats: {
      ...agent.agentStats,
      totalQueries: agent.agentStats.totalQueries + Math.floor(Math.random() * 10),
    },
  }));
}

export function getAgentById(id: string): Agent | undefined {
  return MOCK_AGENTS.find(a => a.id === id);
}
