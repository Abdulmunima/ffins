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
const POST = '*,profiles(handle),comments(count)';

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
  deleteMe: () => w(sb.rpc('delete_my_account')),
  handleFree: async h => { const r = await w(sb.from('profiles').select('id').eq('handle', h).maybeSingle()); return r.error ? null : !r.data || r.data.id === db.uid; },
  saveAbout: x => w(sb.from('profiles').update({ bio: x.bio || null, top: x.top }).eq('id', db.uid)),
  // private: only its owner can read these
  saveCity: c => w(sb.from('private_details').upsert({ user_id: db.uid, city: c || null, updated_at: new Date().toISOString() })),
  saveHidden: ids => w(sb.from('private_details').upsert({ user_id: db.uid, hidden: ids.slice(-500), updated_at: new Date().toISOString() })),
  saveProfile: h => w(sb.from('profiles').upsert({ id: db.uid, handle: h })),

  // everything that belongs to the person signed in
  async mine() {
    const u = db.uid, all = await Promise.all([
      rd(sb.from('profiles').select('handle,created_at,bio,top').eq('id', u)),
      rd(sb.from('logs').select(POST).eq('user_id', u).order('day', { ascending: false }).order('created_at', { ascending: false })),
      rd(sb.from('reviews').select('*').eq('user_id', u).order('updated_at', { ascending: false })),
      rd(sb.from('shelf').select('frag,kind').eq('user_id', u).order('created_at', { ascending: false })),
      rd(sb.from('follows').select('target').eq('user_id', u).eq('kind', 'user')),
      rd(sb.from('likes').select('item').eq('user_id', u)),
      rd(sb.from('private_details').select('city,hidden').eq('user_id', u)),
    ]);
    if (all.includes(null)) return null;
    const [p, logs, reviews, shelf, follows, likes, priv] = all;
    return { profile: p[0] || null, city: priv[0] && priv[0].city || '', hidden: priv[0] && priv[0].hidden || [], logs, reviews, shelf, follows: follows.map(x => x.target), likes: likes.map(x => x.item) };
  },
  setFollow: (id, on) => on ? w(sb.from('follows').upsert({ user_id: db.uid, kind: 'user', target: id })) : w(sb.from('follows').delete().match({ user_id: db.uid, kind: 'user', target: id })),
  setShelf: (frag, kind, on) => on ? w(sb.from('shelf').upsert({ user_id: db.uid, frag, kind }, { ignoreDuplicates: true })) : w(sb.from('shelf').delete().match({ user_id: db.uid, frag, kind })),
  setLike: (item, on) => on ? w(sb.from('likes').upsert({ user_id: db.uid, item }, { ignoreDuplicates: true })) : w(sb.from('likes').delete().match({ user_id: db.uid, item })),
  saveLog(row, id) {
    row = { ...row, user_id: db.uid };
    return w((id ? sb.from('logs').update(row).eq('id', id) : sb.from('logs').upsert(row, { onConflict: 'user_id,day,frag' })).select(POST).single());
  },
  deleteLog: id => w(sb.from('logs').delete().eq('id', id)),
  saveReview: row => w(sb.from('reviews').upsert({ ...row, user_id: db.uid, updated_at: new Date().toISOString() }).select().single()),
  deleteReview: frag => w(sb.from('reviews').delete().match({ user_id: db.uid, frag })),
  addFrag: (name, house, family) => w(sb.from('fragrances').insert({ name, house, family: family || null, created_by: db.uid }).select().single()),
  comment: (log_id, body) => w(sb.from('comments').insert({ log_id, body, user_id: db.uid })),
  deleteComment: id => w(sb.from('comments').delete().eq('id', id)),
  report: (item, reason) => w(sb.from('reports').insert({ item, reason, user_id: db.uid })),
  claim: (house, note) => w(sb.from('interest').insert({ kind: 'claim', target: house, note, user_id: db.uid })),

  // public reads
  userFrags: () => rd(sb.from('fragrances').select('*').order('created_at').limit(1000)),
  stats: () => rd(sb.from('frag_stats').select('*').limit(1000)),
  likeCounts: async items => { if (!items.length) return {}; const r = await rd(sb.from('like_counts').select('*').in('item', items)); return Object.fromEntries((r || []).map(x => [x.item, x.n])); },
  feed: (ids, n) => { if (ids && !ids.length) return Promise.resolve([]); let q = sb.from('logs').select(POST).eq('visibility', 'all'); if (ids) q = q.in('user_id', ids); return rd(q.order('created_at', { ascending: false }).limit(n)); },
  alsoLove: ids => rd(sb.rpc('also_love', { mine: ids })),
  fragReviews: frag => rd(sb.from('reviews').select('*,profiles(handle)').eq('frag', frag).order('updated_at', { ascending: false }).limit(50)),
  async post(code) { const r = await rd(sb.from('logs').select(POST).eq('code', code)); return r && (r[0] || { missing: 1 }); },
  comments: id => rd(sb.from('comments').select('*,profiles(handle)').eq('log_id', id).order('created_at').limit(200)),
  people: q => { let s = sb.from('profiles').select('id,handle'); if (q) s = s.ilike('handle', '%' + q.replace(/[^a-z0-9._]/g, '').replace(/_/g, '\\_') + '%'); return rd(s.order('created_at', { ascending: false }).limit(20)); },
  async person(h) {
    const p = await rd(sb.from('profiles').select('id,handle,created_at,bio,top').eq('handle', h)); if (!p) return null; if (!p[0]) return { missing: 1 };
    const id = p[0].id, all = await Promise.all([
      rd(sb.from('logs').select(POST).eq('user_id', id).eq('visibility', 'all').order('day', { ascending: false }).limit(60)),
      rd(sb.from('reviews').select('*').eq('user_id', id).order('updated_at', { ascending: false }).limit(60)),
      rd(sb.from('shelf').select('frag,kind').eq('user_id', id)), db.followers(id),
    ]);
    return all.includes(null) ? null : { ...p[0], logs: all[0], reviews: all[1], shelf: all[2], followers: all[3] };
  },
  async followers(id) { const r = await sb.from('follows').select('*', { count: 'exact', head: true }).eq('kind', 'user').eq('target', id); return r.error ? null : r.count || 0; },
  guess: (log_id, pick) => w(sb.from('guesses').insert({ log_id, pick, correct: false, user_id: db.uid })),
  async guessStats(log_id) {
    const n = x => { let q = sb.from('guesses').select('id', { count: 'exact', head: true }).eq('log_id', log_id); if (x) q = q.eq('correct', true); return q; };
    const [a, b] = await Promise.all([n(), n(1)]); return { n: a.count || 0, right: b.count || 0 };
  },
};
