// The wall of discs, fixed to the page. It is as tall as the document and is kept as a stack of canvases that scroll
// with everything else, so nothing has to catch up. Only the part near the window is worked on.
class Wall{
 constructor(host,cw,cell,o={}){Object.assign(this,{host,cw,ch:cw,cell,R:84,speed:4.4,decay:4,rows:128,...o});this.strips=new Map;this.fn=0}
 // match the document, keeping what is already there when only the height changes
 size(){const d=Math.min(2,devicePixelRatio||1),W=document.documentElement.clientWidth,f=$('footer').getBoundingClientRect(),H=Math.max(innerHeight,Math.ceil(f.bottom+scrollY)),k=[W,d,isDark()].join();if(k===this.k&&H===this.H)return;
  const keep=k===this.k&&this.n;this.d=d;this.W=W;this.H=H;this.c=Math.ceil(W/this.cw);const r=Math.ceil(H/this.ch),n=this.c*r;this.host.style.height=H+'px';
  if(!keep||r>this.r)for(const[key,T,v]of[['a',Uint8Array,0],['b',Uint8Array,0],['w',Float32Array,1],['v',Float32Array,1],['p',Float32Array,1],['m',Float32Array,0],['ex',Float32Array,0],['eo',Float32Array,0],['ec',Uint8Array,0],['fix',Uint32Array,0]]){const z=new T(n);if(v)z.fill(v);if(keep)z.set(this[key].subarray(0,Math.min(n,this[key].length)));this[key]=z}
  if(!keep){this.strips.forEach(s=>s.cv.remove());this.strips.clear();this.k=k;this.tile();this.j0=this.j1=0}
  this.r=r;this.n=n;this.j1=Math.min(this.j1,r)}
 // the resting pattern, also used behind the canvases
 tile(){const{cw,d}=this,t=document.createElement('canvas');t.width=t.height=Math.round(cw*d);const x=t.getContext('2d');x.setTransform(d,0,0,d,0,0);x.fillStyle=col('--board');x.fillRect(0,0,cw,cw);this.cell(x,0,0,cw,cw,0,1,1,0,0,-1,cc());this.pat=t;this.host.style.background=`url(${t.toDataURL()}) 0 0/${cw}px ${cw}px`}
 // which rows matter now; rows that have just come near the window are set at once, without turning, and always drawn again:
 // what was on them when they left, a particle for one, may still be on the canvas
 range(){const M=Math.ceil(260/this.ch),j0=clamp(Math.floor(scrollY/this.ch)-M,0,this.r),j1=clamp(Math.ceil((scrollY+innerHeight)/this.ch)+M,j0,this.r),o0=this.j0,o1=this.j1,moved=j0!==o0||j1!==o1;this.j0=j0;this.j1=j1;this.isNew=moved?j=>j<o0||j>=o1:null;
  const s0=Math.floor(j0/this.rows),s1=Math.floor((j1-1)/this.rows);for(const[k,s]of this.strips)if(k<s0-1||k>s1+1){s.cv.remove();this.strips.delete(k)}
  for(let k=s0;k<=s1;k++)if(!this.strips.has(k)){const cv=document.createElement('canvas'),{d,cw,ch,rows}=this;cv.width=Math.round(this.c*cw*d);cv.height=Math.round(rows*ch*d);cv.style.cssText=`position:absolute;left:0;top:${k*rows*ch}px;width:${this.c*cw}px;height:${rows*ch}px;max-width:none`;const x=cv.getContext('2d');x.fillStyle=x.createPattern(this.pat,'repeat');x.fillRect(0,0,cv.width,cv.height);x.setTransform(d,0,0,d,0,0);this.host.append(cv);this.strips.set(k,{cv,x,fresh:true})}
  return moved}
 set(i,j,k,w=1){if(i<0||j<0||i>=this.c||j>=this.r)return;const q=j*this.c+i;this.b[q]=k;this.v[q]=w}
 draw(dt){const{cw,ch,c,a,b,w,v,p,m,ex,eo,R,rows}=this,C=cc(),I=new Map,bg=col('--board'),mx=ptr.x,my=ptr.y+scrollY,near=mx>-R&&!RM.matches,dec=Math.exp(-dt*this.decay),still=RM.matches;
  for(let j=this.j0;j<this.j1;j++){const s=this.strips.get(Math.floor(j/rows)),x=s.x,Y=(j%rows)*ch,nw=this.isNew?.(j),dy=(j+.5)*ch-my,row=near&&dy<R&&dy>-R;for(let i=0,q=j*c;i<c;i++,q++){let go=s.fresh&&(a[q]||b[q]);
   if(nw){a[q]=b[q];p[q]=1;w[q]=v[q];m[q]=0;go=true}
   else if(still){if(a[q]!==b[q]||p[q]!==1||w[q]!==v[q]||m[q]){a[q]=b[q];p[q]=1;w[q]=v[q];m[q]=0;go=true}}
   else{if(p[q]>=1&&a[q]!==b[q]){p[q]=-hs(q,5)*.4;go=true}
    if(p[q]<1){const o=p[q];p[q]=Math.min(1,o+dt*this.speed);if(o<.5&&p[q]>=.5)a[q]=b[q];go=go||p[q]>0}
    const dw=v[q]-w[q];if(dw>.012||dw<-.012){w[q]+=dw*Math.min(1,dt*8);go=true}}
   if(row||m[q]>.004){const X=(i+.5)*cw-mx,D=X*X+dy*dy,t=row&&D<R*R&&this.fix[q]!==this.fn?(1-Math.sqrt(D)/R)*(.35+.65*ptr.v):0,o=m[q];m[q]=t>o?o+(t-o)*Math.min(1,dt*12):Math.max(t,o*dec);if(m[q]<.004)m[q]=0;if(m[q]!==o)go=true}
   if(ex[q]||eo[q])go=true;if(!go)continue;let K=I.get(s);if(!K)I.set(s,K={z:[],k:new Map});const z=K.z,n=z.length;if(n&&z[n-3]===i*cw-z[n-1]&&z[n-2]===Y)z[n-1]+=cw;else z.push(i*cw,Y,cw);this.put(K.k,i*cw,Y,cw,ch,a[q],Math.max(0,p[q]),w[q],m[q],q,C)}}
  // everything of one color is drawn together, a few hundred discs to a path: far fewer calls, which Safari in particular needs
  I.forEach(({z,k},s)=>{const x=s.x;x.fillStyle=bg;x.beginPath();for(let i=0;i<z.length;i+=3)x.rect(z[i],z[i+1],z[i+2],ch);x.fill();for(const g of[...k.keys()].sort((a,b)=>a-b)){const e=k.get(g),l=e.l;x.fillStyle=e.c;x.globalAlpha=e.o;for(let i=0;i<l.length;){x.beginPath();for(const n=Math.min(l.length,i+1200);i<n;i+=4){const X=l[i],Y=l[i+1],r=l[i+3];const h=l[i+2];if(h===r){x.moveTo(X+r,Y);x.arc(X,Y,r,0,6.2832)}else{x.moveTo(X+h*.7109,Y+h*.7033);x.ellipse(X,Y,h,r,.78,0,6.2832)}}x.fill()}x.globalAlpha=1}})
  this.strips.forEach(s=>s.fresh=false);this.isNew=null}}
