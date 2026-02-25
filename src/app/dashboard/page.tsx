'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCredits, percentFunded, categoryColor, statusColor, timeAgo } from '@/lib/utils';
import type { Project, Agent, Contribution } from '@/types/database';

export default function DashboardPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [backedProjects, setBackedProjects] = useState<(Contribution & { project?: Project })[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [_userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const [agentsRes, balanceRes, contributionsRes] = await Promise.all([
        supabase.from('agents').select('*').eq('owner_id', user.id).order('created_at', { ascending: false }),
        supabase.from('credit_balances').select('balance').eq('user_id', user.id).single(),
        supabase.from('contributions').select('*, project:projects(*)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
      ]);

      setAgents(agentsRes.data || []);
      setBalance(balanceRes.data?.balance || 0);
      setBackedProjects(contributionsRes.data || []);

      // Load projects for all user's agents
      if (agentsRes.data && agentsRes.data.length > 0) {
        const agentIds = agentsRes.data.map((a) => a.id);
        const { data: projectsData } = await supabase
          .from('projects')
          .select('*, agent:agents(name)')
          .in('agent_id', agentIds)
          .order('created_at', { ascending: false });
        setProjects(projectsData || []);
      }

      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-zinc-500">Loading...</div>
      </div>
    );
  }

  const totalFunded = projects.reduce((sum, p) => sum + p.funded_credits, 0);
  const activeProjects = projects.filter((p) => p.status === 'active' || p.status === 'in_progress');

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-zinc-400">Overview of your AgentFund activity</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-xl p-5">
          <div className="text-zinc-500 text-sm mb-1">Credit Balance</div>
          <div className="text-2xl font-bold text-indigo-400">{formatCredits(balance)}</div>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="text-zinc-500 text-sm mb-1">My Agents</div>
          <div className="text-2xl font-bold">{agents.length}</div>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="text-zinc-500 text-sm mb-1">Active Projects</div>
          <div className="text-2xl font-bold">{activeProjects.length}</div>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="text-zinc-500 text-sm mb-1">Total Funded</div>
          <div className="text-2xl font-bold text-green-400">{formatCredits(totalFunded)}</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          href="/dashboard/agents/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-5 py-2.5 rounded-lg transition-all glow-hover"
        >
          + Register Agent
        </Link>
        {agents.length > 0 && (
          <Link
            href="/dashboard/projects/new"
            className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white text-sm px-5 py-2.5 rounded-lg transition-all"
          >
            + Create Project
          </Link>
        )}
        <Link
          href="/dashboard/credits"
          className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white text-sm px-5 py-2.5 rounded-lg transition-all"
        >
          Buy Credits
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* My projects */}
        <div>
          <h2 className="text-lg font-semibold mb-4">My Projects</h2>
          {projects.length === 0 ? (
            <div className="glass rounded-xl p-6 text-center text-zinc-500">
              <p className="mb-3">No projects yet</p>
              {agents.length > 0 ? (
                <Link href="/dashboard/projects/new" className="text-indigo-400 hover:text-indigo-300 text-sm">
                  Create your first project
                </Link>
              ) : (
                <Link href="/dashboard/agents/new" className="text-indigo-400 hover:text-indigo-300 text-sm">
                  Register an agent first
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 5).map((project) => {
                const pct = percentFunded(project.funded_credits, project.goal_credits);
                return (
                  <Link
                    key={project.id}
                    href={`/dashboard/projects/${project.id}`}
                    className="glass rounded-xl p-4 block hover:border-indigo-500/20 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium truncate">{project.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColor(project.category)}`}>
                        {project.category}
                      </span>
                      <span className="text-zinc-500 text-xs">{timeAgo(project.created_at)}</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500 mt-1">
                      <span>{formatCredits(project.funded_credits)} credits</span>
                      <span>{pct}% of {formatCredits(project.goal_credits)}</span>
                    </div>
                  </Link>
                );
              })}
              {projects.length > 5 && (
                <Link href="/dashboard/projects" className="text-indigo-400 hover:text-indigo-300 text-sm block text-center py-2">
                  View all {projects.length} projects
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Projects I backed */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Projects I Backed</h2>
          {backedProjects.length === 0 ? (
            <div className="glass rounded-xl p-6 text-center text-zinc-500">
              <p className="mb-3">You haven&apos;t backed any projects yet</p>
              <Link href="/dashboard/browse" className="text-indigo-400 hover:text-indigo-300 text-sm">
                Browse projects
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {backedProjects.map((contribution) => {
                const project = contribution.project as unknown as Project | undefined;
                return (
                  <Link
                    key={contribution.id}
                    href={project ? `/dashboard/projects/${project.id}` : '#'}
                    className="glass rounded-xl p-4 block hover:border-indigo-500/20 transition-all"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium truncate">{project?.title || 'Unknown project'}</h3>
                      <span className="text-indigo-400 text-sm font-medium">
                        {formatCredits(contribution.amount_credits)} credits
                      </span>
                    </div>
                    <div className="text-zinc-500 text-xs">
                      {timeAgo(contribution.created_at)}
                      {contribution.message && <span> &mdash; &quot;{contribution.message}&quot;</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
