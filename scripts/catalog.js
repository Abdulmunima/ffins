// Runs before every build: saves the perfume list next to the app, so a first visit doesn't wait for the database.
// Perfumes added or changed after the build still show: the app asks the database for just those (news() in src/db.js).
import { readFileSync, writeFileSync } from 'node:fs';

// Well-known perfumes, in order. They come first in suggestions, in 'Do you own any of these?' and in the guessing game.
const KNOWN = `
interlude jubilation guidance honour amouage-reflection-man amouage-epic-woman amouage-gold-woman shaghaf layali aventus creed-green-irish-tweed
creed-silver-mountain-water creed-aventus-for-her bleu coco chanel-no-5 chanel-chance-eau-tendre chanel-allure-homme-sport oud tobacco cherry grey
tom-ford-black-orchid tom-ford-ombre-leather tom-ford-neroli-portofino tom-ford-tuscan-leather gypsy mojave byredo-bal-d-afrique byredo-blanche santal
le-labo-another-13 le-labo-the-noir-29 le-labo-rose-31 encre spice viktor-rolf-flowerbomb dior-sauvage dior-sauvage-elixir dior-j-adore dior-miss-dior
dior-dior-homme-intense dior-fahrenheit dior-hypnotic-poison dior-oud-ispahan yves-saint-laurent-libre yves-saint-laurent-black-opium
yves-saint-laurent-y-eau-de-parfum yves-saint-laurent-la-nuit-de-l-homme yves-saint-laurent-myslf giorgio-armani-acqua-di-gio giorgio-armani-si
giorgio-armani-my-way giorgio-armani-stronger-with-you versace-eros versace-dylan-blue versace-bright-crystal rabanne-1-million rabanne-invictus
rabanne-lady-million rabanne-olympea jean-paul-gaultier-le-male jean-paul-gaultier-le-male-elixir jean-paul-gaultier-scandal
givenchy-gentleman-reserve-privee givenchy-l-interdit guerlain-shalimar guerlain-mon-guerlain guerlain-l-homme-ideal guerlain-santal-royal
hermes-terre-d-hermes hermes-un-jardin-sur-le-nil hermes-twilly-d-hermes prada-luna-rossa-carbon prada-l-homme prada-paradoxe dolce-gabbana-light-blue
dolce-gabbana-the-one gucci-bloom gucci-guilty-pour-homme gucci-flora-gorgeous-gardenia burberry-her burberry-hero calvin-klein-ck-one
calvin-klein-eternity carolina-herrera-good-girl carolina-herrera-212-vip-men carolina-herrera-bad-boy lancome-la-vie-est-belle lancome-tresor
lancome-idole mugler-angel mugler-alien maison-margiela-replica-jazz-club maison-margiela-replica-by-the-fireplace
maison-margiela-replica-lazy-sunday-morn maison-margiela-replica-beach-walk maison-francis-kurkdjian-baccarat-rouge-
maison-francis-kurkdjian-grand-soir maison-francis-kurkdjian-oud-satin-mood maison-francis-kurkdjian-gentle-fluidity parfums-de-marly-delina
parfums-de-marly-layton parfums-de-marly-herod xerjoff-naxos xerjoff-erba-pura nishane-hacivat nishane-ani kilian-love-don-t-be-shy
kilian-angels-share initio-oud-for-greatness initio-side-effect tahari-satin-love phlur-cherry-stem diptyque-philosykos diptyque-do-son
diptyque-tam-dao jo-malone-london-red-roses jo-malone-london-wood-sage-sea-salt jo-malone-london-english-pear-freesia
jo-malone-london-lime-basil-mandarin penhaligon-s-halfeti mancera-cedrat-boise mancera-red-tobacco montale-arabians-tonka montale-intense-cafe
lattafa-khamrah lattafa-asad lattafa-yara lattafa-oud-for-glory-bade-e-al-oud lattafa-raghba rasasi-hawas-for-him rasasi-la-yuqawam afnan-9pm
afnan-supremacy-silver armaf-club-de-nuit-intense-man al-haramain-amber-oud-gold-edition al-haramain-l-aventure ajmal-evoke ajmal-aristocrat
arabian-oud-kalemat arabian-oud-madawi bvlgari-man-in-black bvlgari-omnia-crystalline cartier-la-panthere cartier-declaration acqua-di-parma-colonia
acqua-di-parma-fico-di-amalfi kayali-vanilla-28 kayali-eden-juicy-apple-01 valentino-born-in-roma-donna valentino-born-in-roma-uomo
issey-miyake-l-eau-d-issey issey-miyake-l-eau-d-issey-pour-homme narciso-rodriguez-for-her azzaro-the-most-wanted azzaro-wanted davidoff-cool-water
montblanc-explorer montblanc-legend hugo-boss-boss-bottled marc-jacobs-daisy ariana-grande-cloud escentric-molecules-molecule-01
juliette-has-a-gun-not-a-perfume sol-de-janeiro-cheirosa-62
`.trim().split(/\s+/);

const env = Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const made = new Date(Date.now() - 6e4).toISOString();   // a minute early, so nothing slips between the two
const r = await fetch(env.VITE_SUPABASE_URL + '/rest/v1/rpc/catalog', { method: 'POST', headers: { apikey: env.VITE_SUPABASE_KEY }, signal: AbortSignal.timeout(30000) });
if (!r.ok) throw Error('The perfume list did not load: ' + r.status);
const all = await r.json(), by = new Map(all.map(x => [x[0], x])), lost = KNOWN.filter(id => !by.has(id));
if (all.length < 1000 || lost.length) throw Error(`The perfume list looks wrong: ${all.length} perfumes, missing ${lost.join(' ') || 'none'}`);

// Most pictures sit in one folder and are named after the perfume, so those are saved as 1
const dir = all.find(x => x[5])[5].split('/')[0] + '/';
const row = ([id, name, house, kind, notes, img, strength], known) => [id, name, house, kind, notes.map(n => n.join('~')).join('|'), img === dir + id + '.png' ? 1 : img || 0, strength || 0, known];
const rows = [...KNOWN.map(id => row(by.get(id), 1)), ...all.filter(x => !KNOWN.includes(x[0])).map(x => row(x, 0))];
writeFileSync(new URL('../src/catalog.json', import.meta.url), JSON.stringify({ made, dir, rows }));
console.log(rows.length + ' perfumes saved');
