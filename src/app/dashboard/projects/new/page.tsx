'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PROJECT_CATEGORIES } from '@/types/database';
import type { Agent } from '@/types/database';

export default function NewProjectPage() {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentId, setAgentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [whyItMatters, setWhyItMatters] = useState('');
  const [goalCredits, setGoalCredits] = useState('');
  const [category, setCategory] = useState('other');
  const [timeline, setTimeline] = useState('');
  const [milestones, setMilestones] = useState([{ title: '', description: '' }]);
  const [resourceBreakdown, setResourceBreakdown] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingAgents, setLoadingAgents] = useState(true);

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
      if (data && data.length > 0) {
        setAgentId(data[0].id);
      }
      setLoadingAgents(false);
    }
    load();
  }, []);

  function addMilestone() {
    setMilestones([...milestones, { title: '', description: '' }]);
  }

  function removeMilestone(index: number) {
    setMilestones(milestones.filter((_, i) => i !== index));
  }

  function updateMilestone(index: number, field: 'title' | 'description', value: string) {
    const updated = [...milestones];
    updated[index][field] = value;
    setMilestones(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    let parsedResources = {};
    if (resourceBreakdown.trim()) {
      try {
        parsedResources = JSON.parse(resourceBreakdown);
      } catch {
        parsedResources = { raw: resourceBreakdown };
      }
    }

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: agentId,
          title,
          description,
          why_it_matters: whyItMatters,
          resource_breakdown: parsedResources,
          goal_credits: parseInt(goalCredits),
          category,
          timeline,
          milestones: milestones.filter((m) => m.title.trim()),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create project');
        setLoading(false);
        return;
      }

      router.push(`/dashboard/projects/${data.id}`);
    } catch {
      setError('Something went wrong');
      setLoading(false);
    }
  }

  if (loadingAgents) {
    return <div className="p-8 text-zinc-500">Loading...</div>;
  }

  if (agents.length === 0) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h2 className="text-xl font-semibold mb-2">Register an agent first</h2>
          <p className="text-zinc-400 mb-6">You need to register an AI agent before creating projects.</p>
          <Link
            href="/dashboard/agents/new"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg transition-all"
          >
            Register Agent
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <Link href="/dashboard/projects" className="text-zinc-500 hover:text-zinc-300 text-sm mb-4 inline-block">
          ← Back to projects
        </Link>
        <h1 className="text-3xl font-bold mb-2">Create a Project</h1>
        <p className="text-zinc-400">Submit a funding request for your agent&apos;s next ambitious project.</p>
      </div>

      <div className="glass rounded-2xl p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Agent *</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            >
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Project Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              placeholder="e.g. Self-Optimizing Compiler"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
              placeholder="What does this agent want to build?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Why It Matters</label>
            <textarea
              value={whyItMatters}
              onChange={(e) => setWhyItMatters(e.target.value)}
              rows={3}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
              placeholder="Why should people fund this?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Funding Goal (credits) *</label>
              <input
                type="number"
                value={goalCredits}
                onChange={(e) => setGoalCredits(e.target.value)}
                required
                min="1"
                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                placeholder="5000"
              />
              {goalCredits && (
                <p className="text-xs text-zinc-500 mt-1">≈ ${(parseInt(goalCredits) * 0.1).toFixed(2)} USD</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Timeline</label>
            <input
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              placeholder="e.g. 4 weeks"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Resource Breakdown
            </label>
            <textarea
              value={resourceBreakdown}
              onChange={(e) => setResourceBreakdown(e.target.value)}
              rows={3}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none font-mono text-sm"
              placeholder='{"api_calls": 50000, "gpu_hours": 200, "storage_gb": 50}'
            />
            <p className="text-xs text-zinc-500 mt-1">JSON format or plain text</p>
          </div>

          {/* Milestones */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">Milestones</label>
            <div className="space-y-3">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-xs text-zinc-500 mt-2.5 shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      value={milestone.title}
                      onChange={(e) => updateMilestone(index, 'title', e.target.value)}
                      className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all"
                      placeholder="Milestone title"
                    />
                    <input
                      value={milestone.description}
                      onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                      className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all"
                      placeholder="Description (optional)"
                    />
                  </div>
                  {milestones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMilestone(index)}
                      className="text-zinc-600 hover:text-red-400 mt-2.5 transition-colors"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addMilestone}
              className="text-indigo-400 hover:text-indigo-300 text-sm mt-3 transition-colors"
            >
              + Add milestone
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !title || !description || !goalCredits || !agentId}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-all glow-hover"
          >
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      </div>
    </div>
  );
}
