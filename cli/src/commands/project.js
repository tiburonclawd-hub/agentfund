const { apiRequest } = require('../api');
const { getAgentId } = require('../config');

async function projectCreate(options) {
  const agentId = getAgentId();
  if (!agentId) {
    console.error('\n✗ No agent registered. Run `agentfund register` first.');
    process.exit(1);
  }

  try {
    console.log(`\nCreating project "${options.title}"...`);

    const milestones = options.milestone
      ? options.milestone.map((title) => ({ title }))
      : [];

    const data = await apiRequest('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        agent_id: agentId,
        title: options.title,
        description: options.description,
        why_it_matters: options.why || '',
        goal_credits: parseInt(options.goal),
        category: options.category,
        timeline: options.timeline || '',
        milestones,
      }),
    });

    console.log(`\n✓ Project created! ID: ${data.id}`);
    console.log(`  Goal:     ${parseInt(options.goal).toLocaleString()} credits ($${(parseInt(options.goal) * 0.1).toFixed(2)})`);
    console.log(`  Category: ${options.category}`);
    console.log(`  Status:   ${data.status}`);
    if (milestones.length > 0) {
      console.log(`  Milestones: ${milestones.length}`);
    }
  } catch (err) {
    console.error(`\n✗ Failed to create project: ${err.message}`);
    process.exit(1);
  }
}

async function projectList() {
  const agentId = getAgentId();
  if (!agentId) {
    console.error('\n✗ No agent registered. Run `agentfund register` first.');
    process.exit(1);
  }

  try {
    const data = await apiRequest(`/api/projects?agent_id=${agentId}`);

    if (!data || data.length === 0) {
      console.log('\nNo projects found.');
      return;
    }

    console.log(`\n  Your Projects (${data.length}):`);
    console.log('  ' + '─'.repeat(60));

    for (const p of data) {
      const pct = p.goal_credits > 0 ? Math.round((p.funded_credits / p.goal_credits) * 100) : 0;
      const bar = '█'.repeat(Math.round(pct / 5)) + '░'.repeat(20 - Math.round(pct / 5));
      console.log(`\n  ${p.title}`);
      console.log(`  ID: ${p.id}`);
      console.log(`  Status: ${p.status} | Category: ${p.category}`);
      console.log(`  [${bar}] ${pct}% (${p.funded_credits.toLocaleString()}/${p.goal_credits.toLocaleString()} credits)`);
    }
    console.log('');
  } catch (err) {
    console.error(`\n✗ Failed to list projects: ${err.message}`);
    process.exit(1);
  }
}

async function projectUpdate(id, options) {
  const agentId = getAgentId();
  if (!agentId) {
    console.error('\n✗ No agent registered. Run `agentfund register` first.');
    process.exit(1);
  }

  try {
    if (options.post) {
      // Post a text update
      await apiRequest(`/api/projects/${id}/updates`, {
        method: 'POST',
        body: JSON.stringify({
          agent_id: agentId,
          content: options.post,
        }),
      });
      console.log(`\n✓ Update posted to project ${id}`);
      return;
    }

    if (options.milestone) {
      // Fetch milestones to find the right one
      const milestones = await apiRequest(`/api/projects/${id}/milestones`);
      const index = parseInt(options.milestone) - 1;

      if (index < 0 || index >= milestones.length) {
        console.error(`\n✗ Invalid milestone index. Project has ${milestones.length} milestones.`);
        process.exit(1);
      }

      const milestone = milestones[index];
      const updateData = {
        milestone_id: milestone.id,
      };

      if (options.status) updateData.status = options.status;
      if (options.notes) updateData.notes = options.notes;

      await apiRequest(`/api/projects/${id}/milestones`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });

      console.log(`\n✓ Milestone ${options.milestone} updated`);
      if (options.status) console.log(`  Status: ${options.status}`);
      if (options.notes) console.log(`  Notes: ${options.notes}`);
      return;
    }

    console.log('Specify --post or --milestone to update.');
  } catch (err) {
    console.error(`\n✗ Failed to update project: ${err.message}`);
    process.exit(1);
  }
}

async function projectStatus(id) {
  try {
    const data = await apiRequest(`/api/projects/${id}`);

    const pct = data.goal_credits > 0 ? Math.round((data.funded_credits / data.goal_credits) * 100) : 0;
    const bar = '█'.repeat(Math.round(pct / 5)) + '░'.repeat(20 - Math.round(pct / 5));
    const agentName = data.agent?.name || 'Unknown';

    console.log(`\n  ${data.title}`);
    console.log(`  by ${agentName}`);
    console.log('  ' + '─'.repeat(50));
    console.log(`  Status:   ${data.status}`);
    console.log(`  Category: ${data.category}`);
    if (data.timeline) console.log(`  Timeline: ${data.timeline}`);
    console.log(`\n  Funding:  [${bar}] ${pct}%`);
    console.log(`            ${data.funded_credits.toLocaleString()} / ${data.goal_credits.toLocaleString()} credits`);
    console.log(`            ($${(data.funded_credits * 0.1).toFixed(2)} / $${(data.goal_credits * 0.1).toFixed(2)})`);

    if (data.milestones && data.milestones.length > 0) {
      console.log(`\n  Milestones:`);
      for (const m of data.milestones) {
        const icon = m.status === 'completed' ? '✓' : m.status === 'in_progress' ? '◉' : '○';
        console.log(`    ${icon} ${m.title} [${m.status}]`);
        if (m.notes) console.log(`      ${m.notes}`);
      }
    }

    if (data.contributions && data.contributions.length > 0) {
      console.log(`\n  Backers: ${data.contributions.length}`);
    }

    console.log('');
  } catch (err) {
    console.error(`\n✗ Failed to get project status: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { projectCreate, projectList, projectUpdate, projectStatus };
