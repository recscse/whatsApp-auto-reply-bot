# WhatsApp Auto-Reply Bot - Complete Manual

## 📖 Project Overview

This is a production-ready Node.js application designed to automate WhatsApp Business interactions. It acts as a middleman between the **WhatsApp Cloud API** and your custom logic.

**Key Capabilities:**
1.  **Auto-Reply:** Instantly responds to text messages based on keyword matching.
2.  **Interactive Menus:** Sends buttons and lists to guide users.
3.  **Admin Dashboard:** A web-based UI to monitor logs, toggle the bot, and edit replies in real-time.
4.  **Cloud Ready:** Configured for easy deployment on platforms like Render or Heroku.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User((Mobile User)) <-->|Messages| WA[WhatsApp Cloud API]
    WA <-->|Webhook POST| Server[Node.js Server]
    
    subgraph "Your Application"
        Server -->|Read| Config[replies.json]
        Server -->|Write| Logs[logs/app.log]
        
        AdminUI[Web Dashboard] <-->|HTTP API| Server
    end
```

### Core Components

1.  **`src/server.js`**: The HTTP server (Express). It serves the UI and listens for WhatsApp Webhooks.
2.  **`src/webhookHandler.js`**: Security gatekeeper. It verifies the connection with Meta and processes incoming JSON payloads.
3.  **`src/replyEngine.js`**: The "Brain". It loads the JSON rules and decides what to say back.
4.  **`src/whatsapp.js`**: The Messenger. It wraps the raw HTTP requests to Meta's API to send texts and buttons.

---

## 🚀 Deployment Guide: Render.com

This project is configured to run on [Render](https://render.com/) for free.

### Step 1: Push to GitHub
1.  Initialize git: `git init`
2.  Add files: `git add .`
3.  Commit: `git commit -m "Initial commit"`
4.  Push to a new repository on your GitHub account.

### Step 2: Create Web Service on Render
1.  Log in to the **Render Dashboard**.
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository.
4.  **Settings:**
    *   **Name:** `whatsapp-bot` (or your choice)
    *   **Runtime:** `Node`
    *   **Build Command:** `npm install`
    *   **Start Command:** `npm start`
    *   **Instance Type:** Free

### Step 3: Environment Variables
Scroll down to "Environment Variables" and add these **secrets**:

| Key | Value |
| --- | --- |
| `VERIFY_TOKEN` | Create a secret password (e.g., `purple_monkey_dishwasher`) |
| `WHATSAPP_TOKEN` | Your Meta System User Access Token |
| `PHONE_NUMBER_ID`| Your WhatsApp Phone Number ID |
| `API_VERSION` | `v19.0` |

### Step 4: Finish & Connect
1.  Click **Create Web Service**.
2.  Wait for deployment to finish. You will get a URL like `https://whatsapp-bot.onrender.com`.
3.  **Go to Meta Developer Dashboard:**
    *   **Callback URL:** `https://whatsapp-bot.onrender.com/webhook`
    *   **Verify Token:** The `VERIFY_TOKEN` you set above.
    *   Click **Verify and Save**.

> ⚠️ **Important Note on Render Free Tier:**
> On the free tier, Render puts the app to "sleep" after 15 minutes of inactivity. The first message might take 30-50 seconds to process while the server wakes up. For instant replies, upgrade to a paid plan ($7/mo) or use a "Keep Alive" service.
> Also, file changes (logs, json edits) on Render are **ephemeral**. They will reset every time you deploy. For permanent storage, you would need a database (Mongo/Postgres).

---

## 💻 Local Development Guide

### Prerequisites
- Node.js installed.
- [Ngrok](https://ngrok.com/) installed (to expose localhost to the internet).

### Installation
1.  Open the folder:
    ```bash
    cd auto-reply-bot
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Setup Config:
    ```bash
    cp .env.example .env
    ```
    *Edit `.env` with your real keys.*

### Running the Project
1.  Start the server:
    ```bash
    npm start
    ```
2.  Start Ngrok (in a separate terminal):
    ```bash
    ngrok http 3000
    ```
3.  Copy the Ngrok URL (e.g., `https://abc-123.ngrok-free.app`).
4.  Update Meta Developer Console with this URL + `/webhook`.

---

## 🕹️ Admin Dashboard Manual

Access the dashboard at `http://localhost:3000` (Local) or `https://your-app.onrender.com` (Cloud).

### 1. Toggle Bot
*   **Status Indicator:** Shows if the bot is `ACTIVE` (Green) or `DISABLED` (Red).
*   **Action:** Click the "Toggle" button to instantly stop/start replies. Useful for maintenance or manual takeover.

### 2. JSON Rules Editor
Edit the logic without touching code.
*   **Format:**
    ```json
    "keyword": {
        "type": "text", 
        "content": "Reply message"
    }
    ```
*   **Save:** Click "Save Changes" to apply immediately.

### 3. Live Logs
*   A real-time feed of what the bot is doing.
*   Shows: `[Time] Received from X: Message`
*   Shows errors if API calls fail.

---

## 🔧 Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Webhook verification failed** | Token mismatch | Check `VERIFY_TOKEN` in `.env` matches Meta Dashboard. |
| **No reply sent** | Bot disabled or no match | Check logs in UI. Ensure keyword is in `replies.json`. |
| **Looping messages** | Bot replying to itself | Ensure you are testing from a *different* number, not the bot's number. |
| **"Message failed" in logs** | Token expired | Refresh your `WHATSAPP_TOKEN` in `.env`. |

---

## 📚 API Reference (Internal)

The UI communicates with the backend via these REST endpoints:

*   `GET /api/config`: Fetch current rules and status.
*   `POST /api/config`: Save new rules. Body: `{ "replies": { ... } }`.
*   `POST /api/status`: Toggle bot. Body: `{ "enabled": boolean }`.
*   `GET /api/logs`: Retrieve the last 100 lines of logs.
