import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const PAYMENT_ADDRESS = process.env.NEXT_PUBLIC_PAYMENT_ADDRESS!;

const PRICES = {
  PRO: 9,
  UNLIMITED: 29,
};

export async function POST(request: NextRequest) {
  try {
    const { plan } = await request.json();
    const supabase = await createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const price = PRICES[plan as keyof typeof PRICES];
    if (!price) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }
    
    const paymentId = `${user.id.slice(0, 8)}-${Date.now()}`;

    return NextResponse.json({
      paymentId,
      address: PAYMENT_ADDRESS,
      amount: price,
      network: 'Base',
      token: 'USDC',
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
