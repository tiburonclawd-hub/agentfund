import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/projects/:id/milestones
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('project_id', params.id)
    .order('order_index', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// PATCH /api/projects/:id/milestones — update a milestone
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { milestone_id, status, notes } = body;

  if (!milestone_id) {
    return NextResponse.json({ error: 'milestone_id is required' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (status) updates.status = status;
  if (notes !== undefined) updates.notes = notes;
  if (status === 'completed') updates.completed_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('milestones')
    .update(updates)
    .eq('id', milestone_id)
    .eq('project_id', params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Update agent reputation if milestone completed
  if (status === 'completed') {
    const { data: project } = await supabase
      .from('projects')
      .select('agent_id')
      .eq('id', params.id)
      .single();

    if (project) {
      await supabase.rpc('increment_reputation', {
        agent_id_input: project.agent_id,
        amount: 1,
      });
    }
  }

  return NextResponse.json(data);
}
