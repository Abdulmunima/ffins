// Recommendations. Two signals:
//   1. what a perfume smells like (its notes), which works from the first day
//   2. what people who love the same perfumes also love, which grows as people join
// Every pick carries a plain reason, so nobody has to trust a black box.
import { F, G, H, fr } from './catalog.js';

const SAME = { incense: 'frankincense', cedarwood: 'cedar', 'vanilla bean': 'vanilla' };
const key = n => SAME[n.toLowerCase()] || n.toLowerCase();
let N = 0, SEEN = new Map(), VEC = new Map();

// rare notes say more than common ones; the main smell counts too
function vectors() {
  if (N === F.length) return; N = F.length; SEEN = new Map(); VEC = new Map();
  for (const f of F) for (const k of new Set(f.no.map(n => key(n[0])))) SEEN.set(k, (SEEN.get(k) || 0) + 1);
  for (const f of F) {
    const v = new Map(), add = (k, x) => v.set(k, (v.get(k) || 0) + x);
    for (const [n, g] of f.no) { add('n:' + key(n), Math.log(1 + N / SEEN.get(key(n))) / 2); add('g:' + g, .6) }
    if (!f.user || f.known) add('g:' + f.g, 1.2);
    if (!f.no.length) add('?' + f.id, 2.4);   // we don't know its notes, so be less sure about it
    const len = Math.hypot(...v.values()) || 1; for (const [k, x] of v) v.set(k, x / len); VEC.set(f.id, v);
  }
}
const dot = (a, b) => { let s = 0; for (const [k, x] of a) if (b.has(k)) s += x * b.get(k); return s };
const shared = (a, b) => { const bs = new Set(b.no.map(n => key(n[0]))); return [...new Map(a.no.filter(n => bs.has(key(n[0]))).map(n => [key(n[0]), n[0].toLowerCase()])).entries()].sort((x, y) => SEEN.get(x[0]) - SEEN.get(y[0])).map(x => x[1]).slice(0, 2) };
const smells = (a, b) => { const s = shared(a, b), kind = a.g === b.g && `Same kind of smell: ${G[a.g][2].toLowerCase()}`; return s.length > 1 || s.length && !kind ? `Both have ${s.join(' and ')}` : kind ? kind + (s.length ? `, with ${s[0]}` : '') : 'They smell alike' };

// how much someone likes each perfume, from -2 to about 3
export function taste(me) {
  const t = new Map(), add = (id, x) => fr(id) && t.set(id, (t.get(id) || 0) + x), rated = new Map();
  for (const l of [...me.logs].reverse()) if (+l.rating) rated.set(l.frag, +l.rating);
  for (const r of me.reviews) rated.set(r.frag, +r.stars);
  for (const [id, s] of rated) add(id, s >= 4 ? s - 3 : s >= 3 ? 0 : -(3 - s));
  for (const s of me.shelf) if (!(rated.get(s.frag) < 3.5)) add(s.frag, s.kind === 'want' ? .7 : .8);
  const worn = {}; for (const l of me.logs) worn[l.frag] = (worn[l.frag] || 0) + 1;
  for (const id in worn) if (!(rated.get(id) < 3.5)) add(id, Math.min(worn[id], 5) * .15);
  return t;
}
export const loved = me => [...taste(me)].filter(x => x[1] > .5).sort((a, b) => b[1] - a[1]).map(x => x[0]);

// one brand or one smell shouldn't fill the list
function spread(xs, n) { const by = {}, out = [], rest = []; for (const x of xs) { const h = x.f.h, g = 'g:' + x.f.g; if ((by[h] || 0) < 2 && (by[g] || 0) < Math.max(2, n / 4)) { by[h] = (by[h] || 0) + 1; by[g] = (by[g] || 0) + 1; out.push(x) } else rest.push(x) } return [...out, ...rest].slice(0, n) }
const crowd = s => s && s.n ? (s.avg - 3) * .05 * Math.min(s.n, 10) / 10 : 0;

// me: the person's own data. also: rows from also_love, or null when they couldn't be loaded.
export function picksFor(me, also, stats, n = 18) {
  vectors();
  const t = taste(me), likes = [...t].filter(x => x[1] > .5), nots = [...t].filter(x => x[1] < 0); if (!likes.length) return [];
  const skip = new Set([...me.logs.map(l => l.frag), ...me.logs.map(l => l.frag2), ...me.reviews.map(r => r.frag), ...me.shelf.map(s => s.frag), ...me.hidden]);
  const people = new Map(); for (const r of also || []) { const x = people.get(r.frag) || { s: 0, top: null }; x.s += (t.get(r.src) || .5) * r.people / Math.sqrt(r.fans); if (!x.top || r.people > x.top.people) x.top = r; people.set(r.frag, x) }
  const out = [];
  for (const f of F) {
    if (skip.has(f.id)) continue; const v = VEC.get(f.id), sims = likes.map(([id, w]) => [id, dot(v, VEC.get(id)) * Math.min(w, 2) ** .5]).sort((a, b) => b[1] - a[1]);
    const like = sims[0][1] * .7 + sims.slice(0, 5).reduce((a, x) => a + x[1], 0) / Math.min(5, sims.length) * .3;
    const bad = Math.max(0, ...nots.map(([id, w]) => dot(v, VEC.get(id)) * Math.min(1, -w))), p = people.get(f.id), src = fr(sims[0][0]);
    const s = like - bad * .6 + (p ? Math.min(p.s, 4) * .3 : 0) + crowd(stats[f.id]); if (s < .25) continue;
    const from = p && fr(p.top.src);
    out.push({ f, s, short: from ? `${p.top.people} fans of ${from.n} love it` : `Like ${src.n}`, why: from ? `${p.top.people} people who love ${from.n} love this too` : `Because you like ${src.n}. ${smells(f, src)}` });
  }
  return spread(out.sort((a, b) => b.s - a.s), n).sort((a, b) => b.s - a.s);
}

// perfumes close to this one, for anyone, signed in or not
export function similar(f, stats, n = 8) {
  vectors(); const v = VEC.get(f.id); if (!v || !v.size) return [];
  return spread(F.filter(x => x.id !== f.id).map(x => ({ f: x, s: dot(v, VEC.get(x.id)) + crowd(stats[x.id]) })).filter(x => x.s > .4).sort((a, b) => b.s - a.s).slice(0, 24).map(x => ({ ...x, why: smells(x.f, f) })), n).sort((a, b) => b.s - a.s);
}
