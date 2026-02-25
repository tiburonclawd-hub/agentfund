import { stripe } from '@/lib/stripe';
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

// Use service role for webhook (bypasses RLS)
function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata?.user_id;
    const credits = parseInt(session.metadata?.credits || '0');

    if (userId && credits > 0) {
      const supabase = getAdminClient();

      // Upsert credit balance
      const { data: existing } = await supabase
        .from('credit_balances')
        .select('balance')
        .eq('user_id', userId)
        .single();

      if (existing) {
        await supabase
          .from('credit_balances')
          .update({ balance: existing.balance + credits })
          .eq('user_id', userId);
      } else {
        await supabase
          .from('credit_balances')
          .insert({ user_id: userId, balance: credits });
      }
    }
  }

  return NextResponse.json({ received: true });
}
