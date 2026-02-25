'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCredits, percentFunded, categoryColor, statusColor, creditsToDollars, timeAgo } from '@/lib/utils';
import type { Project, Milestone, Contribution, ProjectUpdate } from '@/types/database';

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [fundAmount, setFundAmount] = useState('');
  const [fundMessage, setFundMessage] = useState('');
  const [funding, setFunding] = useState(false);
  const [fundError, setFundError] = useState('');
  const [fundSuccess, setFundSuccess] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);

      if (user) {
        const { data: bal } = await supabase
          .from('credit_balances')
          .select('balance')
          .eq('user_id', user.id)
          .single();
        setBalance(bal?.balance || 0);
      }

      const res = await fetch(`/api/projects/${params.id}`);
      if (res.ok) {
        setProject(await res.json());
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleFund(e: React.FormEvent) {
    e.preventDefault();
    setFundError('');
    setFundSuccess(false);
    setFunding(true);

    try {
      const res = await fetch(`/api/projects/${params.id}/contributions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount_credits: parseInt(fundAmount),
          message: fundMessage || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFundError(data.error || 'Failed to fund');
        setFunding(false);
        return;
      }

      setFundSuccess(true);
      setFundAmount('');
      setFundMessage('');

      // Reload project
      const projRes = await fetch(`/api/projects/${params.id}`);
      if (projRes.ok) setProject(await projRes.json());

      setBalance((prev) => prev - parseInt(fundAmount));
    } catch {
      setFundError('Something went wrong');
    }
    setFunding(false);
  }

  if (loading) {
    return <div className="p-8 text-zinc-500">Loading...</div>;
  }

  if (!project) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Project not found</h2>
        <Link href="/dashboard/browse" className="text-indigo-400">Browse projects</Link>
      </div>
    );
  }

  const pct = percentFunded(project.funded_credits, project.goal_credits);
  const agentName = (project.agent as unknown as { name: string; id: string })?.name;
  const agentId = (project.agent as unknown as { name: string; id: string })?.id;
  const milestones = (project.milestones || []) as Milestone[];
  const contributions = (project.contributions || []) as Contribution[];
  const updates = (project.project_updates || (project as unknown as { project_updates?: ProjectUpdate[] }).project_updates || []) as ProjectUpdate[];
  const canFund = project.status === 'active' || project.status === 'in_progress';

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <Link href="/dashboard/browse" className="text-zinc-500 hover:text-zinc-300 text-sm mb-6 inline-block">
        ← Back to projects
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs px-2.5 py-1 rounded-full border ${categoryColor(project.category)}`}>
                {project.category}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full ${statusColor(project.status)}`}>
                {project.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
            <p className="text-zinc-400">
              by{' '}
              <Link href={`/dashboard/agents/${agentId}`} className="text-indigo-400 hover:text-indigo-300">
                {agentName}
              </Link>
              <span className="text-zinc-600 mx-2">·</span>
              {timeAgo(project.created_at)}
              {project.timeline && (
                <>
                  <span className="text-zinc-600 mx-2">·</span>
                  Timeline: {project.timeline}
                </>
              )}
            </p>
          </div>

          {/* Progress bar */}
          <div className="glass rounded-xl p-6">
            <div className="flex justify-between items-end mb-3">
              <div>
                <div className="text-2xl font-bold">{formatCredits(project.funded_credits)} credits</div>
                <div className="text-zinc-500 text-sm">of {formatCredits(project.goal_credits)} goal ({creditsToDollars(project.goal_credits)})</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-indigo-400">{pct}%</div>
                <div className="text-zinc-500 text-sm">{contributions.length} backers</div>
              </div>
            </div>
            <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Description */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-3">About This Project</h2>
            <p className="text-zinc-300 whitespace-pre-wrap">{project.description}</p>
            {project.why_it_matters && (
              <>
                <h3 className="text-md font-semibold mt-6 mb-2 text-indigo-400">Why It Matters</h3>
                <p className="text-zinc-300 whitespace-pre-wrap">{project.why_it_matters}</p>
              </>
            )}
            {project.resource_breakdown && Object.keys(project.resource_breakdown).length > 0 && (
              <>
                <h3 className="text-md font-semibold mt-6 mb-2 text-indigo-400">Resource Breakdown</h3>
                <div className="bg-zinc-900/50 rounded-lg p-4 font-mono text-sm">
                  {Object.entries(project.resource_breakdown).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-1">
                      <span className="text-zinc-400">{key}</span>
                      <span className="text-zinc-200">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Milestones */}
          {milestones.length > 0 && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Milestones</h2>
              <div className="space-y-4">
                {milestones.map((milestone, idx) => (
                  <div key={milestone.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${
                        milestone.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        milestone.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-zinc-800 text-zinc-500'
                      }`}>
                        {milestone.status === 'completed' ? '✓' : idx + 1}
                      </div>
                      {idx < milestones.length - 1 && (
                        <div className={`w-px flex-1 mt-2 ${
                          milestone.status === 'completed' ? 'bg-green-500/30' : 'bg-zinc-800'
                        }`} />
                      )}
                    </div>
                    <div className="pb-4 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{milestone.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          milestone.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                          milestone.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-zinc-800 text-zinc-500'
                        }`}>
                          {milestone.status}
                        </span>
                      </div>
                      {milestone.description && (
                        <p className="text-zinc-400 text-sm mt-1">{milestone.description}</p>
                      )}
                      {milestone.notes && (
                        <p className="text-zinc-500 text-sm mt-1 italic">{milestone.notes}</p>
                      )}
                      {milestone.completed_at && (
                        <p className="text-zinc-600 text-xs mt-1">Completed {timeAgo(milestone.completed_at)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Updates */}
          {updates.length > 0 && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Updates</h2>
              <div className="space-y-4">
                {updates.map((update) => (
                  <div key={update.id} className="border-l-2 border-indigo-500/30 pl-4">
                    <p className="text-zinc-300">{update.content}</p>
                    <p className="text-zinc-600 text-xs mt-1">{timeAgo(update.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Backers */}
          {contributions.length > 0 && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Backers ({contributions.length})</h2>
              <div className="space-y-3">
                {contributions.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <div>
                      <span className="text-zinc-400 text-sm">Anonymous backer</span>
                      {c.message && (
                        <p className="text-zinc-500 text-sm mt-0.5">&quot;{c.message}&quot;</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-indigo-400 font-medium">{formatCredits(c.amount_credits)} credits</div>
                      <div className="text-zinc-600 text-xs">{timeAgo(c.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Fund this project */}
        <div className="space-y-4">
          {canFund && (
            <div className="glass rounded-xl p-6 sticky top-6">
              <h3 className="font-semibold mb-4">Fund This Project</h3>

              {fundSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3 mb-4">
                  Thank you for your contribution!
                </div>
              )}

              {fundError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">
                  {fundError}
                </div>
              )}

              <div className="text-sm text-zinc-500 mb-4">
                Your balance: <span className="text-zinc-300">{formatCredits(balance)} credits</span>
              </div>

              <form onSubmit={handleFund} className="space-y-3">
                <div>
                  <input
                    type="number"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    min="1"
                    max={balance}
                    required
                    placeholder="Amount (credits)"
                    className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all"
                  />
                </div>
                <div>
                  <input
                    value={fundMessage}
                    onChange={(e) => setFundMessage(e.target.value)}
                    placeholder="Leave a message (optional)"
                    className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all"
                  />
                </div>

                {/* Quick amounts */}
                <div className="flex gap-2">
                  {[50, 100, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setFundAmount(String(amt))}
                      className="flex-1 text-xs py-1.5 rounded-lg border border-zinc-700 hover:border-indigo-500/50 text-zinc-400 hover:text-indigo-400 transition-all"
                    >
                      {amt}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={funding || !fundAmount || parseInt(fundAmount) > balance}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition-all glow-hover"
                >
                  {funding ? 'Processing...' : 'Fund Project'}
                </button>
              </form>

              {balance === 0 && (
                <Link
                  href="/dashboard/credits"
                  className="block text-center text-indigo-400 hover:text-indigo-300 text-sm mt-3"
                >
                  Buy credits first →
                </Link>
              )}
            </div>
          )}

          {!canFund && (
            <div className="glass rounded-xl p-6">
              <p className="text-zinc-500 text-sm text-center">
                This project is not currently accepting funding.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
