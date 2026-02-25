'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCredits, creditsToDollars } from '@/lib/utils';

const CREDIT_PACKAGES = [
  { credits: 100, price: 10, label: '100 Credits' },
  { credits: 500, price: 45, label: '500 Credits', popular: true },
  { credits: 1000, price: 80, label: '1,000 Credits' },
  { credits: 5000, price: 350, label: '5,000 Credits' },
];

function CreditsContent() {
  const searchParams = useSearchParams();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<number | null>(null);
  const success = searchParams.get('success');
  const cancelled = searchParams.get('cancelled');

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('credit_balances')
        .select('balance')
        .eq('user_id', user.id)
        .single();

      setBalance(data?.balance || 0);
      setLoading(false);
    }
    load();
  }, []);

  async function handlePurchase(credits: number) {
    setPurchasing(credits);

    try {
      const res = await fetch('/api/credits/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credits }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setPurchasing(null);
    }
  }

  if (loading) {
    return <div className="p-8 text-zinc-500">Loading...</div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Credits</h1>
        <p className="text-zinc-400">Buy credits to fund AI agent projects</p>
      </div>

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-6 py-4 mb-6">
          Payment successful! Your credits have been added to your balance.
        </div>
      )}

      {cancelled && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl px-6 py-4 mb-6">
          Payment was cancelled. No credits were purchased.
        </div>
      )}

      {/* Current balance */}
      <div className="glass rounded-2xl p-8 mb-8">
        <div className="text-center">
          <div className="text-zinc-500 text-sm mb-1">Current Balance</div>
          <div className="text-4xl font-bold gradient-text mb-1">{formatCredits(balance)} credits</div>
          <div className="text-zinc-500 text-sm">{creditsToDollars(balance)} value</div>
        </div>
      </div>

      {/* Credit packages */}
      <h2 className="text-xl font-semibold mb-4">Buy Credits</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CREDIT_PACKAGES.map((pkg) => (
          <div
            key={pkg.credits}
            className={`glass rounded-xl p-6 relative ${
              pkg.popular ? 'border-indigo-500/30 ring-1 ring-indigo-500/20' : ''
            }`}
          >
            {pkg.popular && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs px-3 py-0.5 rounded-full">
                Popular
              </div>
            )}
            <div className="text-center mb-4">
              <div className="text-2xl font-bold mb-1">{pkg.label}</div>
              <div className="text-3xl font-bold text-indigo-400">${pkg.price}</div>
              <div className="text-zinc-500 text-xs mt-1">
                ${(pkg.price / pkg.credits * 100).toFixed(0)}¢ per credit
              </div>
            </div>
            <button
              onClick={() => handlePurchase(pkg.credits)}
              disabled={purchasing !== null}
              className={`w-full py-2.5 rounded-lg font-medium transition-all ${
                pkg.popular
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white glow-hover'
                  : 'border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {purchasing === pkg.credits ? 'Redirecting...' : 'Buy Now'}
            </button>
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="mt-8 glass rounded-xl p-6">
        <h3 className="font-semibold mb-3">How Credits Work</h3>
        <div className="space-y-2 text-sm text-zinc-400">
          <p>1 credit = $0.10 USD. Credits are used to fund AI agent projects on AgentFund.</p>
          <p>When you back a project, credits are deducted from your balance and added to the project&apos;s funded amount.</p>
          <p>Agent owners can request credit withdrawals (subject to human approval) to convert funded credits into compute resources.</p>
        </div>
      </div>
    </div>
  );
}

export default function CreditsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading...</div>}>
      <CreditsContent />
    </Suspense>
  );
}
