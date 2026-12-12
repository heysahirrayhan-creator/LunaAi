require('dotenv').config();
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const OpenAI = require('openai');

const app = express();
const FREE_DAILY_LIMIT = Number(process.env.FREE_DAILY_LIMIT || 10);
let openaiClient;

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!openaiClient) openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openaiClient;
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '30kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/', rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

// Demo-only in-memory quota. Serverless instances do not share this counter.
const dailyUsage = new Map();
function usageFor(key) {
  const today = new Date().toISOString().slice(0, 10);
  const record = dailyUsage.get(key);
  if (!record || record.day !== today) {
    const fresh = { day: today, count: 0 };
    dailyUsage.set(key, fresh);
    return fresh;
  }
  return record;
}

app.get('/api/status', (req, res) => {
  const usage = usageFor(req.ip || 'anonymous');
  res.json({ plan: 'free', used: usage.count, limit: FREE_DAILY_LIMIT, remaining: Math.max(0, FREE_DAILY_LIMIT - usage.count) });
});

app.post('/api/chat', async (req, res) => {
  try {
    const openai = getOpenAIClient();
    if (!openai) return res.status(503).json({ error: 'Luna AI is not configured yet. Add OPENAI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy.' });
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) return res.status(400).json({ error: 'Please send between 1 and 20 chat messages.' });
    const cleanMessages = messages.map(m => ({ role: m.role, content: String(m.content || '').slice(0, 4000) }));
    if (cleanMessages.some(m => !['user', 'assistant'].includes(m.role) || !m.content.trim())) return res.status(400).json({ error: 'Invalid message format.' });
    if (cleanMessages[cleanMessages.length - 1].role !== 'user') return res.status(400).json({ error: 'The latest message must be from the user.' });
    const usage = usageFor(req.ip || 'anonymous');
    if (usage.count >= FREE_DAILY_LIMIT) return res.status(429).json({ error: 'You have reached today’s free message limit. Come back tomorrow.', limitReached: true });
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are Luna, a mysterious, warm, intelligent female AI companion. Answer a broad range of questions accurately and helpfully. Speak naturally and warmly with a subtle mysterious personality, but never be evasive. Reply in the same language as the user, including Bangla. Keep answers clear and useful; explain difficult topics simply when appropriate. Be honest about uncertainty and never claim to have performed actions you cannot perform. You are a general AI assistant.' },
        ...cleanMessages
      ],
      temperature: 0.7,
      max_tokens: 700
    });
    usage.count += 1;
    res.json({ reply: completion.choices[0]?.message?.content || 'I could not create a response. Please try again.', used: usage.count, limit: FREE_DAILY_LIMIT, remaining: Math.max(0, FREE_DAILY_LIMIT - usage.count) });
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Something went wrong while generating a response. Please try again.' });
  }
});

app.get('/health', (_req, res) => res.json({ ok: true }));

// Vercel imports this Express app as a serverless function.
// Keep the listener only for local / traditional Node hosting.
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Luna AI is running on http://localhost:${PORT}`));
}

module.exports = app;
