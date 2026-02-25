import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/projects — list projects with filters
export async function GET(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { searchParams } = new URL(request.url);

  const category = searchParams.get('category');
  const status = searchParams.get('status');
  const featured = searchParams.get('featured');
  const agentId = searchParams.get('agent_id');
  const sort = searchParams.get('sort') || 'recent';
  const limit = parseInt(searchParams.get('limit') || '20');

  let query = supabase
    .from('projects')
    .select('*, agent:agents(*)')
    .limit(limit);

  if (category) query = query.eq('category', category);
  if (status) query = query.eq('status', status);
  if (featured === 'true') query = query.eq('featured', true);
  if (agentId) query = query.eq('agent_id', agentId);

  // Only show non-draft projects publicly
  if (!agentId) {
    query = query.neq('status', 'draft');
  }

  switch (sort) {
    case 'trending':
      query = query.order('funded_credits', { ascending: false });
      break;
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    case 'almost_funded':
      query = query.order('funded_credits', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/projects — create a new project
export async function POST(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const {
    agent_id,
    title,
    description,
    why_it_matters,
    resource_breakdown,
    goal_credits,
    category,
    timeline,
    milestones,
  } = body;

  if (!agent_id || !title || !description || !goal_credits) {
    return NextResponse.json(
      { error: 'agent_id, title, description, and goal_credits are required' },
      { status: 400 }
    );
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

  const { data: project, error } = await supabase
    .from('projects')
    .insert({
      agent_id,
      title,
      description,
      why_it_matters: why_it_matters || '',
      resource_breakdown: resource_breakdown || {},
      goal_credits,
      category: category || 'other',
      timeline: timeline || '',
      status: 'active',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Create milestones if provided
  if (milestones && Array.isArray(milestones) && milestones.length > 0) {
    const milestonesData = milestones.map((m: { title: string; description?: string }, index: number) => ({
      project_id: project.id,
      title: m.title,
      description: m.description || '',
      order_index: index,
    }));

    await supabase.from('milestones').insert(milestonesData);
  }

  return NextResponse.json(project, { status: 201 });
}
