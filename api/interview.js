const { randomUUID } = require('node:crypto');

const limits = new Map();
function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || body.website) return null;
  const result = {};
  for (const field of ['fullName', 'emailAddress', 'companyName', 'designation', 'location', 'workMode', 'country', 'countryCode', 'nationalNumber', 'contactNumber']) {
    if (typeof body[field] !== 'string' || body[field].length > 150) return null;
    result[field] = body[field].trim();
  }
  if (!result.fullName || !result.companyName || !result.designation || !result.country || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.emailAddress)) return null;
  if (!/^\+[1-9]\d{0,2}$/.test(result.countryCode) || (result.nationalNumber && (!/^\d{6,14}$/.test(result.nationalNumber) || !/^\+[1-9]\d{7,14}$/.test(result.contactNumber)))) return null;
  if (result.contactNumber !== (result.nationalNumber ? result.countryCode + result.nationalNumber : '') || (result.nationalNumber && result.countryCode === '+91' && !/^[6-9]\d{9}$/.test(result.nationalNumber))) return null;
  if (!['', 'WFM', 'WFO', 'Hybrid'].includes(result.workMode)) return null;
  return result;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin;
  const legacyOrigin = 'https://captaincm84.github.io';
  if (origin && origin !== legacyOrigin && origin !== `https://${req.headers.host}` && origin !== `http://${req.headers.host}`) return res.status(403).json({error: 'Origin not allowed'});
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST, OPTIONS'); return res.status(405).json({error: 'Method not allowed'}); }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).json({error: 'JSON required'});
  const details = validate(req.body);
  if (!details) return res.status(400).json({error: 'Invalid form details'});
  const hook = process.env.ZAPIER_INTERVIEW_WEBHOOK_URL;
  let url;
  try { url = new URL(hook); } catch { return res.status(503).json({error: 'Booking service not configured'}); }
  if (url.protocol !== 'https:' || url.hostname !== 'hooks.zapier.com') return res.status(503).json({error: 'Booking service not configured'});
  // Basic instance-local abuse protection; configure durable Vercel Firewall/rate limiting before production.
  const now = Date.now();
  for (const [key, value] of limits) if (value.until <= now) limits.delete(key);
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const limit = limits.get(ip) || {count: 0, until: now + 60_000};
  if (limit.count >= 3) return res.status(429).json({error: 'Please wait before resubmitting'});
  limit.count++; limits.set(ip, limit);
  const submissionId = randomUUID();
  // Zapier's published field mapping uses the nested querystring keys. Keep the
  // personal data in the JSON body, never in a URL. Escape spreadsheet formulas
  // and preserve the + prefix in phone numbers when Sheets parses the values.
  const sheetSafe = Object.fromEntries(Object.entries(details).map(([key, value]) => [key, /^[=+\-@]/.test(value) ? "'" + value : value]));
  const payload = {querystring: {...sheetSafe, submissionId, submittedAt: new Date().toISOString()}};
  try {
    const response = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload), redirect: 'error', signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('Webhook rejected');
    // Accepted by Zapier is not a guarantee that the downstream spreadsheet row was created.
    return res.status(202).json({accepted: true, submissionId});
  } catch {
    return res.status(502).json({error: 'Booking service unavailable'});
  }
};
module.exports.validate = validate;

