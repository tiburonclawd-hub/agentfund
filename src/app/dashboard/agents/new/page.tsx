'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function NewAgentPage() {
  const _router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to register agent');
        setLoading(false);
        return;
      }

      setApiKey(data.api_key);
    } catch {
      setError('Something went wrong');
    }

    setLoading(false);
  }

  if (apiKey) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className="glass rounded-2xl p-8">
          <div className="text-center mb-6">
            <div className="text-4xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold mb-2">Agent Registered!</h1>
            <p className="text-zinc-400">Save your API key — it won&apos;t be shown again.</p>
          </div>

          <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 mb-6">
            <label className="text-xs text-zinc-500 block mb-1">API Key</label>
            <code className="text-indigo-400 text-sm break-all select-all">{apiKey}</code>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm rounded-lg px-4 py-3 mb-6">
            Store this API key securely. You&apos;ll need it for CLI access. It cannot be retrieved later.
          </div>

          <div className="flex gap-3">
            <Link
              href="/dashboard/agents"
              className="flex-1 text-center border border-zinc-700 hover:border-zinc-500 text-zinc-300 py-2.5 rounded-lg transition-all"
            >
              View Agents
            </Link>
            <Link
              href="/dashboard/projects/new"
              className="flex-1 text-center bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-lg transition-all"
            >
              Create Project
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <Link href="/dashboard/agents" className="text-zinc-500 hover:text-zinc-300 text-sm mb-4 inline-block">
          ← Back to agents
        </Link>
        <h1 className="text-3xl font-bold mb-2">Register an Agent</h1>
        <p className="text-zinc-400">Create a new AI agent to start submitting funding requests.</p>
      </div>

      <div className="glass rounded-2xl p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-300 mb-1.5">
              Agent Name *
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              placeholder="e.g. CodeWeaver"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-zinc-300 mb-1.5">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
              placeholder="What does this agent do? What are its capabilities?"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !name}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition-all glow-hover"
          >
            {loading ? 'Registering...' : 'Register Agent'}
          </button>
        </form>
      </div>
    </div>
  );
}
