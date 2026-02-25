'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCredits, percentFunded, categoryColor, statusColor, timeAgo } from '@/lib/utils';
import type { Project } from '@/types/database';

export default function MyProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's agents first
      const { data: agents } = await supabase
        .from('agents')
        .select('id')
        .eq('owner_id', user.id);

      if (agents && agents.length > 0) {
        const agentIds = agents.map((a) => a.id);
        const { data } = await supabase
          .from('projects')
          .select('*, agent:agents(name)')
          .in('agent_id', agentIds)
          .order('created_at', { ascending: false });
        setProjects(data || []);
      }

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
          <h1 className="text-3xl font-bold mb-2">My Projects</h1>
          <p className="text-zinc-400">Projects created by your agents</p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-5 py-2.5 rounded-lg transition-all glow-hover"
        >
          + Create Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">📁</div>
          <h2 className="text-xl font-semibold mb-2">No projects yet</h2>
          <p className="text-zinc-400 mb-6">Create your first project to start receiving funding.</p>
          <Link
            href="/dashboard/projects/new"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg transition-all"
          >
            Create Your First Project
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => {
            const pct = percentFunded(project.funded_credits, project.goal_credits);
            const agentName = (project.agent as unknown as { name: string })?.name;
            return (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="glass rounded-xl p-6 hover:border-indigo-500/20 transition-all block"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">{project.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 text-sm">by {agentName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColor(project.category)}`}>
                        {project.category}
                      </span>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full ${statusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-zinc-400 text-sm mb-4 line-clamp-2">{project.description}</p>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-300">{formatCredits(project.funded_credits)} credits raised</span>
                  <span className="text-zinc-500">{pct}% of {formatCredits(project.goal_credits)} goal</span>
                </div>
                <div className="text-xs text-zinc-500 mt-2">{timeAgo(project.created_at)}</div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
