// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

const YOU_API_KEY = process.env.YOU_API_KEY!;
const COST_PER_REQUEST = 0.01; // Примерная стоимость

export async function POST(request: NextRequest) {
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

    const { message, history = [], agentId = null } = await request.json();

    // Build context for You.com
    const systemPrompt = `You are AgentLens AI - expert on AI agents, crypto, DeFi, Web3.`;
    
    const contextMessages = history.slice(-6).map((m: any) => 
      `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`
    ).join('\n');

    const fullInput = contextMessages 
      ? `${systemPrompt}\n\nConversation:\n${contextMessages}\n\nUser: ${message}`
      : `${systemPrompt}\n\nUser: ${message}`;

    // Call You.com Advanced Agent API (NON-STREAMING для простоты)
    const response = await fetch('https://api.you.com/v1/agents/runs', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${YOU_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        agent: 'advanced',
        input: fullInput,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('You.com API error:', response.status, errorText);
      return NextResponse.json({ error: 'AI request failed' }, { status: 500 });
    }

    const data = await response.json();
    
    // Extract answer from You.com response
    // Based on docs: { output: [{ type: "message.answer", text: "..." }] }
    let text = '';
    if (data.output && Array.isArray(data.output)) {
      for (const item of data.output) {
        if (item.type === 'message.answer' && item.text) {
          text = item.text;
          break;
        }
      }
    }

    // Clean response (remove search results tags if any)
    text = text.replace(/<web>[\s\S]*?<\/web>/gi, '').trim();

    // Estimate tokens (rough: 4 chars = 1 token)
    const tokensUsed = Math.ceil((fullInput.length + text.length) / 4);

    // SAVE TO DATABASE
    await supabase.from('agent_usage').insert({
      user_id: user.id,
      agent_name: agentId || 'chat',
      input: message,
      output: text,
      tokens_used: tokensUsed,
      cost_usd: COST_PER_REQUEST,
      model: 'you-advanced',
    });

    return NextResponse.json({
      response: text,
      tokensUsed,
      costUsd: COST_PER_REQUEST,
    });

  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
