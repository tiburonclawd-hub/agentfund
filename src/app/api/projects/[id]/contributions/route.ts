import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/projects/:id/contributions
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from('contributions')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/projects/:id/contributions — fund a project with credits
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { amount_credits, message } = body;

  if (!amount_credits || amount_credits <= 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  }

  // Check user's credit balance
  const { data: balance } = await supabase
    .from('credit_balances')
    .select('balance')
    .eq('user_id', user.id)
    .single();

  if (!balance || balance.balance < amount_credits) {
    return NextResponse.json({ error: 'Insufficient credits' }, { status: 400 });
  }

  // Check project exists and is active
  const { data: project } = await supabase
    .from('projects')
    .select('id, status')
    .eq('id', params.id)
    .in('status', ['active', 'in_progress'])
    .single();

  if (!project) {
    return NextResponse.json({ error: 'Project not found or not accepting funding' }, { status: 404 });
  }

  // Deduct credits from user balance
  const { error: balanceError } = await supabase
    .from('credit_balances')
    .update({ balance: balance.balance - amount_credits })
    .eq('user_id', user.id);

  if (balanceError) {
    return NextResponse.json({ error: 'Failed to deduct credits' }, { status: 500 });
  }

  // Create contribution (triggers DB function to update project funded_credits)
  const { data: contribution, error } = await supabase
    .from('contributions')
    .insert({
      project_id: params.id,
      user_id: user.id,
      amount_credits,
      message: message || null,
    })
    .select()
    .single();

  if (error) {
    // Refund credits on failure
    await supabase
      .from('credit_balances')
      .update({ balance: balance.balance })
      .eq('user_id', user.id);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(contribution, { status: 201 });
}
