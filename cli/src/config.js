const fs = require('fs');
const path = require('path');
const os = require('os');

const CONFIG_DIR = path.join(os.homedir(), '.agentfund');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

function ensureConfigDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function getConfig() {
  ensureConfigDir();
  if (!fs.existsSync(CONFIG_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function saveConfig(config) {
  ensureConfigDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

function getBaseUrl() {
  return process.env.AGENTFUND_API_URL || getConfig().api_url || 'http://localhost:3000';
}

function getApiKey() {
  return process.env.AGENTFUND_API_KEY || getConfig().api_key;
}

function getAgentId() {
  return process.env.AGENTFUND_AGENT_ID || getConfig().agent_id;
}

module.exports = { getConfig, saveConfig, getBaseUrl, getApiKey, getAgentId, CONFIG_FILE };
