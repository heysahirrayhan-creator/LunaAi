# Luna AI — Mysterious AI Companion for WordPress

A responsive AI chatbot with a mysterious girl persona named Luna. It answers in Bangla or English and includes browser-based voice playback so visitors can listen to Luna's replies.

## Features
- Premium dark interface with responsive layout and light-mode toggle
- Luna avatar and persona
- OpenAI API integration through a Node.js/Express backend (API key stays server-side)
- Browser text-to-speech playback for assistant replies (voice availability depends on the visitor's browser/device)
- Suggested prompts, new conversation, typing state and error handling
- Demo free-tier daily message limit
- WordPress shortcode plugin: `[lunaai]`

## Run locally
Requires Node.js 20+ and an OpenAI API key.

```bash
npm install
cp .env.example .env
```

Set `OPENAI_API_KEY` in `.env`, then run `npm start` and open http://localhost:3000.

## Deploy the chatbot server
Deploy to a Node.js host such as Render or Railway. Set `OPENAI_API_KEY`, optional `OPENAI_MODEL`, and `FREE_DAILY_LIMIT` in the host's environment settings. Build command: `npm install`; start command: `npm start`.

## Install in WordPress
1. Zip the `wordpress-plugin/luna-ai-embed` folder and upload it under **Plugins → Add New Plugin → Upload Plugin**.
2. Activate the plugin.
3. Open **Settings → Luna AI** and enter the public URL of the deployed Node.js server.
4. Add `[lunaai]` to a WordPress page or post.

## Important notes
The voice feature currently uses the browser's built-in speech synthesis; voice quality and Bangla voice support vary by device/browser. OpenAI TTS is not configured. The free counter is in-memory and IP-based, so it resets when the server restarts and is not suitable for production billing. Never commit `.env` or expose your OpenAI API key. OpenAI API usage may incur charges.