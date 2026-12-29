// Example people in the real app, so it doesn't look empty before people join.
// They come from the demo's made-up world and never reach the database:
//   - every one is labelled "Example" on screen
//   - they don't count towards ratings, picks or any totals
//   - likes and follows on them are only remembered on this device
// They disappear by themselves once ENOUGH people have signed up. Set ENOUGH to 0 to switch them off today.
import { loaded } from './catalog.js';

const ENOUGH = 50;
export const isExample = id => /^(?:[a-z]:)?demo-/.test(id || '');

export function addExamples(db) {
  const live = { ...db }; let x, names = [];
  const ready = (async () => { if (!ENOUGH) return false; const [n, m] = await Promise.all([live.countPeople(), loaded.then(() => import('./demo.js'))]); if (n === null || n >= ENOUGH) return false; x = m.demoDb; names = m.startExamples(); return db.examples = true })().catch(() => false);
  const key = () => 'ffins-ex:' + db.uid, kept = () => { try { return { likes: [], follows: [], ...JSON.parse(localStorage.getItem(key()) || '{}') } } catch { return { likes: [], follows: [] } } };
  const keep = (k, id, on) => { const s = kept(); s[k] = s[k].filter(i => i !== id); if (on) s[k].push(id); try { localStorage.setItem(key(), JSON.stringify(s)) } catch { } return { data: 1 } };
  // real things first, examples after them
  const then = (mine, name, n = 1e3) => async (...a) => { const r = await mine(...a); return !r || !await ready || r.length >= n ? r : [...r, ...await x[name](...a)].slice(0, n) };
  const either = (test, name) => async (...a) => test(a[0]) && await ready ? x[name](...a) : live[name](...a);
  const byCode = c => /^demo/.test(c || '');

  Object.assign(db, {
    examples: false,
    async feed(ids, n) { const real = await live.feed(ids && ids.filter(i => !isExample(i)), n); return !real || real.length >= n || !await ready ? real : [...real, ...await x.feed(ids && ids.filter(isExample), n)].slice(0, n) },
    lists: n => then(live.lists, 'lists', n)(n), listsWith: then(live.listsWith, 'listsWith'), fragReviews: then(live.fragReviews, 'fragReviews'), people: then(live.people, 'people'),
    post: either(byCode, 'post'), list: either(byCode, 'list'), comments: either(isExample, 'comments'), guessStats: either(isExample, 'guessStats'),
    guess: (id, pick) => isExample(id) ? Promise.resolve({}) : live.guess(id, pick),
    async person(h) { const p = await live.person(h); return p && p.missing && await ready ? x.person(h) : p },
    async followers(id) { return isExample(id) ? await x.followers(id) + (kept().follows.includes(id) ? 1 : 0) : live.followers(id) },
    async likeCounts(items) {
      const ex = items.filter(isExample), [a, b] = await Promise.all([live.likeCounts(items.filter(i => !isExample(i))), ex.length && await ready ? x.likeCounts(ex) : {}]), l = kept().likes;
      for (const i of ex) b[i] = (b[i] || 0) + (l.includes(i) ? 1 : 0); return { ...a, ...b };
    },
    setLike: async (i, on) => isExample(i) ? keep('likes', i, on) : live.setLike(i, on), setFollow: async (i, on) => isExample(i) ? keep('follows', i, on) : live.setFollow(i, on),
    async mine() { const m = await live.mine(); if (m && await ready) { const k = kept(); m.likes.push(...k.likes); m.follows.push(...k.follows) } return m },
    async handleFree(h) { return await ready && names.includes(h) ? false : live.handleFree(h) },
    photoUrl: (p, little) => p.startsWith('/img/demo/') ? p : live.photoUrl(p, little),
  });
  return db;
}
