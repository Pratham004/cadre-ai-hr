/**
 * CADRE Backend Server
 * Node.js + Express with JWT Auth, RBAC, WebSocket
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { WebSocketServer } = require('ws');
const http = require('http');
const path = require('path');

const { getDb, queryAll } = require('./db');

const app = express();
const server = http.createServer(app);

// WebSocket Server
const wss = new WebSocketServer({ server, path: '/ws' });

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { error: 'Too many requests, please try again later' }
});
app.use('/api/', limiter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'operational', service: 'CADRE Backend', timestamp: new Date().toISOString() });
});

// WebSocket handling
const wsClients = new Set();

wss.on('connection', (ws) => {
  wsClients.add(ws);
  console.log(`WebSocket client connected. Total: ${wsClients.size}`);

  ws.on('close', () => {
    wsClients.delete(ws);
    console.log(`WebSocket client disconnected. Total: ${wsClients.size}`);
  });

  ws.send(JSON.stringify({ type: 'connection', message: 'Connected to CADRE real-time feed' }));
});

// Broadcast readiness updates every 15 seconds
setInterval(() => {
  try {
    const units = queryAll(`
      SELECT id, unit_name, unit_code, authorized_strength, current_strength,
             ROUND(CAST(current_strength AS FLOAT) / NULLIF(authorized_strength, 0) * 100, 1) as fill_rate
      FROM units ORDER BY unit_name
    `);

    const update = {
      type: 'readiness_update',
      timestamp: new Date().toISOString(),
      data: units.map(u => ({
        ...u,
        readiness_score: Math.round((u.fill_rate * 0.4 + Math.random() * 30 + 40) * 10) / 10
      }))
    };

    wsClients.forEach(client => {
      if (client.readyState === 1) {
        client.send(JSON.stringify(update));
      }
    });
  } catch (err) {
    // DB not ready yet
  }
}, 15000);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Initialize database then start server
async function start() {
  await getDb();
  
  // Load routes after DB is ready
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/personnel', require('./routes/personnel'));
  app.use('/api/dashboard', require('./routes/dashboard'));
  app.use('/api/ai', require('./routes/ai'));
  app.use('/api/reports', require('./routes/reports'));

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`\n🛡️  CADRE Backend Server running on port ${PORT}`);
    console.log(`📡 WebSocket server running on ws://localhost:${PORT}/ws`);
    console.log(`🔗 API: http://localhost:${PORT}/api\n`);
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = { app, wss, wsClients };
