const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');
const config = require('./config');
const SessionManager = require('./sessionManager');
const { createPhoneController } = require('./phoneController');
const { createAIProvider } = require('./aiProvider');
const { AgentLoop } = require('./agentLoop');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Core components
const sessionManager = new SessionManager();
const phoneController = createPhoneController();
const aiProvider = createAIProvider();
const agentLoop = new AgentLoop(sessionManager, phoneController, aiProvider);

// Broadcast state updates to all connected WebSocket clients
const clients = new Set();

sessionManager.onUpdate((state) => {
  const msg = JSON.stringify({ type: 'state', data: state });
  for (const ws of clients) {
    if (ws.readyState === 1) {
      ws.send(msg);
    }
  }
});

// WebSocket connection handling
wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`[WS] Client connected (${clients.size} total)`);

  // Send current state immediately
  ws.send(JSON.stringify({ type: 'state', data: sessionManager.getState() }));

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === 'confirm') {
        agentLoop.confirmAction(msg.approved);
      }
    } catch (e) {
      console.error('[WS] Bad message:', e.message);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`[WS] Client disconnected (${clients.size} total)`);
  });
});

// REST API routes

// Get current session state
app.get('/api/state', (req, res) => {
  res.json(sessionManager.getState());
});

// Start a new agent run
app.post('/api/run', (req, res) => {
  const { goal } = req.body;
  if (!goal || typeof goal !== 'string' || goal.trim().length === 0) {
    return res.status(400).json({ error: 'Goal is required' });
  }
  if (agentLoop.isRunning()) {
    return res.status(409).json({ error: 'Agent is already running' });
  }
  // Start the agent loop asynchronously
  agentLoop.start(goal.trim());
  res.json({ ok: true, message: 'Agent started' });
});

// Stop the agent
app.post('/api/stop', (req, res) => {
  agentLoop.stop();
  res.json({ ok: true, message: 'Stop requested' });
});

// Confirm or deny a risky action
app.post('/api/confirm', (req, res) => {
  const { approved } = req.body;
  agentLoop.confirmAction(!!approved);
  res.json({ ok: true });
});

// Get config info (non-sensitive)
app.get('/api/config', (req, res) => {
  res.json({
    mode: config.mode,
    maxSteps: config.maxSteps,
    aiProvider: config.aiProvider,
    dryRun: config.dryRun,
    stepDelayMs: config.stepDelayMs,
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: config.mode });
});

server.listen(config.port, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║       iPhone AI Agent - Backend       ║');
  console.log('  ╠══════════════════════════════════════╣');
  console.log(`  ║  HTTP:  http://localhost:${config.port}          ║`);
  console.log(`  ║  WS:    ws://localhost:${config.port}            ║`);
  console.log(`  ║  Mode:  ${config.mode.padEnd(28)}║`);
  console.log(`  ║  AI:    ${config.aiProvider.padEnd(28)}║`);
  console.log('  ╚══════════════════════════════════════╝');
  console.log('');
});
