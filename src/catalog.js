// The catalogue: real fragrances and houses only. Notes are the well-known published ones.
// No ratings or numbers live here. Those come from what people post.
export const G = {cit:['#DAD196','#ADDAB9','Citrus'],flo:['#BB90D4','#87A3DC','Powdery'],grn:['#62946F','#D9D39C','Green & fresh'],spi:['#C21A00','#FFC300','Spicy'],aq:['#00B4DB','#2C5F9E','Sea & water'],smk:['#E6DADA','#274046','Smoky & incense'],fru:['#FF8A80','#7B2D5B','Fruity'],ros:['#F8BBD0','#B0174F','Rose'],wfl:['#FFF8E7','#F2C6B4','White flowers'],msk:['#EADBCB','#A88B78','Clean & musky'],dry:['#D8B98A','#6B4A2B','Woody'],ear:['#8A9A5B','#2F2A24','Earthy'],van:['#FFF1D6','#C98B4F','Vanilla & sweet'],cof:['#8A6248','#2A1B14','Coffee & cocoa'],tob:['#B08443','#3E2A18','Tobacco'],lea:['#9A5B34','#140E0B','Leather'],booz:['#E09A1A','#5C1A1B','Warm amber'],oud:['#4A1942','#0D0D0D','Oud'],saf:['#F4B942','#B5451B','Saffron'],hon:['#F7D774','#C77D1A','Honey'],dat:['#A0603A','#3A1C12','Dried fruit']};

const CITY = {'Amouage':'Muscat','Swiss Arabian':'Dubai','Creed':'Paris','Chanel':'Paris','Tom Ford':'New York','Byredo':'Stockholm','Le Labo':'New York','Lalique':'Paris','Viktor&Rolf':'Amsterdam','Dior':'Paris','Yves Saint Laurent':'Paris','Giorgio Armani':'Milan','Versace':'Milan','Rabanne':'Paris','Jean Paul Gaultier':'Paris','Givenchy':'Paris','Guerlain':'Paris','Hermès':'Paris','Prada':'Milan','Dolce&Gabbana':'Milan','Gucci':'Florence','Burberry':'London','Calvin Klein':'New York','Carolina Herrera':'New York','Lancôme':'Paris','Mugler':'Paris','Maison Margiela':'Paris','Maison Francis Kurkdjian':'Paris','Parfums de Marly':'Paris','Xerjoff':'Turin','Nishane':'Istanbul','Kilian':'Paris','Diptyque':'Paris','Jo Malone London':'London','Penhaligon’s':'London','Mancera':'Paris','Montale':'Paris','Lattafa':'Dubai','Rasasi':'Dubai','Afnan':'Dubai','Armaf':'Dubai','Al Haramain':'Dubai','Ajmal':'Dubai','Arabian Oud':'Riyadh','Bvlgari':'Rome','Cartier':'Paris','Acqua di Parma':'Parma','Kayali':'Dubai','Valentino':'Rome','Issey Miyake':'Tokyo','Narciso Rodriguez':'New York'};
const STORY = {'Amouage':'Founded in Muscat, Oman. Frankincense, rose and amber.','Swiss Arabian':'A Dubai house known for oud, perfume oils and ornate bottles.','Creed':'A Paris house best known for Aventus.','Chanel':'The Paris couture house. Its fragrances run from No. 5 to Bleu.','Tom Ford':'The designer’s beauty line, known for its Private Blends.','Byredo':'Minimal white bottles and soft, airy scents from Stockholm.','Le Labo':'Mixed by hand in the shop and labelled with your name.','Lalique':'The French crystal house.','Viktor&Rolf':'The Amsterdam fashion house behind Spicebomb and Flowerbomb.'};
const HID = {'Amouage':'amouage','Swiss Arabian':'swissarabian','Creed':'creed','Chanel':'chanel','Tom Ford':'tomford','Byredo':'byredo','Le Labo':'lelabo','Lalique':'lalique','Viktor&Rolf':'vr'};
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

// id (only for the ones with a bottle photo) | name | main smell | notes
const RAW = `
#Amouage
interlude|Interlude Man|smk|Oregano grn,Frankincense smk,Amber booz,Oud oud|Smoky frankincense and amber with a herbal edge.
jubilation|Jubilation XXV|hon|Orange cit,Frankincense smk,Honey hon,Oud oud|Honeyed incense and fruit over a soft oud.
guidance|Guidance|wfl|Pear fru,Hazelnut cof,Frankincense smk,Sandalwood dry|Pear and hazelnut over creamy incense and sandalwood.
honour|Honour Woman|wfl|Pepper spi,Tuberose wfl,Gardenia wfl,Vetiver grn|Peppery white flowers, cool and creamy.
|Reflection Man|wfl|Rosemary grn,Neroli wfl,Jasmine wfl,Sandalwood dry
|Epic Woman|spi|Cinnamon spi,Rose ros,Frankincense smk,Oud oud
|Gold Woman|wfl|Rose ros,Jasmine wfl,Frankincense smk,Sandalwood dry
#Swiss Arabian
shaghaf|Shaghaf Oud|oud|Saffron saf,Oud oud,Rose ros,Praline van,Vanilla van|Saffron and golden oud with rose and praline.
layali|Layali|fru|Plum fru,Orange blossom wfl,Rose ros,Jasmine wfl,Oud oud|Dark plum and flowers over oud, as a perfume oil.
#Creed
aventus|Aventus|fru|Pineapple fru,Birch smk,Blackcurrant fru,Musk msk|Smoky pineapple over birch.
|Green Irish Tweed|grn|Verbena cit,Iris flo,Violet leaf grn,Sandalwood dry
|Silver Mountain Water|aq|Bergamot cit,Green tea grn,Blackcurrant fru,Musk msk
|Aventus for Her|fru|Apple fru,Patchouli ear,Rose ros,Musk msk
#Chanel
bleu|Bleu de Chanel|dry|Grapefruit cit,Incense smk,Cedar dry,Sandalwood dry|Citrus, incense and clean woods.
coco|Coco Mademoiselle|ros|Orange cit,Rose ros,Patchouli ear,Vanilla van|Bright orange and rose over patchouli.
|No. 5|flo|Aldehydes msk,Ylang-ylang wfl,Jasmine wfl,Rose ros
|Chance Eau Tendre|fru|Grapefruit cit,Quince fru,Jasmine wfl,Musk msk
|Allure Homme Sport|cit|Orange cit,Sea notes aq,Cedar dry,Tonka van
#Tom Ford
oud|Oud Wood|oud|Oud oud,Sandalwood dry,Cardamom spi,Tonka van|A smooth, polished oud. Good if you’re new to oud.
tobacco|Tobacco Vanille|tob|Tobacco leaf tob,Vanilla van,Cocoa cof,Dried fruit dat|Pipe tobacco, vanilla and dried fruit. Rich and cosy.
cherry|Lost Cherry|fru|Black cherry fru,Bitter almond van,Liqueur booz,Tonka van|Boozy black cherry and almond.
grey|Grey Vetiver|grn|Grapefruit cit,Vetiver grn,Orris flo,Oakmoss ear|Crisp, clean vetiver.
|Black Orchid|ear|Truffle ear,Blackcurrant fru,Orchid flo,Patchouli ear
|Ombré Leather|lea|Cardamom spi,Leather lea,Jasmine wfl,Patchouli ear
|Neroli Portofino|cit|Bergamot cit,Neroli wfl,Orange blossom wfl,Amber booz
|Tuscan Leather|lea|Raspberry fru,Saffron saf,Leather lea,Suede lea
#Byredo
gypsy|Gypsy Water|dry|Juniper grn,Incense smk,Pine needles grn,Vanilla van|Pine, incense and a soft vanilla. Like a clean campfire.
mojave|Mojave Ghost|flo|Ambrette msk,Magnolia wfl,Sandalwood dry,Violet flo|Soft woody flowers and musk. Very quiet.
|Bal d’Afrique|cit|Bergamot cit,Marigold flo,Violet flo,Vetiver grn
|Blanche|msk|Aldehydes msk,Rose ros,Peony flo,Musk msk
#Le Labo
santal|Santal 33|dry|Sandalwood dry,Cardamom spi,Iris flo,Leather lea|Dry sandalwood, leather and cardamom.
|Another 13|msk|Ambroxan msk,Pear fru,Jasmine wfl,Moss ear
|Thé Noir 29|tob|Bergamot cit,Fig fru,Black tea grn,Tobacco tob
|Rose 31|ros|Rose ros,Cumin spi,Cedar dry,Vetiver grn
#Lalique
encre|Encre Noire|ear|Vetiver grn,Cypress grn,Musk msk|Dark, inky vetiver.
#Viktor&Rolf
spice|Spicebomb Extreme|spi|Tobacco tob,Vanilla van,Cinnamon spi,Black pepper spi|Cinnamon, tobacco and vanilla.
|Flowerbomb|wfl|Bergamot cit,Jasmine wfl,Orchid flo,Patchouli ear
#Dior
|Sauvage|grn|Bergamot cit,Sichuan pepper spi,Lavender flo,Ambroxan msk
|Sauvage Elixir|spi|Grapefruit cit,Cinnamon spi,Lavender flo,Liquorice van
|J’adore|wfl|Ylang-ylang wfl,Rose ros,Jasmine wfl
|Miss Dior|ros|Peony flo,Rose ros,Iris flo,Musk msk
|Dior Homme Intense|flo|Lavender flo,Iris flo,Pear fru,Cedar dry
|Fahrenheit|lea|Violet leaf grn,Nutmeg spi,Leather lea,Vetiver grn
|Hypnotic Poison|van|Almond van,Coconut van,Jasmine wfl,Vanilla van
|Oud Ispahan|oud|Rose ros,Labdanum booz,Oud oud,Patchouli ear
#Yves Saint Laurent
|Libre|flo|Lavender flo,Orange blossom wfl,Vanilla van,Musk msk
|Black Opium|cof|Pear fru,Coffee cof,Jasmine wfl,Vanilla van
|Y Eau de Parfum|grn|Apple fru,Ginger spi,Sage grn,Cedar dry
|La Nuit de L’Homme|spi|Cardamom spi,Lavender flo,Cedar dry,Vetiver grn
|MYSLF|wfl|Bergamot cit,Orange blossom wfl,Patchouli ear
#Giorgio Armani
|Acqua di Giò|aq|Bergamot cit,Sea notes aq,Jasmine wfl,Cedar dry
|Sì|fru|Blackcurrant fru,Rose ros,Vanilla van,Patchouli ear
|My Way|wfl|Bergamot cit,Orange blossom wfl,Tuberose wfl,Vanilla van
|Stronger With You|van|Pink pepper spi,Sage grn,Chestnut cof,Vanilla van
#Versace
|Eros|grn|Mint grn,Apple fru,Tonka van,Vanilla van
|Dylan Blue|aq|Bergamot cit,Water notes aq,Ambroxan msk,Incense smk
|Bright Crystal|flo|Pomegranate fru,Peony flo,Magnolia wfl,Musk msk
#Rabanne
|1 Million|spi|Grapefruit cit,Cinnamon spi,Leather lea,Amber booz
|Invictus|aq|Grapefruit cit,Sea notes aq,Bay leaf grn,Guaiac wood dry
|Lady Million|wfl|Raspberry fru,Orange blossom wfl,Honey hon,Patchouli ear
|Olympéa|van|Mandarin cit,Salted vanilla van,Jasmine wfl,Ambergris aq
#Jean Paul Gaultier
|Le Male|van|Mint grn,Lavender flo,Cinnamon spi,Vanilla van
|Le Male Elixir|hon|Lavender flo,Vanilla van,Honey hon,Tobacco tob
|Scandal|hon|Blood orange cit,Honey hon,Gardenia wfl,Patchouli ear
#Givenchy
|Gentleman Reserve Privée|booz|Bergamot cit,Iris flo,Whisky booz,Woods dry
|L’Interdit|wfl|Pear fru,Tuberose wfl,Orange blossom wfl,Vetiver grn
#Guerlain
|Shalimar|van|Bergamot cit,Iris flo,Vanilla van,Incense smk
|Mon Guerlain|flo|Lavender flo,Jasmine wfl,Vanilla van,Sandalwood dry
|L’Homme Idéal|van|Citrus cit,Almond van,Leather lea,Vetiver grn
|Santal Royal|oud|Rose ros,Sandalwood dry,Oud oud,Leather lea
#Hermès
|Terre d’Hermès|ear|Orange cit,Flint ear,Pepper spi,Vetiver grn
|Un Jardin sur le Nil|grn|Green mango fru,Lotus flo,Sycamore dry
|Twilly d’Hermès|spi|Ginger spi,Tuberose wfl,Sandalwood dry
#Prada
|Luna Rossa Carbon|grn|Bergamot cit,Pepper spi,Lavender flo,Ambroxan msk
|L’Homme|flo|Neroli wfl,Iris flo,Amber booz,Cedar dry
|Paradoxe|wfl|Neroli wfl,Jasmine wfl,Amber booz,Musk msk
#Dolce&Gabbana
|Light Blue|cit|Lemon cit,Apple fru,Jasmine wfl,Cedar dry
|The One|booz|Grapefruit cit,Cardamom spi,Tobacco tob,Amber booz
#Gucci
|Bloom|wfl|Jasmine wfl,Tuberose wfl,Rangoon creeper flo
|Guilty Pour Homme|flo|Lemon cit,Lavender flo,Orange blossom wfl,Patchouli ear
|Flora Gorgeous Gardenia|wfl|Pear fru,Gardenia wfl,Jasmine wfl,Brown sugar van
#Burberry
|Her|fru|Strawberry fru,Blackberry fru,Jasmine wfl,Musk msk
|Hero|dry|Bergamot cit,Juniper grn,Pepper spi,Cedar dry
#Calvin Klein
|CK One|cit|Bergamot cit,Pineapple fru,Green tea grn,Musk msk
|Eternity|flo|Freesia flo,Carnation spi,Lily wfl,Sandalwood dry
#Carolina Herrera
|Good Girl|wfl|Almond van,Tuberose wfl,Jasmine wfl,Cocoa cof
|212 VIP Men|spi|Lime cit,Ginger spi,Vodka booz,Amber booz
|Bad Boy|cof|Pepper spi,Sage grn,Cocoa cof,Tonka van
#Lancôme
|La Vie Est Belle|flo|Pear fru,Iris flo,Praline van,Patchouli ear
|Trésor|ros|Peach fru,Rose ros,Apricot fru,Sandalwood dry
|Idôle|ros|Pear fru,Rose ros,Jasmine wfl,Musk msk
#Mugler
|Angel|van|Cotton candy van,Honey hon,Chocolate cof,Patchouli ear
|Alien|wfl|Jasmine wfl,Cashmeran dry,Amber booz
#Maison Margiela
|Replica Jazz Club|tob|Rum booz,Tobacco leaf tob,Vanilla van,Vetiver grn
|Replica By the Fireplace|smk|Clove spi,Chestnut cof,Smoky woods smk,Vanilla van
|Replica Lazy Sunday Morning|msk|Pear fru,Lily of the valley wfl,Iris flo,White musk msk
|Replica Beach Walk|aq|Bergamot cit,Ylang-ylang wfl,Coconut milk van,Musk msk
#Maison Francis Kurkdjian
|Baccarat Rouge 540|booz|Saffron saf,Jasmine wfl,Ambergris aq,Cedar dry
|Grand Soir|booz|Labdanum booz,Benzoin van,Tonka van,Vanilla van
|Oud Satin Mood|oud|Violet flo,Rose ros,Oud oud,Vanilla van
|Gentle Fluidity Silver|grn|Juniper grn,Nutmeg spi,Musk msk,Woods dry
#Parfums de Marly
|Delina|ros|Lychee fru,Rhubarb fru,Rose ros,Vanilla van
|Layton|spi|Apple fru,Lavender flo,Cardamom spi,Vanilla van
|Herod|tob|Cinnamon spi,Tobacco leaf tob,Incense smk,Vanilla van
#Xerjoff
|Naxos|hon|Lavender flo,Honey hon,Cinnamon spi,Tobacco tob
|Erba Pura|fru|Orange cit,Fruit basket fru,White musk msk,Vanilla van
#Nishane
|Hacivat|fru|Pineapple fru,Grapefruit cit,Patchouli ear,Oakmoss ear
|Ani|van|Ginger spi,Pink pepper spi,Vanilla van,Sandalwood dry
#Kilian
|Love, Don’t Be Shy|van|Neroli wfl,Orange blossom wfl,Marshmallow van,Vanilla van
|Angels’ Share|booz|Cognac booz,Cinnamon spi,Tonka van,Praline van
#Initio
|Oud for Greatness|oud|Saffron saf,Nutmeg spi,Lavender flo,Oud oud
|Side Effect|booz|Rum booz,Cinnamon spi,Tobacco tob,Vanilla van
#Tahari
|Satin Love|ros|
#Phlur
|Cherry Stem|fru|
#Diptyque
|Philosykos|grn|Fig leaf grn,Fig fru,Coconut van,Cedar dry
|Do Son|wfl|Orange blossom wfl,Tuberose wfl,Iris flo,Musk msk
|Tam Dao|dry|Sandalwood dry,Cypress grn,Cedar dry
#Jo Malone London
|Red Roses|ros|Lemon cit,Mint grn,Violet leaf grn,Rose ros
|Wood Sage & Sea Salt|aq|Ambrette msk,Sea salt aq,Sage grn
|English Pear & Freesia|fru|Pear fru,Freesia flo,Patchouli ear
|Lime Basil & Mandarin|cit|Mandarin cit,Lime cit,Basil grn
#Penhaligon’s
|Halfeti|oud|Cypress grn,Saffron saf,Rose ros,Oud oud
#Mancera
|Cedrat Boise|cit|Lemon cit,Blackcurrant fru,Cedar dry,Leather lea
|Red Tobacco|tob|Saffron saf,Cinnamon spi,Tobacco tob,Vanilla van
#Montale
|Arabians Tonka|oud|Saffron saf,Rose ros,Oud oud,Tonka van
|Intense Café|cof|Coffee cof,Rose ros,Vanilla van,Amber booz
#Lattafa
|Khamrah|dat|Cinnamon spi,Dates dat,Praline van,Vanilla van
|Asad|spi|Black pepper spi,Pineapple fru,Coffee cof,Vanilla van
|Yara|van|Orchid flo,Tangerine cit,Tropical fruit fru,Vanilla van
|Oud for Glory (Bade’e Al Oud)|oud|Saffron saf,Lavender flo,Oud oud,Patchouli ear
|Raghba|van|Vanilla van,Oud oud,Incense smk,Sandalwood dry
#Rasasi
|Hawas for Him|aq|Apple fru,Cinnamon spi,Water notes aq,Ambergris aq
|La Yuqawam|lea|Raspberry fru,Saffron saf,Leather lea,Suede lea
#Afnan
|9pm|van|Apple fru,Cinnamon spi,Orange blossom wfl,Vanilla van
|Supremacy Silver|fru|Pineapple fru,Birch smk,Patchouli ear,Musk msk
#Armaf
|Club de Nuit Intense Man|fru|Lemon cit,Pineapple fru,Birch smk,Musk msk
#Al Haramain
|Amber Oud Gold Edition|fru|Bergamot cit,Melon fru,Amber booz,Vanilla van
|L’Aventure|fru|Lemon cit,Woods dry,Jasmine wfl,Musk msk
#Ajmal
|Evoke|flo
|Aristocrat|grn
#Arabian Oud
|Kalemat|booz|Blueberry fru,Honey hon,Oud oud,Amber booz
|Madawi|ros
#Bvlgari
|Man in Black|booz|Rum booz,Tuberose wfl,Leather lea,Tonka van
|Omnia Crystalline|aq|Bamboo grn,Pear fru,Lotus flo,Musk msk
#Cartier
|La Panthère|wfl|Gardenia wfl,Rhubarb fru,Musk msk,Oakmoss ear
|Déclaration|spi|Bergamot cit,Cardamom spi,Cedar dry,Vetiver grn
#Acqua di Parma
|Colonia|cit|Lemon cit,Lavender flo,Rose ros,Vetiver grn
|Fico di Amalfi|cit|Grapefruit cit,Fig fru,Pink pepper spi,Cedar dry
#Kayali
|Vanilla 28|van|Vanilla van,Jasmine wfl,Brown sugar van,Tonka van
|Eden Juicy Apple 01|fru|Apple fru,Blackberry fru,Jasmine wfl,Musk msk
#Valentino
|Born in Roma Donna|van|Blackcurrant fru,Jasmine wfl,Vanilla van
|Born in Roma Uomo|aq|Salt aq,Violet leaf grn,Sage grn,Vetiver grn
#Issey Miyake
|L’Eau d’Issey|aq|Lotus flo,Melon fru,Lily wfl,Musk msk
|L’Eau d’Issey Pour Homme|cit|Yuzu cit,Nutmeg spi,Sandalwood dry
#Narciso Rodriguez
|For Her|msk|Rose ros,Peach fru,Musk msk,Patchouli ear
#Azzaro
|The Most Wanted|spi|Cardamom spi,Toffee van,Woods dry
|Wanted|spi|Lemon cit,Ginger spi,Cardamom spi,Vetiver grn
#Davidoff
|Cool Water|aq|Mint grn,Lavender flo,Sea notes aq,Musk msk
#Montblanc
|Explorer|dry|Bergamot cit,Vetiver grn,Leather lea,Patchouli ear
|Legend|grn|Lavender flo,Pineapple fru,Oakmoss ear,Sandalwood dry
#Hugo Boss
|Boss Bottled|spi|Apple fru,Cinnamon spi,Sandalwood dry,Vanilla van
#Marc Jacobs
|Daisy|flo|Strawberry fru,Violet flo,Jasmine wfl,Musk msk
#Ariana Grande
|Cloud|van|Lavender flo,Pear fru,Coconut van,Praline van
#Escentric Molecules
|Molecule 01|dry|Iso E Super dry
#Juliette Has a Gun
|Not a Perfume|msk|Ambroxan msk
#Sol de Janeiro
|Cheirosa 62|van|Pistachio van,Almond van,Salted caramel van,Vanilla van
`;
export const F = [], H = {};
export const houseId = n => HID[n] || slug(n);
export function addHouse(n){const id = houseId(n); if(!H[id]) H[id] = {id, n, city: CITY[n] || '', st: STORY[n] || '', g: 'msk'}; return id}
const BY = new Map();
export function addFrag(f){ if(BY.has(f.id)) return BY.get(f.id); BY.set(f.id, f); F.push(f); return f }
export const fr = id => BY.get(id);
let house = '';
for(const line of RAW.trim().split('\n')){
  if(line[0] === '#'){ house = line.slice(1); addHouse(house); continue }
  const [id, n, g, notes, bl] = line.split('|'); const h = houseId(house);
  if(!F.some(f => f.h === h)) H[h].g = g;
  addFrag({id: id || slug(house + ' ' + n).slice(0, 40), n, h, g, img: id ? 1 : 0, bl: bl || '',
    core: 1, no: (notes || '').split(',').filter(Boolean).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), x.slice(i + 1)] })});
}
/* a scent somebody added because it was missing */
export const addUserFrag = r => addFrag({id: r.id, n: r.name, h: addHouse(r.house), g: G[r.family] ? r.family : 'msk', known: !!G[r.family], img: 0, bl: '', no: [], user: 1});

/* rows from the database: [id, name, house, main smell, notes, photo, strength] */
export function addRows(rows){ for(const [id, n, house, g, no, img, st] of rows){ const f = BY.get(id), known = !!G[g];
  if(f){ if(!f.core){ f.n = n; f.h = addHouse(house); f.user = 0 } if(img) f.img = img; if(!f.no.length && no.length) f.no = no; if(!f.core && known){ f.g = g; f.known = true } f.st = st; f.hay = 0; continue }
  const isNew = !H[houseId(house)], h = addHouse(house); if(isNew && known) H[h].g = g; addFrag({id, n, h, g: known ? g : 'msk', known, img: img || 0, bl: '', no: no || [], st}) } }
