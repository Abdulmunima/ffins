// Share cards: real images drawn on a canvas, so they work in any app.
import { G, H } from './catalog.js';
export const seed = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return () => (h = h * 16807 % 2147483647) / 2147483647 };
export const pal = f => [G[f.g][0], ...f.no.map(n => G[n[1]][0]), G[f.g][1], ...f.no.map(n => G[n[1]][1])];
export const stars = n => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
export const FONTS = (async () => { try { await Promise.all(["700 80px 'Inter Tight'", "600 80px 'Inter Tight'", "500 40px 'Inter Tight'", "400 60px Newsreader"].map(x => document.fonts.load(x))) } catch (e) {} })();
const UI = "'Inter Tight',sans-serif";
function grain(ctx){const n=document.createElement('canvas');n.width=n.height=160;const x=n.getContext('2d'),im=x.createImageData(160,160),r=seed('grain');for(let i=0;i<im.data.length;i+=4){const v=r()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=20}x.putImageData(im,0,0);return ctx.createPattern(n,'repeat')}
function shade(ctx,W,H_,a,b){const s=ctx.createLinearGradient(0,0,0,H_);s.addColorStop(0,`rgba(20,10,14,${a})`);s.addColorStop(.3,'rgba(20,10,14,0)');s.addColorStop(.5,'rgba(20,10,14,0)');s.addColorStop(1,`rgba(20,10,14,${b})`);ctx.fillStyle=s;ctx.fillRect(0,0,W,H_)}
function paintAura(ctx,f,W,H_,k){const r=seed(f.id+k);ctx.fillStyle=G[f.g][1];ctx.fillRect(0,0,W,H_);
 pal(f).slice(0,5).forEach(c=>{const x=(.08+r()*.84)*W,y=(.08+r()*.84)*H_,rad=(.45+r()*.35)*Math.max(W,H_)*.8;const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(0,0,W,H_)});
 ctx.fillStyle=grain(ctx);ctx.fillRect(0,0,W,H_);shade(ctx,W,H_,.35,.62)}
function T(ctx,s,x,y,font,col='#fff',al='left',ls='0px'){ctx.font=font;ctx.fillStyle=col;ctx.textAlign=al;if('letterSpacing' in ctx)ctx.letterSpacing=ls;ctx.fillText(s,x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
function wrap(ctx,s,font,max,ls){ctx.font=font;if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';const out=[];let l='';for(const x of s.split(/\s+/)){const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){out.push(l);l=x}else l=t}if(l)out.push(l);if('letterSpacing' in ctx)ctx.letterSpacing='0px';return out}
function pillT(ctx,s,x,y,bg,col){ctx.font=`500 44px ${UI}`;const w=ctx.measureText(s).width+68;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,92,46);ctx.fill();T(ctx,s,x+34,y+61,ctx.font,col)}
function orb(ctx,f,cx,cy,R){const n=document.createElement('canvas');n.width=n.height=R*2;const x=n.getContext('2d');paintAura(x,f,R*2,R*2,'o');x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(R,R,0,R,R,R);g.addColorStop(0,'#000');g.addColorStop(.62,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,R*2,R*2);ctx.drawImage(n,cx-R,cy-R)}
export const clues = f => [G[f.g][2], ...(f.no.length > 1 ? [f.no[1][0]] : []), H[f.h].city ? 'from ' + H[f.h].city : ''].filter(Boolean);
/* a list as a picture. t: its owner's colours. items: {n, img, bg, fg} */
export function listCard(tall,l,items,t,o){
 const W=1080,Y=tall?1920:1350,M=72,c=document.createElement('canvas');c.width=W;c.height=Y;const x=c.getContext('2d');
 x.fillStyle=t.bg;x.fillRect(0,0,W,Y);const top=tall?190:M+52,foot=Y-(tall?190:M);
 T(x,'ffins',M,top,`700 68px ${UI}`,t.ink,'left','-4px');T(x,'@'+o.handle,W-M,top-6,`500 34px ${UI}`,t.mute,'right');
 let y=top+(tall?170:130);const f=`600 104px ${UI}`;let ls=wrap(x,l.title,f,W-M*2,'-5px');const small=ls.length>2,font=small?`600 76px ${UI}`:f,lh=small?80:104;if(small)ls=wrap(x,l.title,font,W-M*2,'-3px').slice(0,3);
 ls.forEach((s,i)=>{while(x.font=font,x.measureText(s).width>W-M*2+20&&s.length>2)s=s.slice(0,-2)+'…';T(x,s,M,y+i*lh,font,t.ink,'left',small?'-3px':'-5px')});y+=(ls.length-1)*lh+66;
 T(x,`${o.total} ${o.total===1?'perfume':'perfumes'}`,M,y,`500 36px ${UI}`,t.acc);y+=46;
 const show=items.slice(0,tall?9:6),n=show.length,cols=n===1?1:n===2||n===4?2:3,rows=Math.ceil(n/cols),g=20,w=(W-M*2-g*(cols-1))/cols,nm=58,room=(foot-60-y-g*(rows-1))/rows-nm,h=Math.min(w*1.3,room);
 show.forEach((it,i)=>{const cx=M+(i%cols)*(w+g),cy=y+Math.floor(i/cols)*(h+nm+g);x.save();x.beginPath();x.roundRect(cx,cy,w,h,26);x.clip();x.fillStyle=it.img?t.tile:it.bg;x.fillRect(cx,cy,w,h);
  if(it.img){x.globalCompositeOperation='multiply';const k=Math.min(w/it.img.width,h/it.img.height);x.drawImage(it.img,cx+(w-it.img.width*k)/2,cy+(h-it.img.height*k)/2,it.img.width*k,it.img.height*k)}
  else{const fs=cols===1?90:cols===2?56:44,ff=`400 ${fs}px Newsreader`,ws=wrap(x,it.n,ff,w-40).slice(0,4);ws.forEach((s,j)=>T(x,s,cx+w/2,cy+h/2+fs*.35+(j-(ws.length-1)/2)*fs*1.1,ff,it.fg,'center'))}
  x.restore();let s=it.n;const nf=`600 30px ${UI}`;x.font=nf;while(x.measureText(s).width>w-4&&s.length>2)s=s.slice(0,-2).trimEnd()+'…';T(x,s,cx,cy+h+42,nf,t.ink)});
 T(x,o.link,M,foot,`500 34px ${UI}`,t.mute);if(o.total>n)T(x,`+ ${o.total-n} more`,W-M,foot,`600 34px ${UI}`,t.ink,'right');return c.toDataURL('image/jpeg',.92)}
/* fmt: story, post, photo, sticker, guess. d: the log, f/b: its scents, o: {handle, date, link, photo} */
export function makeCard(fmt,d,f,b,o){
 const h=H[f.h],W=fmt==='sticker'?900:1080,Y=fmt==='post'?1350:fmt==='sticker'?1000:1920,M=84;
 const c=document.createElement('canvas');c.width=W;c.height=Y;const x=c.getContext('2d');
 if(fmt==='sticker'){
  orb(x,f,W/2,b?330:380,b?280:320);if(b)orb(x,b,W/2,690,110);
  const font=`600 64px ${UI}`,lines=wrap(x,f.n+(b?' + '+b.n:''),font,W-180,'-2px'),py=b?780:740,ph=80+lines.length*66;
  x.fillStyle='rgba(251,250,247,.96)';x.beginPath();x.roundRect(60,py,W-120,ph,44);x.fill();
  lines.forEach((l,j)=>T(x,l,W/2,py+78+j*66,font,'#161113','center','-2px'));
  T(x,`${h.n}${d.r?'  '+stars(d.r):''}  ·  ffins`,W/2,py+ph-26,`500 30px ${UI}`,'#77706B','center');
  return c.toDataURL('image/png')}
 if(fmt==='photo'&&o.photo){const im=o.photo,s=Math.max(W/im.width,Y/im.height);x.drawImage(im,(W-im.width*s)/2,(Y-im.height*s)/2,im.width*s,im.height*s);shade(x,W,Y,.45,.78)}
 else paintAura(x,f,W,Y,fmt==='guess'?'g':'s');
 T(x,'ffins',M,M+70,`700 84px ${UI}`,'#fff','left','-5px');T(x,'@'+o.handle,W-M,M+56,`500 36px ${UI}`,'#fff','right');
 if(fmt==='guess'){
  T(x,'Guess my',M,620,`600 150px ${UI}`,'#fff','left','-8px');T(x,'scent',M,760,`600 150px ${UI}`,'#fff','left','-8px');
  T(x,'What I’m wearing today. Your clues:',M,880,'400 46px Newsreader');
  let y=950;clues(f).forEach(s=>{pillT(x,s,M,y,'rgba(251,250,247,.95)','#161113');y+=116});pillT(x,'? ? ?',M,y,'rgba(22,17,19,.55)','#fff');
  T(x,'Play at',M,Y-190,`500 36px ${UI}`);T(x,o.link,M,Y-130,`600 48px ${UI}`,'#fff','left','-1px');return c.toDataURL('image/jpeg',.9)}
 const big=fmt==='post'?124:150,bf=`600 ${big}px ${UI}`;let y=Y-M-(fmt==='post'?0:40);
 T(x,o.link,M,y,`500 34px ${UI}`,'rgba(255,255,255,.9)');y-=74;
 if(d.r){T(x,stars(d.r),M,y,`400 52px ${UI}`);y-=66}
 wrap(x,`by ${h.n}${b?'  ·  with '+b.n:''}`,`500 40px ${UI}`,W-M*2).reverse().forEach(l=>{T(x,l,M,y,`500 40px ${UI}`);y-=52});y-=24;
 wrap(x,f.n,bf,W-M*2,'-7px').reverse().forEach(l=>{T(x,l,M,y,bf,'#fff','left','-7px');y-=big*.92});
 T(x,'What I’m wearing  ·  '+o.date,M,y-6,`500 36px ${UI}`,'rgba(255,255,255,.92)');y-=70;
 if(d.t&&fmt!=='photo'){const fs=fmt==='post'?58:72,font=`400 ${fs}px Newsreader`,top=M+190,max=Math.max(1,Math.floor((y-top)/(fs*1.2)));let ls=wrap(x,'“'+d.t+'”',font,W-M*2);if(ls.length>max){ls=ls.slice(0,max);ls[max-1]=ls[max-1].replace(/.{2}$/,'')+'…”'}ls.forEach((l,j)=>T(x,l,M,top+fs+j*fs*1.2,font))}
 return c.toDataURL('image/jpeg',.9)}
