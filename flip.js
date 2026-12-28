// The wall: one fixed canvas behind the whole site, made of parts that turn over. A new picture only sets targets;
// every part gets there by flipping, so scrolling, navigation, the model and the pointer all show up as motion.
const CI=['','blue','green','orange','purple','gray','lit','off2'];
let CC=[];const cc=()=>CC.length?CC:CC=CI.map((k,i)=>i===0?col('--off'):i===6?col('--lit'):i===7?col('--off2'):col('--f'+k));
themeFns.push(()=>{CC=[];pal=null});
const ci=c=>CI.indexOf(c);
const ptr={x:-1e4,y:-1e4,v:0,t:0,down:0};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const d=Math.hypot(e.clientX-ptr.x,e.clientY-ptr.y);ptr.v=Math.min(1,ptr.v*.6+(d<400?d/60:0));ptr.dx=e.clientX-ptr.x;ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{ptr.x=ptr.y=-1e4});
class Board{constructor(cv,cw,ch,cell,o={}){Object.assign(this,{cv,cw,ch,cell,R:110,speed:4.2,...o})}
 size(){const W=this.cv.clientWidth,H=this.cv.clientHeight,d=Math.min(2,devicePixelRatio||1),k=[W,H,d,isDark()].join();if(k===this.k||!W)return this;this.k=k;this.W=W;this.H=H;this.cv.width=W*d;this.cv.height=H*d;this.d=d;this.c=Math.ceil(W/this.cw);this.r=Math.ceil(H/this.ch);const n=this.n=this.c*this.r,F=()=>new Float32Array(n);this.a=new Uint8Array(n);this.b=new Uint8Array(n);this.g=new Uint8Array(n);this.h=new Uint8Array(n);this.w=F().fill(1);this.v=F().fill(1);this.p=F().fill(1);this.m=F();this.dirty=true;return this}
 set(i,j,k,w=1,g=0){if(i<0||j<0||i>=this.c||j>=this.r)return;const q=j*this.c+i;this.b[q]=k;this.v[q]=w;this.h[q]=g}
 // every part turns, starting from one point
 wave(X,Y,v=1500){if(RM.matches||!this.n)return;for(let j=0,q=0;j<this.r;j++)for(let i=0;i<this.c;i++,q++)this.p[q]=-Math.hypot((i+.5)*this.cw-X,(j+.5)*this.ch-Y)/v*this.speed-hs(q,1)*.25-.01}
 draw(dt,mx=-1e4,my=-1e4){const{cw,ch,c,r,a,b,g,h,w,v,p,m,R}=this,x=this.cv.getContext('2d'),all=this.dirty,C=cc();if(!this.n)return;this.dirty=false;x.setTransform(this.d,0,0,this.d,0,0);const bg=this.bg?this.bg():col('--board');if(all){x.fillStyle=bg;x.fillRect(0,0,this.W,this.H)}
  const near=mx>-R&&!RM.matches,dec=Math.exp(-dt*(this.decay||3.2));
  for(let j=0,q=0;j<r;j++)for(let i=0;i<c;i++,q++){let ch0=all;
   if(p[q]>=1&&(a[q]!==b[q]||g[q]!==h[q])){if(RM.matches){a[q]=b[q];g[q]=h[q]}else p[q]=-hs(q,5)*(this.jit??.4);ch0=true}
   if(p[q]<1){const o=p[q];p[q]=Math.min(1,o+dt*this.speed);if(o<.5&&p[q]>=.5){a[q]=b[q];g[q]=h[q]}ch0=ch0||p[q]>0}
   const dw=v[q]-w[q];if(dw>.012||dw<-.012){w[q]=RM.matches?v[q]:w[q]+dw*Math.min(1,dt*8);ch0=true}
   if(near||m[q]>.004){const X=(i+.5)*cw-mx,Y=(j+.5)*ch-my,D=X*X+Y*Y,f=near&&D<R*R?1-Math.sqrt(D)/R:0;const t=(this.fix?.[q]===this.fn?0:f)*(this.hold??1)*(this.still?1:.35+.65*ptr.v),o=m[q];m[q]=t>o?o+(t-o)*Math.min(1,dt*12):Math.max(t,o*dec);if(m[q]<.004)m[q]=0;if(m[q]!==o)ch0=true}
   if(this.ex&&(this.ex[q]||this.eo[q]))ch0=true;
   if(!ch0)continue;x.fillStyle=bg;x.fillRect(i*cw,j*ch,cw,ch);this.cell(x,i*cw,j*ch,cw,ch,a[q],Math.max(0,p[q]),w[q],m[q],g[q],q,C,b[q],h[q],i,j)}}}
// Any vector picture can go on a board: it is sampled once per part (or once per corner, for the quarter tiles).
const lo=document.createElement('canvas');let pal=null;
function pixels(b,paint,cx,cy,sx,sy){lo.width=cx;lo.height=cy;const x=lo.getContext('2d',{willReadFrequently:true});x.setTransform(sx,0,0,sy,0,0);paint(x,b.W,b.H);return x.getImageData(0,0,cx,cy).data}
function nearest(R,G,B){if(!pal)pal=[1,2,3,4,5,6,7,0].map(k=>rgb(k===6?'--lit':k===7?'--off2':k?'--f'+CI[k]:'--board'));let m=1e9,k=0;for(let z=0;z<8;z++){const c=pal[z],e=(z===4?1.9:1)*((c[0]-R)**2+(c[1]-G)**2+(c[2]-B)**2);if(e<m){m=e;k=(z+1)%8}}return k}
function sample(b,paint,ground){const D=pixels(b,paint,b.c*2,b.r*2,2/b.cw,2/b.ch),L4=b.c*8;b.v.fill(1);b.h.fill(0);
 for(let j=0,q=0;j<b.r;j++)for(let i=0;i<b.c;i++,q++){let R=0,G=0,B=0,A=0;for(let s=0;s<4;s++){const o=(j*2+(s>>1))*L4+(i*2+(s&1))*4,a=D[o+3];R+=D[o]*a;G+=D[o+1]*a;B+=D[o+2]*a;A+=a}b.b[q]=A<300?ground?ground(i,j):0:nearest(R/A,G/A,B/A);if(A>=300)b.v[q]=Math.min(1,.15+A/1200)}}
// Corner sampling: which of a tile's four corners are inside the shape picks one of 16 faces, so big curves join up.
function corners(b,paint,ground){const n=b.c+1,D=pixels(b,x=>{x.translate(b.cw/2,b.ch/2);paint(x,b.W,b.H)},n,b.r+1,1/b.cw,1/b.ch);const K=new Uint8Array(n*(b.r+1));for(let q=0;q<K.length;q++)K[q]=D[q*4+3]<120?0:nearest(D[q*4],D[q*4+1],D[q*4+2]);b.v.fill(1);b.h.fill(0);
 for(let j=0,q=0;j<b.r;j++)for(let i=0;i<b.c;i++,q++){const k=[K[j*n+i],K[j*n+i+1],K[(j+1)*n+i+1],K[(j+1)*n+i]],c=k[0]||k[1]||k[2]||k[3];if(!c||c===7){let m=0;if(ground)for(let z=0;z<4;z++)if(ground(i+(z===1||z===2),j+(z>1)))m|=1<<z;b.b[q]=m?7*16+m:0}else{let m=0;for(let z=0;z<4;z++)if(k[z]===c)m|=1<<z;b.b[q]=c*16+m}}}
// the quiet pattern that fills the rest of the wall, different on every page
let gs=0;const ground=(X,Y,t)=>Math.sin(X*.0062+t*.13+gs)+Math.sin(Y*.0081-t*.1+gs*2.1)+Math.sin((X+Y)*.0047+t*.08+gs*3.7)>.62?7:0;

// ---- split-flap lettering. Each letter riffles through a few others before it lands.
const RIF='abcdefghijklmnopqrstuvwxyz0123456789 ';const flaps=new Set;
class Flap{constructor(el,o={}){this.el=el;Object.assign(this,{h:52,ratio:.66,rows:0,cols:0,fg:()=>col('--bg'),tile:()=>col('--lit'),steps:5,pit:1.1,rad:3,...o});this.cv=document.createElement('canvas');this.cv.setAttribute('aria-hidden','true');el.append(this.cv);this.cells=[];flaps.add(this)}
 lay(W){const cw=this.h*this.ratio,max=Math.max(4,Math.floor(W/cw)),L=[];for(const para of this.text.split('\n')){let l='';for(const w of para.split(' ')){if(l&&(l+' '+w).length>max){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l)}return this.cols?L:L}
 say(text,W=this.el.clientWidth){this.text=text;this.W=W;const cw=this.h*this.ratio,L=this.fixed?text.split('\n'):this.lay(W),c=this.cols||Math.max(...L.map(l=>l.length)),r=this.rows||L.length;if(c!==this.c||r!==this.r){this.c=c;this.r=r;const o=this.cells;this.cells=Array.from({length:c*r},(_,q)=>o[q]||{a:' ',b:' ',q:[],p:1});const d=Math.min(2,devicePixelRatio||1);this.cv.width=c*cw*d;this.cv.height=r*this.h*this.pit*d;this.cv.style.width=c*cw+'px';this.cv.style.height=r*this.h*this.pit+'px';this.d=d}
  for(let j=0;j<r;j++)for(let i=0;i<c;i++){const ch=[...(L[j]||'')][i]||' ',C=this.cells[j*c+i];C.t=ch;C.off=!this.fixed&&ch===' ';if(RM.matches){C.a=C.b=ch;C.p=1;C.q=[]}else if(ch!==(C.q.at(-1)||C.b)||C.p<1){C.q=[];const n=Flap.done||ch===' '&&C.b===' '?0:Math.floor(this.steps*(.5+Math.random()));for(let k=0;k<n;k++)C.q.push(RIF[Math.floor(Math.random()*36)]);C.q.push(ch);C.wait=(i*.022+j*.07)}}this.all=true;setTimeout(()=>Flap.done=1,600)}
 riff(C){if(C.p>=1&&!C.q.length&&C.t!==' '&&!RM.matches){C.q=[RIF[Math.floor(Math.random()*36)],RIF[Math.floor(Math.random()*36)],C.t]}}
 draw(dt){if(!this.c)return;const r0=this.cv.getBoundingClientRect();if(r0.bottom<0||r0.top>innerHeight||!r0.width)return;const cw=this.h*this.ratio,H=this.h,x=this.cv.getContext('2d'),mx=ptr.x-r0.left,my=ptr.y-r0.top;if(mx>=0&&my>=0&&mx<this.c*cw&&my<this.r*H*this.pit){}
  const k=isDark();if(k!==this.dk){this.dk=k;this.all=true}x.setTransform(this.d,0,0,this.d,0,0);x.font=`700 ${H*.72}px Archivo,sans-serif`;x.fontStretch='semi-condensed';x.textAlign='center';x.textBaseline='alphabetic';const all=this.all;this.all=false;
  // letters hold still; the pointer only changes how each tile catches the light
  this.cells.forEach((C,q)=>{let go=all;{const X=((q%this.c)+.5)*cw-mx,Y=(Math.floor(q/this.c)+.5)*H*this.pit-my,f=RM.matches?0:Math.max(0,1-Math.hypot(X,Y)/(H*1.7)),o=C.l||0;let l=lerp(o,f*Math.sign(Y||1)*(.45+.55*Math.min(1,Math.abs(Y)/H)),1-Math.exp(-dt*7));if(Math.abs(l)<.004)l=0;if(l!==o){C.l=l;go=true}}if(C.wait>0){C.wait-=dt}else if(C.p>=1&&C.q.length){C.b=C.q.shift();C.p=0}if(C.p<1){C.p=Math.min(1,C.p+dt*(C.q.length?15:8.5));go=true;if(C.p>=1)C.a=C.b}if(go&&C.off&&C.p>=1){x.clearRect((q%this.c)*cw,Math.floor(q/this.c)*H*this.pit,cw,H+1)}else if(go)this.one(x,(q%this.c)*cw,Math.floor(q/this.c)*H*this.pit,cw,H,C,q)})}
 half(x,X,Y,w,H,s,top,f,shade,q){x.save();x.beginPath();x.rect(X,top?Y:Y+H/2,w,H/2);if(f<1){x.translate(0,Y+H/2);x.scale(1,Math.max(.001,f));x.translate(0,-Y-H/2)}x.beginPath();x.roundRect(X+.75,top?Y:Y+H/2+.6,w-1.5,H/2-.6,top?[this.rad,this.rad,0,0]:[0,0,this.rad,this.rad]);x.clip();x.fillStyle=this.tile(q);x.fillRect(X,Y,w,H);x.fillStyle=this.fg(q);if(s!==' ')x.fillText(s,X+w/2,Y+H*.755);if(shade){x.fillStyle=`rgba(0,0,0,${shade})`;x.fillRect(X,Y,w,H)}x.restore()}
 one(x,X,Y,w,H,C,q){x.clearRect(X,Y,w,H+1);x.fillStyle=isDark()?'#8d9196':'#0b0c0d';x.fillRect(X+1.5,Y+H/2-2,w-3,4);const p=C.p,top=p<1?C.b:C.a;this.half(x,X,Y,w,H,top,true,1,0,q);this.half(x,X,Y,w,H,C.a,false,1,.06,q);if(p<1){if(p<.5)this.half(x,X,Y,w,H,C.a,true,1-p*2,p*.5,q);else this.half(x,X,Y,w,H,C.b,false,p*2-1,(1-p)*.5,q)}if(C.l){x.fillStyle=C.l>0===isDark()?`rgba(0,0,0,${Math.abs(C.l)*.22})`:`rgba(255,255,255,${Math.abs(C.l)*.2})`;x.beginPath();x.roundRect(X+.75,Y,w-1.5,H,this.rad);x.fill()}}}

// ---- 5 by 7 lettering for titles written in the wall itself
const G57={};('0 3E5149453E|1 00427F4000|2 7249494946|3 2141494D33|4 1814127F10|5 2745454539|6 3C4A494931|7 4121110907|8 3649494936|9 464949291E|A 7C1211127C|B 7F49494936|C 3E41414122|D 7F4141413E|E 7F49494941|F 7F09090901|G 3E41415173|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F021C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 2649494932|T 03017F0103|U 3F4040403F|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0304780403|Z 6159494D43|a 2054547840|b 7F28444438|c 3844444428|d 384444287F|e 3854545418|f 00087E0902|g 18A4A49C78|h 7F08040478|i 00447D4000|j 2040403D00|k 7F10284400|l 00417F4000|m 7C04780478|n 7C08040478|o 3844444438|p FC18242418|q 18242418FC|r 7C08040408|s 4854545424|t 04043F4424|u 3C4040207C|v 1C2040201C|w 3C4030403C|x 4428102844|y 4C9090907C|z 4464544C44|+ 08083E0808|? 0201590906|, 0080703000|. 0000606000|- 0808080808').split('|').forEach(s=>{let c=s.slice(2).match(/../g).map(h=>parseInt(h,16));while(c.length&&!c[0])c.shift();while(c.length&&!c.at(-1))c.pop();G57[s[0]]=c});
const width57=s=>[...s].reduce((n,c)=>n+(G57[c]?G57[c].length+1:3),0);
function lines57(s,max){const L=[];let l='';for(const w of s.split(' ')){if(l&&width57(l+' '+w)>max){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);return L}
function write57(b,L,i0,j0,k,n=1e9){L.forEach((l,y)=>{let i=i0;for(const c of l){const g=G57[c];if(!g){i+=3;continue}g.forEach((v,z)=>{for(let y2=0;y2<8;y2++)if(v>>y2&1&&--n>0){b.set(i+z,j0+y*9+y2,k);const q=(j0+y*9+y2)*b.c+i+z;if(b.fix&&i+z<b.c&&q>=0)b.fix[q]=b.fn}});i+=g.length+1}})}
