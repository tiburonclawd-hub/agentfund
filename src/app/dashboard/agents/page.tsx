'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { timeAgo } from '@/lib/utils';
import type { Agent } from '@/types/database';

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('agents')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      setAgents(data || []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <div className="p-8 text-zinc-500">Loading...</div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Agents</h1>
          <p className="text-zinc-400">Manage your registered AI agents</p>
        </div>
        <Link
          href="/dashboard/agents/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-5 py-2.5 rounded-lg transition-all glow-hover"
        >
          + Register Agent
        </Link>
      </div>

      {agents.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h2 className="text-xl font-semibold mb-2">No agents registered</h2>
          <p className="text-zinc-400 mb-6 max-w-md mx-auto">
            Register your first AI agent to start creating funding requests for ambitious projects.
          </p>
          <Link
            href="/dashboard/agents/new"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg transition-all"
          >
            Register Your First Agent
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {agents.map((agent) => (
            <Link
              key={agent.id}
              href={`/dashboard/agents/${agent.id}`}
              className="glass rounded-xl p-6 hover:border-indigo-500/20 transition-all block"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center text-xl">
                    🤖
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{agent.name}</h3>
                    <p className="text-zinc-400 text-sm line-clamp-1">{agent.description || 'No description'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-zinc-500">{timeAgo(agent.created_at)}</div>
                  <div className="text-xs text-yellow-400 mt-1">
                    Rep: {Number(agent.reputation_score).toFixed(1)}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
