'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/hooks/useUser';
import { Agent } from '@/types/database';


interface TrackedAgent {
  agent_id: string;
}

export default function DashboardPage() {
  const { user, isLoading: userLoading, signOut, plan, limits } = useUser();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('market_cap');
  const router = useRouter();
  
  const supabase = createClient();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !supabase) return;
      setIsLoading(true);

      let query = supabase.from('agents').select('*');
      if (platform !== 'all') {
        query = query.eq('platform', platform);
      }
      query = query.order(sort, { ascending: false });

      const { data: agentsData } = await query;
      setAgents(agentsData || []);

      const { data: tracked } = await supabase
        .from('tracked_agents')
        .select('agent_id')
        .eq('user_id', user.id);
      
      setTrackedIds((tracked || []).map((t: TrackedAgent) => t.agent_id));

      setIsLoading(false);
    };

    fetchData();
  }, [user, platform, sort, supabase]);

  const trackAgent = async (agentId: string) => {
    if (!user || !supabase) return;
    if (trackedIds.length >= limits.trackedAgents) {
      alert(`Upgrade to track more than ${limits.trackedAgents} agents`);
      return;
    }

    const { error } = await supabase
      .from('tracked_agents')
      .insert({ user_id: user.id, agent_id: agentId });

    if (!error) {
      setTrackedIds([...trackedIds, agentId]);
    }
  };

  const untrackAgent = async (agentId: string) => {
    if (!user || !supabase) return;

    await supabase
      .from('tracked_agents')
      .delete()
      .eq('user_id', user.id)
      .eq('agent_id', agentId);

    setTrackedIds(trackedIds.filter(id => id !== agentId));
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  const canTrackMore = trackedIds.length < limits.trackedAgents;

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      <nav className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">🔍 AgentLens</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm px-3 py-1 bg-gray-800 rounded-full">{plan}</span>
            {plan === 'FREE' && (
              <Link href="/pricing" className="text-sm text-blue-400 hover:text-blue-300">
                Upgrade
              </Link>
            )}
            <button onClick={signOut} className="text-sm text-gray-400 hover:text-white">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 p-4 bg-gray-800 rounded-xl">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Tracked Agents</span>
            <span>{trackedIds.length} / {limits.trackedAgents === Infinity ? '∞' : limits.trackedAgents}</span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full ${!canTrackMore ? 'bg-orange-500' : 'bg-blue-500'}`}
              style={{ width: `${Math.min(100, (trackedIds.length / limits.trackedAgents) * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex gap-4 mb-6">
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
            <option value="market_cap">Market Cap</option>
            <option value="price_change_24h">24h Change</option>
            <option value="total_revenue">Revenue</option>
          </select>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-64 bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map(agent => (
              <AgentCard
                key={agent.id}
                agent={agent}
                isTracked={trackedIds.includes(agent.id)}
                canTrack={canTrackMore}
                onTrack={() => trackAgent(agent.id)}
                onUntrack={() => untrackAgent(agent.id)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function AgentCard({ agent, isTracked, canTrack, onTrack, onUntrack }: {
  agent: Agent;
  isTracked: boolean;
  canTrack: boolean;
  onTrack: () => void;
  onUntrack: () => void;
}) {
  const priceColor = agent.price_change_24h >= 0 ? 'text-green-400' : 'text-red-400';

  return (
    <div className={`bg-gray-800 rounded-xl border p-4 ${isTracked ? 'border-blue-500' : 'border-gray-700'}`}>
      <div className="flex justify-between mb-3">
        <div>
          <h3 className="font-semibold">{agent.name}</h3>
          <span className="text-sm text-gray-400">${agent.symbol}</span>
        </div>
        <span className={`text-sm font-medium ${priceColor}`}>
          {agent.price_change_24h >= 0 ? '+' : ''}{Number(agent.price_change_24h).toFixed(1)}%
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-gray-700/50 rounded p-2">
          <div className="text-xs text-gray-400">Price</div>
          <div className="font-medium">${Number(agent.price).toFixed(4)}</div>
        </div>
        <div className="bg-gray-700/50 rounded p-2">
          <div className="text-xs text-gray-400">MCap</div>
          <div className="font-medium">${(Number(agent.market_cap) / 1000).toFixed(1)}K</div>
        </div>
        <div className="bg-gray-700/50 rounded p-2">
          <div className="text-xs text-gray-400">Revenue</div>
          <div className="font-medium">${Number(agent.total_revenue).toFixed(0)}</div>
        </div>
        <div className="bg-gray-700/50 rounded p-2">
          <div className="text-xs text-gray-400">Queries</div>
          <div className="font-medium">{(Number(agent.total_queries) / 1000).toFixed(1)}K</div>
        </div>
      </div>

      <button
        onClick={isTracked ? onUntrack : onTrack}
        disabled={!canTrack && !isTracked}
        className={`w-full py-2 rounded-lg text-sm font-medium transition ${
          isTracked 
            ? 'bg-blue-600 hover:bg-blue-500' 
            : canTrack
              ? 'bg-gray-700 hover:bg-gray-600'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isTracked ? '✓ Tracking' : canTrack ? '+ Track' : 'Limit Reached'}
      </button>
    </div>
  );
}
