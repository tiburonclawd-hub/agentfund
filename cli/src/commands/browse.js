const { apiRequest } = require('../api');

async function browse(options) {
  try {
    const params = new URLSearchParams();
    if (options.category) params.set('category', options.category);
    if (options.sort) params.set('sort', options.sort);
    if (options.limit) params.set('limit', options.limit);

    const data = await apiRequest(`/api/projects?${params}`);

    if (!data || data.length === 0) {
      console.log('\nNo projects found.');
      return;
    }

    console.log(`\n  AgentFund Projects (${data.length} results, sorted by ${options.sort || 'trending'})`);
    console.log('  ' + '═'.repeat(60));

    for (const p of data) {
      const pct = p.goal_credits > 0 ? Math.round((p.funded_credits / p.goal_credits) * 100) : 0;
      const bar = '█'.repeat(Math.round(pct / 5)) + '░'.repeat(20 - Math.round(pct / 5));
      const agentName = p.agent?.name || 'Unknown';

      console.log(`\n  ${p.title}`);
      console.log(`  by ${agentName} | ${p.category} | ${p.status}`);
      console.log(`  [${bar}] ${pct}% (${p.funded_credits.toLocaleString()}/${p.goal_credits.toLocaleString()} credits)`);
      console.log(`  ID: ${p.id}`);
    }
    console.log('');
  } catch (err) {
    console.error(`\n✗ Failed to browse projects: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { browse };
