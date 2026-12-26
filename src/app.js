import { db as liveDb } from './db.js';
import { demoDb, inDemo, leaveDemo } from './demo.js';
import { G, H, F, fr, addUserFrag, houseId } from './catalog.js';
import { picksFor, loved, similar } from './picks.js';
import { seed, pal, stars, FONTS, makeCard, clues } from './share.js';
import { openPhoto, place, move, zoom, finish } from './photo.js';
import './style.css';

const db = inDemo ? demoDb : liveDb;   // /demo runs the same app on made-up people

/* ---------- state ---------- */
const app = document.getElementById('app');
let ME = null;                  // {profile, logs, reviews, shelf, follows, likes} once signed in
let V_ = 'home', A_ = null;     // current screen and its argument
let sheet = null, tmp = {}, form = {}, ready = false, listed = false, depth = 0, STATS = {}, LIKES = {};
let ui = { q: '', fam: '', feed: 'all', n: 20, tab: '', more: 40 };
let CACHE = {}, asked = {};
const signedIn = () => !!(ME && ME.profile);
const own = k => ME ? ME.shelf.filter(x => x.kind === k && fr(x.frag)).map(x => x.frag) : [];

/* ---------- small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dkey(new Date());
const dayD = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) };
const fmt = k => { const t = today(); if (k === t) return 'today'; const y = new Date(); y.setDate(y.getDate() - 1); if (k === dkey(y)) return 'yesterday'; const d = dayD(k); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }) };
const plural = (n, w, ws) => `${n.toLocaleString('en-GB')} ${n === 1 ? w : ws || w + 's'}`;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
const ICON = { search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', back: '<path d="M15 5l-7 7 7 7"/>', share: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', home: '<path d="M4 11l8-6.5 8 6.5V20h-5.5v-5h-5v5H4z"/>', user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', gear: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.2"/><circle cx="9" cy="16" r="2.2"/>', talk: '<path d="M5 5.5h14v10h-8l-4 3.5v-3.5H5z"/>', star: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700l5.600-.7z"/>', mark: '<path d="M7 4h10v16l-5-4-5 4z"/>', own: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 12.300l2.500 2.500 5-5.300"/>', photo: '<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13" r="3.400"/>', flag: '<path d="M6 20V5h11l-2 3.500 2 3.500H6"/>', more: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>' };
const ic = (n, sw = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 3200) }
const copyText = (u, msg) => navigator.clipboard ? navigator.clipboard.writeText(u).then(() => toast(msg), () => toast(u)) : toast(u);

/* data for a screen: fetched when you arrive, kept on screen while it refreshes */
function use(key, fn) { if (!asked[key]) { asked[key] = 1; fn().then(v => { if (v !== null) CACHE[key] = v; else if (CACHE[key] === undefined) CACHE[key] = { err: 1 }; draw() }) } return CACHE[key] }
const refresh = key => { delete asked[key] };
const wait = v => !v ? '<p class="mute load" role="status">Loading…</p>' : v.err ? '<div class="empty"><p class="m0">We couldn’t load this.</p><button class="pill s w mt" data-act="retry">Try again</button></div>' : '';
async function withLikes(p) { const v = await p; if (Array.isArray(v)) Object.assign(LIKES, await db.likeCounts(v.map(x => 'l:' + x.id))); return v }

/* ---------- pictures ---------- */
/* a perfume is its bottle photo, or its name on one soft colour when we have no photo */
const TONE = { cit: ['#EFE5B8', '#54460D'], flo: ['#DED5E6', '#43305B'], grn: ['#D3DFCD', '#2F4A2C'], spi: ['#EFCBB8', '#6E2410'], aq: ['#CBDDE4', '#1E4556'], smk: ['#D8D7D2', '#33393B'], fru: ['#EFCCC7', '#6B2530'], ros: ['#F0D1D7', '#74203A'], wfl: ['#F1E4D4', '#5E4428'], msk: ['#E6DACE', '#54402F'], dry: ['#DCDFC8', '#3F4A26'], ear: ['#D6D4BE', '#3F3D22'], van: ['#F0DFC2', '#64400F'], cof: ['#D9C5B4', '#4A2C1A'], tob: ['#DECAA7', '#4F3710'], lea: ['#DDC1AA', '#57290F'], booz: ['#EFCCA0', '#66300E'], oud: ['#D5C5D0', '#47203F'], saf: ['#F2D1A0', '#6B350A'], hon: ['#F3DDA6', '#5F410A'], dat: ['#E6CDB8', '#5B2C17'] };
const tone = f => { const [b, k] = TONE[f.g] || TONE.msk; return `background:${b};color:${k}` };
const bottle = f => `background-image:url(/img/b/${f.id}.jpg)`;
const pic = (f, cls = '', o = {}) => f.img ? `<span class="pic bt ${cls}" style="${bottle(f)}"></span>` : `<span class="pic ty ${cls}" style="${tone(f)}">${o.h1 ? `<h1 class="nm">${esc(f.n)}</h1>` : `<span${f.n.length > 16 || f.n.split(/\s+/).some(w => w.length > 9) ? ' class="long"' : ''}>${esc(f.n)}</span>`}</span>`;
const mark = f => f.img ? `<span class="mark bt" style="${bottle(f)}"></span>` : `<span class="mark ty" style="${tone(f)}" aria-hidden="true">${esc([...f.n.replace(/^((the|le|la|un|une)\s+|l[’'])/i, '') || f.n][0].toUpperCase())}</span>`;
const FAMS = Object.keys(G);
/* photos people add. Ones already loaded show at once when the screen redraws */
const LOADED = new Set();
addEventListener('load', e => { if (e.target.tagName === 'IMG') LOADED.add(e.target.src) }, true);
const img = (src, alt, cls = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" ${LOADED.has(src) ? 'decoding="sync"' : 'loading="lazy"'}>`;
const photoOf = (l, little) => !l.photo ? '' : little ? l.thumb || (l.visibility === 'me' ? l.src : db.photoUrl(l.photo, 1)) : l.src || db.photoUrl(l.photo);
/* where someone has photographed a perfume themselves, their photo stands in for the bottle */
const ownPic = (u, f) => { const l = u.logs.find(l => l.photo && l.frag === f.id && !l.frag2) || u.logs.find(l => l.photo && l.frag === f.id); return l ? `<span class="pic">${img(photoOf(l, 1), '')}</span>` : pic(f) };
const count = n => n < 1000 ? n : (n / 1000).toFixed(1).replace('.0', '') + 'K';
const thumb = l => l.photo ? `<span class="mark">${img(photoOf(l, 1), '')}</span>` : mark(fr(l.frag));
const AVS = ['#6B4327', '#54705A', '#7A3B4A', '#3F5A73', '#7B5A1E', '#5C4A78', '#35615F', '#8A4B2C'];
const av = (p, lg) => { const { handle: h, avatar: a } = typeof p === 'string' ? { handle: p } : p; return `<span class="av${lg ? ' lg' : ''}" style="background:${AVS[Math.floor(seed(h)() * AVS.length)]}">${a ? img(db.photoUrl(a), '') : esc(h[0].toUpperCase())}</span>` };

/* ---------- addresses ---------- */
const PATHS = { home: '/', search: '/search', you: '/you', login: '/login', signup: '/signup', forgot: '/forgot', reset: '/reset', settings: '/settings', privacy: '/privacy', welcome: '/welcome', picks: '/picks', reports: '/reports' };
const PRE = { frag: 'f', house: 'h', user: 'u', post: 'p', guess: 'g' };
const pathOf = (v, a) => PATHS[v] || '/' + PRE[v] + '/' + encodeURIComponent(a);
function route(p) {
  let a, b; try { [a, b] = p.split('/').filter(Boolean).map(decodeURIComponent) } catch { return ['home', null] }
  if (!a) return ['home', null]; if (a === 'explore') return ['search', null]; if (a === 'diary') return ['you', null];
  const k = Object.keys(PRE).find(k => PRE[k] === a); if (k && b) return [k, k === 'user' ? b.toLowerCase() : b];
  const s = Object.keys(PATHS).find(k => PATHS[k] === '/' + a); return [s || 'home', null]
}
function show(v, a) { V_ = v; A_ = a; sheet = null; form = {}; asked = {}; ui.n = 20; ui.more = 40; ui.month = ui.day = null; draw(true) }
function go(v, a = null, replace) { const u = pathOf(v, a); if (replace) history.replaceState({ d: depth }, '', u); else { depth++; history.pushState({ d: depth }, '', u) } show(v, a) }
const back = () => depth > 0 ? history.back() : go('home', null, true);
addEventListener('popstate', e => { depth = e.state && e.state.d || 0; show(...route(location.pathname)) });
/* ask guests to join, then bring them back to where they were */
let returnTo = null;
function gate() { if (signedIn()) return false; if (!['home', 'login', 'signup'].includes(V_)) returnTo = [V_, A_]; go('signup'); toast('Create a free account to do that.'); return true }
function arrive(fresh) { const r = returnTo; returnTo = null; if (r) go(...r, true); else go(fresh ? 'welcome' : 'home', null, true) }

/* ---------- pieces ---------- */
const hd = (l, r) => `<div class="hd">${l || ''}${r || '<span></span>'}</div>`;
const backB = `<button class="ib" data-act="back" aria-label="Back">${ic('back')}</button>`;
const shareB = `<button class="ib" data-act="copylink" aria-label="Copy link">${ic('share')}</button>`;
const link = (v, a) => `href="${esc(pathOf(v, a))}" data-go="${v}" data-a="${esc(a ?? '')}"`;
const fname = f => `<b>${esc(f.n)}</b><br><span class="mute sm">${esc(H[f.h].n)}</span>`;
const num = x => (+x).toFixed(1).replace('.0', '');
const rate = f => { const s = STATS[f.id]; return s ? `<span class="rt1">${(+s.avg).toFixed(1)} ★</span>` : '' };
const frow = f => `<a class="row" ${link('frag', f.id)}>${mark(f)}<span>${fname(f)}</span>${rate(f)}</a>`;
const tile = f => `<a class="tile" ${link('frag', f.id)}>${pic(f)}<b>${esc(f.n)}</b><span class="mute sm">${esc(H[f.h].n)}</span></a>`;
const followB = (id, h) => ME && id === db.uid ? '' : `<button class="pill s fol ${ME && ME.follows.includes(id) ? 'w' : ''}" data-act="follow" data-id="${id}" aria-label="${ME && ME.follows.includes(id) ? 'Unfollow' : 'Follow'} ${esc(h)}">${ME && ME.follows.includes(id) ? 'Following' : 'Follow'}</button>`;
const prow = p => `<div class="row"><a ${link('user', p.handle)}>${av(p)}</a><a ${link('user', p.handle)}><b>${esc(p.handle)}</b></a>${followB(p.id, p.handle)}</div>`;
const likeB = key => { const on = ME && ME.likes.includes(key), n = LIKES[key] || 0; return `<button data-act="like" data-id="${esc(key)}" aria-pressed="${!!on}" aria-label="Like${n ? `, ${plural(n, 'like')}` : ''}">${ic('heart')}${n || ''}</button>` };
const handleOf = l => l.profiles && l.profiles.handle || ME && l.user_id === db.uid && ME.profile.handle || 'someone';
const whoOf = l => l.profiles || (ME && l.user_id === db.uid ? ME.profile : { handle: 'someone' });
const WENT = { Work: ' to work', Date: ' on a date', Wedding: ' to a wedding', Majlis: ' to the majlis', Eid: ' for Eid', 'Night out': ' on a night out', Gym: ' to the gym' };
const cap = s => s[0].toUpperCase() + s.slice(1);
/* what a post shows: its photo, or the bottle, or both bottles */
const shot = (l, f, b) => l.photo ? img(photoOf(l), `Photo by ${handleOf(l)}`, 'photo') : b ? `<span class="duo">${pic(f)}${pic(b)}</span>` : pic(f);
const flink = f => `<a ${link('frag', f.id)}>${esc(f.n)}</a>`, hlink = f => `<a ${link('house', f.h)}>${esc(H[f.h].n)}</a>`;
function postCard(l, full) {
  const f = fr(l.frag), b = l.frag2 && fr(l.frag2); if (!f) return '';
  const w = whoOf(l), h = w.handle, mine = l.user_id === db.uid, c = l.comments && l.comments[0] ? l.comments[0].count : 0, want = own('want').includes(f.id);
  const stars_ = +l.rating ? `<span class="rt1" aria-label="${+l.rating} out of 5 stars">${num(l.rating)} ★</span>` : '', menu = `<button class="ib" data-act="menu" data-id="${l.id}" aria-label="More options">${ic('more', 3)}</button>`;
  const said = `wore ${b ? 'these' : 'this'}${WENT[l.occasion] || ''}`, only = l.visibility === 'me' ? '<p class="mute sm m0">Only you can see this</p>' : '';
  const who = r => `<div class="who"><a ${link('user', h)}>${av(w)}</a><span class="t"><a ${link('user', h)}><b>${esc(h)}</b></a> <span class="mute">${said}${full ? ' ' + (/^(today|yesterday)$/.test(fmt(l.day)) ? fmt(l.day) : 'on ' + fmt(l.day)) : ''}</span></span>${r}</div>`;
  const brand = b && b.h !== f.h ? hlink(f) + ', ' + hlink(b) : hlink(f), note = (l.note ? `<p class="serif words">${esc(l.note)}</p>` : '') + (l.compliments ? `<p class="mute sm words">Got ${plural(l.compliments, 'compliment')}</p>` : '');
  const share = `<button class="end" data-act="${mine ? 'sharemine' : 'copypost'}" data-id="${mine ? l.id : esc(l.code)}" aria-label="Share">${ic('share')}</button>`;
  if (full) return `<article class="post full"><div class="fx${l.photo ? ' tall' : ''}">${shot(l, f, b)}<div class="over">${backB}<span>${l.visibility === 'all' ? shareB : ''}${menu}</span></div></div>
  ${who(stars_)}<h1 class="h1">${flink(f)}${b ? `<br><span class="mute">+</span> ${flink(b)}` : ''}</h1><p class="mute m0">${brand}</p>${only}${note}
  <div class="acts">${likeB('l:' + l.id)}<span class="n" aria-label="${plural(c, 'comment')}">${ic('talk')}${c || ''}</span>${mine ? share : `<button class="end" data-act="shelf" data-k="want" data-id="${f.id}" aria-pressed="${want}">${ic('mark')}Want</button>`}</div></article>`;
  const plain = !l.photo && !b && !f.img;   // the coloured tile already says the name
  return `<article class="post">${who(`<span class="mute sm">${cap(fmt(l.day))}</span>${menu}`)}<a class="fx${l.photo ? ' tall' : ''}" ${link('post', l.code)} aria-label="Open this post">${shot(l, f, b)}</a>
  <div class="cap"><p class="nm2">${plain ? `<span class="mute">${brand}</span>` : `<b>${flink(f)}${b ? ' + ' + flink(b) : ''}</b>`}</p>${stars_}</div>${plain ? '' : `<p class="mute m0">${brand}</p>`}${only}${note}
  <div class="acts">${likeB('l:' + l.id)}<a class="btn" ${link('post', l.code)} aria-label="Comments${c ? ', ' + c : ''}">${ic('talk')}${c || ''}</a>${share}</div></article>`;
}
function reviewCard(r, showFrag) {
  const f = fr(r.frag); if (!f) return ''; const mine = r.user_id === db.uid, h = r.profiles ? r.profiles.handle : r.handle || (mine ? ME.profile.handle : 'someone');
  const facts = [r.longevity && `Lasted ${r.longevity.replace('Under', 'under')}`, r.projection && SMELL[r.projection], r.fbw && { Yes: 'Would buy a full bottle', Maybe: 'Might buy a full bottle', No: 'Wouldn’t buy a full bottle' }[r.fbw]].filter(Boolean);
  const w = r.profiles || (mine ? ME.profile : { handle: h, avatar: r.avatar });
  return `<article class="rev">${showFrag ? `<div class="who"><a ${link('frag', f.id)} tabindex="-1" aria-hidden="true">${mark(f)}</a><a class="t" ${link('frag', f.id)}>${fname(f)}</a>` : `<div class="who"><a ${link('user', h)}>${av(w)}</a><span class="t"><a ${link('user', h)}><b>${esc(h)}</b></a></span>`}<span class="rt1" aria-label="${+r.stars} out of 5 stars">${num(r.stars)} ★</span>${mine ? `<button class="lk" data-act="rate" data-id="${f.id}">Edit</button>` : `<button class="ib" data-act="report" data-id="r:${r.user_id}:${esc(r.frag)}" aria-label="Report this review">${ic('more', 3)}</button>`}</div>${r.body ? `<p class="serif words">${esc(r.body)}</p>` : ''}${facts.length ? `<p class="mute sm words">${facts.join(' · ')}</p>` : ''}</article>`;
}
const empty = (t, btn = '') => `<div class="empty"><p class="m0">${t}</p>${btn}</div>`;
const LON = ['Under 2h', '2–4h', '4–6h', '6–8h', '8h+'], FBW = ['Yes', 'Maybe', 'No'];
const PRJ = [['Skin', 'Only up close'], ['Moderate', 'An arm’s length'], ['Strong', 'Across a table'], ['Room-filling', 'The whole room']];
const SMELL = { Skin: 'Smells only up close', Moderate: 'Smells at arm’s length', Strong: 'Smells across a table', 'Room-filling': 'Fills the room' };
const OCC = ['Everyday', 'Work', 'Date', 'Wedding', 'Majlis', 'Eid', 'Night out', 'Gym'];

/* ---------- screens ---------- */
const V = {};
const inp = (k, label, o = {}) => `<div class="fld"><label for="i-${k}">${label}</label>${o.hint ? `<p class="hint" id="h-${k}">${o.hint}</p>` : ''}<div class="iw">${o.pre ? `<span class="pre">${o.pre}</span>` : ''}<input id="i-${k}" class="inp${o.pre ? ' haspre' : ''}" data-in="${k}" type="${o.type === 'password' && form.see ? 'text' : o.type || 'text'}" value="${esc(form[k] || '')}" placeholder="${esc(o.ph || '')}" autocomplete="${o.ac || 'off'}" autocapitalize="${o.cap || 'none'}" spellcheck="false" ${o.list ? `list="${o.list}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.hint ? `aria-describedby="h-${k}"` : ''}>${o.type === 'password' ? `<button type="button" class="see" data-act="see">${form.see ? 'Hide' : 'Show'}</button>` : ''}</div></div>`;
const CITIES = ['Doha', 'Al Rayyan', 'Al Wakrah', 'Lusail', 'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Kuwait City', 'Manama', 'Muscat', 'Cairo', 'Amman', 'Beirut', 'Istanbul', 'London', 'Paris', 'New York', 'Los Angeles', 'Toronto', 'Mumbai', 'Delhi', 'Karachi', 'Lahore', 'Kuala Lumpur', 'Jakarta', 'Singapore', 'Sydney'];
const cityInp = () => inp('city', 'City <span class="mute">(optional)</span>', { ac: 'address-level2', cap: 'words', list: 'cities', max: 60, hint: 'Never shown on your profile. We use it to count what’s popular in each city.' }) + `<datalist id="cities">${CITIES.map(c => `<option value="${c}">`).join('')}</datalist>`;
const submit = t => `<p class="ferr" role="alert">${esc(form.err || '')}</p><button class="pill full" type="submit" ${form.busy ? 'disabled' : ''}><span>${form.busy ? 'One moment…' : t}</span>${ic('arrow')}</button>`;
const authPage = (t, sub, body) => `<div class="scr full narrow">${hd(backB)}<h1 class="h1">${t}</h1>${sub ? `<p class="lede">${sub}</p>` : ''}${body}</div>`;
const USERH = { hint: 'Letters, numbers, dots and underscores. This is how people find you.', pre: '@', ac: 'username', max: 24 };

V.signup = () => form.sent ? authPage('Check your email', `We sent a link to <b>${esc(form.email)}</b>. Open it to finish creating your account.`, '<button class="pill full w" data-go="login"><span>I’ve opened it. Log in</span></button>')
  : authPage('Create your account', 'It’s free and takes a minute.', `<form data-form="signup" novalidate>${inp('handle', 'Pick a username', USERH)}${inp('email', 'Email', { type: 'email', ac: 'email', hint: 'Only used to log you in. Never shown to anyone.' })}${inp('password', 'Password', { type: 'password', ac: 'new-password', hint: '8 characters or more.' })}${cityInp()}${submit('Create account')}</form><p class="alt">Already have an account? <a ${link('login')}>Log in</a></p><p class="alt sm mute">By joining you agree to be kind and honest. <a ${link('privacy')}>What we store</a></p>`);
V.login = () => authPage('Welcome back', '', `<form data-form="login" novalidate>${inp('email', 'Email', { type: 'email', ac: 'email' })}${inp('password', 'Password', { type: 'password', ac: 'current-password' })}${submit('Log in')}</form><p class="alt"><a ${link('forgot')}>Forgot your password?</a></p><p class="alt">New here? <a ${link('signup')}>Create an account</a></p>`);
V.forgot = () => form.sent ? authPage('Check your email', `If <b>${esc(form.email)}</b> has an account, a link to choose a new password is on its way.`, '')
  : authPage('Reset your password', 'Tell us your email and we’ll send you a link.', `<form data-form="forgot" novalidate>${inp('email', 'Email', { type: 'email', ac: 'email' })}${submit('Send the link')}</form>`);
V.reset = () => db.uid ? authPage('Choose a new password', '', `<form data-form="reset" novalidate>${inp('password', 'New password', { type: 'password', ac: 'new-password', hint: '8 characters or more.' })}${submit('Save password')}</form>`)
  : authPage('This link has expired', 'Ask for a new one and use it within the hour.', '<button class="pill full" data-go="forgot"><span>Send a new link</span></button>');
/* recommendations */
const myPicks = n => { const ids = loved(ME).slice(0, 60), also = ids.length ? use('also:' + ids.slice().sort().join(), () => db.alsoLove(ids)) : []; return picksFor(ME, Array.isArray(also) ? also : [], STATS, n) };
const pickRow = (p, x) => `<div class="row why"><a ${link('frag', p.f.id)} tabindex="-1" aria-hidden="true">${mark(p.f)}</a><a ${link('frag', p.f.id)}>${fname(p.f)}<br><span class="sm">${esc(p.why)}</span></a>${x ? `<button class="ib" data-act="notforme" data-id="${p.f.id}" aria-label="Not for me: ${esc(p.f.n)}">${ic('x')}</button>` : ''}</div>`;
V.picks = () => { const ps = myPicks(18); return `<div class="scr">${hd(backB)}<h1 class="h1">Picked for you</h1><p class="lede">From what you wear, own and rate. The more you add, the better these get.</p>${ps.length ? `<div class="list">${ps.map(p => pickRow(p, 1)).join('')}</div>` : empty('Rate or add a few perfumes you love and we’ll suggest others.', '<button class="pill s mt" data-go="search">Find perfumes</button>')}</div>` };
const homePicks = () => { const ps = myPicks(18); return ps.length ? `<section class="pks" aria-label="Picked for you"><div class="ph"><h2 class="h2">Picked for you</h2><a class="lk" ${link('picks')}>See all</a></div><div class="rail">${ps.slice(0, 10).map(p => `<div>${tile(p.f)}<p class="sm mute">${esc(p.short)}</p></div>`).join('')}</div></section>` : '' };
const username = () => `<div class="scr full narrow">${hd('<span class="wm">ffins</span>', '<button class="pill s w" data-act="signout">Log out</button>')}<h1 class="h1">Pick a username</h1><form data-form="username" novalidate>${inp('handle', 'Username', USERH)}${submit('Continue')}</form></div>`;

V.welcome = () => { const n = own('have').length; return `<div class="scr full">${hd('<span class="wm">ffins</span>')}<h1 class="h1">Do you own any of these?</h1><p class="lede">Tap the ones you have. You can search for the rest later.</p>
  <div class="pickgrid">${F.filter(f => f.img).map(f => { const on = own('have').includes(f.id); return `<button data-act="shelf" data-k="have" data-id="${f.id}" data-quiet="1" aria-pressed="${on}" class="pk${on ? ' on' : ''}">${mark(f)}<span>${esc(f.n)}</span>${on ? `<i>${ic('check', 2.6)}</i>` : ''}</button>` }).join('')}</div>
  <div class="stick"><button class="pill full" data-go="home"><span>${n ? `Continue with ${plural(n, 'bottle')}` : 'None of these. Continue'}</span>${ic('arrow')}</button></div></div>` };

const STEPS = [['Add what you’re wearing', 'Pick a scent and give it stars.'], ['Keep a diary', 'See everything you’ve worn, owned and wanted.'], ['See what others wear', 'Read honest reviews before you buy.']];
const landing = () => { const feed = use('feed:all', () => withLikes(db.feed(null, 6)));
  return `<div class="scr full land"><section class="hero"><div class="heroin"><div class="hd"><span class="wm">ffins</span><button class="pill s w" data-go="login">Log in</button></div><div><h1>Remember every perfume you wear. Find your next one.</h1><p>ffins is a free app for logging, rating and sharing fragrances.</p><div class="cta"><button class="pill full wh" data-go="signup"><span>Create free account</span>${ic('arrow')}</button><button class="pill full gh" data-go="search"><span>Look around first</span></button></div></div></div></section>
  <h2 class="h2">How it works</h2><ol class="steps">${STEPS.map(([a, b], i) => `<li><i>${i + 1}</i><span><b>${a}</b><br><span class="mute">${b}</span></span></li>`).join('')}</ol>
  ${Array.isArray(feed) && feed.length ? `<h2 class="h2">What people are wearing</h2>${feed.map(l => postCard(l)).join('')}` : ''}<p class="alt sm mute"><a ${link('privacy')}>What we store</a></p></div>` };

V.home = () => {
  if (!signedIn()) return landing();
  const t = ME.logs.filter(l => l.day === today() && fr(l.frag)), steps = [['Add your first scent', ME.logs.length, 'data-act="log"'], ['Add a perfume you own', ME.shelf.some(x => x.kind === 'have'), 'data-go="search"'], ['Follow someone', ME.follows.length, 'data-act="findpeople"']], left = steps.filter(s => !s[1]).length;
  const key = 'feed:' + ui.feed + ':' + ui.n, feed = use(key, () => withLikes(db.feed(ui.feed === 'all' ? null : ME.follows, ui.n)));
  const rep = ME.admin ? use('reports', db.openReports) : null;
  return `<div class="scr">${hd('<span class="wm">ffins</span>', `<a class="me" ${link('you')} aria-label="Your profile">${av(ME.profile)}</a>`)}${upgradeCard()}${Array.isArray(rep) && rep.length ? `<a class="step bar1" ${link('reports')}>${ic('flag')}<span>${plural(rep.length, 'report')} to check</span>${ic('arrow')}</a>` : ''}
  <div class="today"><div class="ask"><h1 class="h1">What are you <br>wearing today?</h1><button class="addb" data-act="log" aria-label="Add what you’re wearing">${ic('plus')}</button></div>${t.length ? `<div class="list">${t.map(l => `<div class="row">${thumb(l)}<a ${link('post', l.code)}>${fname(fr(l.frag))}</a><button class="lk" data-act="sharemine" data-id="${l.id}">Share</button></div>`).join('')}</div>` : ''}</div>
  ${left ? `<div class="start"><b class="c">Get started</b>${steps.map(([n, ok, a]) => `<button class="step" ${a} ${ok ? 'disabled' : ''}><i class="${ok ? 'ok' : ''}">${ok ? ic('check', 2.4) : ''}</i><span>${n}</span>${ok ? '' : ic('arrow')}</button>`).join('')}</div>` : ''}
  <div class="tabs" role="group" aria-label="Which posts to show">${[['all', 'Everyone'], ['mine', 'Following']].map(([k, l]) => `<button data-act="feed" data-id="${k}" aria-pressed="${ui.feed === k}">${l}</button>`).join('')}</div>
  ${wait(feed) || feed.slice(0, 2).map(l => postCard(l)).join('') + (feed.length ? homePicks() : '') + feed.slice(2).map(l => postCard(l)).join('') || homePicks() + (ui.feed === 'all' ? empty('No posts yet. Yours can be the first.') : empty(ME.follows.length ? 'The people you follow haven’t posted yet.' : 'You don’t follow anyone yet.', '<button class="pill s w mt" data-act="findpeople">Find people</button>'))}
  ${Array.isArray(feed) && feed.length >= ui.n ? '<button class="pill full w" data-act="morefeed"><span>Show more</span></button>' : ''}</div>` };
const upgradeCard = () => db.anon ? `<div class="warn"><b>Don’t lose your diary</b><p class="mt0">Your account only lives in this browser. Add an email so you can log in anywhere.</p><button class="pill s" data-go="settings">Add my email</button></div>` : '';

const match = (q, fam) => { const ws = norm(q).split(/\s+/).filter(Boolean); return F.filter(f => { if (fam && f.g !== fam && !f.no.some(n => n[1] === fam)) return false; if (!ws.length) return true; const s = norm(f.n + ' ' + H[f.h].n + ' ' + f.no.map(n => n[0]).join(' ')); return ws.every(w => s.includes(w)) }).sort((a, b) => { const l = norm(q.trim()); return l ? norm(b.n).startsWith(l) - norm(a.n).startsWith(l) : ((STATS[b.id] || {}).n || 0) - ((STATS[a.id] || {}).n || 0) || b.img - a.img }) };
const missing = q => `<div class="empty"><p class="m0">${q ? `Not what you’re looking for? Add “${esc(q)}”` : 'Something missing? Add it'} so everyone can rate it.</p><button class="pill s w mt" data-act="addfrag">Add a perfume</button></div>`;
V.search = () => {
  const q = ui.q.trim(), t = ui.stab || 'f', ppl = t === 'p' ? use('people:' + q.toLowerCase(), () => db.people(q.toLowerCase().replace(/^@/, ''))) : null;
  const list = t === 'f' ? match(q, ui.fam) : [], hs = t === 'h' ? Object.values(H).filter(h => norm(h.n).includes(norm(q)) && F.some(f => f.h === h.id)).sort((a, b) => a.n.localeCompare(b.n)) : [];
  return `<div class="scr"><h1 class="h1 top">Search</h1><input class="inp" data-in="q" type="search" value="${esc(ui.q)}" placeholder="${{ f: 'Perfume, brand or smell', p: 'Username', h: 'Brand' }[t]}" aria-label="Search">
  <div class="tabs" role="group" aria-label="What to search">${[['f', 'Perfumes'], ['p', 'People'], ['h', 'Brands']].map(([k, l]) => `<button data-act="stab" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>
  ${t === 'f' ? `<div class="rail chips" role="group" aria-label="Filter by smell"><button class="tag" data-act="fam" data-id="" aria-pressed="${!ui.fam}">All smells</button>${FAMS.map(k => `<button class="tag" data-act="fam" data-id="${k}" aria-pressed="${ui.fam === k}">${G[k][2]}</button>`).join('')}</div>
  ${list.length ? `<div class="list">${list.slice(0, ui.more).map(frow).join('')}</div>` : ''}${list.length > ui.more ? '<button class="pill full w gap" data-act="morelist"><span>Show more</span></button>' : ''}${missing(q)}`
      : t === 'p' ? `<div class="mt">${wait(ppl) || (ppl.length ? `<div class="list">${ppl.map(prow).join('')}</div>` : empty('Nobody with that username.'))}</div>`
        : `<div class="list mt">${hs.map(h => `<a class="row two2" ${link('house', h.id)}><span><b>${esc(h.n)}</b><br><span class="mute sm">${plural(F.filter(f => f.h === h.id).length, 'perfume')}${h.city ? ' · ' + h.city : ''}</span></span>${ic('arrow')}</a>`).join('') || '<p>No brand with that name.</p>'}</div>`}</div>` };

V.frag = () => {
  const f = fr(A_); if (!f) return `<div class="scr">${hd(backB)}${listed ? empty('We don’t have that perfume yet.', '<button class="pill s mt" data-act="addfrag">Add it</button>') : wait()}</div>`;
  const h = H[f.h], s = STATS[f.id], revs = use('frag:' + f.id, () => db.fragReviews(f.id)), my = ME && ME.reviews.find(r => r.frag === f.id), have = own('have').includes(f.id), want = own('want').includes(f.id);
  const more = F.filter(x => x.h === f.h && x.id !== f.id).slice(0, 12), sim = similar(f, STATS, 4);
  const li = s ? LON.indexOf(s.longevity) + 1 : 0, pi = s ? PRJ.findIndex(p => p[0] === s.projection) + 1 : 0, notes = f.no.length ? f.no.map((n, i) => i ? n[0].toLowerCase() : n[0]).join(', ') : f.known ? G[f.g][2] : '';
  const bars = (t, v, n, of) => `<div><span class="mute sm">${t}</span><b>${v}</b><span class="bars" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span></div>`;
  return `<div class="scr frag"><div class="fp"><div class="fx${f.img ? '' : ' name'}">${pic(f, '', { h1: 1 })}<div class="over bare">${backB}${shareB}</div></div>
  <div class="fi"><div class="cap"><div>${f.img ? `<h1 class="nm">${esc(f.n)}</h1>` : ''}<a class="by mute" ${link('house', f.h)}>${esc(h.n)}</a></div><p class="sc">${s ? `<b>${(+s.avg).toFixed(1)} ★</b><span class="mute sm">${plural(s.n, 'rating')}</span>` : '<span class="mute sm">No ratings yet</span>'}</p></div>
  <div class="do"><button class="pill" data-act="log" data-id="${f.id}">I’m wearing this</button><div class="trio"><button data-act="rate" data-id="${f.id}" aria-pressed="${!!my}">${ic('star')}${my ? 'My rating' : 'Rate'}</button><button data-act="shelf" data-k="have" data-id="${f.id}" aria-pressed="${have}">${ic('own')}Own it</button><button data-act="shelf" data-k="want" data-id="${f.id}" aria-pressed="${want}">${ic('mark')}Want</button></div></div>
  ${f.bl ? `<p class="serif bl">${esc(f.bl)}</p>` : ''}${notes ? `<p class="mute notes">${esc(notes)}</p>` : ''}
  ${li || pi ? `<div class="facts">${li ? bars('How long it lasts', esc(s.longevity.replace('Under 2h', 'Under 2 hours').replace('8h+', '8+ hours').replace(/h$/, ' hours')), li, 5) : ''}${pi ? bars('How far you smell it', esc(PRJ[pi - 1][1]), pi, 4) : ''}</div>` : ''}${s && s.fbw_n ? `<p class="mute sm fb1">${s.fbw_yes} of ${s.fbw_n} would buy a full bottle</p>` : ''}</div></div>
  <h2 class="h2">Reviews</h2>${wait(revs) || revs.filter(r => r.body || r.user_id === db.uid).map(r => reviewCard(r)).join('') || empty('No written reviews yet.', `<button class="pill s w mt" data-act="rate" data-id="${f.id}">Write the first</button>`)}
  ${sim.length ? `<h2 class="h2">Smells similar</h2><div class="list">${sim.map(p => pickRow(p)).join('')}</div>` : ''}${more.length ? `<h2 class="h2">More from ${esc(h.n)}</h2><div class="rail">${more.map(tile).join('')}</div>` : ''}${f.user ? `<p class="alt sm mute">Added by the community. <button class="lk" data-act="report" data-id="f:${f.id}">Report a mistake</button></p>` : ''}</div>` };

V.house = () => { const h = H[A_]; if (!h) return `<div class="scr">${hd(backB)}${listed ? empty('We don’t have that brand yet.') : wait()}</div>`; const fs = F.filter(f => f.h === h.id);
  return `<div class="scr">${hd(backB, shareB)}<h1 class="h1 big">${esc(h.n)}</h1><p class="serif lede">${h.city ? h.city + '. ' : ''}${esc(h.st)}</p><div class="list">${fs.map(frow).join('')}</div>
  <div class="empty"><p class="m0">Do you work at ${esc(h.n)}? You can ask to run this page.</p><button class="pill s w mt" data-act="claim" data-id="${h.id}">Claim this page</button></div></div>` };

/* the diary: a month of bottles, and what was worn below it */
const WEEK0 = (() => { try { const l = new Intl.Locale(navigator.language), w = l.getWeekInfo ? l.getWeekInfo() : l.weekInfo; return w.firstDay % 7 } catch { return 1 } })();
const shiftM = (m, n) => { const [y, k] = m.split('-').map(Number), d = new Date(y, k - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1) };
function diary(all, mine) {
  const logs = all.filter(l => fr(l.frag)), now = today().slice(0, 7); if (!logs.length) return wait();
  const m = ui.month || (logs.some(l => l.day.startsWith(now)) ? now : logs[0].day.slice(0, 7)), first = dayD(m + '-01'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), by = {};
  for (const l of logs) if (l.day.startsWith(m)) (by[l.day] = by[l.day] || []).push(l);
  const list = logs.filter(l => ui.day ? l.day === ui.day : l.day.startsWith(m)), name = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), older = logs.some(l => l.day < m), newer = m < now;
  const long = k => dayD(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const cell = i => { const k = m + '-' + pad(i), ls = by[k], cls = `d${k === today() ? ' now' : ''}${ui.day === k ? ' on' : ''}${k > today() ? ' later' : ''}`;
    if (ls) return `<button class="${cls}" data-act="cday" data-id="${k}" aria-pressed="${ui.day === k}" aria-label="${long(k)}: ${esc(ls.map(l => fr(l.frag).n).join(', '))}">${thumb(ls.find(l => l.photo) || ls[0])}${ls.length > 1 ? `<i>${ls.length}</i>` : ''}</button>`;
    return mine && k <= today() ? `<button class="${cls}" data-act="logday" data-id="${k}" aria-label="Add a scent for ${long(k)}"><small>${i}</small></button>` : `<span class="${cls}"><small>${i}</small></span>` };
  return `<div class="cal"><div class="cm"><b>${name}</b><button class="ib" data-act="mon" data-id="${shiftM(m, -1)}" aria-label="Earlier month" ${older || mine ? '' : 'disabled'}>${ic('back')}</button><button class="ib flip" data-act="mon" data-id="${shiftM(m, 1)}" aria-label="Later month" ${newer ? '' : 'disabled'}>${ic('back')}</button></div>
  <div class="cg">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span class="wd">${new Date(2023, 0, 1 + (WEEK0 + i) % 7).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2)}</span>`).join('')}${'<span></span>'.repeat((first.getDay() - WEEK0 + 7) % 7)}${Array.from({ length: days }, (_, i) => cell(i + 1)).join('')}</div>${mine ? '<p class="hint m0">Tap an empty day to add what you wore.</p>' : ''}</div>
  ${list.length ? `<div class="list">${list.map(l => { const f = fr(l.frag), b = l.frag2 && fr(l.frag2); return `<a class="row drow" ${link('post', l.code)}>${thumb(l)}<span><b>${esc(f.n)}${b ? ` + ${esc(b.n)}` : ''}</b><br><span class="mute sm">${dayD(l.day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}${l.occasion ? ' · ' + esc(l.occasion) : ''}${l.visibility === 'me' ? ' · only you' : ''}</span>${l.note ? `<span class="serif one">${esc(l.note)}</span>` : ''}</span>${+l.rating ? `<span class="rt1">${+l.rating} ★</span>` : ''}</a>` }).join('')}</div>` : empty(`Nothing in ${name}.`)}`;
}
/* profiles can have their own colours; the rest of the app keeps its own */
const THEMES = {
  sand: { bg: '#F4EBD9', panel: '#E7DAC1', ink: '#241A0C', mute: '#6A5A42', line: '#E0D2B8', edge: '#CDBC9C', on: '#fff' },
  sage: { bg: '#EDF0E6', panel: '#DDE3D1', ink: '#161C12', mute: '#5C6653', line: '#D6DCC9', edge: '#BCC6AC', on: '#fff' },
  sky: { bg: '#E9EFF3', panel: '#D8E2E9', ink: '#101A21', mute: '#566570', line: '#D0DBE2', edge: '#B2C2CD', on: '#fff' },
  blush: { bg: '#F6ECE6', panel: '#EADCD3', ink: '#2A1214', mute: '#725751', line: '#E4D3C9', edge: '#D3BDB1', on: '#fff' },
  night: { bg: '#131514', panel: '#262A27', ink: '#F2EFE9', mute: '#9DA19B', line: '#2B2F2C', edge: '#484D49', on: '#131514', tile: '#D9D5CD' },
};
// highlight colours: one for light backgrounds, one for the dark one
const ACCENTS = { ink: ['Black', '#161113', '#F2EFE9'], red: ['Red', '#7A2A30', '#EE9287'], amber: ['Amber', '#7D4E0C', '#E0943C'], green: ['Green', '#3F5230', '#A9C08A'], blue: ['Blue', '#2C4C66', '#8FB6D3'], purple: ['Purple', '#5E3F63', '#CDA6D3'] };
const NAMED = { plain: 'Cream', blush: 'Pink', sand: 'Sand', sage: 'Green', sky: 'Blue', night: 'Dark' }, FIRST = [['diary', 'Diary'], ['photos', 'Photos'], ['have', 'Owns'], ['want', 'Wants'], ['rev', 'Reviews']];
// what people save is only names from the lists above, never a colour or a style itself
const pickOf = (o, k) => typeof k === 'string' && Object.hasOwn(o, k) ? k : '';
const lk = u => { const k = u && u.look || {}, s = k.sig && typeof k.sig === 'object' && fr(k.sig.frag) ? k.sig : null; return { theme: pickOf(THEMES, k.theme), accent: pickOf(ACCENTS, k.accent) || 'ink', first: k.first, sig: s && { frag: s.frag, frag2: s.frag2, words: typeof s.words === 'string' ? s.words : '' }, cover: u && u.cover || null, at: u && u.at } };
const isMe = () => signedIn() && (V_ === 'you' || V_ === 'user' && A_ === ME.profile.handle.toLowerCase());
const lookOf = () => sheet === 'look' ? tmp : isMe() ? lk(ME.profile) : V_ === 'user' ? lk(CACHE['user:' + A_]) : null;
function dress() { const k = lookOf(), a = k && ACCENTS[k.accent][k.theme === 'night' ? 2 : 1], t = k && (THEMES[k.theme] || k.accent !== 'ink' && {}); app.style.cssText = t ? Object.entries({ ...t, acc: a }).map(([a, b]) => `--${a}:${b}`).join(';') + `;color-scheme:${k.theme === 'night' ? 'dark' : 'light'}` : ''; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t && t.bg ? t.bg : '#F8F6F2' }
const sigCard = (u, s) => { const f = fr(s.frag), b = s.frag2 && fr(s.frag2); if (!f) return ''; return `<a class="sig" ${link('frag', f.id)}>${ownPic(u, f)}<span><span class="sm">My signature${b ? ' is two at once' : ''}</span><b class="c">${esc(f.n)}${b ? ' + ' + esc(b.n) : ''}</b>${s.words ? `<span class="serif">${esc(s.words)}</span>` : ''}</span></a>` };
const edits = '<div class="eds"><button class="pill s w" data-act="editprof">Edit profile</button><button class="pill s w" data-act="editlook">Make it yours</button></div>';
const youL = `<button class="ib" data-act="copyme" aria-label="Copy your profile link">${ic('share')}</button>`, youR = `<button class="ib" data-go="settings" aria-label="Settings">${ic('gear')}</button>`;
function profile(u, mine) {
  const have = u.shelf.filter(x => x.kind === 'have' && fr(x.frag)), want = u.shelf.filter(x => x.kind === 'want' && fr(x.frag)), dec = u.shelf.filter(x => x.kind === 'dec' && fr(x.frag)), all = [...have, ...dec];
  const tabs = [['diary', 'Diary', u.logs.length], ['have', 'Owns', all.length], ['want', 'Wants', want.length], ['rev', 'Reviews', u.reviews.length]], k = lk(u), shots = [...new Map(u.logs.filter(l => l.photo && !l.again && fr(l.frag)).map(l => [l.photo, l])).values()].sort((a, b) => a.day < b.day ? 1 : -1);
  if (shots.length) tabs.splice(k.first === 'photos' ? 0 : 1, 0, ['photos', 'Photos', 0]);
  const t = ui.tab && tabs.some(x => x[0] === ui.tab) ? ui.tab : k.first && tabs.some(x => x[0] === k.first) ? k.first : 'diary';
  const grid = (xs, e) => xs.length ? `<div class="pgrid">${xs.map(x => tile(fr(x.frag))).join('')}</div>` : e;
  const hint = mine ? '<button class="pill s mt" data-go="search">Find perfumes</button>' : '';
  const top = (u.top || []).map(fr).filter(Boolean), n = u.followers, fol = [k.cover && all.length && plural(all.length, 'bottle'), n !== undefined && n !== null && `${count(n)} ${n === 1 ? 'follower' : 'followers'}`].filter(Boolean).join(' · ');
  const bio = u.bio ? `<p class="serif bio">${esc(u.bio)}</p>` : '', four = top.length || mine ? 1 : 0;
  return (k.cover ? `<div class="cover">${img(db.photoUrl(k.cover), '').replace('<img', `<img style="object-position:${esc(k.at || '50% 50%')}"`)}<div class="over">${mine ? youL + youR : backB + shareB}</div></div><div class="prof on"><div class="ptop">${av(u, 1)}${mine ? '' : followB(u.id, u.handle)}</div><h1 class="h1 big">${esc(u.handle)}</h1><p class="mute m0">${fol}</p>${bio}${mine ? edits : ''}`
    : `<div class="prof"><div class="ptop"><div><h1 class="h1 big">${esc(u.handle)}</h1><p class="mute m0 pbtn">${fol}</p></div>${mine ? `<button data-act="editprof" aria-label="Change your picture">${av(u, 1)}</button>` : av(u, 1)}</div>${bio}${mine ? edits : `<div class="pbtn mt">${followB(u.id, u.handle)}</div>`}`) + `
  ${four ? `<div class="topf"><div class="four">${top.map(f => `<a class="fb" ${link('frag', f.id)}>${ownPic(u, f)}<span>${esc(f.n)}</span></a>`).join('')}${mine && top.length < 4 ? `<button class="fb" data-act="editprof"><span class="pic add">${ic('plus')}</span><span>Add a favourite</span></button>` : ''}</div></div>` : ''}${k.sig ? sigCard(u, k.sig) : ''}</div>
  <div class="tabs" role="group" aria-label="Profile sections">${tabs.map(([k, l, n]) => `<button data-act="ptab" data-id="${k}" aria-pressed="${t === k}">${l}${n && k !== 'diary' ? ' ' + n : ''}</button>`).join('')}</div>
  ${t === 'photos' ? `<div class="shots">${shots.map(l => `<a ${link('post', l.code)}>${img(photoOf(l), `${fr(l.frag).n}, photo by ${u.handle}`)}<span class="sm"><b>${esc(fr(l.frag).n)}</b> <span class="mute">${cap(fmt(l.day))}</span></span></a>`).join('')}</div>` : ''}
  ${t === 'photos' ? '' : t === 'diary' ? u.logs.length ? diary(u.logs, mine) : empty(mine ? 'Your diary is empty. What are you wearing?' : 'Nothing here yet.', mine ? '<button class="pill s mt" data-act="log">Add a scent</button>' : '')
      : t === 'have' ? grid(all, empty(mine ? 'Open any perfume and tap “I own it”.' : 'Nothing here yet.', hint)) : t === 'want' ? grid(want, empty(mine ? 'Open any perfume and tap “I want it”.' : 'Nothing here yet.', hint))
        : u.reviews.map(r => reviewCard({ ...r, handle: u.handle, avatar: u.avatar }, 1)).join('') || empty(mine ? 'Open any perfume and tap “Rate it”.' : 'Nothing here yet.', hint)}`;
}
V.you = () => { const n = use('me:followers', async () => { const n = await db.followers(db.uid); return n === null ? null : { n } }); const cv = ME.profile.cover; return `<div class="scr${cv ? ' covered' : ''}">${cv ? '' : hd(youL, youR) + upgradeCard()}${profile({ ...ME.profile, id: db.uid, logs: ME.logs, reviews: ME.reviews, shelf: ME.shelf, followers: n && n.n }, 1)}${cv ? upgradeCard() : ''}</div>` };
V.user = () => { if (signedIn() && A_ === ME.profile.handle.toLowerCase()) return V.you(); const u = use('user:' + A_, async () => { const p = await db.person(A_); if (p && p.logs) Object.assign(LIKES, await db.likeCounts(p.logs.map(x => 'l:' + x.id))); return p }); return `<div class="scr${u && u.cover ? ' covered' : ''}">${u && u.cover ? '' : hd(backB, shareB)}${wait(u) || (u.missing ? empty(`Nobody is called ${esc(A_)}.`, '<button class="pill s mt" data-go="search">Search</button>') : profile(u) + `<p class="alt sm"><button class="lk mute" data-act="report" data-id="u:${u.id}" data-photo="${u.avatar || u.cover ? 1 : 0}">Report this profile</button></p>`)}</div>` };

const myLog = code => ME && ME.logs.find(l => l.code === code);
const getPost = () => myLog(A_) || use('post:' + A_, () => db.post(A_).then(async p => { if (p && p.id) Object.assign(LIKES, await db.likeCounts(['l:' + p.id])); return p }));
const gone = back => `<div class="scr">${hd(back)}${empty('This post was deleted, or it’s private.', '<button class="pill s mt" data-go="home">Go to ffins</button>')}</div>`;
const joinCard = () => signedIn() ? '' : `<div class="empty"><p class="m0"><b>ffins</b> is a free app for logging, rating and sharing perfume.</p><button class="pill s mt" data-go="signup">Create free account</button></div>`;
V.post = () => { const l = getPost(), w = wait(l); if (w) return `<div class="scr">${hd(backB)}${w}</div>`; if (!l.missing && !fr(l.frag) && !listed) return `<div class="scr">${hd(backB)}${wait()}</div>`; if (l.missing || !fr(l.frag)) return gone(backB);
  const cs = use('com:' + l.id, () => db.comments(l.id));
  return `<div class="scr">${postCard(l, 1)}${joinCard()}<h2 class="h2">Comments</h2>${wait(cs) || cs.map(c => `<div class="com"><a ${link('user', c.profiles.handle)}>${av(c.profiles)}</a><div><a ${link('user', c.profiles.handle)}><b>${esc(c.profiles.handle)}</b></a><p>${esc(c.body)}</p></div>${c.user_id === db.uid || l.user_id === db.uid ? `<button class="ib" data-act="delcom" data-id="${c.id}" aria-label="Delete comment">${ic('x')}</button>` : `<button class="ib" data-act="report" data-id="c:${c.id}" aria-label="Report comment">${ic('more', 3)}</button>`}</div>`).join('') || '<p class="mute">No comments yet.</p>'}
  <form data-form="comment" class="cform"><input class="inp" data-in="com" maxlength="300" value="${esc(form.com || '')}" placeholder="Say something nice" aria-label="Write a comment"><button class="pill" type="submit" ${form.busy ? 'disabled' : ''}>Send</button></form></div>` };
V.guess = () => { const l = getPost(), w = wait(l); if (w) return `<div class="scr full narrow">${hd('<button class="wm" data-go="home">ffins</button>')}${w}</div>`; const f = l.frag && fr(l.frag); if (!l.missing && !f && !listed) return `<div class="scr full narrow">${wait()}</div>`; if (l.missing || !f) return gone('<button class="wm" data-go="home">ffins</button>');
  const r = seed(l.code), same = F.filter(x => x.id !== f.id && !x.user), others = []; while (others.length < 3) { const x = same[Math.floor(r() * same.length)]; if (!others.includes(x)) others.push(x) }
  const opts = [f, ...others].sort((a, b) => seed(a.id + l.code)() - seed(b.id + l.code)()), g = form.pick, st = CACHE['gs:' + l.id];
  return `<div class="scr full narrow">${hd('<button class="wm" data-go="home">ffins</button>')}<h1 class="h1 big">${g ? g === f.id ? 'You got it!' : 'Not quite.' : `Guess what ${esc(handleOf(l))} is wearing`}</h1>${g ? `<p class="lede">It’s ${esc(f.n)} by ${esc(H[f.h].n)}.${st && st.n ? ` ${st.right} of ${plural(st.n, 'person', 'people')} got it right.` : ''}</p>` : `<p class="lede">Your clues: ${clues(f).map(c => `<span class="tag">${esc(c)}</span>`).join('')}</p>`}
  <div class="list">${opts.map(x => `<button class="row" data-act="gpick" data-id="${x.id}" ${g ? 'disabled' : ''} style="${g && x.id !== f.id && x.id !== g ? 'opacity:.4' : ''}">${mark(x)}<span>${fname(x)}</span>${g && x.id === f.id ? '<span class="badge">Answer</span>' : g === x.id ? '<span class="badge l">Your guess</span>' : ''}</button>`).join('')}</div>
  ${g ? `<button class="pill full" data-act="log"><span>${signedIn() ? 'Add what you’re wearing' : 'Make your own'}</span>${ic('arrow')}</button><button class="pill full w gap" data-go="post" data-a="${esc(l.code)}"><span>See the post</span></button>` : '<p class="alt mute">Tap your guess. No account needed.</p>'}</div>` };

V.settings = () => `<div class="scr">${hd(backB)}<h1 class="h1">Settings</h1>
  ${db.anon ? `<div class="sec"><b>Add your email</b><p class="mt0 mute">So you can log in on any phone or computer. Everything you’ve added stays.</p><form data-form="upgrade" novalidate>${inp('email', 'Email', { type: 'email', ac: 'email' })}${inp('password', 'Password', { type: 'password', ac: 'new-password', hint: '8 characters or more.' })}${submit('Save')}</form></div>`
    : `<div class="sec"><b>Email</b><p class="mt0">${esc(db.email)}</p></div>`}
  <div class="sec"><form data-form="rename" novalidate>${inp('handle', 'Username', { pre: '@', max: 24 })}${form.on === 'rename' ? `<p class="ferr" role="alert">${esc(form.err || '')}</p>` : ''}<button class="pill s w" type="submit">Save username</button></form></div>
  <div class="sec"><form data-form="city" novalidate>${cityInp()}${form.on === 'city' ? `<p class="ferr" role="alert">${esc(form.err || '')}</p>` : ''}<button class="pill s w" type="submit">Save city</button></form></div>
  ${db.anon ? '' : `<div class="sec"><form data-form="newpass" novalidate>${inp('newpass', 'New password', { type: 'password', ac: 'new-password' })}${form.on === 'newpass' ? `<p class="ferr" role="alert">${esc(form.err || '')}</p>` : ''}<button class="pill s w" type="submit">Save password</button></form></div>`}
  <div class="list">${ME.admin ? `<button class="step" data-go="reports"><span>Reports</span>${ic('arrow')}</button>` : ''}<button class="step" data-go="privacy"><span>What we store</span>${ic('arrow')}</button><button class="step" data-act="signout"><span>Log out</span></button><button class="step red" data-act="ask" data-k="account"><span>Delete my account</span></button></div></div>`;
V.privacy = () => `<div class="scr full narrow">${hd(backB)}<h1 class="h1">What we store</h1><div class="prose"><p><b>Public.</b> Your username, posts, ratings, reviews, comments, likes, who you follow, the perfumes you own or want, and what you put on your profile. Anyone with the link can see these.</p><p><b>Only you.</b> Posts you set to “Only me”.</p><p><b>Never shown.</b> Your email, your password, the suggestions you turned down, and your city if you add one. We use your city to count what’s popular where. You can change or remove it in Settings. We use your email to log you in and to reset your password. Your password is stored scrambled, so we can’t read it.</p><p><b>Picks for you.</b> We suggest perfumes using what you wear, own and rate, and what other people love. We count public posts, ratings and perfumes people own, never “Only me” posts from anyone else.</p><p><b>Photos.</b> Photos on public posts, profile pictures and cover photos can be seen by anyone. Photos on “Only me” posts open only for you. Before a photo is saved we make a fresh copy without the hidden details phones add, like where and when it was taken. Removing a photo, or your account, deletes the file. If you make a share card with a photo you didn’t post, that photo stays on your device.</p><p><b>Reports.</b> If you report something, we see what you reported and why. The person who posted it isn’t told who reported it.</p><p><b>Totals.</b> We may share totals with perfume brands, like how many people wore oud in Doha this month. Totals are only about groups. We never share your name, your email or what you wear as a person.</p><p><b>Leaving.</b> You can delete your account in Settings. Everything you posted goes with it, right away.</p><p><b>Services.</b> Your data is kept by Supabase and the site is hosted by Vercel. We don’t sell your personal data.</p></div></div>`;

/* reports, for the people who run ffins. The database refuses everyone else */
const KIND = { l: 'Post', c: 'Comment', r: 'Review', u: 'Profile', f: 'Perfume' };
V.reports = () => { const rs = ME.admin ? use('reports', db.openReports) : null; return `<div class="scr">${hd(backB)}<h1 class="h1">Reports</h1>${!ME.admin ? empty('This page is for the people who run ffins.') : wait(rs) || (rs.length ? rs.map((x, i) => { const a = x.about, k = x.item[0], f = a && a.frag && fr(a.frag), phs = a ? (k === 'u' ? [a.avatar, a.cover] : [a.photo]).filter(Boolean) : [], ph = phs.length;
  return `<article class="rep"><p class="mute sm m0">${KIND[k] || 'Item'} · ${plural(x.people, 'person', 'people')} · ${esc(x.reasons.join(', '))}</p>${!a ? '<p>This is already gone.</p>' : `${phs.map(p => `<a class="rph" href="${esc(db.photoUrl(p))}" target="_blank" rel="noopener">${img(db.photoUrl(p), 'The reported photo')}</a>`).join('')}<p class="m0">${a.handle ? `<a ${link('user', a.handle)}><b>${esc(a.handle)}</b></a> ` : ''}${f ? `<span class="mute">${esc(f.n)}</span>` : ''}</p>${a.text ? `<p class="serif words">${esc(a.text)}</p>` : ''}${a.code ? `<p class="m0"><a class="lk" ${link('post', a.code)}>Open the post</a></p>` : ''}`}
  <div class="rb"><button class="pill s w" data-act="settle" data-id="${i}" data-k="keep">${a ? 'Keep it' : 'Clear'}</button>${ph ? `<button class="pill s w" data-act="settle" data-id="${i}" data-k="photo">${ph > 1 ? 'Remove both photos' : 'Remove photo'}</button>` : ''}${a && k !== 'f' ? `<button class="pill s red" data-act="settle" data-id="${i}" data-k="remove">${{ l: 'Delete post', c: 'Delete comment', r: 'Delete review', u: 'Clear picture and words' }[k]}</button>` : ''}</div></article>` }).join('') : empty('Nothing to check. New reports show up here and on your home screen.'))}</div>` };

/* ---------- sheets ---------- */
const cropper = c => `<h2 class="h1">Move and zoom</h2><div class="crop ${c.shape}" data-crop tabindex="0" role="application" aria-label="Your photo. Drag to move it, or use the arrow keys."><img src="${c.url}" alt="" draggable="false" style="${place(c)}"></div><label class="zoom"><span class="vh">Zoom</span>${ic('photo')}<input type="range" data-in="zoom" min="1" max="4" step="0.01" value="${c.z}"></label><div class="stickb two"><button class="pill w" data-act="uncrop">Cancel</button><button class="pill" data-act="crop">Use photo</button></div>`;
const chooser = (k, inner, cls) => `<label class="${cls}">${inner}<input type="file" accept="image/*" data-in="${k}" class="vh"></label>`;
const photoFld = () => tmp.pic ? `<div class="pv">${img(tmp.pic.url, 'Your photo')}<div>${chooser('addphoto', 'Change photo', 'lk')}<button type="button" class="lk" data-act="nophoto">Remove</button></div></div>` : chooser('addphoto', `${ic('photo')}<span><b>Add a photo</b><br><span class="mute sm">Your bottle, your outfit, the view</span></span>`, 'addp');
const starBtns = r => `<div class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-act="star" data-id="${i}" class="${r >= i ? 'f' : r >= i - .5 ? 'h' : ''}" aria-pressed="${r === i || r === i - .5}" aria-label="${i} star${i > 1 ? 's' : ''}">★</button>`).join('')}</div>${r ? `<p class="hint m0">${stars(r)}${r % 1 ? '' : ' · tap the same star again for half'}</p>` : ''}`;
const pills = (k, opts) => `<div class="tags">${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<button type="button" class="tag" data-act="set" data-k="${k}" data-id="${esc(v)}" aria-pressed="${tmp[k] === v}">${esc(l)}</button>` }).join('')}</div>`;
const fld = (l, b, hint) => `<div class="fld"><span class="fl">${l}</span>${hint ? `<p class="hint">${hint}</p>` : ''}${b}</div>`;
const picker = bare => { const q = tmp.q || '', mine = [...own('have'), ...own('dec')], l = match(q, '').sort((a, b) => mine.includes(b.id) - mine.includes(a.id)).slice(0, 40);
  return `<input class="inp" data-in="pq" type="search" value="${esc(q)}" placeholder="Search perfumes" aria-label="Search perfumes"><div class="list">${l.map(x => `<button class="row" data-act="pick" data-id="${x.id}">${mark(x)}<span>${fname(x)}</span>${mine.includes(x.id) ? '<span class="mute sm">You own it</span>' : ''}</button>`).join('')}</div>${bare ? '' : missing(q.trim())}` };
const details = () => fld('How long did it last?', pills('lon', LON)) + fld('How far could you smell it?', pills('proj', PRJ)) + fld('Would you buy a full bottle?', pills('fbw', FBW));
const chosen = f => `<div class="row pickd">${mark(f)}<span>${fname(f)}</span>${tmp.id || tmp.only ? '' : '<button type="button" class="lk" data-act="unpick">Change</button>'}</div>`;
const noteBox = ph => `<div class="fld"><label for="i-t">Say something about it <span class="mute">(optional)</span></label><textarea id="i-t" class="inp" data-in="t" maxlength="500" placeholder="${ph}">${esc(tmp.t || '')}</textarea></div>`;
const moreB = l => `<button type="button" class="step" data-act="moredet" aria-expanded="false"><span>${l}</span>${ic('plus')}</button>`;
const SHEETS = {
  log: () => { const f = tmp.f && fr(tmp.f), b = tmp.f2 && fr(tmp.f2); if (tmp.crop) return cropper(tmp.crop);
    if (!f || tmp.lay) return `<h2 class="h1">${tmp.lay ? 'What did you wear with it?' : 'What are you wearing?'}</h2>${picker()}`;
    return `<h2 class="h1">${tmp.id ? 'Edit your post' : 'How is it?'}</h2>${chosen(f)}${photoFld()}${fld('Your rating <span class="mute">(optional)</span>', starBtns(tmp.r))}${noteBox('Fresh at first, then warm. Lasted all day.')}
    ${fld('When did you wear it?', `<div class="tags"><button type="button" class="tag" data-act="day" data-id="${today()}" aria-pressed="${tmp.day === today()}">Today</button><label class="tag datel" aria-pressed="${tmp.day !== today()}">${tmp.day !== today() ? fmt(tmp.day) : 'Another day'}<input type="date" data-in="day" value="${tmp.day}" max="${today()}" aria-label="Another day"></label></div>`)}
    ${fld('Who can see this?', pills('v', [['all', 'Everyone'], ['me', 'Only me']]))}
    ${tmp.more ? `${details()}${fld('What was it for?', pills('o', OCC))}${fld('Compliments', `<div class="stepper"><button type="button" data-act="km" aria-label="One fewer">−</button><b>${tmp.k}</b><button type="button" data-act="kp" aria-label="One more">+</button></div>`)}${fld('Wearing two at once?', b ? `<button type="button" class="tag" data-act="nolay" aria-pressed="true">${esc(b.n)} ${ic('x')}</button>` : `<button type="button" class="tag" data-act="lay">${ic('plus')} Add a second perfume</button>`)}` : moreB('Add more details')}
    <div class="stickb"><button class="pill full" data-act="savelog"><span>${tmp.id ? 'Save changes' : tmp.v === 'me' ? 'Save to my diary' : 'Post'}</span>${ic('arrow')}</button></div>` },
  rate: () => { const f = fr(tmp.f), my = ME.reviews.find(r => r.frag === f.id); return `<h2 class="h1">Rate it</h2>${chosen(f)}${fld('Your rating', starBtns(tmp.r))}${noteBox('Say it like you’d tell a friend.')}${tmp.more ? details() : moreB('Add more details')}
    <p class="hint">Ratings and reviews are public.</p>${my ? '<button class="pill full w" data-act="ask" data-k="review"><span>Delete my rating</span></button>' : ''}<div class="stickb"><button class="pill full" data-act="saverate" ${tmp.r ? '' : 'disabled'}><span>${tmp.r ? 'Save my rating' : 'Tap a star first'}</span>${ic('arrow')}</button></div>` },
  prof: () => tmp.crop ? cropper(tmp.crop) : tmp.slot !== null ? `<h2 class="h1">Pick a favourite</h2>${picker(1)}` : `<h2 class="h1">Edit profile</h2><div class="pv face"><span class="av lg">${tmp.pic ? img(tmp.pic.url, 'Your picture') : av(ME.profile.handle, 1)}</span><div>${chooser('addface', tmp.pic ? 'Change picture' : 'Add a picture', 'lk')}${tmp.pic ? '<button type="button" class="lk" data-act="nophoto">Remove</button>' : ''}</div></div><div class="fld"><label for="i-bio">About you <span class="mute">(optional)</span></label><textarea id="i-bio" class="inp" data-in="bio" maxlength="160" placeholder="Oud in winter, citrus in summer.">${esc(tmp.bio)}</textarea></div>
    ${fld('Your top four', `<div class="four">${[0, 1, 2, 3].map(i => { const f = fr(tmp.top[i]); return f ? `<div><button type="button" class="fb" data-act="slot" data-id="${i}" aria-label="Change ${esc(f.n)}">${pic(f)}<span>${esc(f.n)}</span></button><button type="button" class="fx4" data-act="unslot" data-id="${i}" aria-label="Remove ${esc(f.n)}">${ic('x', 2.4)}</button></div>` : i === tmp.top.length ? `<button type="button" class="fb" data-act="slot" data-id="${i}"><span class="pic add">${ic('plus')}</span><span>Add</span></button>` : '<div class="fb"><span class="pic add off"></span></div>' }).join('')}</div>`, 'The four perfumes that say the most about you.')}
    <div class="stickb"><button class="pill full" data-act="saveprof"><span>Save profile</span>${ic('arrow')}</button></div>`,
  add: () => `<h2 class="h1">Add a perfume</h2><form data-form="add" novalidate>${inp('fn', 'Perfume name', { max: 60 })}${inp('fh', 'Brand', { max: 60 })}${fld('What does it mostly smell like? <span class="mute">(optional)</span>', pills('fam', FAMS.map(k => [k, G[k][2]])))}${submit('Add it')}</form>`,
  claim: () => tmp.done ? `<h2 class="h1">Request sent</h2><p class="lede">We’ll check that you work there before giving you the page.</p><button class="pill full" data-act="close"><span>Done</span></button>` : `<h2 class="h1">Claim ${esc(H[tmp.h].n)}</h2><p class="lede">Tell us who you are. Use your work email so we can check.</p><form data-form="claim" novalidate>${inp('cn', 'Your name', { max: 80 })}${inp('ce', 'Work email', { type: 'email' })}${submit('Send request')}</form>`,
  menu: () => tmp.mine ? `<h2 class="h1">Your post</h2><div class="list"><button class="step" data-act="editlog"><span>Edit</span></button><button class="step red" data-act="ask" data-k="log"><span>Delete</span></button></div>` : `<h2 class="h1">This post</h2><div class="list"><button class="step" data-act="copypost" data-id="${esc(tmp.code)}"><span>Copy link</span></button><button class="step red" data-act="report" data-id="l:${tmp.id}"><span>${tmp.photo ? 'Report photo or post' : 'Report'}</span></button></div>`,
  ask: () => { const [t, b, y] = { log: ['Delete this post?', 'Its likes and comments go too. You can’t undo this.', 'Delete post'], review: ['Delete your rating?', 'You can’t undo this.', 'Delete rating'], account: ['Delete your account?', 'Your diary, ratings, comments and username will be deleted right away. You can’t undo this.', 'Delete my account'] }[tmp.k]; return `<h2 class="h1">${t}</h2><p class="lede">${b}</p><button class="pill full red" data-act="yes"><span>${y}</span></button><button class="pill full w gap" data-act="close"><span>Keep it</span></button>` },
  look: () => { if (tmp.crop) return cropper(tmp.crop); if (tmp.slot !== null) return `<h2 class="h1">Pick your signature</h2>${picker(1)}`;
    const mine = [...new Map(ME.logs.filter(l => l.photo && l.visibility === 'all').map(l => [l.photo, l])).values()].slice(0, 4), sw = (act, on, id, name, c) => `<button type="button" class="sw" data-act="${act}" data-id="${id}" aria-pressed="${on}"><span style="background:${c}"></span>${name}</button>`, dark = tmp.theme === 'night' ? 2 : 1, s = i => { const f = fr(tmp.sigs[i]); return f ? `<div><button type="button" class="fb" data-act="slot" data-id="${i}" aria-label="Change ${esc(f.n)}">${pic(f)}<span>${esc(f.n)}</span></button><button type="button" class="fx4" data-act="unsig" data-id="${i}" aria-label="Remove ${esc(f.n)}">${ic('x', 2.4)}</button></div>` : i === tmp.sigs.length ? `<button type="button" class="fb" data-act="slot" data-id="${i}"><span class="pic add">${ic('plus')}</span><span>${i ? 'Add a second' : 'Choose'}</span></button>` : '' };
    return `<h2 class="h1">Make it yours</h2>${fld('Cover photo', (tmp.cov ? `<div class="cvp">${img(tmp.cov.url, 'Your cover photo')}</div><div class="cvb">${chooser('addcover', 'Change photo', 'lk')}<button type="button" class="lk" data-act="nocover">Remove</button></div>` : chooser('addcover', `${ic('photo')}<span><b>Add a cover photo</b><br><span class="mute sm">Your shelf, your desk, a view you love</span></span>`, 'addp')) + (mine.length ? `<p class="hint mt">Or use one you’ve posted</p><div class="four">${mine.map((l, i) => `<button type="button" class="own" data-act="owncover" data-id="${esc(l.id)}" aria-label="Use photo ${i + 1}">${img(photoOf(l, 1), '')}</button>`).join('')}</div>` : ''))}
    ${fld('Background', `<div class="sws">${Object.keys(NAMED).map(k => sw('bgcol', (tmp.theme || 'plain') === k, k, NAMED[k], k === 'plain' ? '#F8F6F2' : THEMES[k].bg)).join('')}</div>`)}${fld('Highlight', `<div class="sws">${Object.entries(ACCENTS).map(([k, a]) => sw('hicol', tmp.accent === k, k, k === 'ink' && dark === 2 ? 'White' : a[0], a[dark])).join('')}</div>`)}
    ${fld('Your signature', `<div class="four">${s(0)}${s(1)}</div>`, 'The one people know you by. It can be two worn together.')}${tmp.sigs.length ? `<div class="fld"><label for="i-sw">Say why <span class="mute">(optional)</span></label><input id="i-sw" class="inp" data-in="sw" maxlength="80" placeholder="Worn it since my first job." value="${esc(tmp.sw)}"></div>` : ''}
    ${fld('What people see first', `<div class="tags">${FIRST.map(([k, l]) => `<button type="button" class="tag" data-act="first" data-id="${k}" aria-pressed="${tmp.first === k}">${l}</button>`).join('')}</div>${tmp.first === 'photos' && !ME.logs.some(l => l.photo && l.visibility === 'all') ? '<p class="hint mt">Your diary shows until you post a photo.</p>' : ''}`)}<div class="stickb"><button class="pill full" data-act="savelook">Save</button></div>` },
  report: () => `<h2 class="h1">What’s wrong?</h2><div class="list">${[...(tmp.photo ? ['Nudity or violence in the photo', 'It’s a photo of me or someone I know', 'It’s my photo, used without asking'] : []), 'Spam or fake', 'Rude or hurtful', 'Not about perfume', 'Wrong information', 'Something else'].map(x => `<button class="step" data-act="sendreport" data-id="${x}"><span>${x}</span>${ic('arrow')}</button>`).join('')}</div>`,
  share: () => { const l = ME.logs.find(x => x.id === tmp.id), pub = l.visibility === 'all', fm = tmp.fmt, needs = fm === 'photo' && !tmp.photo && !l.photo;
    return `<h2 class="h1">${tmp.fresh ? pub ? 'Posted. Share it?' : 'Saved to your diary' : 'Share'}</h2><div class="rail chips">${[['story', 'Story'], ['post', 'Square post'], ['photo', l.photo ? 'Your photo' : 'My photo'], ['sticker', 'Sticker'], ...(pub ? [['guess', 'Guessing game']] : [])].map(([k, n]) => `<button class="tag" data-act="sfmt" data-id="${k}" aria-pressed="${fm === k}">${n}</button>`).join('')}</div>
    ${{ guess: '<p class="hint">Friends see the clues and tap your link to guess.</p>', sticker: '<p class="hint">See-through, to place on your own photo.</p>', photo: `<p class="hint">${l.photo ? 'Your photo with the scent on it.' : 'Your picture with the scent on it. It stays on your device.'}</p>` }[fm] || ''}
    ${needs ? '' : `<div class="prev ${fm}"><img id="shimg" alt="Your share picture"></div>`}${fm === 'photo' ? `<label class="pill full w gap"><span>${needs ? 'Choose a photo' : 'Choose another photo'}</span>${ic('plus')}<input type="file" accept="image/*" data-in="photo" class="vh"></label>` : ''}
    ${needs ? '' : `<div class="sbtns">${navigator.share ? `<button class="pill" data-act="native">${ic('share')} Share</button>` : ''}<button class="pill ${navigator.share ? 'w' : ''}" data-act="saveimg">Save picture</button>${pub ? '<button class="pill w" data-act="copyshare">Copy link</button>' : ''}</div>`}<button class="pill full w gap" data-act="close"><span>${tmp.fresh ? 'Not now' : 'Done'}</span></button>` },
};
const shareLink = l => location.origin + (tmp.fmt === 'guess' ? '/g/' : '/p/') + l.code + (inDemo ? '?demo' : '');
async function paint() { const el = app.querySelector('#shimg'); if (!el) return; const l = ME.logs.find(x => x.id === tmp.id), key = tmp.fmt; if (tmp.img && tmp.img.key === key) { el.src = tmp.img.src; return } if (key === 'photo' && !tmp.photo && l.photo) { const cur = tmp, im = new Image(); im.crossOrigin = 'anonymous'; try { await new Promise((y, n) => { im.onload = y; im.onerror = n; const u = photoOf(l); im.src = u + (u.startsWith('http') ? (u.includes('?') ? '&' : '?') + 'c=1' : '') }) } catch { if (cur === tmp) { tmp.fmt = 'story'; draw() } return } if (cur !== tmp) return; tmp.photo = im } await FONTS; const e2 = app.querySelector('#shimg'); if (!e2 || tmp.fmt !== key || sheet !== 'share') return; const src = makeCard(key, { r: +l.rating, t: l.note }, fr(l.frag), l.frag2 && fr(l.frag2), { handle: ME.profile.handle, date: fmt(l.day), link: (l.visibility === 'all' ? shareLink(l) : location.origin).replace(/^https?:\/\//, ''), photo: tmp.photo }); tmp.img = { key, src }; e2.src = src }
const blobOf = async () => (await fetch(app.querySelector('#shimg').src)).blob();

/* ---------- drawing ---------- */
const TITLES = { home: 'ffins', search: 'Search', you: 'You', login: 'Log in', signup: 'Create account', settings: 'Settings', privacy: 'What we store', reports: 'Reports', picks: 'Picked for you' };
const NEEDS = ['picks', 'reports', 'you', 'settings', 'welcome'];
let lastSheet = null;
function draw(top) {
  const a = document.activeElement, fk = a && a.dataset && a.dataset.in, pos = fk && a.type !== 'date' ? a.selectionStart : null;
  const sc = app.querySelector('.scr'), y = sc && !top ? sc.scrollTop : 0, so = app.querySelector('.sheet'), sy = so && lastSheet === sheet ? so.scrollTop : 0, ry = [...app.querySelectorAll('.rail')].map(r => r.scrollLeft);
  let h, full = false;
  if (!ready && !['login', 'signup', 'forgot', 'privacy'].includes(V_)) h = `<div class="scr full boot"><span class="wm">ffins</span></div>`, full = true;
  else if (db.uid && ME && !ME.profile && !['reset', 'privacy'].includes(V_)) h = username(), full = true;
  else if (db.uid && !ME && ready && V_ !== 'reset') h = `<div class="scr full narrow">${hd('<span class="wm">ffins</span>')}${wait({ err: 1 })}</div>`, full = true;
  else { if (NEEDS.includes(V_) && !signedIn()) { V_ = 'login'; history.replaceState({ d: depth }, '', '/login') } if (['login', 'signup'].includes(V_) && signedIn()) { V_ = 'home'; history.replaceState({ d: depth }, '', '/') }
    if (V_ === 'settings' && form.handle === undefined) form.handle = ME.profile.handle; if (V_ === 'settings' && form.city === undefined) form.city = ME.city;
    h = V[V_](); full = h.startsWith('<div class="scr full') }
  if (!full) { const tb = (v, l, i) => `<a ${link(v)} ${V_ === v ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`;
    h += `<nav aria-label="Main"><span class="wm navwm">ffins</span>${tb('home', 'Home', 'home')}${tb('search', 'Search', 'search')}<button class="plus" data-act="log">${ic('plus')}<span>Add</span></button>${signedIn() ? tb('you', 'You', 'user') : tb('login', 'Log in', 'user')}</nav>` }
  if (sheet) h += `<div class="shade" data-act="shade"><div class="sheet${sheet !== lastSheet ? ' anim' : ''}" role="dialog" aria-modal="true" aria-label="${sheet}"><div class="sh-top"><button class="ib" data-act="close" aria-label="Close">${ic('x')}</button></div>${SHEETS[sheet]()}</div></div>`;
  if (inDemo) h += `<div class="demobar"><span>Demo. The people and reviews are made up.</span><button data-act="leavedemo">Exit</button></div>`;
  app.className = (full ? 'v-full' : '') + (inDemo ? ' indemo' : ''); app.innerHTML = h; dress();
  const s2 = app.querySelector('.scr'); if (s2) s2.scrollTop = y; const s3 = app.querySelector('.sheet'); if (s3) s3.scrollTop = sy;
  if (!top) app.querySelectorAll('.rail').forEach((r, i) => { if (ry[i]) r.scrollLeft = ry[i] });
  if (fk && !top) { const el = app.querySelector(`[data-in="${fk}"]`); if (el && el.type !== 'date') { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos) } catch { } } }
  else if (sheet && sheet !== lastSheet && s3) { s3.tabIndex = -1; s3.focus({ preventScroll: true }) }
  lastSheet = sheet; if (sheet === 'share') paint();
  const f = V_ === 'frag' && fr(A_), t = f ? f.n : V_ === 'house' && H[A_] ? H[A_].n : V_ === 'user' ? A_ : TITLES[V_]; document.title = !t || t === 'ffins' ? 'ffins · log, rate and share perfume' : t + ' · ffins';
}

/* ---------- forms ---------- */
const mailOK = m => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m || '');
const fail = (m, on) => { form.err = m; form.busy = 0; form.on = on; draw() };
const val = k => (form[k] || '').trim();
async function checkHandle() { const h = val('handle').toLowerCase(); if (!/^[a-z0-9._]{3,24}$/.test(h)) return 'Pick a username with 3 letters or more.'; const free = await db.handleFree(h); return free === null ? 'We couldn’t check that username. Try again.' : free ? '' : `@${h} is taken. Try another.` }
const cityVal = () => { const c = val('city').replace(/\s+/g, ' '); return CITIES.find(x => x.toLowerCase() === c.toLowerCase()) || c };
const FORMS = {
  async signup() { if (!mailOK(val('email'))) return 'Type your email address.'; if (cityVal().length === 1) return 'Type the full name of your city, or leave it empty.'; if ((form.password || '').length < 8) return 'Your password needs 8 characters or more.'; const bad = await checkHandle(); if (bad) return bad;
    const h = val('handle').toLowerCase(), r = await db.signUp(val('email'), form.password, h); if (r.error) return r.error; if (r.confirm) { form.sent = 1; return } const p = await db.saveProfile(h), c = cityVal() && await db.saveCity(cityVal()); await loadMe(); if (p.error && !ME.profile) return; await bringOld(); arrive(1); toast(c && c.error ? 'Welcome! We couldn’t save your city. You can add it in Settings.' : 'Welcome to ffins, @' + h) },
  async login() { if (!mailOK(val('email'))) return 'Type your email address.'; if (!form.password) return 'Type your password.'; const r = await db.signIn(val('email'), form.password); if (r.error) return r.error; await loadMe(); await autoName(); arrive() },
  async forgot() { if (!mailOK(val('email'))) return 'Type your email address.'; const r = await db.forgot(val('email')); if (r.error) return r.error; form.sent = 1 },
  async reset() { if ((form.password || '').length < 8) return 'Your password needs 8 characters or more.'; const r = await db.setPassword(form.password); if (r.error) return r.error; await loadMe(); go('home', null, true); toast('Password saved.') },
  async username() { const bad = await checkHandle(); if (bad) return bad; const r = await db.saveProfile(val('handle').toLowerCase()); if (r.error) return r.error === 'taken' ? 'That username is taken. Try another.' : r.error; await loadMe(); arrive(1) },
  async upgrade() { if (!mailOK(val('email'))) return 'Type your email address.'; if ((form.password || '').length < 8) return 'Your password needs 8 characters or more.'; const r = await db.upgrade(val('email'), form.password); if (r.error) return r.error; if (r.confirm) { toast('Open the link we emailed you, then come back to set a password.'); return } form = {}; toast('Saved. You can log in anywhere now.') },
  async rename() { const bad = await checkHandle(); if (bad) return bad; const h = val('handle').toLowerCase(), r = await db.saveProfile(h); if (r.error) return r.error === 'taken' ? 'That username is taken.' : r.error; ME.profile.handle = h; await loadMe(); toast('Username saved.') },
  async city() { const c = cityVal(); if (c.length === 1) return 'Type the full name of your city, or leave it empty.'; const r = await db.saveCity(c); if (r.error) return r.error; ME.city = form.city = c; toast(c ? 'City saved.' : 'City removed.') },
  async newpass() { if ((form.newpass || '').length < 8) return 'Your password needs 8 characters or more.'; const r = await db.setPassword(form.newpass); if (r.error) return r.error; form.newpass = ''; toast('Password saved.') },
  async comment() { if (gate()) return; const b = val('com'); if (!b) return; const l = getPost(), r = await db.comment(l.id, b); if (r.error) { toast(r.error); return } form.com = ''; refresh('com:' + l.id); if (l.comments) l.comments = [{ count: (l.comments[0] ? l.comments[0].count : 0) + 1 }] },
  async add() { const n = val('fn'), h = val('fh'); if (!n || !h) return 'Type the name and the brand.'; const ex = F.find(f => norm(f.n) === norm(n) && houseId(H[f.h].n) === houseId(h)); let f = ex;
    if (!f) { const known = Object.values(H).find(x => norm(x.n) === norm(h)), r = await db.addFrag(n, known ? known.n : h, tmp.fam); if (r.error === 'taken') { await loadUserFrags(); f = F.find(x => norm(x.n) === norm(n)) } else if (r.error) return r.error; else f = addUserFrag(r.data) }
    if (!f) return 'That one is already here. Try searching again.'; if (tmp.back) { const b = tmp.back; form = {}; if (b.lay) { b.f2 = f.id; b.lay = 0 } else b.f = f.id; b.q = ''; tmp = b; sheet = 'log' } else { go('frag', f.id); toast(ex ? 'We already have that one.' : 'Added. Be the first to rate it.') } },
  async claim() { if (!val('cn') || !mailOK(val('ce'))) return 'Type your name and your work email.'; const r = await db.claim(tmp.h, `${val('cn')} <${val('ce')}>`.slice(0, 300)); if (r.error) return r.error; tmp.done = 1 },
};
app.addEventListener('submit', async e => { e.preventDefault(); const k = e.target.dataset.form; if (!FORMS[k] || form.busy) return; form.busy = 1; form.err = ''; form.on = k; draw(); const cur = form, err = await FORMS[k]().catch(x => { console.warn(x); return 'Something went wrong. Please try again.' }); cur.busy = 0; if (cur === form) { if (err) return fail(err, k); draw() } });

/* ---------- actions ---------- */
const newLog = id => ({ pic: null, crop: null, f: id || null, f2: null, r: 0, t: '', k: 0, o: null, v: 'all', day: today(), lon: null, proj: null, fbw: null, q: '' });
const withReview = f => { const r = ME.reviews.find(x => x.frag === f); return r ? { lon: r.longevity, proj: r.projection, fbw: r.fbw } : {} };
async function reviewFrom(only) { // a public rating counts on the perfume's page; a blank note keeps the words already there
  const old = ME.reviews.find(r => r.frag === tmp.f), body = (tmp.t || '').trim();
  const r = await db.saveReview({ frag: tmp.f, stars: tmp.r, body: only ? body : body || old && old.body || '', longevity: tmp.lon || null, projection: tmp.proj || null, fbw: tmp.fbw || null });
  if (!r.error) { ME.reviews = [r.data, ...ME.reviews.filter(x => x.frag !== tmp.f)]; loadStats() } return r }
async function toggle(arr, x, call, el) { const i = arr.indexOf(x), on = i < 0; on ? arr.push(x) : arr.splice(i, 1); draw(); const r = await call(on); if (r.error) { const j = arr.indexOf(x); on ? j >= 0 && arr.splice(j, 1) : arr.push(x); draw(); toast(r.error) } return !r.error && on }
const ACT = {
  leavedemo: () => leaveDemo(),
  back: () => back(), retry: async () => { if (db.uid && !ME) await loadMe(); asked = {}; for (const k in CACHE) if (CACHE[k] && CACHE[k].err) delete CACHE[k]; draw() },
  see: () => { form.see = !form.see; draw() }, close: () => { sheet = null; form = {}; draw() }, shade: (t, e) => { if (e.target === t) ACT.close() },
  feed: t => { ui.feed = t.dataset.id; ui.n = 20; draw() }, morefeed: () => { const old = CACHE['feed:' + ui.feed + ':' + ui.n]; ui.n += 20; CACHE['feed:' + ui.feed + ':' + ui.n] = old; draw() }, morelist: () => { ui.more += 40; draw() },
  stab: t => { ui.stab = t.dataset.id; draw() }, fam: t => { ui.fam = t.dataset.id; ui.more = 40; draw() }, ptab: t => { ui.tab = t.dataset.id; draw() }, findpeople: () => { ui.stab = 'p'; ui.q = ''; go('search') },
  copylink: () => copyText(location.origin + location.pathname, 'Link copied.'), copyme: () => copyText(location.origin + '/u/' + ME.profile.handle, 'Your profile link is copied.'), copypost: t => copyText(location.origin + '/p/' + t.dataset.id, 'Link copied.'),
  async notforme(t) { const id = t.dataset.id, old = ME.hidden; ME.hidden = [...old, id]; draw(); toast('Got it. We won’t suggest that one.'); const r = await db.saveHidden(ME.hidden); if (r.error) { ME.hidden = old; draw(); toast(r.error) } },
  async signout() { await db.signOut(); ME = null; CACHE = {}; LIKES = {}; go('home', null, true); toast('You’re logged out.') },
  follow: t => { if (gate()) return; const id = t.dataset.id; toggle(ME.follows, id, on => db.setFollow(id, on)) },
  like: async t => { if (gate()) return; const k = t.dataset.id, d = ME.likes.includes(k) ? -1 : 1; LIKES[k] = Math.max(0, (LIKES[k] || 0) + d); const ok = await toggle(ME.likes, k, on => db.setLike(k, on)); if ((ok ? 1 : -1) !== d && ME.likes.includes(k) !== (d > 0)) { LIKES[k] -= d; draw() } },
  async shelf(t) { if (gate()) return; const { id, k, quiet } = t.dataset, had = ME.shelf.some(x => x.frag === id && x.kind === k), old = ME.shelf, drop = k === 'have' && !had && old.some(x => x.frag === id && x.kind === 'want');
    ME.shelf = had ? old.filter(x => !(x.frag === id && x.kind === k)) : [{ frag: id, kind: k }, ...old.filter(x => !(drop && x.frag === id && x.kind === 'want'))]; draw();
    const r = await db.setShelf(id, k, !had); if (r.error) { ME.shelf = old; draw(); toast(r.error); return } if (drop) db.setShelf(id, 'want', false); if (!quiet) toast(had ? 'Removed.' : k === 'have' ? 'Added to perfumes you own.' : 'Added to perfumes you want.') },
  log: t => { if (gate()) return; form = {}; tmp = { ...newLog(t.dataset.id), ...(t.dataset.id ? withReview(t.dataset.id) : {}) }; sheet = 'log'; draw() },
  rate: t => { if (gate()) return; form = {}; const r = ME.reviews.find(x => x.frag === t.dataset.id); tmp = { f: t.dataset.id, only: 1, r: r ? +r.stars : 0, t: r ? r.body : '', ...withReview(t.dataset.id) }; tmp.more = !!(tmp.lon || tmp.proj || tmp.fbw); sheet = 'rate'; draw() },
  editprof: () => { form = {}; const a = ME.profile.avatar; tmp = { pic: a ? { url: db.photoUrl(a), path: a } : null, bio: ME.profile.bio || '', top: (ME.profile.top || []).filter(fr), slot: null, q: '' }; sheet = 'prof'; draw() },
  editlook: () => { form = {}; const k = lk(ME.profile); tmp = { cov: k.cover ? { url: db.photoUrl(k.cover), path: k.cover } : null, theme: k.theme, accent: k.accent, first: FIRST.some(x => x[0] === k.first) ? k.first : 'diary', sigs: k.sig ? [k.sig.frag, k.sig.frag2].filter(fr) : [], sw: k.sig ? k.sig.words : '', slot: null, q: '' }; sheet = 'look'; draw() },
  bgcol: t => { tmp.theme = t.dataset.id === 'plain' ? '' : t.dataset.id; draw() }, hicol: t => { tmp.accent = t.dataset.id; draw() }, first: t => { tmp.first = t.dataset.id; draw() }, nocover: () => { tmp.cov = null; draw() }, unsig: t => { tmp.sigs.splice(+t.dataset.id, 1); draw() },
  async owncover(t) { const l = ME.logs.find(x => String(x.id) === t.dataset.id), cur = tmp; if (!l) return; try { const r = await fetch(photoOf(l)); if (!r.ok) throw 0; const c = await openPhoto(await r.blob(), 'cover'); if (cur !== tmp) return; tmp.crop = c; lastSheet = null; draw() } catch { toast('That photo didn’t open. Try another.') } },
  async savelook(t) { t.disabled = true; const c = tmp.cov, look = { ...(tmp.theme && { theme: tmp.theme }), ...(tmp.accent !== 'ink' && { accent: tmp.accent }), ...(tmp.first !== 'diary' && { first: tmp.first }), ...(tmp.sigs.length && { sig: { frag: tmp.sigs[0], ...(tmp.sigs[1] && { frag2: tmp.sigs[1] }), words: tmp.sw.trim() } }) }, x = Object.keys(look).length ? look : null, r = await db.saveLook(x, c && c.path, c && c.big, ME.profile.cover); if (r.error) { t.disabled = false; toast(r.error); return } ME.profile.look = x; ME.profile.cover = r.data.cover; asked = {}; ui.tab = ''; sheet = null; draw(); toast('Your profile is saved.') },
  slot: t => { tmp.slot = +t.dataset.id; tmp.q = ''; lastSheet = null; draw() }, unslot: t => { tmp.top.splice(+t.dataset.id, 1); draw() },
  async saveprof(t) { t.disabled = true; const p = tmp.pic, x = { bio: tmp.bio.trim(), top: tmp.top, avatar: p && p.path || null }, r = await db.saveAbout(x, p && p.big, ME.profile.avatar); if (r.data) x.avatar = r.data.avatar; if (r.error) { t.disabled = false; toast(r.error); return } Object.assign(ME.profile, x); for (const l of ME.logs) if (l.profiles) l.profiles.avatar = x.avatar; asked = {}; sheet = null; draw(); toast('Profile saved.') },
  nophoto: () => { tmp.pic = null; draw() }, uncrop: () => { tmp.crop = null; lastSheet = null; draw() },
  async crop(t) { t.disabled = true; const cur = tmp; try { const k = cur.crop.shape === 'cover' ? 'cov' : 'pic'; cur[k] = await finish(cur.crop); cur.crop = null } catch { t.disabled = false; toast('We couldn’t use that photo. Try another.'); return } if (cur === tmp) { lastSheet = null; draw() } },
  async settle(t) { const x = CACHE.reports[+t.dataset.id], k = t.dataset.k; if (k === 'remove' && t.dataset.sure !== '1') { t.dataset.sure = 1; t.textContent = 'Tap again to delete'; return } t.disabled = true; const r = await db.settle(x, k); if (r.error) { t.disabled = false; return toast(r.error) } CACHE.reports = CACHE.reports.filter(y => y !== x); draw(); toast(k === 'keep' ? 'Kept.' : 'Removed.') },
  mon: t => { ui.month = t.dataset.id; ui.day = null; draw() }, cday: t => { ui.day = ui.day === t.dataset.id ? null : t.dataset.id; draw() }, logday: t => { ACT.log({ dataset: {} }); tmp.day = t.dataset.id; draw() },
  pick: t => { if (sheet === 'look') { const id = t.dataset.id; tmp.sigs = tmp.sigs.filter((x, i) => x !== id || i === tmp.slot); tmp.sigs[Math.min(tmp.slot, tmp.sigs.length)] = id; tmp.slot = null; lastSheet = null; draw(); return } if (sheet === 'prof') { const id = t.dataset.id; tmp.top = tmp.top.filter((x, i) => x !== id || i === tmp.slot); tmp.top[Math.min(tmp.slot, tmp.top.length)] = id; tmp.slot = null; lastSheet = null; draw(); return } if (tmp.lay) { tmp.f2 = t.dataset.id === tmp.f ? null : t.dataset.id; tmp.lay = 0 } else { tmp.f = t.dataset.id; Object.assign(tmp, withReview(tmp.f)); if (tmp.f2 === tmp.f) tmp.f2 = null } tmp.q = ''; lastSheet = null; draw() },
  unpick: () => { tmp.f = null; draw() }, lay: () => { tmp.lay = 1; tmp.q = ''; lastSheet = null; draw() }, nolay: () => { tmp.f2 = null; draw() }, moredet: () => { tmp.more = 1; draw() },
  star: t => { const n = +t.dataset.id; tmp.r = tmp.r === n ? n - .5 : n; draw() }, set: t => { const { k, id } = t.dataset; tmp[k] = tmp[k] === id && k !== 'v' ? null : id; draw() }, day: t => { tmp.day = t.dataset.id; draw() },
  kp: () => { tmp.k = Math.min(999, tmp.k + 1); draw() }, km: () => { tmp.k = Math.max(0, tmp.k - 1); draw() },
  async savelog(t) { t.disabled = true; if (tmp.pic && tmp.pic.big) t.firstElementChild.textContent = 'Saving your photo…'; const cur = tmp, p = tmp.pic, old = ME.logs.find(l => tmp.id ? l.id === tmp.id : l.day === tmp.day && l.frag === tmp.f), r = await db.saveLog({ day: tmp.day, frag: tmp.f, frag2: tmp.f2, rating: tmp.r, compliments: tmp.k, occasion: tmp.o, note: (tmp.t || '').trim() || null, visibility: tmp.v, photo: p ? p.path || null : !tmp.id && old && old.photo || null }, tmp.id, p && p.big && p, old);
    if (r.error) { draw(); toast(r.error === 'taken' ? 'You already added this one for that day.' : r.error); return }
    if (tmp.r && tmp.v === 'all') { const rv = await reviewFrom(); if (rv.error) toast('Posted, but we couldn’t save your rating. Try “Rate it” on the perfume’s page.') }
    ME.logs = [r.data, ...ME.logs.filter(l => l.id !== r.data.id)].sort((a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : a.created_at < b.created_at ? 1 : -1); asked = {};
    if (cur !== tmp) return draw(); if (tmp.id) { sheet = null; toast('Saved.') } else { tmp = { id: r.data.id, fmt: r.data.photo ? 'photo' : 'story', fresh: 1 }; sheet = 'share'; lastSheet = null } draw() },
  async saverate(t) { t.disabled = true; const r = await reviewFrom(1); if (r.error) { t.disabled = false; toast(r.error); return } refresh('frag:' + tmp.f); sheet = null; draw(); toast('Your rating is saved.') },
  menu: t => { const id = t.dataset.id, mine = ME && ME.logs.find(l => l.id === id); let l = mine; if (!l) for (const v of Object.values(CACHE)) { const a = Array.isArray(v) ? v : v && v.logs || [v]; l = a.find(x => x && x.id === id && x.code); if (l) break } tmp = { id, mine: !!mine, code: l ? l.code : '', photo: !!(l && l.photo) }; sheet = 'menu'; draw() },
  editlog: () => { const l = ME.logs.find(x => x.id === tmp.id); tmp = { ...newLog(l.frag), id: l.id, pic: l.photo ? { url: photoOf(l), path: l.photo } : null, f2: l.frag2, r: +l.rating, t: l.note || '', k: l.compliments, o: l.occasion, v: l.visibility, day: l.day, ...withReview(l.frag), more: 1 }; sheet = 'log'; draw() },
  ask: t => { tmp = { ...tmp, k: t.dataset.k }; sheet = 'ask'; draw() },
  async yes(t) { t.disabled = true; const k = tmp.k, r = k === 'log' ? await db.deleteLog(ME.logs.find(l => l.id === tmp.id)) : k === 'review' ? await db.deleteReview(tmp.f) : await db.deleteMe(); if (r.error) { t.disabled = false; toast(r.error); return }
    if (k === 'log') { ME.logs = ME.logs.filter(l => l.id !== tmp.id); asked = {}; for (const c in CACHE) if (Array.isArray(CACHE[c])) CACHE[c] = CACHE[c].filter(x => x.id !== tmp.id); sheet = null; if (V_ === 'post') go('you', null, true); else draw(); toast('Deleted.') }
    else if (k === 'review') { ME.reviews = ME.reviews.filter(x => x.frag !== tmp.f); refresh('frag:' + tmp.f); loadStats(); sheet = null; draw(); toast('Deleted.') }
    else { await db.signOut(); ME = null; CACHE = {}; go('home', null, true); toast('Your account is deleted.') } },
  async delcom(t) { t.disabled = true; const r = await db.deleteComment(t.dataset.id); if (r.error) return toast(r.error); const l = getPost(); refresh('com:' + l.id); if (l.comments && l.comments[0]) l.comments[0].count--; draw() },
  report: t => { if (gate()) return; tmp = { item: t.dataset.id, photo: tmp.photo && t.dataset.id[0] === 'l' || t.dataset.photo === '1' }; sheet = 'report'; draw() }, async sendreport(t) { const r = await db.report(tmp.item, t.dataset.id); sheet = null; draw(); toast(r.error || 'Thanks. We’ll take a look.') },
  addfrag: () => { if (gate()) return; const back_ = sheet === 'log' ? tmp : null, q = (back_ ? back_.q : ui.q || '').trim(); form = { fn: q }; tmp = { back: back_ }; sheet = 'add'; draw() },
  claim: t => { if (gate()) return; form = {}; tmp = { h: t.dataset.id }; sheet = 'claim'; draw() },
  sharemine: t => { const l = ME.logs.find(x => x.id === t.dataset.id); tmp = { id: t.dataset.id, fmt: l && l.photo ? 'photo' : 'story' }; sheet = 'share'; draw() }, sfmt: t => { tmp.fmt = t.dataset.id; tmp.img = null; draw() },
  copyshare: () => copyText(shareLink(ME.logs.find(l => l.id === tmp.id)), 'Link copied.'),
  async saveimg() { if (!tmp.img) return; const a = document.createElement('a'); a.href = tmp.img.src; a.download = 'ffins-' + tmp.fmt + (tmp.fmt === 'sticker' ? '.png' : '.jpg'); document.body.appendChild(a); a.click(); a.remove() },
  async native() { if (!tmp.img) return; const l = ME.logs.find(x => x.id === tmp.id), url = l.visibility === 'all' ? shareLink(l) : location.origin; try { const b = await blobOf(), file = new File([b], 'ffins.' + (b.type === 'image/png' ? 'png' : 'jpg'), { type: b.type }); await navigator.share(navigator.canShare && navigator.canShare({ files: [file] }) ? { files: [file], text: url } : { url }) } catch (e) { if (e.name !== 'AbortError') toast('Sharing didn’t open. Save the picture instead.') } },
  async gpick(t) { form.pick = t.dataset.id; draw(); const l = getPost(); if (l.user_id !== db.uid) await db.guess(l.id, form.pick); CACHE['gs:' + l.id] = await db.guessStats(l.id); draw() },
};
app.addEventListener('click', e => { const t = e.target.closest('[data-act],[data-go]'); if (!t || e.metaKey || e.ctrlKey) return; if (t.dataset.go) { e.preventDefault(); if (t.closest('.sheet') && !t.closest('.shade')) return; if (V_ === 'signup' || V_ === 'login') { const k = form.email; go(t.dataset.go, t.dataset.a || null); form.email = k; if (k) draw(); return } if (t.dataset.go === 'you' || t.dataset.go === 'user') ui.tab = ''; go(t.dataset.go, t.dataset.a || null); return } ACT[t.dataset.act](t, e) });
app.addEventListener('input', e => { const k = e.target.dataset.in; if (!k || e.target.type === 'file') return; if (k === 'zoom') { zoom(tmp.crop, +e.target.value); recrop(); return } let v = e.target.value;
  if (k === 'handle') { const c = v.toLowerCase().replace(/[^a-z0-9._]/g, ''); if (c !== v) e.target.value = c; form.handle = c; return }
  if (k === 't' || k === 'bio' || k === 'sw') { tmp[k] = v; return } if (k === 'day') { if (v && v <= today()) tmp.day = v; draw(); return }
  if (k === 'q') { ui.q = v; ui.more = 40; clearTimeout(app._t); if (ui.stab === 'p') app._t = setTimeout(draw, 300); else draw(); return } if (k === 'pq') { tmp.q = v; draw(); return } form[k] = v });
app.addEventListener('change', async e => { const k = e.target.dataset.in, f = e.target.files && e.target.files[0]; if (!f) return; const cur = tmp;
  try { const c = await openPhoto(f, k === 'addface' ? 'face' : k === 'addcover' ? 'cover' : 'post'); if (cur !== tmp) return; if (k === 'photo') { tmp.photo = c.im; tmp.img = null } else { tmp.crop = c; lastSheet = null } draw() } catch { toast('That photo didn’t open. Try another.') } });
/* moving a photo: drag, two fingers, mouse wheel or arrow keys */
const recrop = () => { const el = app.querySelector('[data-crop] img'), z = app.querySelector('[data-in=zoom]'); if (el && tmp.crop) el.style.cssText = place(tmp.crop); if (z && tmp.crop) z.value = tmp.crop.z };
const fingers = new Map();
app.addEventListener('pointerdown', e => { const b = e.target.closest('[data-crop]'); if (!b) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); b.setPointerCapture(e.pointerId) });
app.addEventListener('pointermove', e => { const p = fingers.get(e.pointerId), b = e.target.closest('[data-crop]'); if (!p || !b || !tmp.crop) return; const r = b.getBoundingClientRect(), n = fingers.size, o = [...fingers].find(x => x[0] !== e.pointerId);
  move(tmp.crop, (e.clientX - p[0]) / r.width / n, (e.clientY - p[1]) / r.height / n); if (o) { const d = q => Math.hypot(q[0] - o[1][0], q[1] - o[1][1]); zoom(tmp.crop, tmp.crop.z * d([e.clientX, e.clientY]) / Math.max(d(p), 1)) } fingers.set(e.pointerId, [e.clientX, e.clientY]); recrop() });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => fingers.delete(e.pointerId));
app.addEventListener('wheel', e => { if (!tmp.crop || !e.target.closest('[data-crop]')) return; e.preventDefault(); zoom(tmp.crop, tmp.crop.z * (1 - e.deltaY / 500)); recrop() }, { passive: false });
app.addEventListener('keydown', e => { const k = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key]; if (!k || !tmp.crop || !e.target.matches('[data-crop]')) return; e.preventDefault(); move(tmp.crop, ...k); recrop() });
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) ACT.close(); if (e.key === 'Tab' && sheet) { const s = [...app.querySelectorAll('.sheet button:not(:disabled),.sheet input,.sheet textarea')], i = s.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === s.length - 1) { e.preventDefault(); s[e.shiftKey ? s.length - 1 : 0].focus() } } });

/* ---------- start ---------- */
const loadStats = async () => { const s = await db.stats(); if (s) { STATS = Object.fromEntries(s.map(x => [x.frag, x])); draw() } };
const loadUserFrags = async () => { (await db.userFrags() || []).forEach(addUserFrag) };
async function loadMe() { if (!db.uid) { ME = null; return } ME = await db.mine(); if (ME) Object.assign(LIKES, await db.likeCounts(ME.logs.map(l => 'l:' + l.id))) }
/* confirmed by email link: use the username they already chose */
async function autoName() { if (!ME || ME.profile) return; const h = await db.wantedHandle(); if (h && await db.handleFree(h)) { const r = await db.saveProfile(h); if (!r.error) await loadMe() } }
/* things made on this device before accounts existed come along to the new account */
async function bringOld() { let o; try { o = JSON.parse(localStorage.getItem('ffins-1') || 'null') } catch { } localStorage.removeItem('ffins-1'); if (!o || !ME) return; const jobs = [];
  for (const k of ['have', 'want', 'dec']) for (const f of o[k] || []) if (fr(f)) jobs.push(db.setShelf(f, k, true));
  for (const d of o.diary || []) if (fr(d.f)) jobs.push(db.saveLog({ day: d.d, frag: d.f, frag2: d.f2 && fr(d.f2) ? d.f2 : null, rating: d.r || 0, compliments: d.k || 0, occasion: d.o || null, note: d.t || null, visibility: d.v === 'me' ? 'me' : 'all' }));
  if (jobs.length) { await Promise.all(jobs); await loadMe() } }
async function boot() {
  [V_, A_] = route(location.pathname); const recovering = location.hash.includes('type=recovery'); history.replaceState({ d: 0 }, '', location.pathname + location.search + location.hash); draw(true);
  db.onAuth(ev => { if (ev === 'PASSWORD_RECOVERY') { history.replaceState({ d: 0 }, '', '/reset'); show('reset', null) } if (ev === 'SIGNED_OUT' && ME) { ME = null; CACHE = {}; draw(true) } });
  await db.session(); const extra = Promise.all([loadUserFrags(), loadStats()]).then(() => { listed = true; if (ready) draw() }); if (db.uid) await Promise.all([loadMe(), extra]);
  if (db.anon && ME && !ME.profile) { await db.signOut(); db.use(null); ME = null }
  if (signedIn()) localStorage.removeItem('ffins-1'); else await autoName();
  ready = true; if (recovering) { V_ = 'reset' } draw(true);
}
boot();
