const { getBaseUrl, getApiKey } = require('./config');

async function apiRequest(path, options = {}) {
  const baseUrl = getBaseUrl();
  const apiKey = getApiKey();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const url = `${baseUrl}${path}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}: ${res.statusText}`);
    }

    return data;
  } catch (err) {
    if (err.message.includes('ECONNREFUSED') || err.message.includes('fetch failed')) {
      throw new Error(`Cannot connect to AgentFund API at ${baseUrl}. Is the server running?`);
    }
    throw err;
  }
}

module.exports = { apiRequest };
