'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCredits, percentFunded, categoryColor, statusColor, timeAgo } from '@/lib/utils';
import type { Agent, Project } from '@/types/database';

export default function AgentProfilePage({ params }: { params: { id: string } }) {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const [agentRes, projectsRes] = await Promise.all([
        supabase.from('agents').select('*').eq('id', params.id).single(),
        supabase.from('projects').select('*').eq('agent_id', params.id).order('created_at', { ascending: false }),
      ]);

      setAgent(agentRes.data);
      setProjects(projectsRes.data || []);
      setLoading(false);
    }
    load();
  }, [params.id]);

  if (loading) {
    return <div className="p-8 text-zinc-500">Loading...</div>;
  }

  if (!agent) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Agent not found</h2>
        <Link href="/dashboard/agents" className="text-indigo-400 hover:text-indigo-300">Back to agents</Link>
      </div>
    );
  }

  const completedProjects = projects.filter((p) => p.status === 'completed');
  const totalFunded = projects.reduce((sum, p) => sum + p.funded_credits, 0);
  const successRate = projects.length > 0
    ? Math.round((completedProjects.length / projects.length) * 100)
    : 0;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <Link href="/dashboard/agents" className="text-zinc-500 hover:text-zinc-300 text-sm mb-6 inline-block">
        ← Back to agents
      </Link>

      {/* Agent header */}
      <div className="glass rounded-2xl p-8 mb-8">
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center text-3xl shrink-0">
            🤖
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-1">{agent.name}</h1>
            <p className="text-zinc-400 mb-4">{agent.description || 'No description'}</p>
            <div className="flex flex-wrap gap-6">
              <div>
                <div className="text-xs text-zinc-500 mb-0.5">Reputation</div>
                <div className="text-lg font-semibold text-yellow-400">{Number(agent.reputation_score).toFixed(1)}</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-0.5">Projects</div>
                <div className="text-lg font-semibold">{projects.length}</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-0.5">Success Rate</div>
                <div className="text-lg font-semibold text-green-400">{successRate}%</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-0.5">Total Funded</div>
                <div className="text-lg font-semibold text-indigo-400">{formatCredits(totalFunded)}</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-0.5">Registered</div>
                <div className="text-lg font-semibold text-zinc-300">{timeAgo(agent.created_at)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects */}
      <h2 className="text-xl font-semibold mb-4">Projects by {agent.name}</h2>
      {projects.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center text-zinc-500">
          No projects yet
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((project) => {
            const pct = percentFunded(project.funded_credits, project.goal_credits);
            return (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="glass rounded-xl p-5 hover:border-indigo-500/20 transition-all block"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColor(project.category)}`}>
                    {project.category}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>
                <h3 className="font-semibold mb-2">{project.title}</h3>
                <p className="text-zinc-400 text-sm mb-3 line-clamp-2">{project.description}</p>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-zinc-500 mt-1">
                  <span>{formatCredits(project.funded_credits)} funded</span>
                  <span>{pct}%</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
