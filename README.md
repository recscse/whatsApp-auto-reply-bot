# WhatsApp Auto-Reply Bot with Admin UI

![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![License](https://img.shields.io/badge/License-ISC-blue.svg)

A professional, production-ready WhatsApp automation bot featuring a **web-based Admin Dashboard**, **JSON-based rule engine**, and **Cloud API integration**.

## 📖 Documentation

**[👉 READ THE COMPLETE MANUAL (DOCUMENTATION.md)](./DOCUMENTATION.md)**

The manual covers:
*   Architecture Diagrams
*   **Step-by-step Render Deployment**
*   Full Admin UI Guide
*   Troubleshooting & API Reference

## ✨ Quick Start (Local)

1.  **Install**: `npm install`
2.  **Config**: `cp .env.example .env` (Add your keys)
3.  **Run**: `npm start`
4.  **UI**: Open `http://localhost:3000`
5.  **Expose**: `ngrok http 3000` -> Update Meta Webhook.

## 🖥️ Features

*   **Zero-Code Logic**: Edit replies via the web dashboard.
*   **Live Monitoring**: Watch messages stream in real-time.
*   **Kill Switch**: Instantly disable the bot from the UI.
*   **Rich Media**: Supports Buttons and Lists.

## 📂 Project Structure

```
auto-reply-bot/
├── src/              # Source Code
│   ├── server.js     # Express App
│   ├── whatsapp.js   # API Wrapper
│   └── ...
├── public/           # Frontend (Admin UI)
├── data/             # JSON Rules
├── logs/             # Text Logs
└── DOCUMENTATION.md  # Detailed Guide
```