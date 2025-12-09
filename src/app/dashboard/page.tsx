// src/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { AgentChat } from '@/components/AgentChat';

interface Stats {
  totalQueries: number;
  totalTokens: number;
  totalCost: string;
  byAgent: Record<string, { queries: number; tokens: number }>;
  recentActivity: Array<{
    agent: string;
    query: string;
    tokens: number;
    time: string;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: userLoading } = useUser();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchStats();
    }
  }, [user, userLoading, router]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading || loading) {
    return <div>Loading...</div>;
  }

  return (
    <main className="min-h-screen bg-gray-900 p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* REAL Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 p-6 rounded-xl">
          <h3 className="text-gray-400 mb-2">Total Queries</h3>
          <p className="text-3xl font-bold">{stats?.totalQueries || 0}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl">
          <h3 className="text-gray-400 mb-2">Tokens Used</h3>
          <p className="text-3xl font-bold">{stats?.totalTokens.toLocaleString() || 0}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl">
          <h3 className="text-gray-400 mb-2">Total Cost</h3>
          <p className="text-3xl font-bold">${stats?.totalCost || '0.00'}</p>
        </div>
      </div>

      {/* AI Chat */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">AI Assistant</h2>
        <AgentChat />
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="bg-gray-800 rounded-xl p-4">
          {stats?.recentActivity.map((activity, i) => (
            <div key={i} className="border-b border-gray-700 py-3 last:border-0">
              <p className="text-sm text-gray-400">{new Date(activity.time).toLocaleString()}</p>
              <p className="text-white">{activity.query}</p>
              <p className="text-xs text-gray-500">{activity.tokens} tokens</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
