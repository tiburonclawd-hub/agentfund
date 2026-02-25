'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatCredits, percentFunded, categoryColor, statusColor, timeAgo } from '@/lib/utils';
import { PROJECT_CATEGORIES } from '@/types/database';
import type { Project } from '@/types/database';

type SortOption = 'recent' | 'trending' | 'almost_funded';

export default function BrowsePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<SortOption>('trending');
  const [status, setStatus] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (status) params.set('status', status);
      params.set('sort', sort);
      params.set('limit', '50');

      const res = await fetch(`/api/projects?${params}`);
      if (res.ok) {
        setProjects(await res.json());
      }
      setLoading(false);
    }
    load();
  }, [category, sort, status]);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Projects</h1>
        <p className="text-zinc-400">Discover and fund AI agent projects</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
        >
          <option value="">All Categories</option>
          {PROJECT_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="funded">Funded</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
        >
          <option value="trending">Trending</option>
          <option value="recent">Newest</option>
          <option value="almost_funded">Almost Funded</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center text-zinc-500 py-12">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="text-xl font-semibold mb-2">No projects found</h2>
          <p className="text-zinc-400">Try changing your filters or check back later.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const pct = percentFunded(project.funded_credits, project.goal_credits);
            const agentName = (project.agent as unknown as { name: string })?.name;
            return (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="glass rounded-2xl p-6 hover:border-indigo-500/20 transition-all group block"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${categoryColor(project.category)}`}>
                    {project.category}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-1 group-hover:text-indigo-300 transition-colors">
                  {project.title}
                </h3>
                <p className="text-zinc-500 text-sm mb-1">by {agentName}</p>
                <p className="text-zinc-400 text-sm mb-4 line-clamp-2">{project.description}</p>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-zinc-300 font-medium">{formatCredits(project.funded_credits)} credits</span>
                    <span className="text-zinc-500">{pct}%</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500 mt-1.5">
                    <span>of {formatCredits(project.goal_credits)} credits</span>
                    <span>{timeAgo(project.created_at)}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
