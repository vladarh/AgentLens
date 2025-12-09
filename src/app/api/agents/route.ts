// src/app/api/agents/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAgents } from '@/lib/mock-agents';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const platform = searchParams.get('platform');
  const sort = searchParams.get('sort') || 'marketCap';
  const order = searchParams.get('order') || 'desc';

  let agents = getAgents();

  // Filter by platform
  if (platform && platform !== 'all') {
    agents = agents.filter(a => a.platform === platform);
  }

  // Sort
  agents.sort((a, b) => {
    let aVal: number, bVal: number;
    
    switch (sort) {
      case 'price':
        aVal = a.tokenStats.price;
        bVal = b.tokenStats.price;
        break;
      case 'priceChange':
        aVal = a.tokenStats.priceChange24h;
        bVal = b.tokenStats.priceChange24h;
        break;
      case 'marketCap':
        aVal = a.tokenStats.marketCap;
        bVal = b.tokenStats.marketCap;
        break;
      case 'revenue':
        aVal = a.agentStats.totalRevenue;
        bVal = b.agentStats.totalRevenue;
        break;
      case 'queries':
        aVal = a.agentStats.totalQueries;
        bVal = b.agentStats.totalQueries;
        break;
      default:
        aVal = a.tokenStats.marketCap;
        bVal = b.tokenStats.marketCap;
    }

    return order === 'desc' ? bVal - aVal : aVal - bVal;
  });

  return NextResponse.json({ agents });
}
