// The catalogue: real fragrances and houses only. The list itself comes from the database (scripts/catalog.js).
// No ratings or numbers live here. Those come from what people post.
import url from './catalog.json?url';
import { db } from './db.js';

export const G = {cit:['#DAD196','#ADDAB9','Citrus'],flo:['#BB90D4','#87A3DC','Powdery'],grn:['#62946F','#D9D39C','Green & fresh'],spi:['#C21A00','#FFC300','Spicy'],aq:['#00B4DB','#2C5F9E','Sea & water'],smk:['#E6DADA','#274046','Smoky & incense'],fru:['#FF8A80','#7B2D5B','Fruity'],ros:['#F8BBD0','#B0174F','Rose'],wfl:['#FFF8E7','#F2C6B4','White flowers'],msk:['#EADBCB','#A88B78','Clean & musky'],dry:['#D8B98A','#6B4A2B','Woody'],ear:['#8A9A5B','#2F2A24','Earthy'],van:['#FFF1D6','#C98B4F','Vanilla & sweet'],cof:['#8A6248','#2A1B14','Coffee & cocoa'],tob:['#B08443','#3E2A18','Tobacco'],lea:['#9A5B34','#140E0B','Leather'],booz:['#E09A1A','#5C1A1B','Warm amber'],oud:['#4A1942','#0D0D0D','Oud'],saf:['#F4B942','#B5451B','Saffron'],hon:['#F7D774','#C77D1A','Honey'],dat:['#A0603A','#3A1C12','Dried fruit']};

const CITY = {'Amouage':'Muscat','Swiss Arabian':'Dubai','Creed':'Paris','Chanel':'Paris','Tom Ford':'New York','Byredo':'Stockholm','Le Labo':'New York','Lalique':'Paris','Viktor&Rolf':'Amsterdam','Dior':'Paris','Yves Saint Laurent':'Paris','Giorgio Armani':'Milan','Versace':'Milan','Rabanne':'Paris','Jean Paul Gaultier':'Paris','Givenchy':'Paris','Guerlain':'Paris','Hermès':'Paris','Prada':'Milan','Dolce&Gabbana':'Milan','Gucci':'Florence','Burberry':'London','Calvin Klein':'New York','Carolina Herrera':'New York','Lancôme':'Paris','Mugler':'Paris','Maison Margiela':'Paris','Maison Francis Kurkdjian':'Paris','Parfums de Marly':'Paris','Xerjoff':'Turin','Nishane':'Istanbul','Kilian':'Paris','Diptyque':'Paris','Jo Malone London':'London','Penhaligon’s':'London','Mancera':'Paris','Montale':'Paris','Lattafa':'Dubai','Rasasi':'Dubai','Afnan':'Dubai','Armaf':'Dubai','Al Haramain':'Dubai','Ajmal':'Dubai','Arabian Oud':'Riyadh','Bvlgari':'Rome','Cartier':'Paris','Acqua di Parma':'Parma','Kayali':'Dubai','Valentino':'Rome','Issey Miyake':'Tokyo','Narciso Rodriguez':'New York'};
const STORY = {'Amouage':'Founded in Muscat, Oman. Frankincense, rose and amber.','Swiss Arabian':'A Dubai house known for oud, perfume oils and ornate bottles.','Creed':'A Paris house best known for Aventus.','Chanel':'The Paris couture house. Its fragrances run from No. 5 to Bleu.','Tom Ford':'The designer’s beauty line, known for its Private Blends.','Byredo':'Minimal white bottles and soft, airy scents from Stockholm.','Le Labo':'Mixed by hand in the shop and labelled with your name.','Lalique':'The French crystal house.','Viktor&Rolf':'The Amsterdam fashion house behind Spicebomb and Flowerbomb.'};
const HID = {'Amouage':'amouage','Swiss Arabian':'swissarabian','Creed':'creed','Chanel':'chanel','Tom Ford':'tomford','Byredo':'byredo','Le Labo':'lelabo','Lalique':'lalique','Viktor&Rolf':'vr'};
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');


export const F = [], H = {};
export const houseId = n => HID[n] || slug(n);
const BY = new Map();
export const fr = id => BY.get(id);
const addHouse = n => { const id = houseId(n); H[id] ||= { id, n, city: CITY[n] || '', st: STORY[n] || '' }; return id };
/* a row: [id, name, brand, main smell, notes, picture, strength, well known, just added by someone] */
export function addRow([id, n, house, g, no, img, st, core, user]) {
  const known = !!G[g]; let f = BY.get(id); if (!f) { f = { id, core }; BY.set(id, f); F.push(f) }
  return Object.assign(f, { n, h: addHouse(house), g: known ? g : 'msk', known, no: no || [], img: img || '', st, user, hay: '' });
}

/* the list that ships with the site, or the database's own if that doesn't load */
let made = '';
export const loaded = (async () => {
  try {
    const r = await fetch(url), c = await r.json(); made = c.made;
    for (const x of c.rows) { x[4] = x[4] ? x[4].split('|').map(n => n.split('~')) : []; if (x[5] === 1) x[5] = c.dir + x[0] + '.png'; addRow(x) }
  } catch { (await db.catalog() || []).forEach(addRow) }
})();
/* what was added or changed since. Says how many */
export const addNews = async from => { const rows = await from.news(made) || []; rows.forEach(addRow); return rows.length };
