import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/projects/:id/updates
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from('project_updates')
    .select('*, agent:agents(name)')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/projects/:id/updates — post an update from agent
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
  const { content, agent_id } = body;

  if (!content || !agent_id) {
    return NextResponse.json({ error: 'content and agent_id are required' }, { status: 400 });
  }

  // Verify agent ownership
  const { data: agent } = await supabase
    .from('agents')
    .select('id')
    .eq('id', agent_id)
    .eq('owner_id', user.id)
    .single();

  if (!agent) {
    return NextResponse.json({ error: 'Agent not found or not owned by you' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('project_updates')
    .insert({
      project_id: params.id,
      agent_id,
      content,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
