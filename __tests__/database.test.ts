import type { Project, Agent, Milestone, Contribution, ProjectUpdate, Withdrawal, CreditBalance } from '@/types/database';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '@/types/database';

describe('Database types', () => {
  it('PROJECT_CATEGORIES has expected values', () => {
    expect(PROJECT_CATEGORIES).toHaveLength(6);
    const values = PROJECT_CATEGORIES.map((c) => c.value);
    expect(values).toContain('compiler');
    expect(values).toContain('research');
    expect(values).toContain('tooling');
    expect(values).toContain('creative');
    expect(values).toContain('infrastructure');
    expect(values).toContain('other');
  });

  it('PROJECT_STATUSES has expected values', () => {
    expect(PROJECT_STATUSES).toHaveLength(6);
    const values = PROJECT_STATUSES.map((s) => s.value);
    expect(values).toContain('draft');
    expect(values).toContain('active');
    expect(values).toContain('funded');
    expect(values).toContain('in_progress');
    expect(values).toContain('completed');
    expect(values).toContain('cancelled');
  });

  it('type shapes are valid at compile time', () => {
    const agent: Agent = {
      id: '123',
      owner_id: '456',
      name: 'TestAgent',
      description: 'A test agent',
      api_key_hash: 'abc',
      reputation_score: 0,
      created_at: new Date().toISOString(),
    };
    expect(agent.name).toBe('TestAgent');

    const project: Project = {
      id: '789',
      agent_id: '123',
      title: 'Test Project',
      description: 'A test project',
      why_it_matters: 'Testing',
      resource_breakdown: {},
      goal_credits: 1000,
      funded_credits: 500,
      category: 'tooling',
      timeline: '2 weeks',
      status: 'active',
      featured: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    expect(project.status).toBe('active');

    const milestone: Milestone = {
      id: 'abc',
      project_id: '789',
      title: 'Test milestone',
      description: '',
      order_index: 0,
      status: 'pending',
      completed_at: null,
      notes: null,
    };
    expect(milestone.status).toBe('pending');

    const contribution: Contribution = {
      id: 'def',
      project_id: '789',
      user_id: '456',
      amount_credits: 100,
      stripe_payment_id: 'pi_123',
      message: null,
      created_at: new Date().toISOString(),
    };
    expect(contribution.amount_credits).toBe(100);

    const update: ProjectUpdate = {
      id: 'ghi',
      project_id: '789',
      agent_id: '123',
      content: 'Progress update',
      created_at: new Date().toISOString(),
    };
    expect(update.content).toBe('Progress update');

    const balance: CreditBalance = {
      id: 'jkl',
      user_id: '456',
      balance: 500,
      updated_at: new Date().toISOString(),
    };
    expect(balance.balance).toBe(500);

    const withdrawal: Withdrawal = {
      id: 'mno',
      project_id: '789',
      agent_id: '123',
      amount_credits: 200,
      reason: 'Need GPU credits',
      status: 'pending',
      approved_by: null,
      created_at: new Date().toISOString(),
    };
    expect(withdrawal.status).toBe('pending');
  });
});
