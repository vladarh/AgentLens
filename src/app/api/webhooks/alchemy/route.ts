import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const PAYMENT_ADDRESS = process.env.NEXT_PUBLIC_PAYMENT_ADDRESS!.toLowerCase();
const USDC_CONTRACT = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'.toLowerCase();

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function verifySignature(body: string, signature: string): boolean {
  const key = process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
  if (!key) return true;
  const hmac = crypto.createHmac('sha256', key);
  hmac.update(body);
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(hmac.digest('hex')));
  } catch { return false; }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-alchemy-signature') || '';

    if (process.env.NODE_ENV === 'production') {
      if (!verifySignature(body, signature)) {
        console.error('Invalid webhook signature');
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(body);
    console.log('Webhook received:', JSON.stringify(payload, null, 2));

    for (const activity of payload.event?.activity || []) {
      await processActivity(activity);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function processActivity(activity: any) {
  try {
    const toAddress = activity.toAddress?.toLowerCase();
    const rawContract = activity.rawContract?.address?.toLowerCase();

    // Check if transfer is to our payment address
    if (toAddress !== PAYMENT_ADDRESS) {
      console.log('Not to our address, skipping');
      return;
    }

    // Check if it's USDC
    const isUSDC = rawContract === USDC_CONTRACT || activity.asset?.toLowerCase() === 'usdc';
    if (!isUSDC) {
      console.log('Not USDC, skipping. Asset:', activity.asset, 'Contract:', rawContract);
      return;
    }

    const txHash = activity.hash;
    const fromAddress = activity.fromAddress?.toLowerCase();
    const value = parseFloat(activity.value || '0');

    console.log(`Processing USDC transfer: ${value} from ${fromAddress}, tx: ${txHash}`);

    // Check if already processed
    const { data: existing } = await supabaseAdmin
      .from('payments')
      .select('id')
      .eq('tx_hash', txHash)
      .single();

    if (existing) {
      console.log('Transaction already processed');
      return;
    }

    // Find matching pending payment by unique amount
    const { data: pending } = await supabaseAdmin
      .from('pending_payments')
      .select('*')
      .eq('status', 'pending')
      .gte('unique_amount', value - 0.01)
      .lte('unique_amount', value + 0.01)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (!pending?.length) {
      console.log('No matching pending payment for amount:', value);
      // Record unmatched payment for manual review
      await supabaseAdmin.from('payments').insert({
        tx_hash: txHash,
        from_address: fromAddress,
        amount: value,
        plan: 'UNKNOWN',
        status: 'unmatched'
      });
      return;
    }

    const payment = pending[0];
    console.log('Found matching payment:', payment.id);

    // Record confirmed payment
    await supabaseAdmin.from('payments').insert({
      user_id: payment.user_id,
      pending_payment_id: payment.id,
      tx_hash: txHash,
      from_address: fromAddress,
      amount: value,
      plan: payment.plan,
      status: 'confirmed'
    });

    // Mark pending as completed
    await supabaseAdmin
      .from('pending_payments')
      .update({ status: 'completed' })
      .eq('id', payment.id);

    // UPGRADE USER!
    await supabaseAdmin
      .from('profiles')
      .update({ plan: payment.plan })
      .eq('id', payment.user_id);

    console.log(`✅ User ${payment.user_id} upgraded to ${payment.plan}!`);

  } catch (error) {
    console.error('Error processing activity:', error);
  }
}

export async function GET() {
  return NextResponse.json({ status: 'Webhook endpoint active' });
}
