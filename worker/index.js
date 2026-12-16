// Cloudflare Worker: a thin, locked-down proxy between the portfolio and Groq.
// The Groq key lives only here (as a secret), never in the website code.
import { SYSTEM_PROMPT } from './knowledge.js'

const MODEL = 'openai/gpt-oss-120b'
const MAX_BODY_BYTES = 8 * 1024
const MAX_MESSAGES = 8
const MAX_CHARS = 500

// Best-effort fallback limiter (per isolate). The RATE_LIMITER binding in
// wrangler.toml is the real limiter.
const hits = new Map()
function localLimit(ip, limit = 10, windowMs = 60_000) {
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs)
  arr.push(now)
  hits.set(ip, arr)
  if (hits.size > 5000) hits.clear()
  return arr.length <= limit
}

const json = (body, status, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra },
  })

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || ''
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
    const originOk = allowed.includes(origin)
    const cors = originOk
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          Vary: 'Origin',
        }
      : {}

    if (request.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors })
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors)
    if (!originOk) return json({ error: 'Forbidden' }, 403, cors)
    if (!env.GROQ_API_KEY) return json({ error: 'Not configured' }, 500, cors)

    // Rate limit per visitor IP
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    let allowedByLimiter = true
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip })
      allowedByLimiter = success
    } else {
      allowedByLimiter = localLimit(ip)
    }
    if (!allowedByLimiter) return json({ error: 'Too many requests' }, 429, cors)

    // Read and validate the body
    let raw
    try {
      raw = await request.text()
    } catch {
      return json({ error: 'Bad request' }, 400, cors)
    }
    if (raw.length > MAX_BODY_BYTES) return json({ error: 'Too large' }, 413, cors)

    let data
    try {
      data = JSON.parse(raw)
    } catch {
      return json({ error: 'Bad request' }, 400, cors)
    }
    if (!data || !Array.isArray(data.messages)) return json({ error: 'Bad request' }, 400, cors)

    // Only user/assistant roles, capped count and length. Visitors can never send a "system" message.
    const messages = data.messages
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-MAX_MESSAGES)
      .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return json({ error: 'Bad request' }, 400, cors)
    }

    try {
      const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          // gpt-oss is a reasoning model: keep thinking short, never return it,
          // and leave room so the answer is not cut off by the reasoning.
          reasoning_effort: 'low',
          include_reasoning: false,
          max_completion_tokens: 800,
          temperature: 0.4,
        }),
        signal: AbortSignal.timeout(15000),
      })
      if (!upstream.ok) return json({ error: 'Upstream error' }, 502, cors)
      const out = await upstream.json()
      const reply = out?.choices?.[0]?.message?.content
      if (typeof reply !== 'string') return json({ error: 'Upstream error' }, 502, cors)
      return json({ reply: reply.trim() }, 200, cors)
    } catch {
      return json({ error: 'Upstream error' }, 502, cors)
    }
  },
}