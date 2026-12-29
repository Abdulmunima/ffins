// Data layer: Supabase with email accounts. Guests can read everything public.
// Reads return null when they fail, so screens can offer "try again".
// Writes return {error} with a sentence a person can act on.
import { createClient } from '@supabase/supabase-js';

const URL_ = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_KEY;
const sb = createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const say = e => {
  const c = e && (e.code || ''), m = (e && e.message || '').toLowerCase();
  if (c === 'invalid_credentials') return 'That email and password don’t match. Check them and try again.';
  if (c === 'user_already_exists' || c === 'email_exists') return 'That email already has an account. Log in instead.';
  if (c === 'weak_password') return 'Choose a stronger password: 8 characters or more.';
  if (c === 'same_password') return 'That’s already your password. Choose a new one.';
  if (c === 'email_not_confirmed') return 'Open the link we emailed you first, then log in.';
  if (c === 'email_address_invalid' || c === 'validation_failed') return 'That email address doesn’t look right.';
  if (c === 'email_address_not_authorized' || c === 'over_email_send_rate_limit' || m.includes('sending')) return 'We can’t send email to that address right now. Please try again later.';
  if (c === 'over_request_rate_limit') return 'Too many tries. Wait a minute and try again.';
  if (c === '23505') return 'taken';
  if (m.includes('fetch') || m.includes('network')) return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
};
const w = async p => { try { const r = await p; if (r.error) { console.warn('ffins:', r.error.message); return { error: say(r.error) }; } return { data: r.data }; } catch (e) { return { error: say(e) }; } };
const rd = async p => { const r = await w(p); return r.error ? null : r.data; };
const POST = '*,profiles(handle,avatar),comments(count)', LIST = '*,profiles(handle,avatar,look)';

// Photos: public posts and profile pictures sit in an open bucket; "Only me" posts in one only their owner can read.
// Each post photo is saved twice, full size and small (the small one fills calendars and lists).
const bucket = v => v === 'me' ? 'private-photos' : 'photos', small = p => p.replace('.jpg', '-s.jpg');
async function upload(bk, big, little) {
  const path = `${db.uid}/${crypto.randomUUID()}.jpg`, o = { contentType: 'image/jpeg', cacheControl: '31536000' };
  const rs = await Promise.all([w(sb.storage.from(bk).upload(path, big, o)), ...(little ? [w(sb.storage.from(bk).upload(small(path), little, o))] : [])]), bad = rs.find(x => x.error);
  if (bad) { drop(bk, path); return { error: bad.error.startsWith('No connection') ? bad.error : 'Your photo didn’t upload. Please try again.' }; } return { path };
}
const drop = (bk, path) => w(sb.storage.from(bk).remove([path, small(path)]));
const grab = async (bk, path) => { const r = await w(sb.storage.from(bk).download(path)); return r.data || null; };
// private pictures open through links that stop working after a week
async function withSrc(logs) {
  const ls = logs.filter(l => l.photo && l.visibility === 'me'); if (!ls.length) return logs;
  const r = await rd(sb.storage.from('private-photos').createSignedUrls(ls.flatMap(l => [l.photo, small(l.photo)]), 604800)), by = Object.fromEntries((r || []).map(x => [x.path, x.signedUrl]));
  for (const l of ls) { l.src = by[l.photo]; l.thumb = by[small(l.photo)]; } return logs;
}

export const db = {
  uid: null, email: null, anon: false,
  use(s) { this.uid = s ? s.user.id : null; this.email = s ? s.user.email || null : null; this.anon = !!(s && s.user.is_anonymous); },
  async session() { try { const { data } = await sb.auth.getSession(); this.use(data.session); } catch { this.use(null); } return this.uid; },
  onAuth(fn) { sb.auth.onAuthStateChange((ev, s) => { this.use(s); setTimeout(() => fn(ev), 0); }); },

  // accounts
  async signUp(email, password, handle) {
    const r = await w(sb.auth.signUp({ email, password, options: { data: { handle }, emailRedirectTo: location.origin } }));
    if (r.data) { this.use(r.data.session); if (!r.data.session) return { confirm: true }; }
    return r;
  },
  async signIn(email, password) { const r = await w(sb.auth.signInWithPassword({ email, password })); if (r.data) this.use(r.data.session); return r; },
  signOut: () => w(sb.auth.signOut({ scope: 'local' })),
  forgot: email => w(sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/reset' })),
  setPassword: password => w(sb.auth.updateUser({ password })),
  // people who started before accounts existed: attach an email to what they already have
  async upgrade(email, password) {
    const a = await w(sb.auth.updateUser({ email })); if (a.error) return a;
    if (!a.data.user.email) return { confirm: true };
    const b = await w(sb.auth.updateUser({ password })); if (!b.error) { this.email = email; this.anon = false; } return b;
  },
  wantedHandle: async () => { const { data } = await sb.auth.getUser(); return data.user && data.user.user_metadata && data.user.user_metadata.handle || ''; },
  // files first: once the account is gone nobody could remove them
  async deleteMe() {
    for (const bk of ['photos', 'private-photos']) for (;;) {
      const l = await w(sb.storage.from(bk).list(db.uid, { limit: 500 })); if (l.error) return l; if (!l.data.length) break;
      const x = await w(sb.storage.from(bk).remove(l.data.map(f => db.uid + '/' + f.name))); if (x.error) return x; if (!x.data.length) return { error: 'We couldn’t delete your photos. Please try again.' };
    }
    return w(sb.rpc('delete_my_account'));
  },
  photoUrl: (path, little) => sb.storage.from('photos').getPublicUrl(little ? small(path) : path).data.publicUrl,
  handleFree: async h => { const r = await w(sb.from('profiles').select('id').eq('handle', h).maybeSingle()); return r.error ? null : !r.data || r.data.id === db.uid; },
  async saveAbout(x, blob, old) {
    let avatar = x.avatar || null; if (blob) { const u = await upload('photos', blob); if (u.error) return u; avatar = u.path; }
    const r = await w(sb.from('profiles').update({ bio: x.bio || null, top: x.top, avatar }).eq('id', db.uid));
    if (r.error) { if (blob) drop('photos', avatar); return r; } if (old && old !== avatar) drop('photos', old); return { data: { avatar } };
  },
  // cover photo, colours, signature and what opens first
  async saveLook(look, cover, blob, old) {
    if (blob) { const u = await upload('photos', blob); if (u.error) return u; cover = u.path; }
    const r = await w(sb.from('profiles').update({ look, cover: cover || null }).eq('id', db.uid));
    if (r.error) { if (blob) drop('photos', cover); return r; } if (old && old !== cover) drop('photos', old); return { data: { cover: cover || null } };
  },
  // private: only its owner can read these
  saveCity: c => w(sb.from('private_details').upsert({ user_id: db.uid, city: c || null, updated_at: new Date().toISOString() })),
  saveHidden: ids => w(sb.from('private_details').upsert({ user_id: db.uid, hidden: ids.slice(-500), updated_at: new Date().toISOString() })),
  saveProfile: h => w(sb.from('profiles').upsert({ id: db.uid, handle: h })),

  // everything that belongs to the person signed in
  async mine() {
    const u = db.uid, all = await Promise.all([
      rd(sb.from('profiles').select('handle,created_at,bio,top,avatar,cover,look').eq('id', u)),
      rd(sb.from('logs').select(POST).eq('user_id', u).order('day', { ascending: false }).order('created_at', { ascending: false })),
      rd(sb.from('reviews').select('*').eq('user_id', u).order('updated_at', { ascending: false })),
      rd(sb.from('shelf').select('frag,kind').eq('user_id', u).order('created_at', { ascending: false })),
      rd(sb.from('follows').select('target').eq('user_id', u).eq('kind', 'user')),
      rd(sb.from('likes').select('item').eq('user_id', u)),
      rd(sb.from('private_details').select('city,hidden').eq('user_id', u)),
      rd(sb.from('admins').select('user_id')),
      rd(sb.from('lists').select(LIST).eq('user_id', u).order('updated_at', { ascending: false })),
    ]);
    if (all.includes(null)) return null;
    const [p, logs, reviews, shelf, follows, likes, priv, adm, lists] = all; await withSrc(logs);
    return { profile: p[0] || null, admin: !!adm.length, city: priv[0] && priv[0].city || '', hidden: priv[0] && priv[0].hidden || [], logs, reviews, shelf, lists, follows: follows.map(x => x.target), likes: likes.map(x => x.item) };
  },
  setFollow: (id, on) => on ? w(sb.from('follows').upsert({ user_id: db.uid, kind: 'user', target: id })) : w(sb.from('follows').delete().match({ user_id: db.uid, kind: 'user', target: id })),
  setShelf: (frag, kind, on) => on ? w(sb.from('shelf').upsert({ user_id: db.uid, frag, kind }, { ignoreDuplicates: true })) : w(sb.from('shelf').delete().match({ user_id: db.uid, frag, kind })),
  setLike: (item, on) => on ? w(sb.from('likes').upsert({ user_id: db.uid, item }, { ignoreDuplicates: true })) : w(sb.from('likes').delete().match({ user_id: db.uid, item })),
  // pic: {big, small} for a new photo. old: the post being changed, so its files can move or go
  async saveLog(row, id, pic, old) {
    row = { ...row, user_id: db.uid }; const bk = bucket(row.visibility), was = old && old.photo, obk = old && bucket(old.visibility);
    if (!pic && row.photo && was && obk !== bk) { const [a, b] = await Promise.all([grab(obk, was), grab(obk, small(was))]); if (!a) return { error: 'We couldn’t move your photo. Please try again.' }; pic = { big: a, small: b || a }; }
    let fresh = null; if (pic) { const u = await upload(bk, pic.big, pic.small); if (u.error) return u; row.photo = fresh = u.path; }
    const r = await w((id ? sb.from('logs').update(row).eq('id', id) : sb.from('logs').upsert(row, { onConflict: 'user_id,day,frag' })).select(POST).single());
    if (r.error) { if (fresh) drop(bk, fresh); return r; } if (was && was !== row.photo) drop(obk, was);
    await withSrc([r.data]); return r;
  },
  async deleteLog(l) { const r = await w(sb.from('logs').delete().eq('id', l.id)); if (!r.error && l.photo) await drop(bucket(l.visibility), l.photo); return r; },
  // lists: an ordered set of perfumes, kept in one row
  saveList: (row, id) => w((id ? sb.from('lists').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id) : sb.from('lists').insert({ ...row, user_id: db.uid })).select(LIST).single()),
  deleteList: id => w(sb.from('lists').delete().eq('id', id)),
  lists: n => rd(sb.from('lists').select(LIST).eq('visibility', 'all').order('created_at', { ascending: false }).limit(n)),
  async list(code) { const r = await rd(sb.from('lists').select(LIST).eq('code', code)); return r && (r[0] || { missing: 1 }); },
  listsWith: frag => rd(sb.from('lists').select(LIST).eq('visibility', 'all').contains('items', JSON.stringify([{ f: frag }])).order('created_at', { ascending: false }).limit(10)),
  saveReview: row => w(sb.from('reviews').upsert({ ...row, user_id: db.uid, updated_at: new Date().toISOString() }).select().single()),
  deleteReview: frag => w(sb.from('reviews').delete().match({ user_id: db.uid, frag })),
  addFrag: (name, house, family) => w(sb.from('fragrances').insert({ name, house, family: family || null, created_by: db.uid }).select().single()),
  comment: (log_id, body) => w(sb.from('comments').insert({ log_id, body, user_id: db.uid })),
  deleteComment: id => w(sb.from('comments').delete().eq('id', id)),
  report: (item, reason) => w(sb.from('reports').insert({ item, reason, user_id: db.uid })),
  // admins only; the database checks
  openReports: () => rd(sb.rpc('open_reports')),
  async settle(x, act) { const a = x.about || {}, paths = (x.item[0] === 'u' ? [a.avatar, a.cover] : [a.photo]).filter(Boolean), r = await w(sb.rpc('settle_report', { what: x.item, act })); if (!r.error && act !== 'keep') await Promise.all(paths.map(p => drop('photos', p))); return r; },
  newFrags: () => rd(sb.from('fragrances').select('id,name,house,family').eq('status', 'new').order('created_at').limit(100)),
  reviewFrag: a => w(sb.rpc('review_frag', a)),
  claim: (house, note) => w(sb.from('interest').insert({ kind: 'claim', target: house, note, user_id: db.uid })),

  countPeople: async () => { const r = await sb.from('profiles').select('id', { count: 'exact', head: true }); return r.error ? null : r.count; },

  // public reads
  catalog: () => rd(sb.rpc('catalog')),
  bottleUrl: (p, little) => `${URL_}/storage/v1/object/public/bottles/${little ? p.replace('.png', '-s.png') : p}`,
  // perfumes people just added, and any changed since the list that ships with the site was made
  async news(since) { let q = sb.from('fragrances').select('id,name,house,family,notes,img,strength,status'); q = since ? q.or(`status.eq.new,updated_at.gt."${since}"`) : q.eq('status', 'new'); const r = await rd(q.order('created_at').limit(1000)); return r && r.map(x => [x.id, x.name, x.house, x.family, x.notes, x.img, x.strength, 0, x.status === 'new' ? 1 : 0]); },
  stats: () => rd(sb.from('frag_stats').select('*').limit(1000)),
  likeCounts: async items => { if (!items.length) return {}; const r = await rd(sb.from('like_counts').select('*').in('item', items)); return Object.fromEntries((r || []).map(x => [x.item, x.n])); },
  feed: (ids, n) => { if (ids && !ids.length) return Promise.resolve([]); let q = sb.from('logs').select(POST).eq('visibility', 'all'); if (ids) q = q.in('user_id', ids); return rd(q.order('created_at', { ascending: false }).limit(n)); },
  alsoLove: ids => rd(sb.rpc('also_love', { mine: ids })),
  fragReviews: frag => rd(sb.from('reviews').select('*,profiles(handle,avatar)').eq('frag', frag).order('updated_at', { ascending: false }).limit(50)),
  async post(code) { const r = await rd(sb.from('logs').select(POST).eq('code', code)); return r && (r[0] || { missing: 1 }); },
  comments: id => rd(sb.from('comments').select('*,profiles(handle,avatar)').eq('log_id', id).order('created_at').limit(200)),
  people: q => { let s = sb.from('profiles').select('id,handle,avatar'); if (q) s = s.ilike('handle', '%' + q.replace(/[^a-z0-9._]/g, '').replace(/_/g, '\\_') + '%'); return rd(s.order('created_at', { ascending: false }).limit(20)); },
  // one request for the whole profile. Followers are counted separately, once we know who it is
  async person(h) {
    let q = sb.from('profiles').select(`id,handle,created_at,bio,top,avatar,cover,look,logs(${POST}),reviews(*),shelf(frag,kind),lists(${LIST})`).eq('handle', h).eq('logs.visibility', 'all').eq('lists.visibility', 'all');
    for (const [t, by] of [['logs', 'day'], ['reviews', 'updated_at'], ['lists', 'updated_at']]) q = q.order(by, { referencedTable: t, ascending: false }).limit(60, { referencedTable: t });
    const p = await rd(q); return p && (p[0] || { missing: 1 });
  },
  async followers(id) { const r = await sb.from('follows').select('*', { count: 'exact', head: true }).eq('kind', 'user').eq('target', id); return r.error ? null : r.count || 0; },
  guess: (log_id, pick) => w(sb.from('guesses').insert({ log_id, pick, correct: false, user_id: db.uid })),
  async guessStats(log_id) {
    const n = x => { let q = sb.from('guesses').select('id', { count: 'exact', head: true }).eq('log_id', log_id); if (x) q = q.eq('correct', true); return q; };
    const [a, b] = await Promise.all([n(), n(1)]); return { n: a.count || 0, right: b.count || 0 };
  },
};
