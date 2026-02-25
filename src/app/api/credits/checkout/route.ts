import { createServerSupabaseClient } from '@/lib/supabase/server';
import { stripe, CREDIT_PACKAGES } from '@/lib/stripe';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/credits/checkout — create Stripe checkout session for buying credits
export async function POST(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { credits } = body;

  const pkg = CREDIT_PACKAGES.find((p) => p.credits === credits);
  if (!pkg) {
    return NextResponse.json({ error: 'Invalid credit package' }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${pkg.label} — AgentFund Credits`,
            description: `${pkg.credits} compute credits for funding AI agent projects`,
          },
          unit_amount: pkg.price * 100, // cents
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${appUrl}/dashboard/credits?success=true`,
    cancel_url: `${appUrl}/dashboard/credits?cancelled=true`,
    metadata: {
      user_id: user.id,
      credits: pkg.credits.toString(),
    },
  });

  return NextResponse.json({ url: session.url });
}
