// Demo version: the whole app with made-up people, opened at /demo.
// Nothing here touches the real database. Changes last until the tab is closed.
import { F, fr } from './catalog.js';
import { seed } from './share.js';

const KEY = 'ffins-demo-3', store = sessionStorage;
if (location.pathname === '/demo' || new URLSearchParams(location.search).has('demo')) { if (!store.getItem(KEY)) store.setItem(KEY, '{}'); if (location.pathname === '/demo') history.replaceState(null, '', '/'); }
export const inDemo = !!store.getItem(KEY);
export const leaveDemo = () => { store.removeItem(KEY); location.href = '/' };

const ago = (d, h = 0) => new Date(Date.now() - d * 864e5 - h * 36e5), pad = n => String(n).padStart(2, '0');
const day = d => { const x = ago(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}` };
const MFK = 'maison-francis-kurkdjian-', LO = 'lattafa-oud-for-glory-bade-e-al-oud', FIRE = 'maison-margiela-replica-by-the-fireplace', JAZZ = 'maison-margiela-replica-jazz-club', CLUB = 'armaf-club-de-nuit-intense-man', ANGEL = 'kilian-angels-share', VAN28 = 'kayali-vanilla-28', HAC = 'nishane-hacivat', LAY = 'parfums-de-marly-layton', DEL = 'parfums-de-marly-delina', KAL = 'arabian-oud-kalemat', KHAM = 'lattafa-khamrah', ACQUA = 'giorgio-armani-acqua-di-gio', PHILO = 'diptyque-philosykos', TERRE = 'hermes-terre-d-hermes', NIL = 'hermes-un-jardin-sur-le-nil', SALT = 'jo-malone-london-wood-sage-sea-salt', GRAND = MFK + 'grand-soir', SATIN = MFK + 'oud-satin-mood', AGOLD = 'al-haramain-amber-oud-gold-edition', HAWAS = 'rasasi-hawas-for-him', NAX = 'xerjoff-naxos', YARA = 'lattafa-yara', SAUV = 'dior-sauvage', MIEL = 'yves-saint-laurent-libre', SON = 'diptyque-do-son', ROSES = 'jo-malone-london-red-roses', BR = MFK + 'baccarat-rouge-', LOVE = 'demo-satin-love', STEM = 'demo-cherry-stem';
// perfumes somebody in the demo added themselves
const ADDED = [{ id: LOVE, name: 'Satin Love', house: 'Tahari', family: 'ros' }, { id: STEM, name: 'Cherry Stem', house: 'Phlur', family: 'fru' }];
// a big collection, picked from the catalogue by kind of smell
const shelfful = (first, kinds, n) => [...new Set([...first, ...F.filter(f => kinds.includes(f.g)).map(f => f.id), ...F.map(f => f.id)])].slice(0, n);

// name: [joined days ago, owns, wants]
const PEOPLE = {
  demo: [96, ['interlude', 'aventus', 'santal', KHAM, 'oud', TERRE], [GRAND, 'jubilation', PHILO]],
  noor: [210, ['jubilation', 'guidance', SATIN, KAL, 'shaghaf', GRAND, 'interlude'], ['honour', DEL]],
  khalid: [180, ['interlude', 'oud', AGOLD, LO, KAL, 'aventus'], ['tobacco', NAX]],
  maya: [150, [DEL, 'mojave', 'gypsy', 'coco', MIEL], ['cherry', PHILO]],
  omar: [133, ['aventus', CLUB, 'bleu', HAC, LAY, HAWAS], ['tobacco', NAX]],
  elif: [120, [HAC, PHILO, 'santal', NIL, TERRE], ['encre', SALT]],
  james: [101, ['encre', 'grey', TERRE, 'santal', JAZZ], ['oud', 'interlude']],
  layla: [88, [KHAM, VAN28, ANGEL, YARA, 'cherry'], [GRAND, 'tobacco']],
  yuki: [75, [NIL, PHILO, SALT, 'mojave'], ['gypsy', 'grey']],
  sofia: [60, ['cherry', ANGEL, 'tobacco', FIRE, 'coco'], [KHAM, SATIN]],
  daniel: [44, ['spice', LAY, SAUV, 'bleu', ACQUA], ['aventus', JAZZ]],
  lina: [340, shelfful([MIEL, SON, LOVE, ROSES, BR, DEL], ['ros', 'wfl', 'flo'], 38), ['guidance', 'honour', SATIN]],
  sama: [410, shelfful(['oud', JAZZ, STEM, 'interlude', 'tobacco', 'spice'], ['smk', 'oud', 'lea', 'tob', 'booz', 'spi'], 112), [DEL, 'layali']],
  aisha: [30, ['guidance', 'honour', 'layali', YARA, DEL], ['jubilation', SATIN]],
};
// name: [about, top four]
const ABOUT = {
  demo: ['Smoke in winter, orange in summer.', ['interlude', 'aventus', KHAM, 'santal']], noor: ['If it has incense in it, I own it.', ['jubilation', GRAND, 'guidance', SATIN]], khalid: ['Majlis approved.', ['interlude', KAL, LO, 'jubilation']], maya: ['Roses, but make them sour.', [DEL, 'coco', 'mojave', 'gypsy']],
  omar: ['Always looking for the cheaper version.', [HAC, 'aventus', CLUB, LAY]], elif: ['Trees, mostly.', [PHILO, 'santal', HAC, TERRE]], james: ['Rain, soil, clean shirts.', ['encre', TERRE, 'grey', 'santal']], layla: ['I smell like dessert and I’m fine with it.', [ANGEL, KHAM, GRAND, VAN28]],
  yuki: ['Quiet scents only.', ['mojave', PHILO, NIL, SALT]], sofia: ['Winter is the best season.', ['tobacco', ANGEL, KHAM, 'coco']], daniel: ['New here. Learning.', [LAY, 'spice', 'aventus', ACQUA]], lina: ['Florals that bite. I match my perfume to the light, not the outfit.', [MIEL, SON, LOVE, ROSES]], sama: ['Smoke, wood, cherries. Best after dark.', ['oud', JAZZ, 'interlude', 'tobacco']], aisha: ['Weddings are my sport.', ['guidance', 'honour', SATIN, DEL]],
};
// how the two keenest people made their profiles their own
const PIC = n => `/img/demo/${n}.jpg`;
const FACE = { lina: PIC('lina'), sama: PIC('sama') };
const LOOK = {
  lina: { cover: PIC('shelf'), at: '50% 45%', theme: 'blush', accent: 'red', first: 'photos', sig: { frag: MIEL, words: 'Worn more than everything else I own. Still not bored.' } },
  sama: { cover: PIC('satin-cover'), at: '50% 55%', theme: 'night', accent: 'amber', first: 'diary', sig: { frag: JAZZ, frag2: STEM, words: 'Dessert next to a fireplace.' } },
};
const FANS = { lina: 1236, sama: 4790 };   // followers beyond the people in the demo
const NAMES = Object.keys(PEOPLE), uid = h => 'demo-' + h, who = id => id.slice(5);

// person, days ago, perfume, second perfume, stars, occasion, compliments, note
const POSTS = [
  ['noor', 0, 'guidance', null, 5, 'Work', 2, 'Pear in the morning, soft incense by lunch. Two people asked.'],
  ['james', 0, 'encre', null, 4.5, 'Everyday', 0, 'Wet forest in a glass. Perfect for rain.'],
  ['layla', 0, KHAM, VAN28, 5, 'Night out', 4, 'Khamrah with vanilla on top. My whole car smells like dessert.'],
  ['demo', 1, 'santal', null, 4, 'Work', 1, 'Dry wood and paper. Quiet, but it stays all day.'],
  ['khalid', 1, 'interlude', null, 5, 'Majlis', 3, 'Heavy for the first hour. After that, nothing comes close.'],
  ['omar', 1, HAC, null, 4.5, 'Date', 2, 'Pineapple without the smoke. Easier to wear than Aventus.'],
  ['yuki', 1, NIL, null, 4, 'Everyday', 0, 'Green mango and water. The one I reach for when it’s hot.'],
  ['aisha', 2, 'honour', null, 4.5, 'Wedding', 5, 'White flowers with pepper. My aunt took a photo of the bottle.'],
  ['elif', 2, PHILO, null, 5, 'Everyday', 1, 'A fig tree, leaves and all. I could smell it forever.'],
  ['demo', 3, 'interlude', null, 4.5, 'Majlis', 2, 'Smoke and amber. One spray is plenty.'],
  ['sofia', 3, 'tobacco', null, 4.5, 'Night out', 3, 'Christmas in a bottle. Too much for the office, perfect for tonight.'],
  ['daniel', 3, 'spice', null, 4, 'Date', 1, 'Warm and sweet. Better once the weather cools down.'],
  ['maya', 4, DEL, null, 4.5, 'Work', 3, 'Rose with something sour and fresh behind it. Lasts longer than I do.'],
  ['noor', 5, SATIN, null, 5, 'Wedding', 6, 'Rose, violet and oud. People turned around.'],
  ['demo', 6, KHAM, null, 4, 'Everyday', 3, 'Dates, cinnamon and coffee. Smells three times its price.'],
  ['omar', 6, CLUB, null, 4, 'Gym', 1, 'The first ten minutes are sharp. After that I can’t tell it from the expensive one.'],
  ['james', 7, 'grey', null, 4, 'Work', 0, 'Clean shirt, cut grass. Never wrong.'],
  ['khalid', 8, KAL, null, 4.5, 'Eid', 4, 'Honey and smoke. Smells like home on Eid morning.'],
  ['demo', 9, 'aventus', null, 4.5, 'Date', 2, 'Still the one people ask about.'],
  ['elif', 9, HAC, 'santal', 4, 'Everyday', 1, 'Bright fruit over dry wood. This pairing works.'],
  ['layla', 10, ANGEL, null, 5, 'Date', 3, 'Cognac and cinnamon. I keep smelling my own sleeve.'],
  ['demo', 12, TERRE, null, 4, 'Work', 0, 'Orange and dry earth. My summer office scent.'],
  ['aisha', 13, 'layali', null, 4, 'Eid', 2, 'Dark plum and oud oil. A little goes far.'],
  ['demo', 15, 'oud', null, 3.5, 'Night out', 1, 'Smooth and polite. I wanted more oud.'],
  // these come with a photo, and with likes from people outside the demo
  ['lina', 0, LOVE, null, 4.5, 'Everyday', 0, 'Four o’clock sun, clean sheets, a little rose. This is what I want Sundays to smell like.', 'satin', 86],
  ['sama', 0, JAZZ, STEM, 5, 'Night out', 3, 'Two sprays of Jazz Club, one of cherry. Three strangers asked.', 'cherry', 214],
  ['lina', 2, MIEL, null, 5, 'Work', 2, 'Orange blossom with its sleeves rolled up. The one I finish first, every time.', 'libre', 64],
  ['sama', 3, 'oud', null, 4.5, 'Date', 1, 'Dry, dark, very polite. It waits for you to come closer.', 'oud', 178],
  ['lina', 5, ROSES, null, 4, 'Everyday', 1, 'A bunch of roses, stems and all. Nothing sugary about it.', 'roses', 41],
  ['sama', 6, 'interlude', null, 5, 'Majlis', 4, 'Smoke first, manners later.', 'interlude', 152],
  ['lina', 8, SON, null, 4.5, 'Date', 2, 'Tuberose by the sea. Quiet until you hug someone.', 'doson', 57],
  ['lina', 11, BR, null, 5, 'Wedding', 6, 'Saffron and burnt sugar. I cried before the bride did.', 'wedding', 93],
  ['sama', 11, 'tobacco', null, 4.5, 'Night out', 2, 'Pipe smoke and vanilla. My coat still smells of last winter.', 'tobacco', 131],
  ['sama', 14, 'spice', null, 4, 'Work', 0, 'Loud for an office. Nobody complained.', 'spice', 88],
];
// person, perfume, stars, how long it lasted, how far, buy a full bottle, words
const REVIEWS = [
  ['noor', 'interlude', 4.5, '8h+', 'Room-filling', 'Yes', 'Messy and beautiful. Try it on skin before you decide, paper lies about this one.'],
  ['khalid', 'interlude', 5, '8h+', 'Room-filling', 'Yes', 'The smoke scares people for an hour, then they ask what it is.'],
  ['james', 'interlude', 2.5, '8h+', 'Strong', 'No', 'I respect it. I can’t wear it.'],
  ['demo', 'interlude', 4.5, '8h+', 'Strong', 'Yes', 'One spray. Two at most.'],
  ['omar', 'aventus', 5, '6–8h', 'Strong', 'Yes', 'Worth it if you catch a sale. If not, try Club de Nuit first.'],
  ['khalid', 'aventus', 4, '6–8h', 'Moderate', 'Maybe', 'Great scent, silly price.'],
  ['demo', 'aventus', 4.5, '6–8h', 'Moderate', 'Yes', ''],
  ['daniel', 'aventus', 4, '4–6h', 'Moderate', 'Maybe', 'Smells like a good haircut.'],
  ['omar', CLUB, 4, '8h+', 'Strong', 'Yes', 'Give the bottle a month in a drawer. It gets smoother.'],
  ['daniel', CLUB, 4, '6–8h', 'Strong', 'Yes', 'Best value on my shelf.'],
  ['james', 'santal', 4, '6–8h', 'Moderate', 'Yes', 'Everyone wears it for a reason.'],
  ['elif', 'santal', 4.5, '8h+', 'Moderate', 'Yes', 'Paper, wood, a little leather. Feels calm.'],
  ['maya', 'santal', 3, '6–8h', 'Moderate', 'No', 'Smelled like a pencil on me.'],
  ['demo', 'santal', 4, '8h+', 'Moderate', 'Yes', ''],
  ['layla', KHAM, 5, '8h+', 'Strong', 'Yes', 'Dates, cinnamon, praline. You will get compliments.'],
  ['sofia', KHAM, 4.5, '8h+', 'Strong', 'Yes', 'Very close to Angels’ Share, a bit sweeter.'],
  ['demo', KHAM, 4, '8h+', 'Strong', 'Yes', 'Too sweet for summer, perfect in winter.'],
  ['aisha', KHAM, 3.5, '6–8h', 'Strong', 'Maybe', 'Lovely on my brother, too much on me.'],
  ['noor', GRAND, 5, '8h+', 'Strong', 'Yes', 'Amber and vanilla, nothing sharp. My favourite for evenings.'],
  ['layla', GRAND, 4.5, '8h+', 'Moderate', 'Yes', 'Like a warm blanket that costs too much.'],
  ['noor', 'jubilation', 5, '8h+', 'Strong', 'Yes', 'Honey, fruit and incense. Smells expensive because it is.'],
  ['khalid', 'jubilation', 4.5, '8h+', 'Strong', 'Maybe', 'More polite than Interlude. Good first Amouage.'],
  ['noor', SATIN, 5, '8h+', 'Room-filling', 'Yes', 'Wedding scent. Don’t wear it on a plane.'],
  ['aisha', SATIN, 4.5, '8h+', 'Strong', 'Maybe', 'Powdery rose and oud. I’m saving up.'],
  ['aisha', 'guidance', 5, '8h+', 'Strong', 'Yes', 'Creamy pear. The bottle alone is worth it.'],
  ['noor', 'guidance', 4.5, '8h+', 'Strong', 'Yes', 'Sweet at first, then soft incense.'],
  ['khalid', 'oud', 4, '4–6h', 'Moderate', 'Maybe', 'Oud for the office. Beautiful, but gone by dinner.'],
  ['demo', 'oud', 3.5, '4–6h', 'Moderate', 'No', 'Polite. I wanted more oud.'],
  ['khalid', KAL, 4.5, '8h+', 'Strong', 'Yes', 'Best thing under $50, and I will argue about it.'],
  ['noor', KAL, 4, '6–8h', 'Strong', 'Yes', 'Honey and tobacco. A good gift.'],
  ['khalid', LO, 4.5, '8h+', 'Strong', 'Yes', 'Saffron and oud for the price of lunch.'],
  ['maya', DEL, 4.5, '6–8h', 'Strong', 'Yes', 'Rose for people who think they hate rose.'],
  ['aisha', DEL, 4, '6–8h', 'Moderate', 'Maybe', 'Pretty and fresh. Three friends wear it now.'],
  ['elif', PHILO, 5, '4–6h', 'Skin', 'Yes', 'The whole fig tree, not just the fruit.'],
  ['yuki', PHILO, 4.5, '4–6h', 'Skin', 'Yes', 'Green and quiet. Fades too soon.'],
  ['elif', HAC, 4.5, '8h+', 'Strong', 'Yes', 'Pineapple and moss. Lasts through a night out.'],
  ['omar', HAC, 4.5, '8h+', 'Strong', 'Yes', 'I reach for it more than Aventus.'],
  ['sofia', 'tobacco', 4.5, '8h+', 'Strong', 'Yes', 'Pipe tobacco and vanilla. Winter only.'],
  ['sofia', 'cherry', 3.5, '4–6h', 'Moderate', 'No', 'The opening is amazing. Then it leaves.'],
  ['layla', 'cherry', 4, '4–6h', 'Moderate', 'Maybe', 'Cherry and almond. I wish it stayed longer.'],
  ['layla', ANGEL, 5, '6–8h', 'Moderate', 'Yes', 'Cognac, oak, cinnamon. Perfect.'],
  ['sofia', ANGEL, 4.5, '6–8h', 'Moderate', 'Maybe', 'Wonderful, but Khamrah is close enough for me.'],
  ['james', 'encre', 4.5, '8h+', 'Moderate', 'Yes', 'Dark, wet vetiver. Costs almost nothing.'],
  ['james', TERRE, 4.5, '6–8h', 'Moderate', 'Yes', 'Orange peel and stones. A classic.'],
  ['elif', TERRE, 4, '6–8h', 'Moderate', 'Yes', 'My dad’s scent. Now mine.'],
  ['demo', TERRE, 4, '6–8h', 'Moderate', 'Yes', ''],
  ['yuki', NIL, 4, '2–4h', 'Skin', 'Yes', 'Short but lovely. Bring it with you.'],
  ['daniel', 'spice', 4, '8h+', 'Strong', 'Yes', 'Sweet tobacco. Great on cold nights.'],
  ['daniel', LAY, 4.5, '8h+', 'Strong', 'Yes', 'Apple, vanilla, pepper. Everyone likes it.'],
  ['omar', LAY, 4, '8h+', 'Strong', 'Yes', 'Safe, but in a good way.'],
  ['omar', 'bleu', 4, '6–8h', 'Moderate', 'Yes', 'Works everywhere. Not exciting.'],
  ['daniel', SAUV, 3.5, '8h+', 'Strong', 'Maybe', 'Half my office wears it.'],
  ['maya', 'mojave', 4, '4–6h', 'Skin', 'Yes', 'Skin, but better.'],
  ['yuki', 'mojave', 4.5, '4–6h', 'Skin', 'Yes', 'Soft and warm. You have to come close.'],
  ['maya', 'gypsy', 4, '2–4h', 'Skin', 'Maybe', 'Campfire and pine. Gone by lunch.'],
  ['maya', 'coco', 4.5, '6–8h', 'Moderate', 'Yes', 'My everyday since I was nineteen.'],
  ['sofia', 'coco', 4, '6–8h', 'Moderate', 'Yes', 'Never lets me down.'],
  ['lina', MIEL, 5, '6–8h', 'Strong', 'Yes', 'Lavender and orange blossom that mean business. I’m on my third bottle.'],
  ['lina', SON, 4.5, '4–6h', 'Moderate', 'Yes', 'Soft white flowers, a bit of salt. Made for warm evenings.'],
  ['lina', LOVE, 4.5, '4–6h', 'Moderate', 'Yes', 'Clean rose. Easy to like and easy on the wallet.'],
  ['lina', ROSES, 4, '2–4h', 'Skin', 'Maybe', 'The most honest rose I own. Bring it with you, it fades.'],
  ['lina', BR, 5, '8h+', 'Room-filling', 'Yes', 'Everybody knows it. I still love it.'],
  ['sama', JAZZ, 5, '6–8h', 'Moderate', 'Yes', 'Warm, sweet tobacco. Even better with cherry on top.'],
  ['sama', STEM, 4.5, '4–6h', 'Moderate', 'Yes', 'Dark cherry, not candy.'],
  ['sama', 'oud', 4.5, '6–8h', 'Moderate', 'Yes', 'The bottle people ask to hold.'],
  ['sama', 'interlude', 5, '8h+', 'Room-filling', 'Yes', 'One spray and the room knows you’re here.'],
  ['sama', 'tobacco', 4.5, '8h+', 'Strong', 'Yes', 'Give it cold air and it’s perfect.'],
  ['aisha', 'honour', 4.5, '8h+', 'Strong', 'Yes', 'White flowers for people with opinions.'],
  ['layla', VAN28, 4, '6–8h', 'Moderate', 'Yes', 'Good alone, better under something else.'],
];
// owner, name, words, days ago, likes from outside the demo, [perfume, why]
const LISTS = [
  ['sama', 'After midnight', 'For when the good shoes are already off.', 1, 312, [[JAZZ, 'The bar.'], [STEM, 'The dessert.'], ['tobacco', 'The coat you borrow.'], ['oud', ''], [ANGEL, 'Cognac, basically.'], ['interlude', 'Only if you mean it.']]],
  ['lina', 'Weddings', 'Yours, theirs, and the one you weren’t sure about.', 2, 128, [[BR, 'Everyone will ask. Let them.'], ['honour', 'White flowers without the bouquet.'], [DEL, 'For the photos.'], [SON, 'Outdoor ones.'], [ROSES, 'Morning ceremony.']]],
  ['sama', 'Cold weather only', 'Don’t open these before November.', 6, 204, [['oud', 'Dry and quiet.'], ['interlude', 'A bonfire in a suit.'], ['tobacco', ''], ['spice', 'Handwarmer.'], ['santal', '']]],
  ['lina', 'Rainy days', null, 9, 77, [[LOVE, 'Clean sheets.'], [PHILO, 'Wet leaves.'], [NIL, ''], [MIEL, 'When you still have to go to work.']]],
  ['khalid', 'Your first five', 'If a friend asks where to start, send them this.', 4, 96, [['aventus', 'So you know what the fuss is about.'], [KHAM, 'Costs very little, smells like a lot.'], [TERRE, 'Goes with everything.'], ['santal', ''], [ACQUA, 'Summer, solved.']]],
  ['demo', 'Winter favourites', 'The ones I reach for when it’s dark by five.', 3, 0, [['interlude', 'One spray.'], [KHAM, 'Dates and cinnamon.'], ['santal', '']]],
];
const TALK = [[0, 'aisha', 'It’s so good on you. How many sprays?'], [0, 'khalid', 'The best Amouage they’ve made in years.'], [2, 'sofia', 'Trying this pairing tonight.'], [3, 'james', 'Which size did you get?'], [3, 'noor', 'Try it with something smoky under it.'], [4, 'demo', 'One spray or two?'], [4, 'noor', 'One. Always one.'], [7, 'noor', 'Your aunt has taste.'], [8, 'yuki', 'This one goes everywhere with me.'], [9, 'khalid', 'Welcome to the club.'], [13, 'layla', 'I need to smell this.'], [16, 'aisha', 'Same. Every year.'], [18, 'omar', 'They always do.'], [24, 'maya', 'The light in this photo. Wow.'], [24, 'sama', 'Sunday in a bottle.'], [24, 'aisha', 'Is it more rose or more soap?'], [24, 'lina', 'Rose first, then clean skin.'], [25, 'lina', 'Okay, I need to try these two together.'], [25, 'khalid', 'Which one goes on first?'], [25, 'sama', 'Jazz Club first. Cherry on the wrists.'], [25, 'noor', 'I was one of the three strangers.'], [27, 'james', 'Best bottle of the lot.'], [31, 'aisha', 'The flowers!']];
// the rest of their diaries: days ago and which post's perfume and photo it repeats
const AGAIN = { lina: [[1, 2], [4, 2], [6, 0], [7, 2], [9, 4], [10, 2], [13, 6], [14, 2], [16, 0], [17, 2], [19, 2], [21, 7], [22, 2], [24, 6], [26, 2], [29, 4], [31, 2], [34, 0], [38, 2]], sama: [[1, 3], [2, 1], [4, 5], [5, 1], [7, 3], [8, 1], [9, 8], [10, 1], [12, 3], [13, 5], [15, 1], [16, 3], [18, 8], [19, 1], [20, 5], [22, 1], [23, 3], [24, 9], [25, 1], [28, 5], [30, 1], [33, 3], [36, 8]] }, FIRST = 24;
const FOLLOWS = { lina: ['sama', 'maya', 'aisha'], sama: ['lina', 'khalid', 'noor'], demo: ['noor', 'khalid', 'elif'], noor: ['demo', 'aisha', 'khalid', 'sama'], khalid: ['demo', 'noor', 'omar', 'sama'], maya: ['aisha', 'sofia', 'lina'], omar: ['khalid', 'daniel', 'demo'], elif: ['demo', 'yuki', 'james'], james: ['elif', 'demo'], layla: ['sofia', 'noor'], yuki: ['elif'], sofia: ['layla', 'maya'], daniel: ['omar'], aisha: ['noor', 'maya', 'lina'] };

function build() {
  const s = { logs: [], reviews: [], shelf: [], follows: [], likes: [], comments: [], lists: [], frags: [...ADDED], guesses: [], city: 'Doha', hidden: [], handle: 'demo', bio: ABOUT.demo[0], top: ABOUT.demo[1], n: 1000 };
  POSTS.forEach(([h, d, frag, frag2, rating, occasion, compliments, note, pic], i) => {
    const id = 'demo-log-' + i; s.logs.push({ id, code: 'demo' + i, user_id: uid(h), day: day(d), frag, frag2, rating, compliments, occasion, note, visibility: 'all', created_at: ago(d, pic ? (h === 'lina' ? .3 : .6) : 1 + i % 5).toISOString(), ...(pic && { photo: PIC(pic), thumb: PIC(pic + '-s') }) });
    const r = seed(id); NAMES.forEach(p => { if (p !== h && r() < .45) s.likes.push([uid(p), 'l:' + id]) });
  });
  for (const h in AGAIN) AGAIN[h].forEach(([d, k], i) => { const o = s.logs[FIRST + k]; s.logs.push({ ...o, id: `demo-again-${h}-${i}`, code: `demo-${h}-${i}`, day: day(d), rating: 0, occasion: null, compliments: 0, note: null, created_at: ago(d, 8).toISOString(), again: 1 }) });
  REVIEWS.forEach(([h, frag, stars, longevity, projection, fbw, body], i) => s.reviews.push({ user_id: uid(h), frag, stars, longevity, projection, fbw, body: body || null, updated_at: ago(i % 40).toISOString() }));
  for (const h of NAMES) { PEOPLE[h][1].forEach(f => s.shelf.push([uid(h), f, 'have'])); PEOPLE[h][2].forEach(f => s.shelf.push([uid(h), f, 'want'])); FOLLOWS[h].forEach(t => s.follows.push([uid(h), uid(t)])) }
  LISTS.forEach(([h, title, note, d, , items], i) => { const id = 'demo-list-' + i; s.lists.push({ id, code: 'demolist' + i, user_id: uid(h), title, note, visibility: 'all', items: items.map(([f, w]) => ({ f, w })), created_at: ago(d).toISOString(), updated_at: ago(d).toISOString() }); const r = seed(id); NAMES.forEach(p => { if (p !== h && p !== 'demo' && r() < .4) s.likes.push([uid(p), 't:' + id]) }) });
  TALK.forEach(([l, h, body], i) => s.comments.push({ id: 'demo-com-' + i, log_id: 'demo-log-' + l, user_id: uid(h), body, created_at: ago(0, 13 - i).toISOString() }));
  return s;
}
let S = null; if (inDemo) { try { S = JSON.parse(store.getItem(KEY)) } catch { } if (!S || !S.logs) S = build() }
const save = v => { try { store.setItem(KEY, JSON.stringify(S)) } catch { } return { data: v } };
const ME = uid('demo'), ok = v => Promise.resolve(v), now = () => new Date().toISOString(), id = () => 'demo-' + (++S.n);
const handle = u => u === ME ? S.handle : who(u), face = u => u === ME ? S.avatar || null : FACE[who(u)] || null, named = x => ({ ...x, profiles: { handle: handle(x.user_id), avatar: face(x.user_id) } });
const dataUrl = b => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(b) }); // demo photos never leave the tab
const post = l => ({ ...named(l), comments: [{ count: S.comments.filter(c => c.log_id === l.id).length }] });
const listed = l => { const x = named(l); x.profiles.look = l.user_id === ME ? S.look || null : LOOK[who(l.user_id)] || null; return x };
const newest = (a, b) => b.created_at.localeCompare(a.created_at), byDay = (a, b) => b.day.localeCompare(a.day) || newest(a, b), recent = (a, b) => b.updated_at.localeCompare(a.updated_at);
const shelfOf = u => S.shelf.filter(x => x[0] === u).map(([, frag, kind]) => ({ frag, kind })), joined = u => ago(PEOPLE[who(u)][0]).toISOString();
const toggle = (k, row, on) => { const same = x => x.every((v, i) => v === row[i]); S[k] = S[k].filter(x => !same(x)); if (on) S[k].unshift(row); return ok(save()) };
const top = (xs, k) => { const c = {}; xs.forEach(x => x[k] && (c[x[k]] = (c[x[k]] || 0) + 1)); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || null };

// the same functions as db.js
export const demoDb = {
  uid: ME, email: 'demo@example.com', anon: false, use() { }, session: () => ok(ME), onAuth() { },
  signUp: () => ok({}), signIn: () => ok({}), signOut: async () => { leaveDemo(); return {} }, forgot: () => ok({}), setPassword: () => ok({}), upgrade: () => ok({}), wantedHandle: () => ok(''), deleteMe: async () => { leaveDemo(); return {} },
  photoUrl: x => x,
  handleFree: h => ok(h === S.handle || !NAMES.includes(h)), saveProfile: h => { S.handle = h; return ok(save()) }, async saveAbout(x, blob) { S.bio = x.bio; S.top = x.top; S.avatar = blob ? await dataUrl(blob) : x.avatar || null; save(); return { data: { avatar: S.avatar } } }, async saveLook(look, cover, blob) { S.look = look; S.cover = blob ? await dataUrl(blob) : cover || null; save(); return { data: { cover: S.cover } } }, saveCity: c => { S.city = c; return ok(save()) }, saveHidden: ids => { S.hidden = ids; return ok(save()) },
  mine: () => ok({ profile: { handle: S.handle, created_at: joined(ME), bio: S.bio, top: S.top, avatar: S.avatar, cover: S.cover || null, look: S.look || null }, city: S.city, hidden: S.hidden, logs: S.logs.filter(l => l.user_id === ME).sort(byDay).map(post), reviews: S.reviews.filter(r => r.user_id === ME).sort(recent), shelf: shelfOf(ME), lists: S.lists.filter(l => l.user_id === ME).sort(recent).map(listed), follows: S.follows.filter(x => x[0] === ME).map(x => x[1]), likes: S.likes.filter(x => x[0] === ME).map(x => x[1]) }),
  setFollow: (t, on) => toggle('follows', [ME, t], on), setShelf: (f, k, on) => toggle('shelf', [ME, f, k], on), setLike: (i, on) => toggle('likes', [ME, i], on),
  saveList(row, old) { let l = old && S.lists.find(x => x.id === old); if (l) Object.assign(l, row, { updated_at: now() }); else { l = { ...row, id: id(), user_id: ME, created_at: now(), updated_at: now() }; l.code = l.id; S.lists.push(l) } save(); return ok({ data: listed(l) }) },
  deleteList: i => { S.lists = S.lists.filter(l => l.id !== i); return ok(save()) },
  lists: n => ok(S.lists.filter(l => l.visibility === 'all').sort(newest).slice(0, n).map(listed)),
  list: code => { const l = S.lists.find(x => x.code === code); return ok(l ? listed(l) : { missing: 1 }) },
  listsWith: f => ok(S.lists.filter(l => l.visibility === 'all' && l.items.some(x => x.f === f)).sort(newest).map(listed)),
  async saveLog(row, old, pic) { if (pic) { row.photo = await dataUrl(pic.big); row.thumb = await dataUrl(pic.small) } let l = S.logs.find(x => old ? x.id === old : x.user_id === ME && x.day === row.day && x.frag === row.frag); if (l) Object.assign(l, row); else { l = { ...row, id: id(), user_id: ME, created_at: now() }; l.code = l.id; S.logs.push(l) } if (!l.photo) l.thumb = null; save(); return { data: post(l) } },
  deleteLog: ({ id: i }) => { S.logs = S.logs.filter(l => l.id !== i); return ok(save()) },
  saveReview(row) { let r = S.reviews.find(x => x.user_id === ME && x.frag === row.frag); if (!r) { r = { user_id: ME }; S.reviews.push(r) } Object.assign(r, row, { updated_at: now() }); save(); return ok({ data: { ...r } }) },
  deleteReview: f => { S.reviews = S.reviews.filter(r => !(r.user_id === ME && r.frag === f)); return ok(save()) },
  addFrag(name, house, family) { const f = { id: id(), name, house, family: family || null }; S.frags.push(f); save(); return ok({ data: f }) },
  comment(log_id, body) { S.comments.push({ id: id(), log_id, body, user_id: ME, created_at: now() }); return ok(save()) }, deleteComment: i => { S.comments = S.comments.filter(c => c.id !== i); return ok(save()) },
  report: () => ok({}), openReports: () => ok([]), settle: () => ok({}), claim: () => ok({}),
  userFrags: () => ok(S.frags),
  stats: () => ok([...new Set(S.reviews.map(r => r.frag))].map(frag => { const rs = S.reviews.filter(r => r.frag === frag && r.stars > 0), b = rs.filter(r => r.fbw); return { frag, n: rs.length, avg: rs.length ? Math.round(rs.reduce((a, r) => a + +r.stars, 0) / rs.length * 10) / 10 : 0, longevity: top(rs, 'longevity'), projection: top(rs, 'projection'), fbw_n: b.length, fbw_yes: b.filter(r => r.fbw === 'Yes').length } }).filter(x => x.n)),
  likeCounts: items => ok(Object.fromEntries(items.map(i => [i, S.likes.filter(x => x[1] === i).length + ((POSTS[i.split('demo-log-')[1]] || [])[9] || 0) + ((LISTS[i.split('demo-list-')[1]] || [])[4] || 0)]))),
  feed: (ids, n) => ok(S.logs.filter(l => l.visibility === 'all' && !l.again && (!ids || ids.includes(l.user_id))).sort(newest).slice(0, n).map(post)),
  alsoLove(mine) { const love = new Map(); const add = (u, f) => { if (u !== ME) love.set(u, (love.get(u) || new Set()).add(f)) }; S.reviews.forEach(r => r.stars >= 4 && add(r.user_id, r.frag)); S.logs.forEach(l => l.rating >= 4 && add(l.user_id, l.frag)); S.shelf.forEach(([u, f, k]) => k === 'have' && add(u, f)); const out = {}, fans = {}; for (const fs of love.values()) for (const b of fs) { fans[b] = (fans[b] || 0) + 1; for (const a of fs) if (a !== b && mine.includes(a) && !mine.includes(b)) { const k = a + '|' + b; out[k] = (out[k] || 0) + 1 } } return ok(Object.entries(out).filter(x => x[1] > 1).map(([k, people]) => { const [src, frag] = k.split('|'); return { src, frag, people, fans: fans[frag] } })) },
  fragReviews: f => ok(S.reviews.filter(r => r.frag === f).sort(recent).map(named)),
  post: code => { const l = S.logs.find(x => x.code === code); return ok(l ? post(l) : { missing: 1 }) },
  comments: i => ok(S.comments.filter(c => c.log_id === i).sort((a, b) => a.created_at.localeCompare(b.created_at)).map(named)),
  people: q => ok(NAMES.map(h => ({ id: uid(h), handle: handle(uid(h)), avatar: face(uid(h)) })).filter(p => p.handle.includes(q || ''))),
  async person(h) { const n = NAMES.find(x => handle(uid(x)) === h); if (!n) return { missing: 1 }; const u = uid(n); return { id: u, handle: h, created_at: joined(u), bio: u === ME ? S.bio : ABOUT[n][0], top: u === ME ? S.top : ABOUT[n][1], avatar: face(u), ...(u === ME ? { look: S.look || null, cover: S.cover || null } : { look: LOOK[n] || null, cover: (LOOK[n] || {}).cover || null, at: (LOOK[n] || {}).at }), logs: S.logs.filter(l => l.user_id === u && l.visibility === 'all').sort(byDay).map(post), reviews: S.reviews.filter(r => r.user_id === u).sort(recent), shelf: shelfOf(u), lists: S.lists.filter(l => l.user_id === u && l.visibility === 'all').sort(recent).map(listed), followers: await demoDb.followers(u) } },
  followers: u => ok(S.follows.filter(x => x[1] === u).length + (FANS[who(u)] || 0)),
  guess(log_id, pick) { const l = S.logs.find(x => x.id === log_id); S.guesses.push([log_id, pick === l.frag]); return ok(save()) },
  guessStats(i) { const g = S.guesses.filter(x => x[0] === i), n = 4 + Math.floor(seed(i)() * 9), r = Math.floor(n * .6); return ok({ n: n + g.length, right: r + g.filter(x => x[1]).length }) },
};
// a typo in the sample data should be loud while developing
if (import.meta.env.DEV) [...LISTS.flatMap(l => l[5].map(x => x[0])), ...POSTS.flatMap(p => [p[2], p[3]]), ...REVIEWS.map(r => r[1]), ...NAMES.flatMap(n => ABOUT[n][1]), ...NAMES.flatMap(n => [...PEOPLE[n][1], ...PEOPLE[n][2]])].forEach(f => { if (f && !fr(f) && !ADDED.some(a => a.id === f)) console.error('demo: no perfume', f, F.length) });
