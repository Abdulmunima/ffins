// What a link is about. Read with the public key, so row-level security leaves out anything set to "Only me".
// Same public values as .env, which only the build reads.
const U = 'https://yxxwsjqatyclatedolht.supabase.co', K = 'sb_publishable_M9PP2yXXGST_h9XzdF-f-w_tTCy5fbA';
const get = async (table, q) => { const r = await fetch(`${U}/rest/v1/${table}?${q}`, { headers: { apikey: K }, signal: AbortSignal.timeout(5000) }); if (!r.ok) throw Error(table + ' ' + r.status); return r.json() };
const is = v => 'eq.' + encodeURIComponent(v);
export const bottle = p => `${U}/storage/v1/object/public/bottles/${p}`;
const frags = async ids => { ids = ids.filter(i => /^[\w-]{1,120}$/.test(i)); if (!ids.length) return []; const r = await get('fragrances', `select=id,name,house,img&id=in.(${ids.join(',')})`); return ids.map(i => r.find(x => x.id === i)).filter(Boolean) };
/* k: p a post, g the guessing game, l a list, u a profile, f a perfume */
export async function about(k, a) {
  if (!/^[\w.-]{1,120}$/.test(a || '')) return null;
  if (k === 'p' || k === 'g') { const [l] = await get('logs', `select=note,frag,frag2,day,profiles(handle)&visibility=eq.all&code=${is(a)}`); if (!l) return null; const who = l.profiles.handle;
    if (k === 'g') return { title: `Guess what ${who} is wearing`, text: 'Tap to guess. No account needed.', big: `What is ${who} wearing?`, bottles: [] };   // never says which perfume
    const fs = await frags([l.frag, l.frag2].filter(Boolean)); if (!fs.length) return null; const names = fs.map(f => f.name).join(' + ');
    return { title: `${who} wore ${names}`, text: l.note || `${fs[0].name} by ${fs[0].house}`, big: l.note || names, under: l.note ? names : fs[0].house, by: '@' + who, bottles: fs } }
  if (k === 'l') { const [l] = await get('lists', `select=title,note,items,profiles(handle)&visibility=eq.all&code=${is(a)}`); if (!l) return null; const n = l.items.length, fs = await frags(l.items.slice(0, 12).map(i => i.f));
    return { title: l.title, text: l.note || `${n} ${n === 1 ? 'perfume' : 'perfumes'}, picked by ${l.profiles.handle}`, big: l.title, under: `${n} ${n === 1 ? 'perfume' : 'perfumes'}`, by: '@' + l.profiles.handle, bottles: fs } }
  if (k === 'u') { const [p] = await get('profiles', `select=handle,bio,top&handle=${is(a.toLowerCase())}`); if (!p) return null; const fs = await frags((p.top || []).filter(Boolean));
    return { title: `${p.handle} on ffins`, text: p.bio || `See what ${p.handle} wears.`, big: p.handle, under: p.bio || '', bottles: fs } }
  if (k === 'f') { const [f] = await frags([a]); if (!f) return null; return { title: `${f.name} by ${f.house}`, text: 'See who’s wearing it on ffins.', big: f.name, under: f.house, bottles: [f] } }
  return null;
}
