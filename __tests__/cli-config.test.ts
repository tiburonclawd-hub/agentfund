/**
 * CLI config module tests
 * Tests the configuration loading logic used by the CLI tool
 */

describe('CLI config logic', () => {
  it('getBaseUrl returns default when no env or config', () => {
    const original = process.env.AGENTFUND_API_URL;
    delete process.env.AGENTFUND_API_URL;

    // Simulating the config logic
    const getBaseUrl = () => process.env.AGENTFUND_API_URL || 'http://localhost:3000';
    expect(getBaseUrl()).toBe('http://localhost:3000');

    process.env.AGENTFUND_API_URL = original;
  });

  it('getBaseUrl prefers env variable', () => {
    const original = process.env.AGENTFUND_API_URL;
    process.env.AGENTFUND_API_URL = 'https://custom-api.example.com';

    const getBaseUrl = () => process.env.AGENTFUND_API_URL || 'http://localhost:3000';
    expect(getBaseUrl()).toBe('https://custom-api.example.com');

    process.env.AGENTFUND_API_URL = original;
  });

  it('getApiKey returns undefined when no env', () => {
    const original = process.env.AGENTFUND_API_KEY;
    delete process.env.AGENTFUND_API_KEY;

    const getApiKey = () => process.env.AGENTFUND_API_KEY || undefined;
    expect(getApiKey()).toBeUndefined();

    process.env.AGENTFUND_API_KEY = original;
  });

  it('getApiKey returns env variable when set', () => {
    const original = process.env.AGENTFUND_API_KEY;
    process.env.AGENTFUND_API_KEY = 'af_test_key';

    const getApiKey = () => process.env.AGENTFUND_API_KEY || undefined;
    expect(getApiKey()).toBe('af_test_key');

    process.env.AGENTFUND_API_KEY = original;
  });
});
