import {db} from './db.js';
import './style.css';
const G={cit:['#DAD196','#ADDAB9','Citrus'],flo:['#BB90D4','#87A3DC','Floral & powdery'],grn:['#62946F','#D9D39C','Green'],spi:['#C21A00','#FFC300','Spicy'],aq:['#00B4DB','#2C5F9E','Aquatic & salty'],smk:['#E6DADA','#274046','Incense & smoke'],fru:['#FF8A80','#7B2D5B','Fruity'],ros:['#F8BBD0','#B0174F','Rose'],wfl:['#FFF8E7','#F2C6B4','White floral'],msk:['#EADBCB','#A88B78','Musk & skin'],dry:['#D8B98A','#6B4A2B','Woods'],ear:['#8A9A5B','#2F2A24','Earthy'],van:['#FFF1D6','#C98B4F','Vanilla'],cof:['#8A6248','#2A1B14','Coffee'],tob:['#B08443','#3E2A18','Tobacco'],lea:['#9A5B34','#140E0B','Leather'],booz:['#E09A1A','#5C1A1B','Amber & boozy'],oud:['#4A1942','#0D0D0D','Oud'],saf:['#F4B942','#B5451B','Saffron'],hon:['#F7D774','#C77D1A','Honey'],dat:['#A0603A','#3A1C12','Dates']};
const H={
 sahra:{n:'Atelier Sahra',city:'Doha',est:2022,cl:1,fol:2140,ph:['pair','flowers'],g:'ros',sample:1,st:'A two-person studio in Msheireb making oud and rose the way our grandmother layered them, only lighter.'},
 amouage:{n:'Amouage',city:'Muscat',est:1983,cl:0,g:'smk',st:'Founded in Muscat, Oman. Frankincense, rose and amber, made to be noticed across a room.'},
 swissarabian:{n:'Swiss Arabian',city:'Dubai',cl:0,g:'oud',st:'A Dubai house known for oud, perfume oils and ornate bottles. Shaghaf Oud is its best-known scent.'},
 creed:{n:'Creed',city:'Paris',est:1760,cl:0,g:'fru',st:'A Paris house with a long family story, best known for Aventus.'},
 chanel:{n:'Chanel',city:'Paris',est:1910,cl:0,g:'ros',st:'The Paris couture house. Its fragrances run from No. 5 to Bleu.'},
 tomford:{n:'Tom Ford',city:'New York',est:2006,cl:0,g:'tob',st:'The designer’s beauty line. Its Private Blends helped take oud and tobacco mainstream.'},
 byredo:{n:'Byredo',city:'Stockholm',est:2006,cl:0,g:'msk',st:'Minimal white bottles and soft, airy scents from Stockholm.'},
 lelabo:{n:'Le Labo',city:'New York',est:2006,cl:0,g:'dry',st:'Mixed by hand in the shop and labelled with your name. Santal 33 is the famous one.'},
 lalique:{n:'Lalique',city:'Paris',est:1888,cl:0,g:'ear',st:'The French crystal house. Encre Noire is its cult vetiver.'},
 vr:{n:'Viktor&Rolf',city:'Amsterdam',est:1993,cl:0,g:'spi',st:'The Amsterdam fashion house behind Spicebomb and Flowerbomb.'}};
const F=[
 {id:'interlude',n:'Interlude Man',h:'amouage',y:2012,c:'EDP',g:'smk',img:1,no:[['Oregano','grn'],['Frankincense','smk'],['Amber','booz'],['Oud','oud']],bl:'Smoky frankincense and amber with a herbal edge. Famously loud.',avg:4.5,cnt:3420,lon:'10h+',pj:[2,12,44,42],fbw:84,tags:['Beast mode','Winter','Evening']},
 {id:'jubilation',n:'Jubilation XXV',h:'amouage',y:2008,c:'EDP',g:'hon',img:1,no:[['Orange','cit'],['Frankincense','smk'],['Honey','hon'],['Oud','oud']],bl:'Honeyed incense and fruit over a soft oud. Grand, but warm.',avg:4.4,cnt:1980,lon:'8h+',pj:[4,28,48,20],fbw:80,tags:['Majlis','Eid','Evening']},
 {id:'guidance',n:'Guidance',h:'amouage',y:2023,c:'EDP',g:'wfl',img:1,no:[['Pear','fru'],['Hazelnut','cof'],['Frankincense','smk'],['Sandalwood','dry']],bl:'Pear and hazelnut over creamy incense and sandalwood.',avg:4.3,cnt:1150,lon:'8h+',pj:[5,30,45,20],fbw:76,tags:['Compliment getter','Date night','All year']},
 {id:'honour',n:'Honour Woman',h:'amouage',y:2011,c:'EDP',g:'wfl',img:1,no:[['Pepper','spi'],['Tuberose','wfl'],['Gardenia','wfl'],['Vetiver','grn']],bl:'Peppery white flowers, cool and creamy. A bride’s favourite.',avg:4.2,cnt:1240,lon:'8h+',pj:[4,30,46,20],fbw:74,tags:['Weddings','Evening','Compliment getter']},
 {id:'shaghaf',n:'Shaghaf Oud',ar:'شغف عود',h:'swissarabian',c:'EDP',g:'oud',img:1,no:[['Saffron','saf'],['Oud','oud'],['Rose','ros'],['Praline','van'],['Vanilla','van']],bl:'Saffron and golden oud with rose and praline. Sweet oud for every day.',avg:4.2,cnt:4630,lon:'8h+',pj:[4,26,46,24],fbw:73,tags:['Blind-buy safe','Majlis','Winter']},
 {id:'layali',n:'Layali',ar:'ليالي',h:'swissarabian',c:'Perfume oil',g:'fru',img:1,no:[['Plum','fru'],['Orange blossom','wfl'],['Rose','ros'],['Jasmine','wfl'],['Oud','oud']],bl:'Dark plum and flowers over a golden oud, as a perfume oil.',avg:4.1,cnt:1380,lon:'8h+',pj:[18,46,30,6],fbw:70,tags:['Eid','Layers well','Evening']},
 {id:'aventus',n:'Aventus',h:'creed',y:2010,c:'EDP',g:'fru',img:1,no:[['Pineapple','fru'],['Birch','smk'],['Blackcurrant','fru'],['Musk','msk']],bl:'Smoky pineapple over birch. The one every clone chases.',avg:4.3,cnt:6840,lon:'6–8h',pj:[6,36,44,14],fbw:71,tags:['Compliment getter','Office safe','All year']},
 {id:'bleu',n:'Bleu de Chanel',h:'chanel',y:2014,c:'EDP',g:'dry',img:1,no:[['Grapefruit','cit'],['Incense','smk'],['Cedar','dry'],['Sandalwood','dry']],bl:'Citrus, incense and clean woods. The safest blind buy there is.',avg:4.2,cnt:7310,lon:'6–8h',pj:[8,44,40,8],fbw:75,tags:['Blind-buy safe','Office safe','All year']},
 {id:'coco',n:'Coco Mademoiselle',h:'chanel',y:2001,c:'EDP',g:'ros',img:1,no:[['Orange','cit'],['Rose','ros'],['Patchouli','ear'],['Vanilla','van']],bl:'Bright orange and rose over patchouli. A modern classic.',avg:4.2,cnt:5520,lon:'8h+',pj:[4,34,46,16],fbw:73,tags:['Office safe','Weddings','All year']},
 {id:'oud',n:'Oud Wood',h:'tomford',y:2007,c:'EDP',g:'oud',img:1,no:[['Oud','oud'],['Sandalwood','dry'],['Cardamom','spi'],['Tonka','van']],bl:'A smooth, polished oud for people new to oud.',avg:4.3,cnt:4890,lon:'4–6h',pj:[14,52,30,4],fbw:69,tags:['Office safe','Majlis','All year']},
 {id:'tobacco',n:'Tobacco Vanille',h:'tomford',y:2007,c:'EDP',g:'tob',img:1,no:[['Tobacco leaf','tob'],['Vanilla','van'],['Cocoa','cof'],['Dried fruit','dat']],bl:'Pipe tobacco, vanilla and dried fruit. Rich and cosy.',avg:4.4,cnt:5170,lon:'10h+',pj:[2,18,48,32],fbw:77,tags:['Winter','Evening','Cosy']},
 {id:'cherry',n:'Lost Cherry',h:'tomford',y:2018,c:'EDP',g:'fru',img:1,no:[['Black cherry','fru'],['Bitter almond','van'],['Liqueur','booz'],['Tonka','van']],bl:'Boozy black cherry and almond. Loved and hated in equal measure.',avg:3.9,cnt:3960,lon:'6–8h',pj:[6,36,42,16],fbw:55,tags:['Date night','Sweet tooth','Sample first']},
 {id:'grey',n:'Grey Vetiver',h:'tomford',y:2009,c:'EDP',g:'grn',img:1,no:[['Grapefruit','cit'],['Vetiver','grn'],['Orris','flo'],['Oakmoss','ear']],bl:'Crisp vetiver in a pressed shirt. Quietly expensive.',avg:4.2,cnt:2240,lon:'6–8h',pj:[12,52,32,4],fbw:72,tags:['Office safe','Summer','Fresh']},
 {id:'gypsy',n:'Gypsy Water',h:'byredo',y:2008,c:'EDP',g:'dry',img:1,no:[['Juniper','grn'],['Incense','smk'],['Pine needles','grn'],['Vanilla','van']],bl:'Pine, incense and a soft vanilla. Campfire, but clean.',avg:3.9,cnt:2610,lon:'2–4h',pj:[30,50,18,2],fbw:58,tags:['Skin scent','Fresh','Sample first']},
 {id:'mojave',n:'Mojave Ghost',h:'byredo',y:2014,c:'EDP',g:'flo',img:1,no:[['Ambrette','msk'],['Magnolia','wfl'],['Sandalwood','dry'],['Violet','flo']],bl:'Soft woody florals and musk. A desert flower, very quiet.',avg:3.9,cnt:1890,lon:'4–6h',pj:[34,48,16,2],fbw:60,tags:['Skin scent','Layering base','Office safe']},
 {id:'santal',n:'Santal 33',h:'lelabo',y:2011,c:'EDP',g:'dry',img:1,no:[['Sandalwood','dry'],['Cardamom','spi'],['Iris','flo'],['Leather','lea']],bl:'Dry sandalwood, leather and cardamom. The scent of a certain kind of café.',avg:4.1,cnt:4410,lon:'8h+',pj:[6,38,42,14],fbw:66,tags:['All year','Unisex','Layers well']},
 {id:'encre',n:'Encre Noire',h:'lalique',y:2006,c:'EDT',g:'ear',img:1,no:[['Vetiver','grn'],['Cypress','grn'],['Musk','msk']],bl:'Dark, inky vetiver. Cheap, cult and very good.',avg:4.2,cnt:2980,lon:'6–8h',pj:[10,44,38,8],fbw:79,tags:['Value','Autumn','Unique']},
 {id:'spice',n:'Spicebomb Extreme',h:'vr',y:2015,c:'EDP',g:'spi',img:1,no:[['Tobacco','tob'],['Vanilla','van'],['Cinnamon','spi'],['Black pepper','spi']],bl:'Cinnamon, tobacco and vanilla. A winter grenade, as the bottle says.',avg:4.3,cnt:3570,lon:'8h+',pj:[4,24,48,24],fbw:74,tags:['Winter','Date night','Compliment getter']},
 {id:'souq',n:'Night Souq',ar:'ليل السوق',h:'sahra',y:2024,c:'Extrait',g:'oud',no:[['Saffron','saf'],['Taif rose','ros'],['Oud','oud'],['Amber','booz']],bl:'Saffron and rose over a dark oud, cut with amber so it never turns medicinal.',avg:4.3,cnt:1284,lon:'8h+',pj:[6,22,48,24],fbw:81,tags:['Eid','Majlis','Layers well','Winter'],p:'QAR 520 · 50 ml'},
 {id:'majlis',n:'Rose Majlis',ar:'ورد المجلس',h:'sahra',y:2023,c:'EDP',g:'ros',no:[['Taif rose','ros'],['Honey','hon'],['Oud','oud'],['Musk','msk']],bl:'Taif rose with a spoon of honey. Wedding season in a bottle.',avg:4.1,cnt:962,lon:'6–8h',pj:[10,40,38,12],fbw:74,tags:['Weddings','Date night','Compliment getter'],p:'QAR 410 · 100 ml'},
 {id:'pearl',n:'Salt Pearl',ar:'لؤلؤة الملح',h:'sahra',y:2026,c:'EDP',g:'aq',no:[['Sea salt','aq'],['Ambrette','msk'],['Driftwood','dry']],bl:'The pearl divers’ coast at noon: salt, warm skin, sun-bleached wood.',avg:4.0,cnt:88,lon:'4–6h',pj:[22,48,25,5],fbw:63,tags:['Summer','Office safe','New'],p:'QAR 380 · 100 ml'}];
const C={
 layla:{h:'layla.scents',n:'Layla',city:'Doha',on:'Snapchat',fol:'84K',g:'ros',bio:'Doha. Rose, oud, and whatever my sister borrows without asking.',shelf:['majlis','coco','guidance','honour','souq','jubilation'],gk:['My signature scent','Top 5 for summer','Oud layering combo','Under QAR 300 gems'],pr:[15,25]},
 oud:{h:'oud.diaries',n:'Faisal',city:'Riyadh',on:'TikTok',fol:'212K',g:'lea',bio:'Riyadh. Oud, leather and long honest reviews. No paid placements.',shelf:['interlude','oud','souq','tobacco','shaghaf'],gk:['Three I wear to the office','My Interlude layering'],pr:[10,20]},
 quiet:{h:'thequietnose',n:'Mariam',city:'London',on:'Instagram',fol:'46K',g:'msk',bio:'London. Skin scents and soft musks. Nothing that walks into the room before I do.',shelf:['mojave','gypsy','grey','pearl','santal'],gk:[],pr:null},
 khalid:{h:'khalid.decants',n:'Khalid',city:'Kuwait City',on:'YouTube',fol:'31K',g:'cof',bio:'Kuwait. I buy the decants so you can skip the bad blind buys.',shelf:['shaghaf','layali','honour','encre','aventus'],gk:['Decant-only finds'],pr:[10,15]}};
const R=[
 ['souq','oud',4.5,'Saffron opening, then the oud settles like a carpet in a majlis. Eight hours easy. Two sprays, not five.',1240,21,{rep:'Thank you Faisal. Two sprays is how we wear it too.'}],
 ['souq','@maryam.k',4,'Gorgeous, but it wants cold weather. In August it fought me.',214,6],
 ['majlis','layla',5,'Wore it to my sister’s wedding and three aunties asked. Layer it over Mojave Ghost for a softer rose.',2030,34,{gift:1}],
 ['majlis','@fahad_92',3.5,'Lovely honeyed rose, a bit quiet after two hours.',88,4,{rep:'Fair. The extrait arrives in spring and lasts longer.'}],
 ['pearl','layla',4,'Early sample: salty skin, very easy. Summer staple.',356,2,{gift:1}],
 ['interlude','oud',5,'One spray at 8am, still there at midnight. Smoke and amber done right.',3120,40],
 ['interlude','@ana.wears',3.5,'Incredible, but it wears me. Weekends only.',140,5],
 ['jubilation','layla',4.5,'Honey and incense for Eid mornings. Feels like gold jewellery.',990,12],
 ['guidance','quiet',4,'Creamy pear and incense. Softer than I expected from Amouage.',520,9],
 ['shaghaf','khalid',4.5,'Smells twice its price. Saffron and sweet oud for winter nights.',1460,18],
 ['shaghaf','@noor.q',3.5,'Lovely but very sweet in the heat.',73,4],
 ['layali','layla',4.5,'Two dabs of the oil under my abaya and it lasts all day.',610,8],
 ['honour','@fahad_92',4,'Bought it for my wife after our wedding. She wears it every Friday.',230,11],
 ['aventus','oud',4,'Still great, but I’d start with a decant. Batches really do vary.',1780,14],
 ['bleu','quiet',4,'Never wrong, never exciting. Perfect for interviews.',840,20],
 ['oud','oud',4,'The oud for people who think they don’t like oud.',1290,26],
 ['tobacco','khalid',4.5,'One spray in December and the whole room is cosy.',930,10],
 ['santal','quiet',4,'Skin, wood and leather. I get why everyone wears it.',612,15],
 ['mojave','quiet',4.5,'My layering base for everything. Under Night Souq it is unreal.',1110,60],
 ['encre','khalid',4.5,'Best vetiver under 50 dollars. Dark and green.',488,9]];
const FEED=[
 {t:'sotd',by:'layla',f:'majlis',f2:'mojave',x:'For my sister’s wedding.',k:3,ago:'2h'},
 {t:'rev',r:9,ago:'4h'},
 {t:'gk',by:'layla',x:'Oud layering combo',ago:'6h'},
 {t:'house',h:'sahra',f:'pearl',x:'Salt Pearl lands Thursday. Samples at our Msheireb pop-up all weekend.',ago:'8h'},
 {t:'sotd',by:'oud',f:'interlude',x:'Meeting day. One spray.',k:1,ago:'9h'},
 {t:'rev',r:5,ago:'1d'},
 {t:'sotd',by:'quiet',f:'gypsy',f2:'pearl',x:'Pine under salt. Beach brain.',k:0,ago:'1d'},
 {t:'rev',r:15,ago:'2d'},
 {t:'sotd',by:'khalid',f:'shaghaf',x:'Iftar with the cousins.',k:2,ago:'2d'}];
const OCC=['Everyday','Work','Majlis','Wedding','Date night','Eid','Gym'];
const LON=['Under 2h','2–4h','4–6h','6–8h','8h+'],PRJ=['Skin','Moderate','Strong','Room-filling'],FBW=['Yes','Maybe','No'];
const VIS=[['all','Everyone'],['me','Only me']];


const K='ffins-1';
const fresh=()=>({ob:0,handle:'',have:[],want:[],dec:[],follows:[],hf:[],uf:[],liked:[],rev:{},diary:[],posts:[],replies:{},v:'home',a:null,back:[]});
let S=fresh();
try{const t=JSON.parse(localStorage.getItem(K)||'null');if(t)S=Object.assign(fresh(),t)}catch(e){}
S.back=[];
let sheet=null,q='',acc='all',tmp={},lastSheet=null;
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
/* what other people have posted, fetched once per page and kept for this visit */
const REM={frag:{},log:{},user:{},recent:null,gs:{}},PEND={};
const need=(key,fn,set)=>{if(PEND[key])return;PEND[key]=1;Promise.resolve(fn()).then(v=>{set(v);draw()})};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fr=id=>F.find(f=>f.id===id);
const stars=n=>'★'.repeat(Math.floor(n))+(n%1?'½':'');
const pad=n=>String(n).padStart(2,'0');
const dkey=(y,m,d)=>y+'-'+pad(m)+'-'+pad(d);
const today=()=>{const d=new Date();return dkey(d.getFullYear(),d.getMonth()+1,d.getDate())};
const fmt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const hist=a=>Array.from({length:10},(_,i)=>Math.exp(-(((i+1)/2-a)**2)/0.9)+.04);
const num=n=>n.toLocaleString('en-GB');
const app=document.getElementById('app');
const ICON={search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',share:'<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',home:'<path d="M4 11l8-6.5 8 6.5V20h-5.5v-5h-5v5H4z"/>',compass:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',edit:'<path d="M5 19h4l10-10-4-4L5 15z"/>'};
const ic=(n,sw=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

/* aura: soft fields of a fragrance's note colours */
const seed=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483647;return()=>(h=h*16807%2147483647)/2147483647};
const pal=f=>[G[f.g][0],...f.no.map(n=>G[n[1]][0]),G[f.g][1],...f.no.map(n=>G[n[1]][1])];
const field=(f,k='')=>{const r=seed(f.id+k),p=pal(f);const L=p.slice(0,5).map((c,i)=>`radial-gradient(${45+r()*35}% ${45+r()*35}% at ${8+r()*84}% ${8+r()*84}%,${c} 0%,${c}00 72%)`);return L.join(',')+`,${G[f.g][1]}`};
const usePic=(f,k)=>f.img&&!['s','g','t','o'].includes(k);
const aura=(f,cls='',style='',inner='',k='')=>usePic(f,k)?`<div class="au hasp ${cls}" style="${style}"><div class="pf" style="background-image:url(/img/b/${f.id}.jpg)"></div>${inner}</div>`:`<div class="au ${cls}" style="${style}"><div class="f" style="background:${field(f,k)}"></div><div class="g"></div>${inner}</div>`;
const orb=f=>`<span class="orb" style="background:radial-gradient(circle,${G[f.g][1]} 0 26%,${G[f.g][0]} 44%,${G[f.no[0][1]][0]}88 56%,transparent 70%)"></span>`;
const mark=(f,f2,cls='',inner='')=>f.img?`<div class="mark ${cls}" style="background:#F4F2EE url(/img/b/${f.id}.jpg) center 45%/cover">${inner}</div>`:`<div class="mark ${cls}">${orb(f)}${f2?orb(f2):''}${inner}</div>`;
const avStyle=g=>`background:radial-gradient(circle at 30% 30%,${G[g][0]},${G[g][1]})`;
const av=(g,l,lg)=>`<span class="av${lg?' lg':''}" style="${avStyle(g)}">${esc(l)}</span>`;
const cav=(id,lg)=>id==='me'?av('saf',(S.handle||'y')[0].toUpperCase(),lg):id[0]==='@'?av('msk',id[1].toUpperCase(),lg):av(C[id].g,C[id].n[0],lg);
const hav=id=>av(H[id].g,H[id].n[0]);
const who=id=>id==='me'?'@'+esc(S.handle||'you'):id[0]==='@'?esc(id):'@'+esc(C[id].h);
const sampleB='<span class="badge l" title="A sample profile, written by us to show how ffins works">sample</span>';
const hd=(l,r,mid)=>`<div class="hd">${l||'<span style="width:42px"></span>'}${mid||''}${r||'<span style="width:42px"></span>'}</div>`;
const backB=`<button class="ib" data-act="back" aria-label="Back">${ic('back')}</button>`;
const shareB=`<button class="ib" data-act="share" aria-label="Share">${ic('share')}</button>`;
/* routing: every view has a real address, so links can be shared and the browser's back button works */
const PATHS={home:'/',explore:'/explore',diary:'/diary',you:'/you',hq:'/house-view'};
function pathOf(v,a){if(PATHS[v])return PATHS[v];const pre={frag:'f',house:'h',creator:'c',user:'u',story:'diary',guess:'g',pub:'p'}[v];return pre?'/'+pre+'/'+encodeURIComponent(a):'/'}
function route(p){const[a,b]=p.split('/').filter(Boolean).map(decodeURIComponent);if(!a)return['home',null];
 if(a==='f'&&b&&fr(b))return['frag',b];if(a==='h'&&b&&H[b])return['house',b];if(a==='c'&&b&&C[b])return['creator',b];
 if(a==='u'&&b)return['user',b.toLowerCase()];if(a==='g'&&b)return['guess',b];if(a==='p'&&b)return['pub',b];
 if(a==='diary'&&b!=null&&S.diary[+b])return['story',+b];const k=Object.keys(PATHS).find(k=>PATHS[k]==='/'+a);return k?[k,null]:['home',null]}
let depth=0;
function go(v,a,replace){S.v=v;S.a=a;sheet=null;save();const u=pathOf(v,a);if(replace)history.replaceState({d:depth},'',u);else{depth++;history.pushState({d:depth},'',u)}draw(true)}
function back(){if(depth>0)history.back();else go('home',null,true)}
addEventListener('popstate',e=>{depth=e.state&&e.state.d||0;const[v,a]=route(location.pathname);S.v=v;S.a=a;sheet=null;draw(true)});
/* writes need an account on this device: a handle is all it takes */
function needH(){if(S.ob>=3&&S.handle)return false;S.ob=0;go('home',null);toast('Pick a handle first. It takes ten seconds.');return true}
const linkOf=(kind,d)=>location.origin+(d&&d.code?(kind==='guess'?'/g/':'/p/')+d.code:'/u/'+(S.handle||'').toLowerCase());
const hostOf=()=>location.host;
function toast(t){const el=document.createElement('div');el.className='toast';el.textContent=t;app.appendChild(el);setTimeout(()=>{el.style.opacity=0;setTimeout(()=>el.remove(),250)},2300)}
const fbtn=(id,h)=>{const on=(h?S.hf:S.follows).includes(id);return `<button class="pill s ${on?'w':''}" data-act="${h?'hfollow':'follow'}" data-id="${id}" aria-pressed="${on}">${on?'Following':'Follow'}</button>`};
const crow=id=>{const c=C[id];return `<div class="row" style="grid-template-columns:44px minmax(0,1fr) auto"><button data-go="creator:${id}" aria-label="@${esc(c.h)}">${cav(id)}</button><button data-go="creator:${id}" style="text-align:left"><b>@${esc(c.h)}</b> ${sampleB}<br><span class="mute" style="font-size:13px">${c.city} · ${c.fol} on ${c.on}</span></button>${fbtn(id)}</div>`};
const hrow=id=>{const h=H[id];return `<div class="row" style="grid-template-columns:44px minmax(0,1fr) auto"><button data-go="house:${id}" aria-label="${esc(h.n)}">${hav(id)}</button><button data-go="house:${id}" style="text-align:left"><b>${esc(h.n)}</b> ${h.cl?`<span class="badge">${ic('check',2.4).replace('<svg','<svg style="width:11px;height:11px"')} house</span>`:''}<br><span class="mute" style="font-size:13px">${h.city} · ${F.filter(f=>f.h===id).length} fragrances</span></button>${h.cl?fbtn(id,1):'<span class="lab">unclaimed</span>'}</div>`};
const frow=f=>`<button class="row" data-go="frag:${f.id}">${mark(f)}<span><b>${esc(f.n)}</b><br><span class="mute" style="font-size:13px">${esc(H[f.h].n)} · ${H[f.h].city}</span></span><span class="lab" style="text-align:right">${f.avg.toFixed(1)} ★<br>${f.lon}</span></button>`;
const allRev=fid=>{const out=R.map((r,i)=>({k:'r'+i,f:r[0],by:r[1],s:r[2],t:r[3],l:r[4],w:r[5],x:r[6]||{}})).filter(r=>!fid||r.f===fid);
 const real=fid&&REM.frag[fid]?REM.frag[fid].filter(x=>x.user_id!==db.uid).map(x=>({k:'u:'+x.user_id+':'+fid,f:fid,by:'@'+(x.profiles&&x.profiles.handle||'someone'),s:+x.stars,t:x.body,l:0,w:0,x:{},m:{lon:x.longevity,proj:x.projection,fbw:x.fbw}})):[];
 out.unshift(...real);
 for(const id of Object.keys(S.rev)){if(fid&&id!==fid)continue;const m=S.rev[id];out.unshift({k:'me:'+id,f:id,by:'me',s:m.s,t:m.t,l:0,w:S.diary.filter(d=>d.f===id||d.f2===id).length,x:{},m})}
 return out};
const acts=(key,n)=>{const l=S.liked.includes(key);return `<div class="acts"><button data-act="like" data-id="${esc(key)}" aria-pressed="${l}">${ic('heart')} ${num(n+(l?1:0))}</button><button data-act="share">${ic('share')} Share</button></div>`};
const revHTML=(r,noSrc)=>{const f=fr(r.f);const rep=S.replies[r.k]||r.x.rep;
 return `<article class="card post rev"><div class="who">${cav(r.by)}<span class="t">${r.by==='me'?`<b>${who(r.by)}</b>`:r.by[0]==='@'?`<button data-go="user:${esc(r.by.slice(1))}"><b>${who(r.by)}</b></button>`:`<button data-go="creator:${r.by}"><b>${who(r.by)}</b></button>`}<br><span class="mute" style="font-size:13px">${stars(r.s)}</span></span>${r.w?`<span class="badge l">worn ${r.w}×</span>`:''}</div>
 ${noSrc?'':`<button class="src" data-go="frag:${f.id}">${mark(f)}<span><b>${esc(f.n)}</b><br><span class="mute" style="font-size:13px">${esc(H[f.h].n)}</span></span></button>`}
 <p class="serif" style="margin:4px 2px 0">${esc(r.t)}</p>${r.m&&(r.m.lon||r.m.proj||r.m.fbw)?`<p class="lab" style="margin:8px 2px 0">${[r.m.lon,r.m.proj&&r.m.proj.toLowerCase()+' projection',r.m.fbw&&'fbw: '+r.m.fbw.toLowerCase()].filter(Boolean).join(' · ')}</p>`:''}
 ${r.x.gift?'<p class="lab" style="margin:8px 2px 0">gifted by the house · labelled by the reviewer</p>':''}
 ${rep?`<div class="reply"><b>${esc(H[f.h].n)}</b> <span class="badge">house</span><p class="serif" style="margin:6px 0 0;font-size:16px">${esc(rep)}</p></div>`:''}
 ${r.by!=='me'?acts(r.k,r.l):''}</article>`};

const V={};
V.onboard=()=>{
 if(S.ob===0)
  return `<div class="scr full splash" style="padding:0;background:var(--deep)"><div class="au breathe" style="position:absolute;inset:0"><div class="f" style="background:${field(fr('interlude'),'splash')}"></div><div class="g"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,10,14,.35),rgba(20,10,14,0) 30%,rgba(20,10,14,0) 55%,rgba(20,10,14,.7))"></div><div class="splin">
   <p class="lab" style="color:rgba(255,255,255,.75);margin:0">log · review · share</p>
   <div><div class="wm" style="font-size:104px">ffins</div><p class="serif" style="font-size:24px;margin:16px 0 0;max-width:15em">The social home for fragrance.</p></div>
   <div style="display:grid;gap:8px;max-width:420px"><button class="pill full" data-act="ob" data-id="1" style="background:#fff;color:var(--ink)"><span>Get started</span>${ic('arrow')}</button><button class="pill" data-tab="explore" style="background:transparent">Just look around</button></div></div></div></div>`;
 if(S.ob===1)
  return `<div class="scr full">${hd(`<button class="ib" data-act="ob" data-id="0" aria-label="Back">${ic('back')}</button>`,'<span class="lab" style="padding-right:8px">1 of 2</span>')}
  <h1 class="h1">what’s on your shelf?</h1><p class="serif mute" style="margin:-4px 2px 18px">Tap the bottles you own. You can add more from any fragrance page.</p>
  <div class="pickgrid">${F.map(f=>{const on=S.have.includes(f.id);return `<button data-act="obpick" data-id="${f.id}" aria-pressed="${on}" class="pk${on?' on':''}">${mark(f)}<span>${esc(f.n)}</span>${on?`<i>${ic('check',2.6)}</i>`:''}</button>`}).join('')}</div>
  <div class="stick"><button class="pill full" data-act="ob" data-id="2"><span>${S.have.length?`Continue with ${S.have.length} bottle${S.have.length>1?'s':''}`:'Skip for now'}</span>${ic('arrow')}</button></div></div>`;
 return `<div class="scr full">${hd(`<button class="ib" data-act="ob" data-id="1" aria-label="Back">${ic('back')}</button>`,'<span class="lab" style="padding-right:8px">2 of 2</span>')}
  <h1 class="h1">what should we call you?</h1>
  <div class="fld"><label class="lab" for="hdl">handle</label><input id="hdl" class="inp" data-in="handle" value="${esc(S.handle)}" placeholder="smellsnice" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24"><p class="lab" style="margin:6px 4px 0">letters, numbers, dots and underscores. no sign-up: this device remembers you.</p></div>
  <h2 class="h2">people worth following</h2><div class="card list" style="padding:6px 16px">${Object.keys(C).map(crow).join('')}</div>
  <h2 class="h2">houses</h2><div class="card list" style="padding:6px 16px">${['amouage','swissarabian','chanel','tomford','sahra'].map(hrow).join('')}</div>
  <div class="stick"><button class="pill full" data-act="obdone" ${tmp.busy?'disabled':''}><span>${tmp.busy?'One moment…':'Open my feed'}</span>${ic('arrow')}</button></div></div>`;
};

const sotdPost=(by,f,f2,x,k,ago)=>{const a=fr(f),b=f2&&fr(f2);return `<article class="card post"><div class="who">${cav(by)}<span class="t">${by==='me'?`<b>${who(by)}</b>`:`<button data-go="creator:${by}"><b>${who(by)}</b></button> ${sampleB}`}<br><span class="mute" style="font-size:13px">scent of the day · ${ago}</span></span></div>
 <button class="scent" data-go="frag:${a.id}">${mark(a,b,'',`<span class="cap"><b>${esc(a.n)}${b?' + '+esc(b.n):''}</b><span class="mute">${esc(H[a.h].n)}${b?' · layered':''}</span></span>`)}</button>
 <p class="serif" style="margin:12px 2px 0">${esc(x)}${k?` <span class="mute" style="font-size:15px">· ${k} compliment${k>1?'s':''}</span>`:''}</p>${acts('s:'+by+f+ago,(a.cnt%97)+k*11)}</article>`};
const housePost=(h,f,x,ago)=>{const a=fr(f);return `<article class="card post"><div class="who">${hav(h)}<span class="t"><button data-go="house:${h}"><b>${esc(H[h].n)}</b></button> <span class="badge">house</span><br><span class="mute" style="font-size:13px">${ago}</span></span></div>
 <button data-go="frag:${f}" style="display:block;width:100%">${aura(a,'rt','height:170px;border-radius:22px',`<b>${esc(a.n)}</b><span>${a.c} · ${a.y}</span>`,'p')}</button>
 <p class="serif" style="margin:12px 2px 0">${esc(x)}</p>${acts('h:'+h+f+ago,(a.cnt%53)+20)}</article>`};
const gkPost=(by,x,ago)=>{const c=C[by];return `<article class="card post gk"><div class="who">${cav(by)}<span class="t"><button data-go="creator:${by}"><b>@${esc(c.h)}</b></button> ${sampleB}<br><span style="font-size:13px;opacity:.7">added to Gatekept · ${ago}</span></span></div>
 <button class="lockrow" data-act="unlock" data-id="${by}"><span class="mini">${aura(fr(c.shelf[2]),'','position:absolute;inset:0')}</span><span>${esc(x)}</span>${ic('lock')}</button></article>`};

const rowLog=l=>({id:l.id,code:l.code,d:l.day,f:l.frag,f2:l.frag2,r:+l.rating,k:l.compliments||0,o:l.occasion||'',t:l.note||'',v:l.visibility,handle:l.profiles&&l.profiles.handle||l.handle||'someone',uid:l.user_id});
const realPost=d=>{const a=fr(d.f),b=d.f2&&fr(d.f2);if(!a)return '';return `<article class="card post"><div class="who">${cav('@'+d.handle)}<span class="t"><button data-go="user:${esc(d.handle)}"><b>@${esc(d.handle)}</b></button><br><span class="mute" style="font-size:13px">scent of the day · ${fmt(d.d)}${d.o?' · '+esc(d.o.toLowerCase()):''}</span></span></div>
 <button class="scent" data-go="pub:${esc(d.code)}">${mark(a,b,'',`<span class="cap"><b>${esc(a.n)}${b?' + '+esc(b.n):''}</b><span class="mute">${esc(H[a.h].n)} · ${stars(d.r)}</span></span>`)}</button>
 ${d.t||d.k?`<p class="serif" style="margin:12px 2px 0">${esc(d.t)}${d.k?` <span class="mute" style="font-size:15px">· ${d.k} compliment${d.k>1?'s':''}</span>`:''}</p>`:''}${acts('l:'+d.id,0)}</article>`};
V.home=()=>{
 if(db.online)need('recent',()=>db.recentLogs(),v=>REM.recent=(v||[]).map(rowLog));
 const real=(REM.recent||[]).filter(d=>d.uid!==db.uid);const realF=real.filter(d=>S.uf.includes(d.handle.toLowerCase()));
 const t=S.diary.find(d=>d.d===today());const ti=S.diary.indexOf(t);
 const none=S.follows.length+S.hf.length===0;
 const mine=FEED.filter(p=>none||(p.by&&S.follows.includes(p.by))||(p.h&&S.hf.includes(p.h))||(p.t==='rev'&&S.follows.includes(R[p.r][1])));
 const items=[...S.posts.slice().reverse().filter(p=>S.hf.includes(p.h)).map(p=>({t:'house',h:p.h,f:p.f,x:p.x,ago:'now'})),...mine];
 const tf=t&&fr(t.f);
 const top=t?`<button data-go="story:${ti}" style="display:block;width:100%;text-align:left">${aura(tf,'fx','height:300px',`<span class="lab">today · ${fmt(t.d)}</span><div><div class="nm" style="font-size:34px">${esc(tf.n)}</div><div class="by">${stars(t.r)}${t.k?` · ${t.k} compliments`:''} · tap for your card</div></div>`)}</button>`
  :`<div class="card" style="padding:0;overflow:hidden">${aura(fr('pearl'),'fx breathe','height:250px;border-radius:0',`<span class="lab">${fmt(today())}</span><div class="nm" style="font-size:38px">what are you<br>wearing today?</div>`,'t')}<div style="padding:12px"><button class="pill full" data-act="log"><span>Log today’s scent</span>${ic('plus')}</button></div></div>`;
 return `<div class="scr">${hd(`<span class="wm" style="font-size:28px;padding-left:4px">ffins</span>`,`<button class="ib" data-tab="explore" aria-label="Search">${ic('search')}</button>`)}
 ${top}
 <h2 class="h2">trending this week <button data-tab="explore">See all</button></h2>
 <div class="rail">${['interlude','shaghaf','santal','coco','layali'].map(id=>{const f=fr(id);return `<button data-go="frag:${id}">${aura(f,'rt','',`<b>${esc(f.n)}</b><span>${esc(H[f.h].n)}</span>`)}</button>`}).join('')}</div>
 ${real.length?`<h2 class="h2">${realF.length?'people you follow':'new on ffins'}</h2>${(realF.length?realF:real).slice(0,8).map(realPost).join('')}`:''}
 <h2 class="h2">your feed</h2>
 ${none?`<div class="card"><p class="serif" style="margin:0">You aren’t following anyone yet, so here’s everyone.</p><button class="pill s ln" data-tab="explore" style="margin-top:10px">Find people and houses</button></div>`:''}
 ${items.map(p=>p.t==='sotd'?sotdPost(p.by,p.f,p.f2,p.x,p.k,p.ago):p.t==='house'?housePost(p.h,p.f,p.x,p.ago):p.t==='gk'?gkPost(p.by,p.x,p.ago):revHTML(allRev().find(r=>r.k==='r'+p.r))).join('')||'<div class="card"><p class="serif" style="margin:0">Nothing new from the people you follow.</p></div>'}
 </div>`;
};

V.explore=()=>{
 const t=q.trim().toLowerCase();
 const accs=[...new Set(F.flatMap(f=>[f.g,...f.no.map(n=>n[1])]))];
 const list=F.filter(f=>(acc==='all'||f.g===acc||f.no.some(n=>n[1]===acc))&&(!t||(f.n+' '+H[f.h].n+' '+f.no.map(n=>n[0]).join(' ')+' '+f.ar).toLowerCase().includes(t)));
 return `<div class="scr">${hd(`<span class="wm" style="font-size:28px;padding-left:4px">explore</span>`)}
 <input class="inp" data-in="q" type="search" value="${esc(q)}" placeholder="A scent, a house or a note" aria-label="Search fragrances">
 <div style="margin:14px 0 4px;display:flex;flex-wrap:wrap"><button class="tag" data-act="acc" data-id="all" aria-pressed="${acc==='all'}">All</button>${accs.map(k=>`<button class="tag" data-act="acc" data-id="${k}" aria-pressed="${acc===k}"><span class="dot" style="background:radial-gradient(circle,${G[k][1]},${G[k][0]})"></span>${G[k][2]}</button>`).join('')}</div>
 <h2 class="h2">${list.length} fragrance${list.length===1?'':'s'}</h2>
 <div class="card list" style="padding:6px 16px">${list.map(frow).join('')||'<p class="serif" style="margin:10px 0">Nothing smells like that yet.</p>'}</div>
 <h2 class="h2">indie houses</h2><div class="card list" style="padding:6px 16px">${Object.keys(H).map(hrow).join('')}</div>
 <h2 class="h2">creators</h2><div class="card list" style="padding:6px 16px">${Object.keys(C).map(crow).join('')}</div></div>`;
};

V.frag=()=>{
 if(db.online)need('frag:'+S.a,()=>db.fragReviews(S.a),v=>REM.frag[S.a]=v||[]);
 const f=fr(S.a),h=H[f.h];const hi=hist(f.avg),mx=Math.max(...hi);const my=S.rev[f.id];
 const on=Object.keys(C).filter(id=>S.follows.includes(id)&&C[id].shelf.includes(f.id));
 const pc=['#B9B2AA','#857B73','#4A3F3A','#161113'];
 const seg=[['have','Have'],['want','Want'],['dec','Decant']].map(([k,l])=>{const s=S[k].includes(f.id);return `<button data-act="shelf" data-k="${k}" data-id="${f.id}" aria-pressed="${s}">${s?ic('check',2.2).replace('<svg','<svg style="width:14px;height:14px"'):''}${l}</button>`}).join('');
 const tiers=[['top',f.no.slice(0,1)],['heart',f.no.slice(1,-1)],['base',f.no.slice(-1)]].filter(x=>x[1].length);
 return `<div class="scr">${hd(backB,shareB)}
 ${aura(f,'fx','',`<div style="display:flex;justify-content:space-between"><span class="lab">${f.y?f.y+' · ':''}${f.c.toLowerCase()}</span><span class="ar" style="font-size:17px">${f.ar||''}</span></div><div><div class="nm">${esc(f.n)}</div><div class="by">by ${esc(h.n)} · ${h.city}</div></div>`)}
 <div class="stats"><div><b>${f.avg.toFixed(1)}</b><span class="lab">${f.cnt>999?(f.cnt/1000).toFixed(1)+'k':f.cnt} ratings</span></div><div><b>${f.lon}</b><span class="lab">longevity</span></div><div><b>${PRJ[f.pj.indexOf(Math.max(...f.pj))]}</b><span class="lab">projection</span></div><div><b>${f.fbw}%</b><span class="lab">say fbw</span></div></div>
 <button class="pill full" data-act="log" data-id="${f.id}"><span>Wearing it today</span>${ic('plus')}</button>
 <div class="seg" style="margin-top:8px">${seg}</div>
 <div class="card" style="margin-top:10px"><p class="lab" style="margin:0 0 8px">${h.cl?'from the house':'in our words'}</p><p class="serif" style="margin:0;font-size:19px">${esc(f.bl)}</p><button class="pill s w" data-go="house:${f.h}" style="margin-top:12px;background:var(--soft)">${esc(h.n)} ${h.cl?'· verified':'· unclaimed'}</button></div>
 <div class="card"><p class="lab" style="margin:0 0 12px">notes</p><div class="kv">${tiers.map(([l,ns])=>`<span class="lab">${l}</span><div>${ns.map(n=>`<span class="tag"><span class="dot" style="background:radial-gradient(circle,${G[n[1]][1]},${G[n[1]][0]})"></span>${esc(n[0])}</span>`).join('')}</div>`).join('')}</div></div>
 <div class="card"><p class="lab" style="margin:0 0 10px">people say</p><div>${f.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>
  <p class="lab" style="margin:14px 0 8px">projection</p><div class="split">${f.pj.map((v,i)=>`<span style="width:${v}%;background:${pc[i]}">${v>=16?PRJ[i]:''}</span>`).join('')}</div>
  <p class="lab" style="margin:16px 0 8px">ratings</p><div class="hist" aria-hidden="true">${hi.map(v=>`<i style="height:${Math.round(v/mx*100)}%"></i>`).join('')}</div><div style="display:flex;justify-content:space-between" class="lab"><span>½</span><span>5 ★</span></div>
  ${f.p?`<p class="lab" style="margin:16px 0 4px">price</p><p style="margin:0">${f.p} <span class="mute">from the house</span></p>`:''}</div>
 ${on.length?`<div class="card"><p class="lab" style="margin:0 0 6px">on shelves you follow</p>${on.map(id=>`<button data-go="creator:${id}" style="display:flex;gap:10px;align-items:center;min-height:44px">${cav(id)} @${esc(C[id].h)}</button>`).join('')}</div>`:''}
 <h2 class="h2">reviews <button data-act="review" data-id="${f.id}">${my?'Edit yours':'Write one'}</button></h2>
 ${allRev(f.id).map(r=>revHTML(r,1)).join('')||'<div class="card"><p class="serif" style="margin:0">No reviews yet. The first one’s yours.</p></div>'}
 </div>`;
};

V.house=()=>{
 const id=S.a,h=H[id],fs=F.filter(f=>f.h===id),lead=fs[0];
 const rv=allRev().filter(r=>fr(r.f).h===id).slice(0,3);
 const post=[...S.posts].reverse().find(p=>p.h===id)||FEED.find(p=>p.t==='house'&&p.h===id);
 return `<div class="scr">${hd(backB,shareB)}
 ${aura(lead,'fx','height:330px',`<span class="lab">${h.city}${h.est?` · since ${h.est}`:""}</span><div><div class="nm" style="font-size:46px">${esc(h.n.toLowerCase())}</div><div class="by">${h.cl?`verified by the house · ${num(h.fol+(S.hf.includes(id)?1:0))} followers`:'not claimed yet'}</div></div>`,'h')}
 <div style="margin-top:10px">${h.cl?`<button class="pill full ${S.hf.includes(id)?'w':''}" data-act="hfollow" data-id="${id}"><span>${S.hf.includes(id)?'Following':'Follow the house'}</span>${ic(S.hf.includes(id)?'check':'plus')}</button>`
 :`<div class="card gk"><p class="serif" style="margin:0">Is this your house? Claim the page to tell your story, add photos and answer reviews. It’s free.</p><button class="pill" data-act="claim" data-id="${id}" style="margin-top:12px;background:#fff;color:var(--ink)">Claim this page</button></div>`}</div>
 ${h.ph?`<h2 class="h2">from the house</h2><div class="rail">${h.ph.map(p=>`<div class="ph"><img src="/img/${p}.jpg" alt="Photo shared by ${esc(h.n)}" loading="lazy"></div>`).join('')}</div>`:''}
 <div class="card" style="margin-top:10px"><p class="lab" style="margin:0 0 8px">story</p><p class="serif" style="margin:0;font-size:19px">${esc(h.st)}</p>${post?`<p class="lab" style="margin:16px 0 6px">latest</p><p style="margin:0">${esc(post.x)}</p>`:''}</div>
 <h2 class="h2">fragrances</h2><div class="rail">${fs.map(f=>`<button data-go="frag:${f.id}">${aura(f,'rt','',`<b>${esc(f.n)}</b><span>${f.c}${f.y?" · "+f.y:""}</span>`)}</button>`).join('')}</div>
 <h2 class="h2">what wearers say</h2>${rv.map(r=>revHTML(r)).join('')}
 </div>`;
};

V.creator=()=>{
 const id=S.a,c=C[id],f=S.follows.includes(id);const rv=allRev().filter(r=>r.by===id);
 return `<div class="scr">${hd(backB,shareB)}
 <div class="card" style="text-align:center;padding:24px 16px">${cav(id,1)}<h1 class="h1" style="margin:14px 0 4px">@${esc(c.h)}</h1><p class="mute" style="margin:0">${c.city} · ${c.fol} on ${c.on}</p><p class="lab" style="margin:8px 0 0">a sample profile, written by us to show how ffins works</p><p class="serif" style="margin:12px auto 16px;max-width:22em">${esc(c.bio)}</p>
 <button class="pill ${f?'w':''}" data-act="follow" data-id="${id}" style="${f?'background:var(--soft)':''}">${f?'Following':'Follow'}</button>
 <div class="stats" style="grid-template-columns:repeat(3,1fr);background:var(--soft);margin:16px 0 0"><div><b>${c.shelf.length*9+4}</b><span class="lab">bottles</span></div><div><b>${rv.length*31+12}</b><span class="lab">reviews</span></div><div><b>${c.gk.length}</b><span class="lab">gatekept</span></div></div></div>
 <h2 class="h2">on rotation</h2><div class="rail">${c.shelf.map(x=>{const g=fr(x);return `<button data-go="frag:${x}">${aura(g,'rt','',`<b>${esc(g.n)}</b><span>${esc(H[g.h].n)}</span>`)}</button>`}).join('')}</div>
 ${c.gk.length?`<h2 class="h2">gatekept</h2><div class="card gk"><p class="serif" style="margin:0 0 6px">The picks @${esc(c.h)} keeps for paying fans.</p>${c.gk.map((x,i)=>`<button class="lockrow" data-act="unlock" data-id="${id}"><span class="mini">${aura(fr(c.shelf[i%c.shelf.length]),'','position:absolute;inset:0')}</span><span>${esc(x)}</span>${ic('lock')}</button>`).join('')}<p style="font-size:13px;opacity:.7;margin:10px 0 0">QAR ${c.pr[0]} a pick or QAR ${c.pr[1]} a month. Gatekept picks never change ratings.</p></div>`:''}
 <h2 class="h2">reviews</h2>${rv.map(r=>revHTML(r)).join('')}
 </div>`;
};

const cal=()=>{const n=new Date(),y=n.getFullYear(),m=n.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate();
 let h=`<div class="cal">${['M','T','W','T','F','S','S'].map(d=>`<span class="lab">${d}</span>`).join('')}`+'<i style="background:none"></i>'.repeat(first);
 for(let d=1;d<=days;d++){const k=dkey(y,m+1,d),i=S.diary.findIndex(e=>e.d===k),td=d===n.getDate()?' td':'';
  h+=i>=0?`<button class="au${td}" data-go="story:${i}" aria-label="${fmt(k)}: ${esc(fr(S.diary[i].f).n)}"><div class="f" style="background:${field(fr(S.diary[i].f))};filter:blur(8px)"></div>${d}</button>`:`<i class="${td}">${d}</i>`}
 return h+'</div>'};
V.diary=()=>{
 const tot=S.diary.reduce((a,d)=>a+d.k,0);const n=new Date();
 return `<div class="scr">${hd(`<span class="wm" style="font-size:28px;padding-left:4px">diary</span>`,`<button class="ib" data-act="log" aria-label="Log">${ic('plus')}</button>`)}
 <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 12px"><b style="font-size:18px;letter-spacing:-.02em">${n.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><span class="lab">${S.diary.length} logged · ${tot} compliments</span></div>${cal()}</div>
 ${S.diary.length?S.diary.map((d,i)=>({d,i})).reverse().map(({d,i})=>{const f=fr(d.f),b=d.f2&&fr(d.f2);return `<button class="card row" data-go="story:${i}" style="padding:10px 14px 10px 10px">${mark(f,b)}<span><b>${esc(f.n)}</b>${b?` <span class="mute">+ ${esc(b.n)}</span>`:''}<br><span class="mute" style="font-size:13px">${stars(d.r)}${d.k?` · ${d.k} compliment${d.k>1?'s':''}`:''}${d.o?` · ${esc(d.o)}`:''}</span>${d.t?`<br><span class="serif" style="font-size:15px">${esc(d.t)}</span>`:''}</span><span class="lab" style="text-align:right">${fmt(d.d)}${d.v!=='all'?'<br>'+VIS.find(v=>v[0]===d.v)[1].toLowerCase():''}</span></button>`}).join('')
 :`<div class="card"><p class="serif" style="margin:0 0 12px">Nothing logged yet. What are you wearing?</p><button class="pill" data-act="log">Log today’s scent</button></div>`}
 </div>`;
};

V.you=()=>{
 const shelf=(t,ids)=>`<h2 class="h2">${t} <span class="lab">${ids.length}</span></h2>${ids.length?`<div class="rail">${ids.map(id=>{const f=fr(id);return `<button data-go="frag:${id}">${aura(f,'rt','height:170px',`<b>${esc(f.n)}</b>`)}</button>`}).join('')}</div>`:'<div class="card"><p class="mute" style="margin:0">Empty for now.</p></div>'}`;
 const hid=S.diary.filter(d=>d.v!=='all').length;
 return `<div class="scr">${hd('',`<button class="ib" data-act="copyprofile" aria-label="Copy my profile link">${ic('share')}</button>`)}
 <div class="card" style="text-align:center;padding:24px 16px">${cav('me',1)}<h1 class="h1" style="margin:14px 0 4px">@${esc(S.handle||'you')}</h1><p class="mute" style="margin:0">member since ${new Date().toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</p>
 <div class="stats" style="background:var(--soft);margin:16px 0 0"><div><b>${S.have.length}</b><span class="lab">bottles</span></div><div><b>${S.diary.length}</b><span class="lab">logged</span></div><div><b>${Object.keys(S.rev).length}</b><span class="lab">reviews</span></div><div><b>${S.follows.length+S.hf.length}</b><span class="lab">following</span></div></div>
 <p class="serif mute" style="margin:14px 0 0;font-size:15px">${hid?`${hid} scent${hid>1?'s':''} of the day kept just for you.`:'Anything you log can be kept just for you.'}</p>
 <div style="display:flex;gap:8px;justify-content:center;margin-top:14px"><button class="pill s w" data-act="copyprofile" style="background:var(--soft)">${ic('share')} Copy my link</button><button class="pill s ln" data-go="user:${esc((S.handle||'').toLowerCase())}">See my public page</button></div></div>
 ${shelf('shelf',S.have)}${shelf('want',S.want)}${shelf('decants',S.dec)}
 <h2 class="h2">for houses</h2>
 <div class="card"><button class="pill full" data-act="hq"><span>Preview the house view</span>${ic('arrow')}</button><p class="mute" style="font-size:13px;margin:12px 2px 0">What a house sees once it claims its page. A preview with sample numbers.</p></div>
 <p class="lab" style="margin:18px 4px">${db.online?'saved to your account on this device':'saved on this device only. we’ll sync when we can reach ffins.'}</p></div>`;
};

V.user=()=>{
 const h=S.a;const mine=h===(S.handle||'').toLowerCase()&&S.ob>=3;
 if(!mine&&db.online)need('user:'+h,()=>db.profileByHandle(h),v=>REM.user[h]=v||{missing:1});
 const u=mine?{handle:S.handle,logs:S.diary.filter(d=>d.v==='all').slice().reverse(),reviews:Object.entries(S.rev).map(([f,m])=>({frag:f,stars:m.s,body:m.t})),shelf:S.have.map(f=>({frag:f,kind:'have'}))}:REM.user[h];
 if(!u)return `<div class="scr">${hd(backB)}<div class="card"><p class="serif" style="margin:0">${db.online?'Loading…':'Profiles need a connection. Try again in a moment.'}</p></div></div>`;
 if(u.missing)return `<div class="scr">${hd(backB)}<div class="card"><p class="serif" style="margin:0">Nobody here goes by @${esc(h)} yet.</p><button class="pill s" data-tab="explore" style="margin-top:12px">Explore ffins</button></div></div>`;
 const logs=mine?u.logs:u.logs.map(l=>rowLog({...l,handle:u.handle})),f=S.uf.includes(h),have=u.shelf.filter(x=>x.kind==='have'&&fr(x.frag));
 return `<div class="scr">${hd(backB,`<button class="ib" data-act="share" aria-label="Copy link">${ic('share')}</button>`)}
 <div class="card" style="text-align:center;padding:24px 16px">${cav('@'+u.handle,1)}<h1 class="h1" style="margin:14px 0 4px">@${esc(u.handle)}</h1>${u.created_at?`<p class="mute" style="margin:0">on ffins since ${new Date(u.created_at).toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</p>`:''}
 ${mine?'':`<button class="pill ${f?'w':''}" data-act="ufollow" data-id="${esc(h)}" style="margin-top:14px;${f?'background:var(--soft)':''}">${f?'Following':'Follow'}</button>`}
 <div class="stats" style="grid-template-columns:repeat(3,1fr);background:var(--soft);margin:16px 0 0"><div><b>${have.length}</b><span class="lab">bottles</span></div><div><b>${logs.length}</b><span class="lab">logged</span></div><div><b>${u.reviews.length}</b><span class="lab">reviews</span></div></div></div>
 ${have.length?`<h2 class="h2">shelf</h2><div class="rail">${have.map(x=>{const g=fr(x.frag);return `<button data-go="frag:${g.id}">${aura(g,'rt','height:170px',`<b>${esc(g.n)}</b>`)}</button>`}).join('')}</div>`:''}
 <h2 class="h2">scents of the day</h2>${logs.length?logs.slice(0,20).map(d=>mine?`<button class="card row" data-go="story:${S.diary.indexOf(d)}" style="padding:10px 14px 10px 10px">${mark(fr(d.f))}<span><b>${esc(fr(d.f).n)}</b><br><span class="mute" style="font-size:13px">${stars(d.r)}</span></span><span class="lab">${fmt(d.d)}</span></button>`:realPost(d)).join(''):'<div class="card"><p class="mute" style="margin:0">Nothing public yet.</p></div>'}
 ${u.reviews.length?`<h2 class="h2">reviews</h2>${u.reviews.filter(r=>fr(r.frag)).map(r=>revHTML({k:'u:'+h+':'+r.frag,f:r.frag,by:mine?'me':'@'+u.handle,s:+r.stars,t:r.body,l:0,w:0,x:{},m:{lon:r.longevity,proj:r.projection,fbw:r.fbw}})).join('')}`:''}
 </div>`;
};

V.hq=()=>{
 const id='sahra',h=H[id],fs=F.filter(f=>f.h===id);
 const rv=allRev().filter(r=>fr(r.f).h===id);const todo=rv.filter(r=>!(S.replies[r.k]||r.x.rep));
 const worn=fs.map(f=>({f,n:{souq:412,majlis:338,pearl:61}[f.id]+S.diary.filter(d=>d.f===f.id||d.f2===f.id).length}));const mw=Math.max(...worn.map(w=>w.n));
 const cities=[['Riyadh',34],['Doha',28],['London',14],['Dubai',13],['New York',11]];
 return `<div class="scr" style="background:var(--deep);color:#F5ECEE"><div class="housebar"><span class="wm" style="font-size:24px">${esc(h.n.toLowerCase())}</span><button class="pill s" data-act="hqx" style="background:#fff;color:var(--ink)">Exit house view</button></div>
 <h1 class="h1" style="color:#fff">this week</h1><p class="lab" style="color:#B9A3A9;margin:-6px 2px 14px">a preview with sample numbers</p>
 <div class="kpi">${[[num(h.fol+(S.hf.includes(id)?1:0)),'followers · +86'],[38+rv.filter(r=>r.by==='me').length,'new reviews'],['Riyadh','top city'],['Night Souq','most worn']].map(([b,l])=>`<div class="card" style="background:#2A171E;color:#fff"><b>${b}</b><span class="lab" style="color:#B9A3A9">${l}</span></div>`).join('')}</div>
 <h2 class="h2" style="color:#fff">to answer <span class="lab" style="color:#B9A3A9">${todo.length}</span></h2>
 <div style="color:var(--ink)">${todo.map(r=>revHTML(r).replace('</article>',`<button class="pill s" data-act="reply" data-id="${r.k}" style="margin-top:10px">Reply as the house</button></article>`)).join('')||'<div class="card"><p class="serif" style="margin:0">You’ve answered everyone.</p></div>'}</div>
 <h2 class="h2" style="color:#fff">worn this month</h2>
 <div class="card" style="background:#2A171E">${worn.map(w=>`<div style="display:grid;grid-template-columns:96px minmax(0,1fr) 40px;gap:10px;align-items:center;padding:6px 0"><span>${esc(w.f.n)}</span><div class="bar" style="background:#3C2730"><i style="width:${Math.round(w.n/mw*100)}%;background:#F5ECEE"></i></div><span class="lab" style="text-align:right;color:#B9A3A9">${w.n}</span></div>`).join('')}</div>
 <div class="card pro" style="background:#2A171E"><div class="blur"><p class="lab" style="margin:0 0 8px;color:#B9A3A9">where your wearers are</p>${cities.map(([c,v])=>`<div style="display:grid;grid-template-columns:96px minmax(0,1fr) 40px;gap:10px;align-items:center;padding:6px 0"><span>${c}</span><div class="bar" style="background:#3C2730"><i style="width:${v*2.5}%;background:#F5ECEE"></i></div><span>${v}%</span></div>`).join('')}</div>
 <div class="ov"><span class="badge" style="background:#fff;color:var(--ink)">house pro</span><b style="font-size:17px">Cities, seasons and what your fans wear next</b><button class="pill s" data-act="pro" style="background:#fff;color:var(--ink)">Try House Pro</button></div></div>
 <div style="display:grid;gap:8px;margin-top:6px"><button class="pill full" data-act="announce" style="background:#fff;color:var(--ink)"><span>Announce a launch</span>${ic('arrow')}</button><button class="pill full" data-go="house:${id}" style="background:#2A171E"><span>See the public page</span>${ic('arrow')}</button></div>
 </div>`;
};

V.story=()=>{
 const d=S.diary[S.a];if(!d)return V.diary();const f=fr(d.f),b=d.f2&&fr(d.f2);
 const words=(d.t||(d.k?`${d.k} compliment${d.k>1?'s':''} before lunch.`:'Today I wear this.')).split(/\s+/);const lines=[];for(let i=0;i<words.length;i+=2)lines.push(words.slice(i,i+2).join(' '));
 return `<div class="story">${aura(f,'breathe','flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:64px 24px 24px',`
  <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="wm" style="font-size:26px">ffins</span><span class="lab" style="color:rgba(255,255,255,.85)">@${esc(S.handle||'you')}</span></div>
  <div class="stag">${lines.map((l,i)=>`<span style="padding-left:${[0,38,76,24,58][i%5]}%">${i===0?'“':''}${esc(l)}${i===lines.length-1?'”':''}</span>`).join('')}</div>
  <div><p class="lab" style="color:rgba(255,255,255,.85);margin:0 0 8px">scent of the day · ${fmt(d.d)}${d.o?' · '+esc(d.o).toLowerCase():''}</p><div class="nm" style="font:600 44px/.95 'Inter Tight',sans-serif;letter-spacing:-.05em">${esc(f.n)}</div><p style="margin:8px 0 0;font-size:16px">by ${esc(H[f.h].n)}${b?` · layered with ${esc(b.n)}`:''} · ${stars(d.r)}</p></div>`,'s')}
  <div style="padding:12px 14px 18px;display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="pill" data-act="done" style="background:#2A171E">Done</button><button class="pill" data-act="sharesheet" data-id="${S.a}" style="background:#fff;color:var(--ink)">${ic('share')} Share</button></div></div>`;
};

const starBtns=r=>`<div class="stars" role="group" aria-label="Rating">${[1,2,3,4,5].map(i=>`<button data-act="star" data-id="${i}" class="${r>=i?'f':r>=i-.5?'h':''}" aria-label="${i} star${i>1?'s':''}">★</button>`).join('')}<span class="lab" style="margin-left:8px">${r?stars(r):'tap twice for a half'}</span></div>`;
const pills=(key,opts)=>`<div style="display:flex;flex-wrap:wrap">${opts.map(o=>{const[v,l]=Array.isArray(o)?o:[o,o];return `<button class="tag" data-act="pick2" data-k="${key}" data-id="${esc(v)}" aria-pressed="${tmp[key]===v}">${esc(l)}</button>`}).join('')}</div>`;
const picker=act=>{const t=(tmp.q||'').toLowerCase();const mine=[...new Set([...S.have,...S.dec])];const rest=F.filter(x=>!t||(x.n+H[x.h].n+x.ar).toLowerCase().includes(t)).sort((a,b)=>mine.includes(b.id)-mine.includes(a.id));
 return `<input class="inp" data-in="lq" type="search" value="${esc(tmp.q||'')}" placeholder="Search your shelf and ffins" aria-label="Search fragrances"><div class="card list" style="padding:4px 14px;margin-top:10px">${rest.map(x=>`<button class="row" data-act="${act}" data-id="${x.id}">${mark(x)}<span><b>${esc(x.n)}</b><br><span class="mute" style="font-size:13px">${esc(H[x.h].n)}</span></span>${mine.includes(x.id)?'<span class="lab">on your shelf</span>':'<span></span>'}</button>`).join('')}</div>`};
const fld=(l,body,id)=>`<div class="fld">${id?`<label class="lab" for="${id}">${l}</label>`:`<span class="lab">${l}</span>`}${body}</div>`;
const SHEETS={
 log:()=>{const f=tmp.f&&fr(tmp.f);
  if(!f)return `<h2 class="h1" style="font-size:28px">what are you wearing?</h2>${picker('pick')}`;
  if(tmp.lay)return `<h2 class="h1" style="font-size:28px">layered with…</h2>${picker('pickl')}`;
  const b=tmp.f2&&fr(tmp.f2);
  return `<div class="card row" style="grid-template-columns:72px minmax(0,1fr) auto;padding:10px 14px 10px 10px">${mark(f,b,'','').replace('class="mark "','class="mark " style="width:72px;height:72px"')}<span><span class="lab">scent of the day</span><br><b style="font-size:19px;letter-spacing:-.03em">${esc(f.n)}</b>${b?`<br><span class="mute">+ ${esc(b.n)}</span>`:''}</span><button class="pill s w" data-act="unpick" style="background:var(--soft)">Change</button></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${b?`<button class="pill s ln" data-act="nolay">Remove ${esc(b.n)}</button>`:`<button class="pill s ln" data-act="lay">${ic('plus')} Layer a second scent</button>`}</div>
  ${fld('rating',starBtns(tmp.r||0))}
  ${fld('occasion',pills('o',OCC))}
  ${fld('compliments',`<div class="stepper"><button data-act="km" aria-label="One fewer">−</button><b>${tmp.k||0}</b><button data-act="kp" aria-label="One more">+</button></div>`)}
  ${fld('note',`<textarea id="lt" class="inp" data-in="lt" placeholder="Lasted through dinner. My uncle asked twice.">${esc(tmp.t||'')}</textarea>`,'lt')}
  ${fld('who sees this',pills('v',VIS))}
  <button class="pill full" data-act="logit" ${tmp.r?'':'disabled'} style="margin-top:18px"><span>${tmp.r?'Log it and make my card':'Tap the stars first'}</span>${ic('arrow')}</button>`},
 review:()=>{const f=fr(tmp.f);return `<h2 class="h1" style="font-size:28px">${esc(f.n)}</h2>${fld('rating',starBtns(tmp.r||0))}${fld('longevity',pills('lon',LON))}${fld('projection',pills('proj',PRJ))}${fld('full bottle worthy?',pills('fbw',FBW))}
  ${fld('your review',`<textarea id="rt" class="inp" data-in="rt" placeholder="Say it like you’d say it to a friend">${esc(tmp.t||'')}</textarea>`,'rt')}
  <p class="lab" style="margin:12px 4px">reviews are public and the house can reply. ratings are never for sale.</p>
  <button class="pill full" data-act="saverev" ${tmp.r?'':'disabled'}><span>Post review</span>${ic('arrow')}</button>`},
 unlock:()=>{const c=C[tmp.c];if(tmp.done)return `<h2 class="h1" style="font-size:28px">you’re on the early list</h2><p class="serif">Gatekept opens soon. You haven’t been charged.</p><p class="mute">@${esc(c.h)} will see you wanted in. Creators keep 80% of every unlock.</p><button class="pill full" data-act="close"><span>Back to @${esc(c.h)}</span>${ic('arrow')}</button>`;
  return `<div class="card gk" style="margin-top:6px">${cav(tmp.c)}<h2 class="h1" style="font-size:28px;margin:12px 0 6px;color:#fff">@${esc(c.h)}’s gatekept</h2>${c.gk.map((x,i)=>`<div class="lockrow"><span class="mini">${aura(fr(c.shelf[i%c.shelf.length]),'','position:absolute;inset:0')}</span><span>${esc(x)}</span>${ic('lock')}</div>`).join('')}</div>
  <div style="display:grid;gap:8px"><button class="pill full" data-act="gkbuy"><span>Unlock one pick</span><span>QAR ${c.pr[0]}</span></button><button class="pill full w" data-act="gkbuy"><span>Everything, monthly</span><span>QAR ${c.pr[1]} / mo</span></button></div>
  <p class="lab" style="margin:12px 4px 0">80% goes to @${esc(c.h)}. gatekept picks never affect ratings or rankings.</p>`},
 claim:()=>{const h=H[tmp.h];if(tmp.done)return `<h2 class="h1" style="font-size:28px">thanks. we’ll be in touch.</h2><p class="serif">We verify houses with an email at the house’s own website, and we’ll write to you there.</p><button class="pill full" data-act="close"><span>Close</span>${ic('arrow')}</button>`;
  return `<h2 class="h1" style="font-size:28px">claim ${esc(h.n.toLowerCase())}</h2><p class="serif mute" style="margin-top:-4px">Free. Tell your story, add photos, reply to reviews and announce launches.</p>
  ${fld('your name',`<input id="cn" class="inp" data-in="cn" value="${esc(tmp.cn||'')}" autocomplete="off">`,'cn')}${fld('email at your house’s website',`<input id="ce" class="inp" data-in="ce" type="email" value="${esc(tmp.ce||'')}" placeholder="name@yourhouse.com" autocomplete="off">`,'ce')}
  <button class="pill full" data-act="claimgo" style="margin-top:18px"><span>Send claim</span>${ic('arrow')}</button>`},
 reply:()=>{const r=allRev().find(x=>x.k===tmp.k);return `<h2 class="h1" style="font-size:28px">reply as atelier sahra</h2>${revHTML(r)}${fld('your reply',`<textarea id="rp" class="inp" data-in="rp" placeholder="Thank them, answer the question, invite them to the next launch">${esc(tmp.t||'')}</textarea>`,'rp')}<button class="pill full" data-act="replygo" style="margin-top:16px"><span>Post reply</span>${ic('arrow')}</button>`},
 announce:()=>`<h2 class="h1" style="font-size:28px">announce a launch</h2><p class="serif mute" style="margin-top:-4px">Goes to everyone who follows Atelier Sahra.</p>${fld('fragrance',pills('f',F.filter(f=>f.h==='sahra').map(f=>[f.id,f.n])))}${fld('message',`<textarea id="an" class="inp" data-in="an" placeholder="Restock Thursday. Samples at the pop-up.">${esc(tmp.t||'')}</textarea>`,'an')}<button class="pill full" data-act="announcego" ${tmp.f?'':'disabled'} style="margin-top:16px"><span>Post to followers</span>${ic('arrow')}</button>`
};

function draw(top){
 let h;const full=['story','hq','guess','pub'].includes(S.v);
 const gate=S.ob<3&&S.v==='home';
 if(gate)h=V.onboard();
 else{h=(V[S.v]||V.home)();
  if(!full){const tb=(k,t,i)=>`<button data-tab="${k}" ${S.v===k?'aria-current="page"':''}>${ic(i)}<span>${t}</span></button>`;
   h+=`<nav aria-label="Main"><span class="wm navwm">ffins</span>${tb('home','home','home')}${tb('explore','explore','compass')}<button class="plus" data-act="log" aria-label="Log today’s scent">${ic('plus',2.2)}<span>Log today’s scent</span></button>${tb('diary','diary','cal')}${tb('you','you','user')}</nav>`;
   h+=sideRail()}}
 if(sheet)h+=`<div class="shade" data-act="close"><div class="sheet${sheet!==lastSheet?' anim':''}" role="dialog" aria-modal="true" aria-label="${sheet}"><div class="grab"></div><div class="sh-top"><button class="ib" data-act="close" aria-label="Close">${ic('x')}</button></div>${SHEETS[sheet]()}</div></div>`;
 lastSheet=sheet;
 app.className=gate?'v-onboard':full?'v-full v-'+S.v:'v-'+S.v;
 const keep=app.querySelector('.scr');const y=keep&&!top?keep.scrollTop:0;
 const sy=app.querySelector('.sheet');const syy=sy?sy.scrollTop:0;
 app.innerHTML=h;
 const s2=app.querySelector('.scr');if(s2)s2.scrollTop=y;
 const sh2=app.querySelector('.sheet');if(sh2)sh2.scrollTop=syy;
 if(sheet==='share')renderShare();
 const t={home:'ffins',explore:'explore · ffins',diary:'diary · ffins',you:'you · ffins',frag:fr(S.a)?fr(S.a).n+' · ffins':'ffins',house:H[S.a]?H[S.a].n+' · ffins':'ffins',user:'@'+S.a+' · ffins',guess:'guess my scent · ffins'}[S.v];document.title=t||'ffins';
}
/* desktop only: a right-hand column with what’s trending and who to follow */
function sideRail(){
 return `<aside class="side" aria-label="Trending"><div class="card"><p class="lab" style="margin:0 0 6px">trending this week</p>${['interlude','shaghaf','santal','coco','layali'].map(id=>frow(fr(id))).join('')}</div>
 <div class="card"><p class="lab" style="margin:0 0 6px">houses</p>${['amouage','swissarabian','chanel','sahra'].map(hrow).join('')}</div>
 <p class="lab" style="margin:8px 4px">ffins · the social home for fragrance</p></aside>`}

/* ---------- sharing: real images drawn on canvas ---------- */
const FONTS=(async()=>{try{await Promise.all(["700 80px 'Inter Tight'","600 80px 'Inter Tight'","400 60px Newsreader","400 30px 'Geist Mono'"].map(x=>document.fonts.load(x)))}catch(e){}})();
const CARD_CACHE={};let PHOTO={src:'/img/hand.jpg',im:null};
function photoReady(){if(PHOTO.im&&PHOTO.im.complete)return Promise.resolve(PHOTO.im);return new Promise(res=>{const im=new Image();im.onload=()=>{PHOTO.im=im;res(im)};im.onerror=()=>res(null);im.src=PHOTO.src})}
function paintPhoto(ctx,im,W,H){const sc=Math.max(W/im.width,H/im.height),w=im.width*sc,h=im.height*sc;ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);
 const s=ctx.createLinearGradient(0,0,0,H);s.addColorStop(0,'rgba(20,10,14,.45)');s.addColorStop(.22,'rgba(20,10,14,0)');s.addColorStop(.5,'rgba(20,10,14,0)');s.addColorStop(1,'rgba(20,10,14,.78)');ctx.fillStyle=s;ctx.fillRect(0,0,W,H)}
const FMTS=[['story','Story'],['photo','Your photo'],['post','Post'],['sticker','Sticker'],['guess','Guess my scent'],['link','Link']];
const slug=d=>`${(S.handle||'you').toLowerCase()}-${d.d.split('-').slice(1).join('')}`;
function grainPat(ctx){const n=document.createElement('canvas');n.width=n.height=160;const x=n.getContext('2d'),im=x.createImageData(160,160),r=seed('grain');for(let i=0;i<im.data.length;i+=4){const v=r()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=20}x.putImageData(im,0,0);return ctx.createPattern(n,'repeat')}
function paintAura(ctx,f,W,H,k,dark){const r=seed(f.id+(k||'')),p=pal(f);ctx.fillStyle=G[f.g][1];ctx.fillRect(0,0,W,H);
 p.slice(0,5).forEach(c=>{const x=(.08+r()*.84)*W,y=(.08+r()*.84)*H,rad=(.45+r()*.35)*Math.max(W,H)*.8;const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)});
 ctx.fillStyle=grainPat(ctx);ctx.fillRect(0,0,W,H);
 const s=ctx.createLinearGradient(0,0,0,H);s.addColorStop(0,`rgba(20,10,14,${dark?.35:.18})`);s.addColorStop(.32,'rgba(20,10,14,0)');s.addColorStop(.55,'rgba(20,10,14,0)');s.addColorStop(1,`rgba(20,10,14,${dark?.6:.42})`);ctx.fillStyle=s;ctx.fillRect(0,0,W,H)}
function T(ctx,s,x,y,font,col,al,ls){ctx.font=font;ctx.fillStyle=col||'#fff';ctx.textAlign=al||'left';ctx.textBaseline='alphabetic';if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';ctx.fillText(s,x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
function wrap(ctx,s,font,max,ls){ctx.font=font;if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';const w=s.split(/\s+/),out=[];let l='';for(const x of w){const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){out.push(l);l=x}else l=t}if(l)out.push(l);if('letterSpacing' in ctx)ctx.letterSpacing='0px';return out}
function pillT(ctx,s,x,y,font,bg,col,padX,h){ctx.font=font;const w=ctx.measureText(s).width+padX*2;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();T(ctx,s,x+padX,y+h*.66,font,col);return w}
function orbC(ctx,f,cx,cy,R){const n=document.createElement('canvas');n.width=n.height=R*2;const x=n.getContext('2d');paintAura(x,f,R*2,R*2,'o');
 x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(R,R,0,R,R,R);g.addColorStop(0,'#000');g.addColorStop(.62,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,R*2,R*2);ctx.drawImage(n,cx-R,cy-R)}
const quoteOf=(d,o)=>o.t&&d.t?d.t:(o.k&&d.k?`${d.k} compliment${d.k>1?'s':''} before lunch.`:'');
function makeCard(fmt,i,o){
 const d=S.diary[i],f=fr(d.f),b=d.f2&&fr(d.f2),h=H[f.h],handle='@'+(S.handle||'you');
 const W=fmt==='sticker'?900:fmt==='link'?1200:1080,Hh=fmt==='story'||fmt==='guess'||fmt==='photo'?1920:fmt==='post'?1350:fmt==='sticker'?1000:630;
 const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');const M=84;
 const meta=['scent of the day',fmtD(d.d),o.k&&d.k?`${d.k} compliment${d.k>1?'s':''}`:'',d.o?d.o.toLowerCase():''].filter(Boolean).join('  ·  ');
 if(fmt==='sticker'){
  orbC(x,f,W/2,b?330:380,b?280:320);if(b)orbC(x,b,W/2,690,110);
  const name=f.n+(b&&o.l?' + '+b.n:'');const lines=wrap(x,name,"600 64px 'Inter Tight'",W-180,'-2px');const py=b?780:740,ph=74+lines.length*66;
  x.fillStyle='rgba(251,250,247,.96)';x.beginPath();x.roundRect(60,py,W-120,ph,44);x.fill();
  lines.forEach((l,j)=>T(x,l,W/2,py+78+j*66,"600 64px 'Inter Tight'",'#161113','center','-2px'));
  T(x,`${h.n}${o.r?'  '+stars(d.r):''}  ·  ffins`,W/2,py+ph-26,"400 28px 'Geist Mono'",'#77706B','center');
  return c.toDataURL('image/png')}
 if(fmt==='photo'&&PHOTO.im)paintPhoto(x,PHOTO.im,W,Hh);else paintAura(x,f,W,Hh,fmt==='guess'?'g':'s',fmt==='guess');
 if(fmt==='link'){T(x,'ffins',60,100,"700 56px 'Inter Tight'",'#fff','left','-3px');
  T(x,`${handle}’s scent of the day`,60,Hh-210,"400 30px 'Geist Mono'",'rgba(255,255,255,.88)');
  wrap(x,f.n,"600 100px 'Inter Tight'",W-120,'-5px').slice(0,1).forEach(l=>T(x,l,60,Hh-110,"600 100px 'Inter Tight'",'#fff','left','-5px'));
  T(x,`by ${h.n}${o.r?'  ·  '+stars(d.r):''}`,60,Hh-56,"500 36px 'Inter Tight'",'#fff');return c.toDataURL('image/jpeg',.9)}
 T(x,'ffins',M,M+70,"700 84px 'Inter Tight'",'#fff','left','-5px');if(o.u)T(x,handle,W-M,M+56,"400 32px 'Geist Mono'",'rgba(255,255,255,.9)','right');
 if(fmt==='guess'){
  T(x,'guess my',M,620,"600 150px 'Inter Tight'",'#fff','left','-8px');T(x,'scent',M,760,"600 150px 'Inter Tight'",'#fff','left','-8px');
  T(x,'what I’m wearing today. three clues:',M,880,"400 46px Newsreader",'#fff');
  const clues=[G[f.g][2].toLowerCase(),f.no[1]?f.no[1][0].toLowerCase():f.no[0][0].toLowerCase(),f.lon+' on skin'];let yy=950;clues.forEach(cl=>{pillT(x,cl,M,yy,"500 44px 'Inter Tight'",'rgba(251,250,247,.95)','#161113',34,92);yy+=116});
  pillT(x,'? ? ?',M,yy,"500 44px 'Inter Tight'",'rgba(22,17,19,.55)','#fff',34,92);
  T(x,'tap the link to guess',M,Hh-190,"400 34px 'Geist Mono'",'rgba(255,255,255,.9)');T(x,d.code?`${hostOf()}/g/${d.code}`:`${hostOf()}/u/${(S.handle||'').toLowerCase()}`,M,Hh-130,"600 52px 'Inter Tight'",'#fff','left','-1px');
  return c.toDataURL('image/jpeg',.9)}
 const big=fmt==='story'||fmt==='photo'?150:124,bigF=`600 ${big}px 'Inter Tight'`,nl=wrap(x,f.n,bigF,W-M*2,'-7px');
 const q=fmt==='photo'?'':quoteOf(d,o);
 if(q){const words=q.split(/\s+/),ls=[];for(let j=0;j<words.length;j+=2)ls.push(words.slice(j,j+2).join(' '));const ind=[0,.38,.76,.24,.58],fs=fmt==='story'?74:60,lh=fs*1.16;let y0=fmt==='story'?660:330;
  ls.slice(0,7).forEach((l,j)=>{const s=(j===0?'“':'')+l+(j===Math.min(ls.length,7)-1?'”':'');x.font=`400 ${fs}px Newsreader`;const w=x.measureText(s).width;T(x,s,M+ind[j%5]*Math.max(0,W-M*2-w),y0+j*lh,`400 ${fs}px Newsreader`,'#fff')})}
 let yb=Hh-M-(o.u&&fmt==='post'?0:40);const sub=`by ${h.n}${b&&o.l?'  ·  layered with '+b.n:''}`;
 const subL=wrap(x,sub,"500 40px 'Inter Tight'",W-M*2);
 T(x,`${hostOf()}/u/${(S.handle||'you').toLowerCase()}`,M,yb,"400 30px 'Geist Mono'",'rgba(255,255,255,.85)');yb-=70;
 if(o.r){T(x,stars(d.r),M,yb,"400 52px 'Inter Tight'",'#fff');yb-=64}
 subL.reverse().forEach(l=>{T(x,l,M,yb,"500 40px 'Inter Tight'",'#fff');yb-=52});yb-=24;
 nl.slice().reverse().forEach(l=>{T(x,l,M,yb,bigF,'#fff','left','-7px');yb-=big*.92});
 let mp=meta.split('  ·  ');x.font="400 32px 'Geist Mono'";while(mp.length>1&&x.measureText(mp.join('  ·  ')).width>W-M*2)mp.pop();T(x,mp.join('  ·  '),M,yb-6,"400 32px 'Geist Mono'",'rgba(255,255,255,.88)');
 return c.toDataURL('image/jpeg',.9)}
const fmtD=k=>fmt(k).toLowerCase();
function renderShare(){const el=app.querySelector('#shimg');if(!el)return;const key=el.dataset.k;if(CARD_CACHE[key]){el.src=CARD_CACHE[key];return}
 Promise.all([FONTS,tmp.fmt==='photo'?photoReady():0]).then(()=>{if(!CARD_CACHE[key])CARD_CACHE[key]=makeCard(tmp.fmt,tmp.i,tmp.o);const e2=app.querySelector('#shimg');if(e2&&e2.dataset.k===key)e2.src=CARD_CACHE[key]})}
SHEETS.share=()=>{const d=S.diary[tmp.i],f=fr(d.f),o=tmp.o,fm=tmp.fmt;const key=JSON.stringify([fm,tmp.i,o,S.handle,d,fm==='photo'?PHOTO.src.slice(-40)+PHOTO.src.length:'']);
 const ratio={photo:'9/16',story:'9/16',guess:'9/16',post:'4/5',sticker:'9/10',link:'1200/630'}[fm];
 const tog=(k,l,show)=>show?`<button class="tag" data-act="sopt" data-id="${k}" aria-pressed="${!!o[k]}">${o[k]?ic('check',2.4).replace('<svg','<svg style="width:13px;height:13px"'):''}${l}</button>`:'';
 const img=`<img id="shimg" data-k="${esc(key)}" alt="Share card for ${esc(f.n)}" style="display:block;width:100%;aspect-ratio:${ratio};object-fit:cover;border-radius:${fm==='sticker'?'0':'22px'};background:${fm==='sticker'?'transparent':'#2A171E'}">`;
 const link=linkOf(fm,d).replace(/^https?:\/\//,'');
 const prev=fm==='sticker'?`<div style="border-radius:22px;padding:28px 44px 18px;background:url(/img/hand.jpg) center/cover"><p class="lab" style="color:rgba(255,255,255,.8);margin:0 0 6px;text-align:center">on your own photo</p>${img}</div>`
  :fm==='link'?`<div style="background:#E4DDD3;border-radius:22px;padding:16px"><div style="background:#fff;border-radius:16px 16px 16px 4px;padding:6px;max-width:88%;box-shadow:0 1px 1px rgba(0,0,0,.08)">${img.replace('border-radius:22px','border-radius:12px')}<div style="padding:8px 6px 4px"><b style="font-size:14px">${esc(f.n)} · @${esc(S.handle||'you')}’s scent of the day</b><p class="mute" style="margin:2px 0;font-size:13px">See it on ffins. No app needed.</p><p class="lab" style="margin:0">${esc(link)}</p></div></div></div>`
  :`<div style="max-width:${fm==='post'?'100%':'78%'};margin:0 auto">${img}</div>`;
 return `<h2 class="h1" style="font-size:28px;margin-top:0">share your scent</h2>
 <div class="rail" style="margin-bottom:12px">${FMTS.map(([k,l])=>`<button class="tag" data-act="sfmt" data-id="${k}" aria-pressed="${fm===k}" style="width:auto;margin:0">${l}</button>`).join('')}</div>
 ${prev}
 <p class="serif mute" style="margin:12px 2px;font-size:15px">${{photo:'Your own shot of the bottle, with the scent on it. Most people already take this photo.',story:'Full-screen for Stories and Snapchat. Add the link as a sticker so people can find you.',post:'4:5 for the Instagram feed, X, Threads and Reddit’s daily SOTD thread.',sticker:'A see-through sticker for your own outfit or mirror photo, like a song sticker.',guess:'Friends see the clues and tap the link to guess. No app needed.',link:'How your link looks in a chat. It opens in any browser, no app needed.'}[fm]}</p>
 ${fm==='photo'?`<div style="display:flex;gap:8px;align-items:center;margin:0 0 10px">${['hand','pomegranate','life_b','life_a'].map(p=>`<button data-act="sphoto" data-id="${p}" aria-label="Use sample photo" aria-pressed="${PHOTO.src==='/img/'+p+'.jpg'}" style="width:48px;height:48px;border-radius:14px;background:url(/img/${p}.jpg) center/cover;outline:${PHOTO.src==='/img/'+p+'.jpg'?'2px solid var(--ink)':'0'};outline-offset:2px"></button>`).join('')}<label class="pill s ln" style="margin:0;cursor:pointer">${ic('plus')} Choose a photo<input type="file" accept="image/*" data-in="photo" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>`:''}
 ${fm==='link'||fm==='guess'?'':`<div style="display:flex;flex-wrap:wrap">${tog('r','Rating',1)}${tog('k','Compliments',d.k)}${tog('t','My note',d.t&&fm!=='photo')}${tog('l','Layering',d.f2)}${tog('u','Handle',fm!=='sticker')}</div>`}
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px">${navigator.share?`<button class="pill" data-act="snative" style="grid-column:1/-1">${ic('share')} Share…</button>`:''}<button class="pill w" data-act="ssave">Save image</button><button class="pill w" data-act="scopy">Copy image</button><button class="pill ln" data-act="slink" style="grid-column:1/-1">Copy link · ${esc(link)}</button></div>
 ${fm==='guess'||fm==='link'?`<button class="pill full ln" data-act="${fm==='guess'?'gview':'pview'}" style="margin-top:8px"><span>See what a friend sees</span>${ic('arrow')}</button>`:''}
 <p class="lab" style="margin:12px 4px 0">on a phone you can also press and hold the image to save it</p>`};
/* a log someone shared, found by the code in its link: ours, from this visit, or fetched */
const logFor=code=>{const i=S.diary.findIndex(d=>d.code===code);if(i>=0)return{...S.diary[i],handle:S.handle,mine:1};
 if(REM.log[code])return REM.log[code];if(db.online)need('log:'+code,()=>db.logByCode(code),v=>REM.log[code]=v?rowLog(v):{missing:1});return null};
const shell=(inner)=>`<div class="scr full pubpage"><div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;margin-top:12px"><button class="wm" data-tab="home" style="font-size:22px">ffins</button>${S.ob>=3?'<button class="pill s" data-tab="home">Open ffins</button>':'<button class="pill s" data-act="join">Join ffins</button>'}</div>${inner}</div>`;
const notFound=()=>shell(`<div class="card"><p class="serif" style="margin:0">This link has expired, or the scent is private.</p></div>`);
V.guess=()=>{const d=logFor(S.a);if(!d)return shell('<div class="card"><p class="serif" style="margin:0">Loading…</p></div>');if(d.missing)return notFound();
 const f=fr(d.f);if(!f)return notFound();const r=seed(d.d+f.id);const others=F.filter(x=>x.id!==f.id).sort(()=>r()-.5).slice(0,3);const opts=[f,...others].sort((a,b)=>seed(a.id+d.d)()-seed(b.id+d.d)());const g=tmp.gsel&&tmp.gcode===S.a?tmp.gsel:null;
 const st=REM.gs[S.a];
 return shell(`${aura(f,'fx','height:300px',`<span class="lab">@${esc(d.handle)} · ${fmt(d.d)}</span><div><div class="nm" style="font-size:40px">guess my scent</div><div class="by">${G[f.g][2].toLowerCase()} · ${(f.no[1]||f.no[0])[0].toLowerCase()} · ${f.lon} on skin</div></div>`,'g')}
 <h2 class="h2">${g?(g===f.id?'you got it':'not quite. it was…'):'which one is it?'}</h2>
 <div class="card list" style="padding:4px 14px">${opts.map(x=>`<button class="row" data-act="gpick" data-id="${x.id}" ${g?'disabled':''} style="${g&&x.id!==f.id&&x.id!==g?'opacity:.4':''}">${mark(x)}<span><b>${esc(x.n)}</b><br><span class="mute" style="font-size:13px">${esc(H[x.h].n)}</span></span>${g&&x.id===f.id?`<span class="badge">${ic('check',2.4).replace('<svg','<svg style="width:11px;height:11px"')} answer</span>`:g===x.id?'<span class="badge l">your guess</span>':'<span></span>'}</button>`).join('')}</div>
 ${g?`${st&&st.n?`<p class="lab" style="margin:12px 4px">${num(st.n)} ${st.n===1?'person':'people'} guessed · ${Math.round(st.right/st.n*100)}% got it right</p>`:'<p class="lab" style="margin:12px 4px">&nbsp;</p>'}<div style="display:grid;gap:8px"><button class="pill full" data-act="join"><span>${S.ob>=3?'Log what you’re wearing':'Make your own on ffins'}</span>${ic('arrow')}</button><button class="pill full w" data-go="frag:${f.id}"><span>See ${esc(f.n)}</span>${ic('arrow')}</button></div>`:'<p class="serif mute" style="margin:12px 4px">No app needed. Pick one to see the answer.</p>'}`)};
V.pub=()=>{const d=logFor(S.a);if(!d)return shell('<div class="card"><p class="serif" style="margin:0">Loading…</p></div>');if(d.missing)return notFound();
 const f=fr(d.f),b=d.f2&&fr(d.f2);if(!f)return notFound();
 return shell(`${aura(f,'fx','height:380px',`<span class="lab">@${esc(d.handle)}’s scent of the day · ${fmt(d.d)}</span><div><div class="nm">${esc(f.n)}</div><div class="by">by ${esc(H[f.h].n)}${b?' · layered with '+esc(b.n):''} · ${stars(d.r)}</div></div>`)}
 ${d.t?`<div class="card" style="margin-top:10px"><p class="serif" style="margin:0;font-size:19px">“${esc(d.t)}”</p><p class="lab" style="margin:10px 0 0"><button data-go="user:${esc(d.handle.toLowerCase())}">@${esc(d.handle)}</button>${d.k?` · ${d.k} compliment${d.k>1?'s':''}`:''}${d.o?' · '+esc(d.o.toLowerCase()):''}</p></div>`:''}
 <div class="stats"><div><b>${f.avg.toFixed(1)}</b><span class="lab">rating</span></div><div><b>${f.lon}</b><span class="lab">longevity</span></div><div><b>${f.fbw}%</b><span class="lab">say fbw</span></div><div><b>${f.y||"—"}</b><span class="lab">year</span></div></div>
 <div style="display:grid;gap:8px"><button class="pill full" data-go="frag:${f.id}"><span>See the full page</span>${ic('arrow')}</button><button class="pill full w" data-act="join"><span>Log what you’re wearing</span>${ic('plus')}</button></div>
 <p class="lab" style="margin:14px 4px;text-align:center">a public page · anyone can open it, no account needed</p>`)};
app.addEventListener('change',e=>{if(e.target.dataset.in!=='photo')return;const fl=e.target.files&&e.target.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{PHOTO={src:rd.result,im:null};draw()};rd.readAsDataURL(fl)});
app.addEventListener('input',e=>{const k=e.target.dataset.in;if(!k||k==='photo')return;const v=e.target.value;
 if(k==='handle'){S.handle=v.toLowerCase().replace(/[^a-z0-9._]/g,'').slice(0,24);if(e.target.value!==S.handle)e.target.value=S.handle;save();return}
 if(['lt','rt','rp','an'].includes(k)){tmp.t=v;return}
 if(k==='cn'||k==='ce'){tmp[k]=v;return}
 const pos=e.target.selectionStart;
 if(k==='q')q=v;if(k==='lq')tmp.q=v;
 draw();const el=app.querySelector(`[data-in="${k}"]`);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(_){}}
});
app.addEventListener('click',e=>{
 const t=e.target.closest('[data-act],[data-go],[data-tab]');if(!t)return;
 if(t.classList.contains('shade')&&e.target!==t)return;
 const id=t.dataset.id;
 if(t.dataset.tab){go(t.dataset.tab,null);return}
 if(t.dataset.go){const[v,a]=t.dataset.go.split(':');go(v,v==='story'?+a:a||null);return}
 const tg=(arr,x)=>{const i=arr.indexOf(x);i<0?arr.push(x):arr.splice(i,1)};
 switch(t.dataset.act){
  case 'ob':S.ob=+id;break;
  case 'obpick':tg(S.have,id);break;
  case 'obdone':{const h=(S.handle||'').toLowerCase();if(h.length<2){toast('Pick a handle: two characters or more.');return}
   if(!db.online){S.handle=h;S.ob=3;go('home',null,true);return}
   tmp.busy=1;draw();(async()=>{const free=await db.handleFree(h);if(free===false){tmp.busy=0;draw();toast('@'+h+' is taken. Try another.');return}
    const saved=await db.saveProfile(h);tmp.busy=0;if(!saved){draw();toast('Couldn’t save that just now. Try again.');return}
    S.handle=h;S.ob=3;save();pushAll();go('home',null,true)})();return}
  case 'follow':if(S.ob<3&&S.v==='home'){tg(S.follows,id);break}if(needH())return;tg(S.follows,id);db.setFollow('creator',id,S.follows.includes(id));break;
  case 'hfollow':if(S.ob<3&&S.v==='home'){tg(S.hf,id);break}if(needH())return;tg(S.hf,id);db.setFollow('house',id,S.hf.includes(id));break;
  case 'ufollow':if(needH())return;tg(S.uf,id);db.setFollow('user',id,S.uf.includes(id));break;
  case 'like':if(needH())return;tg(S.liked,id);db.setLike(id,S.liked.includes(id));break;
  case 'acc':acc=acc===id?'all':id;break;
  case 'shelf':{if(needH())return;const k=t.dataset.k;tg(S[k],id);db.setShelf(id,k,S[k].includes(id));toast(S[k].includes(id)?{have:'On your shelf.',want:'On your want list.',dec:'Added to your decants.'}[k]:'Removed.');break}
  case 'back':back();return;
  case 'share':copyText(location.href,'Link copied. Anyone can open it, no app needed.');return;
  case 'copyprofile':copyText(location.origin+'/u/'+(S.handle||'').toLowerCase(),'Profile link copied.');return;
  case 'log':if(needH())return;tmp={f:id||null,f2:null,r:0,k:0,t:'',q:'',o:'Everyday',v:'all'};sheet='log';break;
  case 'pick':tmp.f=id;tmp.q='';break;case 'unpick':tmp.f=null;break;
  case 'lay':tmp.lay=1;tmp.q='';break;case 'pickl':tmp.f2=id;tmp.lay=0;break;case 'nolay':tmp.f2=null;break;
  case 'pick2':tmp[t.dataset.k]=tmp[t.dataset.k]===id?null:id;break;
  case 'star':{const n=+id;tmp.r=tmp.r===n?n-.5:n;break}
  case 'kp':tmp.k=(tmp.k||0)+1;break;case 'km':tmp.k=Math.max(0,(tmp.k||0)-1);break;
  case 'logit':{const ex=S.diary.findIndex(d=>d.d===today());const old=ex>=0?S.diary[ex]:{};const ent={d:today(),f:tmp.f,f2:tmp.f2||null,r:tmp.r,k:tmp.k||0,o:tmp.o||'',v:tmp.v||'all',t:(tmp.t||'').trim().slice(0,140),id:old.id,code:old.code};
   if(ex>=0)S.diary[ex]=ent;else S.diary.push(ent);sheet=null;syncLog(ent);go('story',ex>=0?ex:S.diary.length-1);return}
  case 'review':{if(needH())return;const m=S.rev[id]||{};tmp={f:id,r:m.s||0,t:m.t||'',lon:m.lon||null,proj:m.proj||null,fbw:m.fbw||null};sheet='review';break}
  case 'saverev':S.rev[tmp.f]={s:tmp.r,t:(tmp.t||'').trim().slice(0,500)||'No words, just stars.',lon:tmp.lon,proj:tmp.proj,fbw:tmp.fbw};db.saveReview(tmp.f,S.rev[tmp.f]).then(r=>toast(r||!db.online?'Posted. Anyone can read it now.':'Saved here. We’ll post it when we can reach ffins.'));sheet=null;break;
  case 'unlock':tmp={c:id};sheet='unlock';break;
  case 'gkbuy':db.interest('gatekept',tmp.c);tmp.done=1;break;
  case 'claim':tmp={h:id};sheet='claim';break;
  case 'claimgo':{const n=(tmp.cn||'').trim(),em=(tmp.ce||'').trim();if(!n||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Add your name and an email at the house’s website.');return}db.interest('claim',tmp.h,(n+' <'+em+'>').slice(0,300));tmp.done=1;break}
  case 'pro':db.interest('pro','sahra');toast('House Pro is in early test. We noted your interest; nothing was charged.');break;
  case 'hq':go('hq',null);return;
  case 'hqx':go('you',null);return;
  case 'reply':tmp={k:id,t:''};sheet='reply';break;
  case 'replygo':if(!(tmp.t||'').trim()){toast('Write a reply first.');return}S.replies[tmp.k]=tmp.t.trim().slice(0,300);sheet=null;toast('Reply posted under the review.');break;
  case 'announce':tmp={f:null,t:''};sheet='announce';break;
  case 'announcego':S.posts.push({h:'sahra',f:tmp.f,x:(tmp.t||'').trim()||`${fr(tmp.f).n} is back in stock.`});if(!S.hf.includes('sahra'))S.hf.push('sahra');sheet=null;toast('Posted. It’s in your followers’ feeds now, yours included.');break;
  case 'close':if(e.target===t||t.tagName==='BUTTON'){sheet=null}else return;break;
  case 'copy':{const d=S.diary[+id];const f=fr(d.f);const txt=`SOTD: ${f.n} by ${H[f.h].n}${d.f2?' layered with '+fr(d.f2).n:''} ${stars(d.r)}${d.k?` · ${d.k} compliments`:''} · on ffins`;
   if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>toast('Caption copied.'),()=>toast(txt));else toast(txt);return}
  case 'sharesheet':tmp={i:+id,fmt:'story',o:{r:1,k:1,t:1,l:1,u:1}};sheet='share';break;
  case 'sfmt':tmp.fmt=id;break;
  case 'sphoto':PHOTO={src:'/img/'+id+'.jpg',im:null};break;
  case 'sopt':tmp.o[id]=!tmp.o[id];break;
  case 'snative':{const el=app.querySelector('#shimg');const d=S.diary[tmp.i];const url=linkOf(tmp.fmt,d);if(!el||!el.src){toast('Still drawing. Try again in a second.');return}
   fetch(el.src).then(r=>r.blob()).then(b=>{const file=new File([b],'ffins-'+tmp.fmt+(b.type==='image/png'?'.png':'.jpg'),{type:b.type});
    const data=navigator.canShare&&navigator.canShare({files:[file]})?{files:[file],text:'My scent of the day on ffins: '+url}:{url,text:'My scent of the day on ffins'};return navigator.share(data)}).catch(e=>{if(e&&e.name!=='AbortError')toast('Couldn’t open sharing. Save the image instead.')});return}
  case 'ssave':{const el=app.querySelector('#shimg');if(!el||!el.src){toast('Still drawing. Try again in a second.');return}const a=document.createElement('a');a.href=el.src;a.download='ffins-'+tmp.fmt+(el.src.startsWith('data:image/png')?'.png':'.jpg');document.body.appendChild(a);a.click();a.remove();toast('Saved.');return}
  case 'scopy':{const el=app.querySelector('#shimg');if(!el||!el.src){toast('Still drawing. Try again in a second.');return}
   fetch(el.src).then(r=>r.blob()).then(b=>b.type==='image/png'?b:new Promise(res=>{const c=document.createElement('canvas'),im=new Image();im.onload=()=>{c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.toBlob(res,'image/png')};im.src=el.src}))
    .then(b=>navigator.clipboard.write([new ClipboardItem({'image/png':b})])).then(()=>toast('Image copied. Paste it into any app.'),()=>toast('Press and hold the image to save it.'));return}
  case 'slink':copyText(linkOf(tmp.fmt,S.diary[tmp.i]),'Link copied.');return;

  case 'gview':case 'pview':{const d=S.diary[tmp.i];if(!d.code){toast(db.online?'Still saving your log. Try again in a second.':'Links work once you’re online.');return}tmp.gsel=null;go(t.dataset.act==='gview'?'guess':'pub',d.code);return}

  case 'gpick':{tmp.gsel=id;tmp.gcode=S.a;const d=logFor(S.a);if(d&&d.id&&db.online){(d.mine?Promise.resolve():db.guess(d.id,id)).then(()=>db.guessStats(d.id)).then(v=>{REM.gs[S.a]=v;draw()})}break}
  case 'join':if(S.ob>=3){go('home',null);tmp={f:null,f2:null,r:0,k:0,t:'',q:'',o:'Everyday',v:'all'};sheet='log';draw();return}S.ob=0;go('home',null);return;
  case 'done':go('diary',null);return;

 }
 save();draw();
});
function copyText(u,msg){if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast(msg),()=>toast(u));else toast(u)}
/* send a log, and keep the code its share links use */
function syncLog(ent){db.saveLog(ent).then(r=>{if(r){ent.id=r.id;ent.code=r.code;save();if(sheet==='share')draw()}})}
/* first time this device reaches ffins with a handle: send what was made offline */
async function pushAll(){
 for(const id of S.follows)db.setFollow('creator',id,true);for(const id of S.hf)db.setFollow('house',id,true);for(const id of S.uf)db.setFollow('user',id,true);
 for(const k of ['have','want','dec'])for(const id of S[k])db.setShelf(id,k,true);
 for(const [f,m] of Object.entries(S.rev))db.saveReview(f,m);
 for(const d of S.diary)syncLog(d)}
async function boot(){
 const[v,a]=route(location.pathname);S.v=v;S.a=a;history.replaceState({d:0},'',location.pathname+location.search);draw(true);
 if(!await db.init()){draw();return}
 const m=await db.loadMine();if(!m){draw();return}
 if(m.profile){S.handle=m.profile.handle;S.ob=3;
  S.diary=m.logs.map(l=>{const{uid,handle,...d}=rowLog(l);return d}).sort((x,y)=>x.d<y.d?-1:1);
  S.rev=Object.fromEntries(m.reviews.map(r=>[r.frag,{s:+r.stars,t:r.body,lon:r.longevity,proj:r.projection,fbw:r.fbw}]));
  for(const k of ['have','want','dec'])S[k]=m.shelf.filter(x=>x.kind===k).map(x=>x.frag);
  S.follows=m.follows.filter(x=>x.kind==='creator').map(x=>x.target);S.hf=m.follows.filter(x=>x.kind==='house').map(x=>x.target);S.uf=m.follows.filter(x=>x.kind==='user').map(x=>x.target);
  S.liked=m.likes.map(x=>x.item);
  if(S.v==='story'&&!S.diary[S.a])S.v='diary';
 }else if(S.ob>=3&&S.handle){const free=await db.handleFree(S.handle);if(free!==false&&await db.saveProfile(S.handle))pushAll();else toast('@'+S.handle+' is taken on ffins. Your things stay on this device.')}
 save();draw()}
boot();
