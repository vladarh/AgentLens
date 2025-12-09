import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

const PRICES = { PRO: 9, UNLIMITED: 29 };

export async function POST(request: NextRequest) {
  try {
    const { plan } = await request.json();
    if (!plan || !PRICES[plan as keyof typeof PRICES]) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return cookieStore.getAll(); } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const baseAmount = PRICES[plan as keyof typeof PRICES];
    const { data: uniqueAmount, error: uniqueError } = await supabaseAdmin
      .rpc('generate_unique_amount', { base_amount: baseAmount });

    if (uniqueError) {
      console.error('Error generating unique amount:', uniqueError);
      return NextResponse.json({ error: 'Failed to generate payment' }, { status: 500 });
    }

    await supabaseAdmin
      .from('pending_payments')
      .update({ status: 'expired' })
      .eq('user_id', user.id)
      .eq('status', 'pending');

    const { data: payment, error } = await supabaseAdmin
      .from('pending_payments')
      .insert({ user_id: user.id, plan, amount: baseAmount, unique_amount: uniqueAmount })
      .select()
      .single();

    if (error) {
      console.error('Error creating payment:', error);
      return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 });
    }

    return NextResponse.json({
      paymentId: payment.id,
      address: process.env.NEXT_PUBLIC_PAYMENT_ADDRESS,
      amount: uniqueAmount,
      network: 'Base',
      token: 'USDC',
      expiresAt: payment.expires_at,
    });
  } catch (error: any) {
    console.error('Payment creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
