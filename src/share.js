// Share cards: real images drawn on a canvas, so they work in any app.
import { G, H } from './catalog.js';
export const seed = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return () => (h = h * 16807 % 2147483647) / 2147483647 };
export const stars = n => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
export const FONTS = (async () => { try { await Promise.all(["700 80px 'Inter Tight'", "600 80px 'Inter Tight'", "500 40px 'Inter Tight'", "400 60px 'Instrument Serif'"].map(x => document.fonts.load(x))) } catch (e) {} })();
const UI = "'Inter Tight',sans-serif", SE = "'Instrument Serif',Georgia,serif", INK = '#161616';
function T(ctx,s,x,y,font,col='#fff',al='left',ls='0px'){ctx.font=font;ctx.fillStyle=col;ctx.textAlign=al;if('letterSpacing' in ctx)ctx.letterSpacing=ls;ctx.fillText(s,x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
function wrap(ctx,s,font,max,ls){ctx.font=font;if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';const out=[];let l='';for(const x of s.split(/\s+/)){const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){out.push(l);l=x}else l=t}if(l)out.push(l);if('letterSpacing' in ctx)ctx.letterSpacing='0px';return out}
const fit=(ctx,s,font,max)=>{ctx.font=font;if(ctx.measureText(s).width<=max)return s;while(ctx.measureText(s+'…').width>max&&s.length>1)s=s.slice(0,-1).trimEnd();return s+'…'}
const clip=(ctx,ls,n,font,max)=>ls.length<=n?ls:[...ls.slice(0,n-1),fit(ctx,ls[n-1]+' '+ls.slice(n).join(' '),font,max)];
export const clues = f => [G[f.g][2], ...(f.no.length > 1 ? [f.no[1][0]] : []), H[f.h].city ? 'from ' + H[f.h].city : ''].filter(Boolean);
const W=1080,Y=1920,M=72,FOOT=Y-150,TOP=236;   // apps cover the very top and bottom of a story, so nothing sits there
const page=(w,h,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}return [c,x]};
const RTL=s=>/[\u0590-\u08ff]/.test(s);
/* the biggest size at which the words still fit the space */
function big(x,s,w,h,max,min,lead=.98){for(let f=max;;f-=4){const font=`400 ${f}px ${SE}`,ls=wrap(x,s,font,w,-f*.022+'px');x.font=font;if('letterSpacing' in x)x.letterSpacing=-f*.022+'px';const wide=ls.some(l=>x.measureText(l).width>w);if('letterSpacing' in x)x.letterSpacing='0px';
 if(!wide&&ls.length*f*lead<=h||f<=min){const n=Math.max(1,Math.floor(h/(f*lead)));return{f,font,ls:ls.length>n?clip(x,ls,n,font,w):ls,lead:f*lead,h:Math.min(ls.length,n)*f*lead}}}}
/* writes them with their top at y. Arabic and Hebrew sit on the right */
function write(x,t,y,col,al='left',X=M,w=W-M*2){t.ls.forEach((l,i)=>{const r=al==='left'&&RTL(l);x.direction=RTL(l)?'rtl':'ltr';T(x,l,al==='center'?X+w/2:r?X+w:X-t.f*.02,y+t.f*.8+i*t.lead,t.font,col,al==='center'?al:r?'right':'left',-t.f*.022+'px');x.direction='ltr'})}
/* only the bottle: photos come with empty space around them, which is measured once and left out */
function edges(im){if(im.edges)return im.edges;const k=Math.min(1,200/im.height),w=Math.round(im.width*k),h=Math.round(im.height*k),[c,x]=page(w,h);x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;for(let i=0;i<w*h;i++)if(d[i*4+3]>40){const X=i%w,Q=i/w|0;if(X<a)a=X;if(X>e)e=X;if(Q<b)b=Q;if(Q>f)f=Q}
 return im.edges=e<=a?[0,0,im.width,im.height]:[a/k,b/k,(e-a+1)/k,(f-b+1)/k]}
/* a bottle standing on the line y, centred on X */
function stand(x,it,X,y,w,h,flat){if(!it.img)return 0;const [a,b,e,f]=it.cut?edges(it.img):[0,0,it.img.width,it.img.height],k=Math.min(w/e,h/f),dw=e*k,dh=f*k;let im=it.img,s=[a,b,e,f];
 if(flat){const [c,q]=page(Math.ceil(dw),Math.ceil(dh));q.drawImage(im,...s,0,0,dw,dh);q.globalCompositeOperation='source-in';q.fillStyle=flat;q.fillRect(0,0,dw,dh);im=c;s=[0,0,c.width,c.height]}
 x.save();if(!it.cut)x.globalCompositeOperation='multiply';x.imageSmoothingQuality='high';x.drawImage(im,...s,X-dw/2,y-dh,dw,dh);x.restore();return dw}
const foot=(x,l,col)=>{const f=`500 40px ${UI}`;T(x,'ffins',W-M,FOOT,`700 74px ${UI}`,col,'right','-4.400px');T(x,fit(x,l,f,W-M*2-220),M,FOOT,f,col)};
const out=(c,png)=>new Promise(r=>c.toBlob(r,png?'image/png':'image/jpeg',.92));
/* what was worn or listed, standing in rows. names: say what each one is */
function rows(x,items,top,bottom,ink,mute,names){const n=items.length,cols=n===1?1:n===2||n===4?2:3,R=Math.ceil(n/cols),g=names?92:56,h=(bottom-top-g*(R-1)-(names?66:0))/R,w=(W-M*2-40*(cols-1))/cols;
 items.forEach((it,i)=>{const r=i/cols|0,inRow=Math.min(cols,n-r*cols),X=(inRow===cols||cols===1?M:M+(cols-inRow)*(w+40)/2)+(i%cols)*(w+40)+w/2,y=top+r*(h+g)+h;if(it.img)stand(x,it,X,y,w*.92,h);else{const t=big(x,it.n,w,h*.8,cols===1?200:92,38);write(x,t,y-h/2-t.h/2,ink,'center',X-w/2,w)}
  if(names){const f=`500 32px ${UI}`;T(x,fit(x,it.n,f,w),X,y+50,f,it.img?ink:mute,'center')}})}
/* a month of perfume, or a list, as one picture. o: {over, title, under, foot, more} */
export async function shelfCard(items,t,o){const [c,x]=page(W,Y,t.bg);let y=TOP;if(o.over){T(x,o.over,M,y+36,`400 46px ${UI}`,t.ink);y+=62}const h=big(x,o.title,W-M*2,o.over?270:340,o.over?256:190,84);write(x,h,y,t.ink);y+=h.h+70;
 if(o.under)T(x,fit(x,o.under,`400 40px ${UI}`,W-M*2),M,FOOT-88,`400 40px ${UI}`,t.mute);rows(x,items.slice(0,9),y,FOOT-(o.under?180:120),t.ink,t.mute,o.names);foot(x,o.foot,t.ink);return out(c)}
/* one post as a picture. look: words, bottle, photo, sticker, guess
   p: {words, photo, today, notes, link, handle}; a and b: the perfumes {n, house, img, cut}; t: the person's colours */
export async function postCard(look,p,a,b,t){
 const name=a.n+(b?' + '+b.n:''),house=b&&b.house!==a.house?a.house+', '+b.house:a.house,at='@'+p.handle,has=[a,b].filter(i=>i&&i.img);
 if(look==='sticker'){const [c,x]=page(1000,has.length?1180:420),f=`400 86px ${SE}`,cx=500,H=c.height;x.translate(cx,H/2);x.rotate(has.length?.1:-.05);x.translate(-cx,-H/2);const base=has.length?H-190:H/2+40;x.shadowColor='rgba(0,0,0,.32)';x.shadowBlur=36;x.shadowOffsetY=20;
  has.forEach((i,k)=>stand(x,i,cx+(has.length>1?k*330-165:0),base,has.length>1?320:640,820));x.font=f;if('letterSpacing' in x)x.letterSpacing='-1.700px';const wf=`700 48px ${UI}`,s=fit(x,name,f,620),w=x.measureText(s).width;x.font=wf;if('letterSpacing' in x)x.letterSpacing='-2.900px';const w2=x.measureText('ffins').width,all=w+w2+100;x.shadowBlur=has.length?0:36;x.shadowOffsetY=has.length?0:14;x.fillStyle='#fff';x.fillRect(cx-all/2,base-46,all,132);x.shadowColor='transparent';
  T(x,s,cx-all/2+38,base+44,f,INK,'left','-1.700px');T(x,'ffins',cx-all/2+w+62,base+44,wf,INK,'left','-2.900px');return out(c,1)}
 if(look==='photo'){const [c,x]=page(W,Y,INK),im=p.photo,k=Math.max(W/im.width,Y/im.height);x.drawImage(im,(W-im.width*k)/2,(Y-im.height*k)/2,im.width*k,im.height*k);const g=x.createLinearGradient(0,Y*.44,0,Y);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.72,'rgba(0,0,0,.66)');g.addColorStop(1,'rgba(0,0,0,.8)');x.fillStyle=g;x.fillRect(0,0,W,Y);
  const h=big(x,p.words||name,W-M*2,520,164,64);let y=FOOT-120;const nf=`500 46px ${UI}`,hf=`400 40px ${UI}`;T(x,fit(x,house,hf,W-M*2),M,y,hf,'#fff');y-=56;if(p.words){T(x,fit(x,name,nf,W-M*2),M,y,nf,'#fff');y-=70}write(x,h,y-h.h+(p.words?0:20),'#fff');foot(x,at,'#fff');return out(c)}
 if(look==='words'){const [c,x]=page(W,Y,INK),bh=has.length?366:0,by=FOOT-130;write(x,big(x,p.words,W-M*2,by-bh-90-TOP,206,60),TOP,'#fff');let X=M;for(const i of has){if(i.cut){x.shadowColor='rgba(255,255,255,.42)';x.shadowBlur=22}const w=stand(x,{...i,cut:i.cut},X+(i.cut?edges(i.img)[2]/edges(i.img)[3]*bh/2:137),by,400,bh);x.shadowColor='transparent';x.shadowBlur=0;X+=w+44}
  const nf=`500 47px ${UI}`,hf=`400 42px ${UI}`,w=W-M-X;T(x,fit(x,b?b.n:house,b?nf:hf,w),X,by-12,b?nf:hf,b?'#fff':'#B5B3AF');T(x,fit(x,a.n,nf,w),X,by-70,nf,'#fff');foot(x,at,'#fff');return out(c)}
 const [c,x]=page(W,Y,t.bg);
 if(look==='guess'){const h=big(x,p.today?'What am I wearing?':'What was I wearing?',W-M*2,400,188,120);write(x,h,TOP-20,t.ink,'center');const nt=p.notes.length?big(x,p.notes.join(', '),W-M*2,150,74,48,1.1):null,end=FOOT-130-(nt?nt.h+50:0),top=TOP+h.h+50;
  if(has.length&&has.every(i=>i.cut))has.forEach((i,k)=>stand(x,i,W/2+(has.length>1?k*400-200:0),end,has.length>1?380:760,Math.min(860,end-top),t.ink));else T(x,'?',W/2,(top+end)/2+240,`400 700px ${SE}`,t.ink,'center');
  if(nt)write(x,nt,FOOT-120-nt.h,t.ink,'center');foot(x,p.link||'Guess on ffins',t.ink);return out(c)}
 const h=big(x,name,W-M*2,has.length?430:900,has.length?256:300,96),end=FOOT-130;if(has.length){write(x,h,TOP-20,t.ink,'center');const top=TOP+h.h+30;has.forEach((i,k)=>stand(x,i,W/2+(has.length>1?k*460-230:0),end,has.length>1?440:800,end-top))}
 else{write(x,h,Y/2-h.h/2-60,t.ink,'center');T(x,house,W/2,Y/2+h.h/2+40,`400 46px ${UI}`,t.mute,'center')}
 foot(x,at+(p.today?' is wearing ':' wore ')+(b?'these':'this'),t.ink);return out(c)}
