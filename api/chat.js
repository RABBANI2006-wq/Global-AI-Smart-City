import { snapshot } from '../lib/sim.js';
const describe = c => `${c.name}: traffic ${Math.round(c.traffic)}%, AQI ${Math.round(c.aqi)}, grid ${Math.round(c.energy)}%, transit ${Math.round(c.transit)}% on time, ${c.temp.toFixed(1)}°C.`;
function rules(q, cities) {
  const named = cities.filter(c => q.includes(c.name.toLowerCase()));
  if (named.length) return named.map(describe).join(' ');
  const key = /air|aqi|pollut/.test(q) ? 'aqi' : /traffic|congest/.test(q) ? 'traffic' : /energy|grid|power/.test(q) ? 'energy' : /transit|bus|metro/.test(q) ? 'transit' : null;
  if (!key) return 'Ask me about a city, or about air, traffic, energy or transit.';
  const s = [...cities].sort((a, b) => b[key] - a[key]);
  const label = { aqi: 'AQI', traffic: 'Traffic', energy: 'Grid load', transit: 'Transit on time' }[key];
  return `${label}: highest is ${s[0].name} (${Math.round(s[0][key])}), lowest is ${s.at(-1).name} (${Math.round(s.at(-1)[key])}).`;
}
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Use POST.' });
  const q = String(req.body?.message || '').slice(0, 500);
  const cities = snapshot();
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300,
        system: `You are a smart city assistant. Answer briefly from this simulated data: ${cities.map(describe).join(' ')}`,
        messages: [{ role: 'user', content: q }] }) });
    const text = (await r.json()).content?.find(b => b.type === 'text')?.text;
    if (text) return res.status(200).json({ reply: text });
  } catch (e) { console.error(e.message); }
  res.status(200).json({ reply: rules(q.toLowerCase(), cities) });
}
