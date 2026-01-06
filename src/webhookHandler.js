const whatsapp = require('./whatsapp');
const replyEngine = require('./replyEngine');
const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', 'logs', 'app.log');

/**
 * Simple file logger
 */
function logEvent(message) {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${message}
`;
  console.log(logLine.trim());
  fs.appendFile(LOG_FILE, logLine, (err) => {
    if (err) console.error('Failed to write to log file:', err);
  });
}

/**
 * Read logs for UI
 */
function getLogs() {
  if (!fs.existsSync(LOG_FILE)) return "No logs found.";
  try {
    const logs = fs.readFileSync(LOG_FILE, 'utf8');
    // Return last 100 lines
    return logs.split('\n').slice(-100).join('\n');
  } catch (err) {
    return "Error reading logs: " + err.message;
  }
}

/**
 * Handles Webhook Verification (GET)
 */
const verifyWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
};

/**
 * Handles Incoming Messages (POST)
 */
const receiveMessage = async (req, res) => {
  const body = req.body;

  if (body.object) {
    if (body.entry && body.entry[0].changes && body.entry[0].changes[0].value.messages && body.entry[0].changes[0].value.messages[0]) {
      
      const message = body.entry[0].changes[0].value.messages[0];
      const from = message.from; 
      let incomingText = null;

      if (message.type === 'text') {
        incomingText = message.text.body;
      } else if (message.type === 'interactive' && message.interactive.type === 'button_reply') {
        incomingText = message.interactive.button_reply.id;
      }

      if (incomingText) {
        logEvent(`Received from ${from}: ${incomingText}`);

        // Get reply from engine (checks enabled status)
        const reply = replyEngine.getReply(incomingText);

        if (!reply && !replyEngine.getBotStatus()) {
          logEvent(`Bot is DISABLED. Ignoring message from ${from}.`);
        } else if (reply) {
          try {
            if (reply.type === 'text') {
              await whatsapp.sendText(from, reply.content);
            } else if (reply.type === 'interactive') {
              const { body, buttons } = reply.content;
              await whatsapp.sendButtons(from, body, buttons);
            }
            logEvent(`Replied to ${from} with [${reply.type}]`);
          } catch (err) {
            logEvent(`Error sending reply: ${err.message}`);
          }
        }
      }
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
};

module.exports = {
  verifyWebhook,
  receiveMessage,
  getLogs
};