const axios = require('axios');
require('dotenv').config();

const GRAPH_API_URL = 'https://graph.facebook.com';
const API_VERSION = process.env.API_VERSION || 'v19.0';

/**
 * Sends a WhatsApp message using the Cloud API.
 * @param {string} to - The recipient's phone number.
 * @param {object} messageData - The message payload (JSON).
 */
async function sendMessage(to, messageData) {
  try {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.PHONE_NUMBER_ID;

    if (!token || !phoneId) {
      console.error('ERROR: Missing WHATSAPP_TOKEN or PHONE_NUMBER_ID in .env');
      return;
    }

    const url = `${GRAPH_API_URL}/${API_VERSION}/${phoneId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      ...messageData
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[WhatsApp] Message sent to ${to}: ${response.status} ${response.statusText}`);
    return response.data;
  } catch (error) {
    console.error('[WhatsApp] Send failed:', error.response ? error.response.data : error.message);
    throw error;
  }
}

/**
 * Helper to send a simple text message.
 */
async function sendText(to, text) {
  return sendMessage(to, {
    type: 'text',
    text: { body: text }
  });
}

/**
 * Helper to send interactive buttons.
 */
async function sendButtons(to, bodyText, buttons) {
  // buttons array example: [{ id: 'btn1', title: 'Yes' }, { id: 'btn2', title: 'No' }]
  // API limits: Max 3 buttons.
  const formattedButtons = buttons.map(btn => ({
    type: 'reply',
    reply: {
      id: btn.id,
      title: btn.title
    }
  }));

  return sendMessage(to, {
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: bodyText },
      action: {
        buttons: formattedButtons
      }
    }
  });
}

module.exports = {
  sendMessage,
  sendText,
  sendButtons
};
