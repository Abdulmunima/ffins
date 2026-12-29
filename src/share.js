// Share cards: real images drawn on a canvas, so they work in any app.
import { G, H } from './catalog.js';
export const seed = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return () => (h = h * 16807 % 2147483647) / 2147483647 };
export const stars = n => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
export const FONTS = (async () => { try { await Promise.all(["700 80px 'Inter Tight'", "600 80px 'Inter Tight'", "500 40px 'Inter Tight'", "400 60px Newsreader"].map(x => document.fonts.load(x))) } catch (e) {} })();
const UI = "'Inter Tight',sans-serif";
function T(ctx,s,x,y,font,col='#fff',al='left',ls='0px'){ctx.font=font;ctx.fillStyle=col;ctx.textAlign=al;if('letterSpacing' in ctx)ctx.letterSpacing=ls;ctx.fillText(s,x,y);if('letterSpacing' in ctx)ctx.letterSpacing='0px'}
function wrap(ctx,s,font,max,ls){ctx.font=font;if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';const out=[];let l='';for(const x of s.split(/\s+/)){const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){out.push(l);l=x}else l=t}if(l)out.push(l);if('letterSpacing' in ctx)ctx.letterSpacing='0px';return out}
const fit=(ctx,s,font,max)=>{ctx.font=font;if(ctx.measureText(s).width<=max)return s;while(ctx.measureText(s+'…').width>max&&s.length>1)s=s.slice(0,-1).trimEnd();return s+'…'}
const clip=(ctx,ls,n,font,max)=>ls.length<=n?ls:[...ls.slice(0,n-1),fit(ctx,ls[n-1]+' '+ls.slice(n).join(' '),font,max)];
const page=(W,Y,bg)=>{const c=document.createElement('canvas');c.width=W;c.height=Y;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,W,Y)}return [c,x]};
const box=(x,X,Y,w,h,r,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
/* one rounded tile: someone's own photo, the bottle, or the perfume's name on its colour. it: {n, img, bg, fg, photo} */
function tile(x,it,X,Y,w,h,t,fs,r=26){x.save();x.beginPath();x.roundRect(X,Y,w,h,r);x.clip();x.fillStyle=it.img?t.tile:it.bg;x.fillRect(X,Y,w,h);const put=(im,k)=>x.drawImage(im,X+(w-im.width*k)/2,Y+(h-im.height*k)/2,im.width*k,im.height*k);
 if(it.photo)put(it.photo,Math.max(w/it.photo.width,h/it.photo.height));
 else if(it.img){if(!it.cut)x.globalCompositeOperation='multiply';put(it.img,Math.min(w/it.img.width,h/it.img.height))}
 else{const f=`400 ${fs}px Newsreader`,ws=wrap(x,it.n,f,w-fs*.8).slice(0,4);ws.forEach((s,j)=>T(x,s,X+w/2,Y+h/2+fs*.35+(j-(ws.length-1)/2)*fs*1.1,f,it.fg,'center'))}
 x.restore()}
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
 show.forEach((it,i)=>{const cx=M+(i%cols)*(w+g),cy=y+Math.floor(i/cols)*(h+nm+g);tile(x,it,cx,cy,w,h,t,cols===1?90:cols===2?56:44);
  T(x,fit(x,it.n,`600 30px ${UI}`,w),cx,cy+h+42,`600 30px ${UI}`,t.ink)});
 T(x,o.link,M,foot,`500 34px ${UI}`,t.mute);if(o.total>n)T(x,`+ ${o.total-n} more`,W-M,foot,`600 34px ${UI}`,t.ink,'right');return c.toDataURL('image/jpeg',.92)}
/* a post as a picture, in its owner's colours. fmt: story, post, photo, sticker, guess.
   d: {r: stars, t: words}, a/b: the scents {n, house, img, bg, fg}, o: {handle, when, link, photo, clues} */
export function makeCard(fmt,d,a,b,t,o){
 const W=fmt==='sticker'?900:1080,Y=fmt==='post'?1350:fmt==='sticker'?1000:1920,M=72,tall=Y===1920,name=a.n+(b?' + '+b.n:''),house=b&&b.house!==a.house?a.house+', '+b.house:a.house,rate=d.r?`${String(+d.r)} ★`:'',plain=!b&&!a.img&&!a.photo;   // plain: the tile already says the name

 const pair=(x,X,Y,w,h,fs,r)=>{if(!b||a.photo)return tile(x,a,X,Y,w,h,t,fs,r);const g=16,k=(w-g)/2;tile(x,a,X,Y,k,h,t,fs*.7,r);tile(x,b,X+k+g,Y,k,h,t,fs*.7,r)};
 const width=(x,s,f)=>{if(!s)return 0;x.font=f;return x.measureText(s).width+24};
 /* see-through round the edge, so it sits on any photo */
 if(fmt==='sticker'){const [c,x]=page(W,Y),f=`600 58px ${UI}`,ls=plain?[]:clip(x,wrap(x,name,f,W-160,'-2px'),2,f,W-160),py=Y-40-(ls.length*62+76);
  x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=30;box(x,40,40,W-80,Y-80,48,t.bg);x.shadowColor='transparent';pair(x,64,64,W-128,py-64-24,84,30);
  ls.forEach((s,i)=>T(x,s,80,py+46+i*62,f,t.ink,'left','-2px'));const y=Y-76,rf=`600 34px ${UI}`,sf=`500 32px ${UI}`,right=(rate?rate+'  ':'')+'ffins';
  T(x,right,W-80,y,rf,t.ink,'right');T(x,fit(x,house,sf,W-160-width(x,right,rf)),80,y,sf,t.mute);return c.toDataURL('image/png')}
 /* the whole photo, with a small card of what it is */
 if(fmt==='photo'&&o.photo){const [c,x]=page(W,Y),im=o.photo,s=Math.max(W/im.width,Y/im.height);x.drawImage(im,(W-im.width*s)/2,(Y-im.height*s)/2,im.width*s,im.height*s);
  const g=x.createLinearGradient(0,0,0,420);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,420);T(x,'ffins',M,190,`700 68px ${UI}`,'#fff','left','-4px');T(x,'@'+o.handle,W-M,184,`500 34px ${UI}`,'#fff','right');
  const th=b?300:a.img?190:0,tx=M+28+(th?th+32:16),mw=W-M-36-tx,f=`600 50px ${UI}`,ls=clip(x,wrap(x,name,f,mw,'-1px'),2,f,mw),h=246,y=Y-190-h;box(x,M,y,W-M*2,h,40,t.bg);if(th)pair(x,M+28,y+28,th,190,30,22);
  const sf=`500 32px ${UI}`,top=y+(h-(ls.length*54+(rate?88:42)))/2+44;ls.forEach((s,i)=>T(x,s,tx,top+i*54,f,t.ink,'left','-1px'));const y2=top+ls.length*54-6;T(x,fit(x,house,sf,mw),tx,y2,sf,t.mute);if(rate)T(x,rate,tx,y2+46,`600 34px ${UI}`,t.acc);
  return c.toDataURL('image/jpeg',.92)}
 const [c,x]=page(W,Y,t.bg),top=tall?190:M+52,foot=Y-(tall?190:M),lf=`500 34px ${UI}`;
 T(x,'ffins',M,top,`700 68px ${UI}`,t.ink,'left','-4px');T(x,'@'+o.handle,W-M,top-6,lf,t.mute,'right');
 if(fmt==='guess'){const f=`600 128px ${UI}`;wrap(x,o.when?'What was I wearing?':'What am I wearing?',f,W-M*2,'-6px').forEach((s,i)=>T(x,s,M,top+200+i*126,f,t.ink,'left','-6px'));
  const y=top+396,cf=`500 40px ${UI}`,n=o.clues.length,h=foot-150-y-n*96-70;box(x,M,y,W-M*2,h,26,t.panel);T(x,'?',W/2,y+h/2+130,'400 380px Newsreader',t.acc,'center');
  T(x,'Clues',M,y+h+64,`600 40px ${UI}`,t.ink);o.clues.forEach((s,i)=>{const cy=y+h+100+i*96;x.font=cf;const w=x.measureText(s).width+64;box(x,M,cy,w,80,40,t.panel);T(x,s,M+32,cy+54,cf,t.ink)});
  T(x,'Tap the link to guess',M,foot-48,`600 40px ${UI}`,t.ink);T(x,o.link,M,foot,lf,t.mute);return c.toDataURL('image/jpeg',.92)}
 /* words first, from the bottom up; the bottle gets all the room that's left */
 const long=wrap(x,name,`600 100px ${UI}`,W-M*2,'-5px').length>2,ns=long?72:100,nf=`600 ${ns}px ${UI}`,nl=plain?[]:clip(x,wrap(x,name,nf,W-M*2,long?'-3px':'-5px'),3,nf,W-M*2),qs=tall?56:48,qf=`400 ${qs}px Newsreader`,ql=d.t?clip(x,wrap(x,d.t,qf,W-M*2),tall?5:3,qf,W-M*2):[];
 let y=foot;T(x,o.link,M,y,lf,t.mute);y-=34+(tall?54:40);
 ql.slice().reverse().forEach(s=>{T(x,s,M,y,qf,t.ink);y-=qs*1.24});if(ql.length)y-=26;
 const rf=`600 44px ${UI}`,hf=`500 38px ${UI}`;if(rate)T(x,rate,W-M,y,rf,t.ink,'right');T(x,fit(x,house,hf,W-M*2-width(x,rate,rf)),M,y,hf,t.mute);y-=62;
 nl.slice().reverse().forEach(s=>{T(x,s,M,y,nf,t.ink,'left',long?'-3px':'-5px');y-=ns});T(x,o.when?'What I wore · '+o.when:'What I’m wearing',M,y,`500 36px ${UI}`,t.acc);y-=36+(tall?40:30);
 const ty=top+(tall?64:44);pair(x,M,ty,W-M*2,y-ty,120,32);return c.toDataURL('image/jpeg',.92)}
