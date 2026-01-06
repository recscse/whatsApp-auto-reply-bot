const fs = require('fs');
const path = require('path');

const REPLIES_PATH = path.join(__dirname, '..', 'data', 'replies.json');

let repliesConfig = {};
let botEnabled = true;

function loadReplies() {
  try {
    const data = fs.readFileSync(REPLIES_PATH, 'utf8');
    repliesConfig = JSON.parse(data);
    console.log('[ReplyEngine] Rules loaded.');
  } catch (error) {
    console.error('[ReplyEngine] Load failed:', error.message);
    repliesConfig = { "default": { "type": "text", "content": "Error loading rules." } };
  }
}

function getReply(input) {
  if (!botEnabled) return null; // Return null if bot is disabled
  
  if (!input) return repliesConfig['default'];
  const normalizedInput = input.trim().toLowerCase();
  return repliesConfig[normalizedInput] || repliesConfig['default'];
}

function updateReplies(newConfig) {
  try {
    fs.writeFileSync(REPLIES_PATH, JSON.stringify(newConfig, null, 2));
    repliesConfig = newConfig;
    return true;
  } catch (err) {
    console.error('[ReplyEngine] Save failed:', err);
    return false;
  }
}

function setBotStatus(status) {
  botEnabled = status;
}

function getBotStatus() {
  return botEnabled;
}

function getConfig() {
    return repliesConfig;
}

loadReplies();

module.exports = {
  getReply,
  loadReplies,
  updateReplies,
  setBotStatus,
  getBotStatus,
  getConfig
};