import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return cookieStore.getAll(); } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get this month's usage
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data: usage } = await supabase
      .from('agent_usage')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', startOfMonth.toISOString())
      .order('created_at', { ascending: false });

    // Calculate totals
    const totalQueries = usage?.length || 0;
    const totalTokens = usage?.reduce((sum, u) => sum + (u.tokens_used || 0), 0) || 0;
    const totalCost = usage?.reduce((sum, u) => sum + parseFloat(u.cost_usd || 0), 0) || 0;

    // Group by agent
    const byAgent: Record<string, { queries: number; tokens: number }> = {};
    usage?.forEach(u => {
      if (!byAgent[u.agent_name]) {
        byAgent[u.agent_name] = { queries: 0, tokens: 0 };
      }
      byAgent[u.agent_name].queries += 1;
      byAgent[u.agent_name].tokens += u.tokens_used || 0;
    });

    // Recent activity
    const recentActivity = usage?.slice(0, 10).map(u => ({
      agent: u.agent_name,
      query: u.input?.substring(0, 100),
      tokens: u.tokens_used,
      time: u.created_at,
    })) || [];

    return NextResponse.json({
      totalQueries,
      totalTokens,
      totalCost: totalCost.toFixed(4),
      byAgent,
      recentActivity,
    });

  } catch (error: any) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
