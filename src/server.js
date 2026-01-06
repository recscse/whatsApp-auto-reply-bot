const express = require('express');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const webhookHandler = require('./webhookHandler');
const replyEngine = require('./replyEngine');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure logs directory exists
const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

// Middleware
app.use(express.json());
// Serve static files (Dashboard)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Webhook Routes
app.get('/webhook', webhookHandler.verifyWebhook);
app.post('/webhook', webhookHandler.receiveMessage);

// Admin API Routes
app.get('/api/config', (req, res) => {
    res.json({
        enabled: replyEngine.getBotStatus(),
        replies: replyEngine.getConfig()
    });
});

app.post('/api/config', (req, res) => {
    const { replies } = req.body;
    if (replyEngine.updateReplies(replies)) {
        res.json({ success: true });
    } else {
        res.status(500).json({ error: 'Failed to update config' });
    }
});

app.post('/api/status', (req, res) => {
    const { enabled } = req.body;
    replyEngine.setBotStatus(enabled);
    res.json({ success: true, enabled: replyEngine.getBotStatus() });
});

app.get('/api/logs', (req, res) => {
    res.json({ logs: webhookHandler.getLogs() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`
=== WhatsApp Auto-Reply Bot + Admin UI ===`);
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Webhook: http://localhost:${PORT}/webhook`);
  console.log(`
Ready to receive messages.
`);
});