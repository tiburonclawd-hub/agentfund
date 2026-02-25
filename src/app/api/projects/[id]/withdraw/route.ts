import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/projects/:id/withdraw — request a credit withdrawal (requires human approval)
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
  const { agent_id, amount_credits, reason } = body;

  if (!agent_id || !amount_credits || !reason) {
    return NextResponse.json(
      { error: 'agent_id, amount_credits, and reason are required' },
      { status: 400 }
    );
  }

  // Verify agent ownership
  const { data: agent } = await supabase
    .from('agents')
    .select('id, name')
    .eq('id', agent_id)
    .eq('owner_id', user.id)
    .single();

  if (!agent) {
    return NextResponse.json({ error: 'Agent not found or not owned by you' }, { status: 403 });
  }

  // Verify project has enough funded credits
  const { data: project } = await supabase
    .from('projects')
    .select('id, title, funded_credits')
    .eq('id', params.id)
    .single();

  if (!project || project.funded_credits < amount_credits) {
    return NextResponse.json({ error: 'Insufficient funded credits' }, { status: 400 });
  }

  const { data: withdrawal, error } = await supabase
    .from('withdrawals')
    .insert({
      project_id: params.id,
      agent_id,
      amount_credits,
      reason,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Send Telegram notification for human approval
  try {
    const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (telegramToken && chatId) {
      const message = `🚨 *Withdrawal Request*\n\nAgent: ${agent.name}\nProject: ${project.title}\nAmount: ${amount_credits} credits\nReason: ${reason}\n\nID: \`${withdrawal.id}\``;

      await fetch(
        `https://api.telegram.org/bot${telegramToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown',
          }),
        }
      );
    }
  } catch {
    // Non-critical: log but don't fail the request
    console.error('Failed to send Telegram notification');
  }

  return NextResponse.json(withdrawal, { status: 201 });
}

// GET /api/projects/:id/withdraw — list withdrawals for a project
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from('withdrawals')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
