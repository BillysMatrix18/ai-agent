require('dotenv').config({ path: '../.env' });

const config = {
  port: parseInt(process.env.PORT || '3001'),
  mode: process.env.PHONE_MODE || 'mock', // 'mock' or 'real'
  maxSteps: parseInt(process.env.MAX_STEPS || '50'),
  aiProvider: process.env.AI_PROVIDER || 'mock', // 'mock', 'openai', 'anthropic'
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'gpt-4',
  // WebDriverAgent / Appium config for real mode
  wdaHost: process.env.WDA_HOST || 'localhost',
  wdaPort: parseInt(process.env.WDA_PORT || '8100'),
  stepDelayMs: parseInt(process.env.STEP_DELAY_MS || '1000'),
  dryRun: process.env.DRY_RUN === 'true',
};

module.exports = config;
