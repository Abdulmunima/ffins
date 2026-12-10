// Data layer: Supabase with anonymous accounts. Every call fails soft, so the
// app keeps working on this device when the network or the backend is down.
import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;
const sb = URL && KEY ? createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

const ok = (r, what) => { if (r.error) { console.warn('ffins db:', what, r.error.message); return null; } return r.data ?? true; };
const safe = fn => async (...a) => { if (!db.online) return null; try { return await fn(...a); } catch (e) { console.warn('ffins db:', e.message); return null; } };

export const db = {
  online: false,
  uid: null,

  async init() {
    if (!sb) return false;
    try {
      let { data: { session } } = await sb.auth.getSession();
      if (!session) {
        const r = await sb.auth.signInAnonymously();
        if (r.error) { console.warn('ffins db: anonymous sign-in', r.error.message); return false; }
        session = r.data.session;
      }
      this.uid = session.user.id;
      this.online = true;
      return true;
    } catch (e) { console.warn('ffins db:', e.message); return false; }
  },

  // everything that belongs to this device's account
  loadMine: safe(async () => {
    const u = db.uid;
    const [p, l, r, s, f, k] = await Promise.all([
      sb.from('profiles').select('handle').eq('id', u).maybeSingle(),
      sb.from('logs').select('*').eq('user_id', u).order('day'),
      sb.from('reviews').select('*').eq('user_id', u),
      sb.from('shelf').select('frag,kind').eq('user_id', u),
      sb.from('follows').select('kind,target').eq('user_id', u),
      sb.from('likes').select('item').eq('user_id', u),
    ]);
    return { profile: ok(p, 'profile'), logs: ok(l, 'logs') || [], reviews: ok(r, 'reviews') || [], shelf: ok(s, 'shelf') || [], follows: ok(f, 'follows') || [], likes: ok(k, 'likes') || [] };
  }),

  handleFree: safe(async h => {
    const r = await sb.from('profiles').select('id').eq('handle', h).maybeSingle();
    if (r.error) return null;
    return !r.data || r.data.id === db.uid;
  }),
  saveProfile: safe(async h => ok(await sb.from('profiles').upsert({ id: db.uid, handle: h }), 'save profile')),

  setFollow: safe(async (kind, target, on) => on
    ? ok(await sb.from('follows').upsert({ user_id: db.uid, kind, target }), 'follow')
    : ok(await sb.from('follows').delete().match({ user_id: db.uid, kind, target }), 'unfollow')),
  setShelf: safe(async (frag, kind, on) => on
    ? ok(await sb.from('shelf').upsert({ user_id: db.uid, frag, kind }), 'shelf')
    : ok(await sb.from('shelf').delete().match({ user_id: db.uid, frag, kind }), 'unshelf')),
  setLike: safe(async (item, on) => on
    ? ok(await sb.from('likes').upsert({ user_id: db.uid, item }), 'like')
    : ok(await sb.from('likes').delete().match({ user_id: db.uid, item }), 'unlike')),

  // a day's log; one per day, so saving again replaces it
  saveLog: safe(async e => {
    const row = { user_id: db.uid, day: e.d, frag: e.f, frag2: e.f2 || null, rating: e.r, compliments: e.k || 0, occasion: e.o || null, note: e.t || null, visibility: e.v === 'me' ? 'me' : 'all' };
    const r = await sb.from('logs').upsert(row, { onConflict: 'user_id,day' }).select('id,code').single();
    return ok(r, 'save log') || null;
  }),
  saveReview: safe(async (frag, m) => ok(await sb.from('reviews').upsert({
    user_id: db.uid, frag, stars: m.s, body: m.t, longevity: m.lon || null, projection: m.proj || null, fbw: m.fbw || null, updated_at: new Date().toISOString(),
  }), 'save review')),
  interest: safe(async (kind, target, note) => ok(await sb.from('interest').insert({ user_id: db.uid, kind, target: target || null, note: note || null }), 'interest')),

  // public reads
  fragReviews: safe(async frag => ok(await sb.from('reviews')
    .select('user_id,stars,body,longevity,projection,fbw,updated_at,profiles(handle)')
    .eq('frag', frag).order('updated_at', { ascending: false }).limit(50), 'frag reviews')),
  logByCode: safe(async code => ok(await sb.from('logs').select('*,profiles(handle)').eq('code', code).maybeSingle(), 'log')),
  recentLogs: safe(async () => ok(await sb.from('logs').select('*,profiles(handle)')
    .eq('visibility', 'all').order('created_at', { ascending: false }).limit(30), 'recent logs')),
  profileByHandle: safe(async h => {
    const p = ok(await sb.from('profiles').select('id,handle,created_at').eq('handle', h).maybeSingle(), 'profile by handle');
    if (!p) return null;
    const [l, r, s] = await Promise.all([
      sb.from('logs').select('*').eq('user_id', p.id).eq('visibility', 'all').order('day', { ascending: false }).limit(60),
      sb.from('reviews').select('*').eq('user_id', p.id).order('updated_at', { ascending: false }),
      sb.from('shelf').select('frag,kind').eq('user_id', p.id),
    ]);
    return { ...p, logs: ok(l) || [], reviews: ok(r) || [], shelf: ok(s) || [] };
  }),
  guess: safe(async (log_id, pick) => ok(await sb.from('guesses').insert({ log_id, pick, user_id: db.uid }), 'guess')),
  guessStats: safe(async log_id => {
    const [all, right] = await Promise.all([
      sb.from('guesses').select('id', { count: 'exact', head: true }).eq('log_id', log_id),
      sb.from('guesses').select('id', { count: 'exact', head: true }).eq('log_id', log_id).eq('correct', true),
    ]);
    return { n: all.count || 0, right: right.count || 0 };
  }),
};
