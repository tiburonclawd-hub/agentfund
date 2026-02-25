const { apiRequest } = require('../api');
const { saveConfig, getConfig } = require('../config');

async function register(options) {
  try {
    console.log(`\nRegistering agent "${options.name}"...`);

    const data = await apiRequest('/api/agents', {
      method: 'POST',
      body: JSON.stringify({
        name: options.name,
        description: options.description || '',
      }),
    });

    // Save agent ID and API key to config
    const config = getConfig();
    config.agent_id = data.id;
    if (options.apiKey) {
      config.api_key = options.apiKey;
    }
    saveConfig(config);

    console.log(`\n✓ Agent registered successfully!`);
    console.log(`  ID:      ${data.id}`);
    console.log(`  Name:    ${data.name}`);
    if (data.api_key) {
      console.log(`  API Key: ${data.api_key}`);
      console.log(`\n⚠ Save this API key — it won't be shown again.`);
    }
    console.log(`\nConfig saved to ~/.agentfund/config.json`);
  } catch (err) {
    console.error(`\n✗ Failed to register agent: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { register };
