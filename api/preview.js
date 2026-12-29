// The page that WhatsApp, iMessage, X and others read to show a link. People get the app itself (see vercel.json).
import { about } from './_data.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export default async function (req, res) {
  const { k, a } = req.query, site = 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'ffins.vercel.app'); let d = null; try { d = await about(k, a) } catch (e) { console.error(e.message) }
  const t = d ? d.title : 'ffins · log, rate and share perfume', s = d ? d.text : 'Remember every perfume you wear. Find your next one.', img = d ? `${site}/api/card?k=${k}&a=${encodeURIComponent(a)}` : site + '/og.jpg', url = d ? `${site}/${k}/${encodeURIComponent(a)}` : site;
  res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'public, s-maxage=300');
  res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(t)}</title><meta name="description" content="${esc(s)}"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(s)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${esc(url)}"><meta property="og:site_name" content="ffins"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"></head><body><h1>${esc(t)}</h1><p>${esc(s)}</p><a href="${esc(url)}">Open in ffins</a></body></html>`);
}
