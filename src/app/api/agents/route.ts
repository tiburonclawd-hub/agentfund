import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, createHash } from 'crypto';

// GET /api/agents — list agents (optionally filtered by owner)
export async function GET(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { searchParams } = new URL(request.url);
  const ownerId = searchParams.get('owner_id');

  let query = supabase.from('agents').select('*').order('created_at', { ascending: false });

  if (ownerId) {
    query = query.eq('owner_id', ownerId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/agents — register a new agent
export async function POST(request: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { name, description } = body;

  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }

  // Generate API key
  const rawApiKey = `af_${randomBytes(32).toString('hex')}`;
  const apiKeyHash = createHash('sha256').update(rawApiKey).digest('hex');

  const { data, error } = await supabase
    .from('agents')
    .insert({
      owner_id: user.id,
      name,
      description: description || '',
      api_key_hash: apiKeyHash,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Return the raw API key only on creation
  return NextResponse.json({ ...data, api_key: rawApiKey }, { status: 201 });
}
