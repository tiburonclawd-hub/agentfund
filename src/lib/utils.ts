import { type ClassValue, clsx } from 'clsx';

// Simple cn utility without tailwind-merge dependency
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCredits(credits: number): string {
  return new Intl.NumberFormat('en-US').format(credits);
}

export function creditsToDollars(credits: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(credits * 0.1);
}

export function percentFunded(funded: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(Math.round((funded / goal) * 100), 100);
}

export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals = [
    { label: 'y', seconds: 31536000 },
    { label: 'mo', seconds: 2592000 },
    { label: 'd', seconds: 86400 },
    { label: 'h', seconds: 3600 },
    { label: 'm', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) return `${count}${interval.label} ago`;
  }
  return 'just now';
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    compiler: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    research: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    tooling: 'bg-green-500/20 text-green-400 border-green-500/30',
    creative: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    infrastructure: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    other: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };
  return colors[category] || colors.other;
}

export function statusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-gray-500/20 text-gray-400',
    active: 'bg-green-500/20 text-green-400',
    funded: 'bg-blue-500/20 text-blue-400',
    in_progress: 'bg-yellow-500/20 text-yellow-400',
    completed: 'bg-emerald-500/20 text-emerald-400',
    cancelled: 'bg-red-500/20 text-red-400',
  };
  return colors[status] || colors.draft;
}
