# iPhone AI Agent

A local desktop dashboard where an AI agent can control an iPhone remotely. Type a natural language goal and watch the agent execute step-by-step actions on the phone.

## Quick Start

```bash
# 1. Install backend dependencies
cd backend && npm install

# 2. Install frontend dependencies
cd ../frontend && npm install

# 3. Copy env config (optional - defaults work for mock mode)
cd ..
cp .env.example .env

# 4. Start backend (from project root)
cd backend && npm run dev

# 5. Start frontend (in a new terminal, from project root)
cd frontend && npm run dev
```

Open **http://localhost:5173** in your browser.

## How It Works

1. You type a goal like "Open Notes and write a poem"
2. The agent loop captures the current phone state
3. The AI decides the next action (tap, swipe, type, etc.)
4. The action is validated against a strict schema
5. The action executes on the phone controller
6. The UI updates live via WebSocket
7. The loop repeats until done, fail, or max steps

## Architecture

```
Frontend (React + Vite + Tailwind)
    ↕ WebSocket + REST
Backend (Node.js + Express)
    ├── Agent Loop (orchestrator)
    ├── AI Provider (mock / OpenAI / Anthropic)
    ├── Phone Controller (mock / real)
    ├── Session Manager (state)
    └── Action Validator (Zod)
```

## Mock Mode (Default)

Mock mode simulates an iPhone with apps: Notes, Messages, Tinder, Safari, Settings, etc. The mock AI uses rule-based logic to complete common tasks. No real iPhone or API key needed.

## Real AI Provider

Set in `.env`:
```
AI_PROVIDER=openai   # or 'anthropic'
AI_API_KEY=sk-...
AI_MODEL=gpt-4       # or 'claude-sonnet-4-20250514'
```

## Real iPhone Control

To connect a real iPhone:

1. Install [WebDriverAgent](https://github.com/facebookarchive/WebDriverAgent) on your device
2. Start WDA: `xcodebuild test -project WebDriverAgent.xcodeproj -scheme WebDriverAgentRunner -destination 'id=<DEVICE_UDID>'`
3. Update `.env`:
   ```
   PHONE_MODE=real
   WDA_HOST=localhost
   WDA_PORT=8100
   ```
4. Implement the methods in `backend/realPhone.js` with actual WDA HTTP calls

## Supported Actions

| Action | Parameters | Description |
|--------|-----------|-------------|
| `tap` | x, y | Tap at coordinates |
| `swipe` | x1, y1, x2, y2 | Swipe gesture |
| `type_text` | text | Type text |
| `key_press` | key | Press a key |
| `open_app` | name | Open an app |
| `wait` | seconds | Wait |
| `done` | message | Mark task complete |
| `fail` | reason | Mark task failed |

## Safety

- Risky actions (sending messages, deleting, purchasing) require confirmation
- Emergency stop button
- All actions visible in the UI history log
- No silent background execution
- Dry-run mode available via `DRY_RUN=true`
