// src/app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Agent } from '@/types';
import { PLANS } from '@/lib/constants';

export default function DashboardPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('marketCap');
  
  // Mock user state (заменить на реальный auth)
  const [user] = useState({
    plan: 'FREE' as const,
    trackedAgents: 3,
  });

  const planLimits = PLANS[user.plan].limits;
  const canTrackMore = user.trackedAgents < planLimits.agentsTracked;

  useEffect(() => {
    fetchAgents();
  }, [platform, sort]);

  const fetchAgents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/agents?platform=${platform}&sort=${sort}`);
      const data = await res.json();
      setAgents(data.agents);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">🔍 AgentTracker</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              Plan: <span className="text-white">{user.plan}</span>
            </span>
            <Link 
              href="/pricing"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition"
            >
              Upgrade
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Usage Bar */}
        <div className="mb-8 p-4 bg-gray-800 rounded-xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">Agents Tracked</span>
            <span className="text-sm">
              {user.trackedAgents} / {planLimits.agentsTracked === Infinity ? '∞' : planLimits.agentsTracked}
            </span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all"
              style={{ 
                width: `${Math.min(100, (user.trackedAgents / (planLimits.agentsTracked || 1)) * 100)}%` 
              }}
            />
          </div>
          {!canTrackMore && (
            <p className="mt-2 text-sm text-orange-400">
              ⚠️ Limit reached. <Link href="/pricing" className="underline">Upgrade</Link> to track more agents.
            </p>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
          >
            <option value="all">All Platforms</option>
            <option value="virtuals">Virtuals</option>
            <option value="vader">Vader</option>
            <option value="eliza">Eliza</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
          >
            <option value="marketCap">Market Cap</option>
            <option value="priceChange">24h Change</option>
            <option value="revenue">Revenue</option>
            <option value="queries">Queries</option>
          </select>
        </div>

        {/* Agent Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map(agent => (
              <AgentCard 
                key={agent.id} 
                agent={agent}
                canTrack={canTrackMore}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function AgentCard({ agent, canTrack }: { agent: Agent; canTrack: boolean }) {
  const priceChangeColor = agent.tokenStats.priceChange24h >= 0 
    ? 'text-green-400' 
    : 'text-red-400';

  const platformColors: Record<string, string> = {
    virtuals: 'bg-purple-500/20 text-purple-400',
    vader: 'bg-blue-500/20 text-blue-400',
    eliza: 'bg-green-500/20 text-green-400',
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 hover:border-gray-600 transition">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold">{agent.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-400">${agent.symbol}</span>
            <span className={`text-xs px-2 py-0.5 rounded ${platformColors[agent.platform] || 'bg-gray-700'}`}>
              {agent.platform}
            </span>
          </div>
        </div>
        <span className={`text-sm font-medium ${priceChangeColor}`}>
          {agent.tokenStats.priceChange24h >= 0 ? '+' : ''}
          {agent.tokenStats.priceChange24h.toFixed(1)}%
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">Price</div>
          <div className="font-medium">${agent.tokenStats.price.toFixed(4)}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">MCap</div>
          <div className="font-medium">
            ${(agent.tokenStats.marketCap / 1000).toFixed(1)}K
          </div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">Revenue</div>
          <div className="font-medium">${agent.agentStats.totalRevenue}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-2">
          <div className="text-xs text-gray-400">Queries</div>
          <div className="font-medium">
            {(agent.agentStats.totalQueries / 1000).toFixed(1)}K
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          disabled={!canTrack}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            canTrack 
              ? 'bg-blue-600 hover:bg-blue-500' 
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          {canTrack ? '+ Track' : 'Limit Reached'}
        </button>
        <button className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition">
          🔔
        </button>
      </div>
    </div>
  );
}
