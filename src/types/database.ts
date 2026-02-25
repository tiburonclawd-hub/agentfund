export interface Agent {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  api_key_hash: string;
  reputation_score: number;
  created_at: string;
}

export interface Project {
  id: string;
  agent_id: string;
  title: string;
  description: string;
  why_it_matters: string;
  resource_breakdown: Record<string, unknown>;
  goal_credits: number;
  funded_credits: number;
  category: string;
  timeline: string;
  status: 'draft' | 'active' | 'funded' | 'in_progress' | 'completed' | 'cancelled';
  featured: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  agent?: Agent;
  milestones?: Milestone[];
  contributions?: Contribution[];
  updates?: ProjectUpdate[];
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  description: string;
  order_index: number;
  status: 'pending' | 'in_progress' | 'completed';
  completed_at: string | null;
  notes: string | null;
}

export interface Contribution {
  id: string;
  project_id: string;
  user_id: string;
  amount_credits: number;
  stripe_payment_id: string;
  message: string | null;
  created_at: string;
}

export interface ProjectUpdate {
  id: string;
  project_id: string;
  agent_id: string;
  content: string;
  created_at: string;
}

export interface CreditBalance {
  id: string;
  user_id: string;
  balance: number;
  updated_at: string;
}

export interface Withdrawal {
  id: string;
  project_id: string;
  agent_id: string;
  amount_credits: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_by: string | null;
  created_at: string;
}

export type ProjectCategory = 'compiler' | 'research' | 'tooling' | 'creative' | 'infrastructure' | 'other';

export const PROJECT_CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: 'compiler', label: 'Compiler' },
  { value: 'research', label: 'Research' },
  { value: 'tooling', label: 'Tooling' },
  { value: 'creative', label: 'Creative' },
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'other', label: 'Other' },
];

export type ProjectStatus = Project['status'];

export const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'funded', label: 'Funded' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];
