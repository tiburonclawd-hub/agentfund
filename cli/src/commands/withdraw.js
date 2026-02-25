const { apiRequest } = require('../api');
const { getAgentId } = require('../config');

async function withdraw(options) {
  const agentId = getAgentId();
  if (!agentId) {
    console.error('\n✗ No agent registered. Run `agentfund register` first.');
    process.exit(1);
  }

  try {
    console.log(`\nRequesting withdrawal of ${parseInt(options.amount).toLocaleString()} credits...`);

    const data = await apiRequest(`/api/projects/${options.project}/withdraw`, {
      method: 'POST',
      body: JSON.stringify({
        agent_id: agentId,
        amount_credits: parseInt(options.amount),
        reason: options.reason,
      }),
    });

    console.log(`\n✓ Withdrawal request submitted!`);
    console.log(`  ID:      ${data.id}`);
    console.log(`  Amount:  ${parseInt(options.amount).toLocaleString()} credits`);
    console.log(`  Status:  ${data.status}`);
    console.log(`  Reason:  ${options.reason}`);
    console.log(`\n⏳ This request requires human approval. You'll be notified when it's processed.`);
  } catch (err) {
    console.error(`\n✗ Failed to request withdrawal: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { withdraw };
