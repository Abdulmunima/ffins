// The picture on a link preview, 1200 by 630
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from '@vercel/og';
import { about, bottle } from './_data.js';
const font = (n, name, weight) => ({ name, weight, data: readFileSync(join(process.cwd(), 'api/_fonts', n)) });
const h = (style, ...children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const cap = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
/* the photo and its shape. The size sits at a fixed place in a PNG */
const pic = async (f, i, all) => { if (!f.img) return null; try { const r = await fetch(bottle(all.length > 2 ? f.img.replace('.png', '-s.png') : f.img), { signal: AbortSignal.timeout(4000) }), b = Buffer.from(await r.arrayBuffer()); if (!r.ok || b.toString('latin1', 1, 4) !== 'PNG') return null; return { src: 'data:image/png;base64,' + b.toString('base64'), w: b.readUInt32BE(16), h: b.readUInt32BE(20) } } catch { return null } };
export default async function (req, res) {
  let d = null; try { d = await about(req.query.k, req.query.a) } catch (e) { console.error(e.message) } if (!d) { res.statusCode = 302; res.setHeader('location', '/og.jpg'); return res.end() }
  const drawn = s => /^[\u0000-\u024f\u2010-\u2026\s]*$/.test(s), words = drawn(d.big), big = cap(words ? d.big : drawn(d.under || '') && d.under || 'ffins', 110), under = words && drawn(d.under || '') ? cap(d.under || '', 60) : '';   // words these fonts can't draw go in the text under the picture
  const ps = (await Promise.all(d.bottles.map(pic))).filter(Boolean).slice(0, 3), H = ps.length > 2 ? 280 : ps.length > 1 ? 360 : 500, W = ps.length ? 640 : 1056, n = big.length, size = !ps.length && n < 60 ? 128 : n < 14 ? 136 : n < 30 ? 108 : n < 60 ? 80 : 60;
  const im = new ImageResponse(h({ width: 1200, height: 630, background: '#F1F0EE', color: '#161616', fontFamily: 'sans', fontSize: 32 }, h({ width: 1064, height: 510, margin: '60px 68px', justifyContent: 'space-between' },
    h({ flexDirection: 'column', justifyContent: 'space-between', width: W, height: 510 },
      h({ flexDirection: 'column' }, h({ fontFamily: 'serif', fontSize: size, lineHeight: 1, letterSpacing: '-0.02em' }, big), under ? h({ marginTop: 26, color: '#66635F' }, under) : null),
      h({ alignItems: 'baseline', gap: 28 }, h({ fontFamily: 'bold', fontSize: 52, letterSpacing: '-0.06em' }, 'ffins'), d.by && drawn(d.by) ? h({}, d.by) : null)),
    ps.length ? h({ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 14 }, ...ps.map(p => { const k = Math.min(H / p.h, (ps.length > 2 ? 135 : ps.length > 1 ? 190 : 380) / p.w); return { type: 'img', props: { src: p.src, width: Math.round(p.w * k), height: Math.round(p.h * k) } } })) : null)),
    { width: 1200, height: 630, fonts: [font('serif.ttf', 'serif', 400), font('sans.ttf', 'sans', 500), font('bold.ttf', 'bold', 700)] });
  const out = Buffer.from(await im.arrayBuffer()); res.setHeader('content-type', 'image/png'); res.setHeader('cache-control', 'public, max-age=600, s-maxage=3600'); res.end(out);
}
