// One specialized animation per project. Each draws in plain shapes; the concept supplies P: colours, text and texture.
// p runs from 0 to 1 as the transformer writes its answer. ok falls when the answer is no longer supported.
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const seg=(x,a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
const disc=(x,X,Y,r)=>{x.beginPath();x.arc(X,Y,Math.max(0,r),0,7);x.fill()};
const N=256,noise=(()=>{const R=rng(5),a=new Float32Array(N*N);for(let o=0,f=8,g=.5;o<4;o++,f*=2,g*=.52){const G=Array.from({length:f*f},R);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0,s=u-i,t=v-j,S=s*s*(3-2*s),T=t*t*(3-2*t),q=(p,r)=>G[(r%f)*f+p%f];a[y*N+x]+=g*(lerp(lerp(q(i,j),q(i+1,j),S),lerp(q(i,j+1),q(i+1,j+1),S),T)-.5)}}return a})();
const DYE={blue:[[30,72,200],[80,120,255]],green:[[24,120,70],[70,235,150]],orange:[[232,96,20],[255,140,50]],purple:[[112,44,170],[190,110,255]],gray:[[64,68,76],[150,155,170]]};
// Pigment on wet paper: day multiplies dye into the sheet, night adds fluorescence. Returns a small canvas to scale up.
function pigment(cv,w,h,spots,front,bg){w=Math.max(2,w|0);h=Math.max(2,h|0);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;cv._=null}
 const x=cv.getContext('2d'),im=cv._||(cv._=x.createImageData(w,h)),n=w*h,dk=isDark(),[pr,pg,pb]=bg;const k3=['R','G','B'].map(k=>cv[k]&&cv[k].length===n?cv[k]:cv[k]=new Float32Array(n)),[R,G,B]=k3,z=dk?0:1;k3.forEach(a=>a.fill(z));
 for(const s of spots){if(s.a<.015)continue;const X=s.x*w,Y=s.y*h,sx=s.sx*w,su=s.up*h,sd=s.dn*h,c=s.rgb||DYE[s.c][dk?1:0],cr=1-c[0]/255,cg=1-c[1]/255,cb=1-c[2]/255,k=1.75,x0=Math.max(0,X-sx*k|0),x1=Math.min(w,X+sx*k|0),y0=Math.max(0,Y-su*k|0),y1=Math.min(h,Y+sd*k|0),of=(s.s||0)*37|0;
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const nn=noise[((j+of)%N)*N+(i+of*3)%N],n2=noise[((j*3+of)%N)*N+(i*3)%N],dx=(i-X)/sx,dy=j<Y?(j-Y)/su:(j-Y)/sd,q=dx*dx+dy*dy+nn*.95*(.5+Math.min(1,Math.abs(dx)+Math.abs(dy))*.9)+n2*.16;if(q>1.9)continue;
   const e=1/(1+Math.exp((q-.82)*7.5)),ring=Math.exp(-(((q-.62)/.2)**2))*.2,a=Math.min(1,s.a*(e*(.8+n2*.5)+ring*e)),p=j*w+i;if(dk){R[p]+=a*c[0];G[p]+=a*c[1];B[p]+=a*c[2]}else{R[p]*=1-a*cr;G[p]*=1-a*cg;B[p]*=1-a*cb}}}
 const d=im.data,fy=front*h;for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++,p++){let wet=1;if(front){const f=fy+noise[(i*2%N)+N*7]*24-j;if(f<0){const u=Math.max(0,1+f/(h*.62));wet=dk?1+.3*u:1-.034*u}if(Math.abs(f)<.9)wet=dk?1.8:.88}const g=1+noise[((j*5)%N)*N+(i*5)%N]*.02,o=p*4;
  if(dk){d[o]=pr*wet*g+R[p]*.92;d[o+1]=pg*wet*g+G[p]*.92;d[o+2]=pb*wet*g+B[p]*.92}else{d[o]=pr*wet*g*R[p];d[o+1]=pg*wet*g*G[p];d[o+2]=pb*wet*g*B[p]}d[o+3]=255}
 x.putImageData(im,0,0);return cv}
const plate=document.createElement('canvas');let plateT=0,plateK='';

const SCENES=[
 // Reaction: two molecules meet, three bonds break and three form, while a marker crosses the barrier.
 (x,W,H,p,t,P,ok)=>{const s=smooth(ok?p*1.08:Math.min(p,.46)),h=H*.6,u=Math.min(W*.145,h*.3),cx=W*.5,cy=h*.54,jig=(i,k)=>Math.sin(t*(5+i*.7)+i*2.1+k)*u*.035;
  const R=[[-1.02,-1.12],[-1.5,-.42],[-1.5,.42],[-1.02,1.12],[1.42,.46],[1.42,-.46]],F=[[0,-1],[-.87,-.5],[-.87,.5],[0,1],[.87,.5],[.87,-.5]],a=R.map((r,i)=>[cx+u*lerp(r[0],F[i][0],s)+jig(i,0),cy+u*lerp(r[1],F[i][1],s)+jig(i,2)]);
  const bd=[[0,1,2,1],[1,2,1,2],[2,3,2,1],[3,4,0,1],[4,5,2,1],[5,0,0,1]];x.lineCap='round';
  for(const[i,j,b0,b1]of bd){const b=lerp(b0,b1,s),[ax,ay]=a[i],[bx,by]=a[j],l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l,lw=u*.13,changing=b0!==b1;
   if(b<.98){x.globalAlpha=b*.95;x.setLineDash(b<.9?[lw*.2,lw*1.9]:[]);x.strokeStyle=P.c('orange');x.lineWidth=lw;if(b>.03)seg(x,ax,ay,bx,by);x.setLineDash([]);x.globalAlpha=1}
   else{const e=clamp(b-1,0,1),o=e*lw*1.05;x.strokeStyle=changing&&s>.03&&s<.99?P.c('orange'):P.ink;x.lineWidth=lw;seg(x,ax+nx*o,ay+ny*o,bx+nx*o,by+ny*o);if(e>.04){x.globalAlpha=e;seg(x,ax-nx*o,ay-ny*o,bx-nx*o,by-ny*o);x.globalAlpha=1}}}
  a.forEach(([X,Y],i)=>{x.fillStyle=P.c(i<4?'blue':'green');disc(x,X,Y,u*.235);P.text('C'+(i+1),X,Y,u*.24,'center',700,P.on)});
  // energy along the path, with the slower route the model turned down
  const E=q=>q<.5?27*Math.sin(q*Math.PI)**1.6:lerp(27,-40,smooth((q-.5)*2)),E2=q=>q<.5?44*Math.sin(q*Math.PI)**1.6:lerp(44,-19,smooth((q-.5)*2)),y0=H*.79,ys=H*.17/45,X=q=>W*(.1+.8*q),path=(f,to)=>{x.beginPath();for(let i=0;i<=60;i++){const q=i/60*to;x.lineTo(X(q),y0-f(q)*ys)}x.stroke()};
  x.lineWidth=3;x.strokeStyle=P.dim;x.setLineDash([2,8]);path(E2,1);x.setLineDash([]);x.globalAlpha=.4;path(E,1);x.globalAlpha=1;x.strokeStyle=P.c('blue');x.lineWidth=6;if(s>.01)path(E,s);x.fillStyle=P.c('orange');disc(x,X(s),y0-E(s)*ys,Math.max(8,u*.17));
  P.text('Two molecules',X(0),y0+20,14,'left',500,P.ink);P.text('27 kcal/mol',X(.5),y0-27*ys+22,14,'center',700,P.ink);P.text('44 kcal/mol, slower route',X(.5)+26,y0-44*ys-4,14,'left',500,P.ink);P.text('Cyclohexene',X(.8),y0+37*ys,14,'right',500,P.ink)},
 // Hybrid: inorganic sheets land one by one, ligands comb in between, and each finished crystal joins the set.
 (x,W,H,p,t,P,ok)=>{const K=4,k=Math.min(K-1,Math.floor(p*K)),f=p>=1?1:p*K-k,M=[['blue',0],['blue',1],['blue',2],['purple',2]],[mc,lg]=M[k],bot=H*.78,n=Math.max(4,Math.round(W/125)),dx=W*.94/n,r=dx*.5,sheet=r*1.05,lig=[r*.95,r*1.35,r*2.05][lg],per=sheet*2+lig*2+4;let y=bot-sheet,row=0;
  x.save();x.beginPath();x.rect(0,0,W,bot+2);x.clip();
  while(y>-per&&row<5){const e=smooth(f*3.2-row*.42),drop=(1-e)*-H*.7,Y=y+drop,g=smooth(f*3.2-row*.42-.5);if(e>0){
    for(let i=0;i<n;i++){const X=W*.03+dx*(i+.5);for(const s of[-1,1]){const w=Math.sin(t*1.6+i*.9+row+s)*.1*(lg===0?1.8:1),bx=X+dx*.5*(s>0?1:0)*.5-dx*.12,by=Y+s*(sheet+3);x.save();x.translate(bx,by);x.rotate(w);x.globalAlpha=g;x.fillStyle=P.c('orange');disc(x,0,s*r*.08,r*.17);x.strokeStyle=P.c('green');x.lineCap='round';x.lineJoin='round';x.lineWidth=Math.max(2.5,r*.13);
      if(lg===0){x.beginPath();for(let q=0;q<5;q++)x.lineTo((q%2?1:-1)*r*.12,s*(r*.2+q*lig*.19*g));x.stroke()}else{const m=lg===1?1:4,st=r*.34;for(let q=0;q<m;q++){const cy=s*(st+q*lig*.235*g),rr=lg===1?r*.24:r*.19;x.beginPath();for(let z=0;z<(lg===1?6:5);z++){const an=z/(lg===1?6:5)*6.283+Math.PI/2*s+(q%2?Math.PI:0);x.lineTo(Math.cos(an)*rr,cy+Math.sin(an)*rr)}x.closePath();x.fillStyle=P.c('green');x.fill()}}x.restore()}}
    for(let i=-1;i<=n;i++){const X=W*.03+dx*(i+.5),tl=Math.sin(i*Math.PI)*0+(i%2?1:-1)*.09;x.save();x.translate(X,Y);x.rotate(tl);x.fillStyle=P.c(mc);x.beginPath();x.moveTo(0,-sheet);x.lineTo(r*1.02,0);x.lineTo(0,sheet);x.lineTo(-r*1.02,0);x.fill();x.fillStyle=P.on;x.globalAlpha=.85;disc(x,0,0,r*.16);x.globalAlpha=1;x.fillStyle=P.c('purple')===P.c(mc)?P.c('blue'):P.c('purple');disc(x,0,-sheet,r*.15);disc(x,0,sheet,r*.15);disc(x,r,0,r*.15);x.restore()}}
   y-=per;row++}x.restore();
  const lab=['BA, lead','PEA, lead','4Tm, lead','4Tm, tin'];for(let i=0;i<K;i++){const got=i<k||p>=1||(i===k&&f>.75),X=W*(.03+.94*(i+.5)/K),w=W*.94/K-8;x.globalAlpha=got?1:.22;x.fillStyle=P.c(M[i][0]);x.fillRect(X-w/2,H*.84,w,7);x.fillStyle=P.c('green');for(let q=0;q<w/9;q++)x.fillRect(X-w/2+q*9+3,H*.84+9,3,3+M[i][1]*3);x.globalAlpha=1;if(got)P.text(lab[i],X,H*.94,Math.min(14.5,W/28),'center',i===k?700:500,P.ink)}},
 // Elucidation: the mixture climbs the paper and separates; the unknown is read atom by atom.
 (x,W,H,p,t,P,ok)=>{const q=1-(1-clamp(P.enc??Q.enc/(L+1),0,1))**1.6,w=W*.46,key=[w|0,H|0,isDark(),Q.a].join(),now=performance.now();
  if(key!==plateK||now-plateT>45){plateK=key;plateT=now;const S=[],B=[['blue',.22,.8],['green',.4,.62],['orange',.63,.95],['purple',.84,.55]];[.27,.73].forEach((lx,i)=>B.forEach(([c,rf,a],j)=>{if(i&&j!==2&&j!==0&&j!==3)return;const pulse=j===2&&!i?1+.06*Math.sin(t*2.4):1;S.push({x:lx+noise[j*99+i*31]*.05,y:.9-rf*.8*q,sx:.15*pulse,up:.025+.045*q,dn:.03+.075*q,a:a*(i?.62:1)*(.7+.3*q),c,s:i*5+j+1})}));pigment(plate,w/2.6,H/2.6,S,.9-.84*q,P.paper||rgb('--bg'))}
  x.imageSmoothingEnabled=true;x.drawImage(plate,0,0,w,H);x.strokeStyle=P.dim;x.lineWidth=1.5;seg(x,0,H*.9,w,H*.9);
  const oy=H*(.9-.63*.8*q);if(q>.9){x.strokeStyle=P.ink;x.lineWidth=2.5;x.setLineDash([5,5]);x.beginPath();x.ellipse(w*.27,oy,w*.22,H*.13,0,0,7);x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(w*.49,oy);x.quadraticCurveTo(W*.5,oy,W*.53,H*.4);x.stroke()}
  P.text('Mixture',w*.27,H*.955,14,'center',500,P.ink);P.text('Reference',w*.73,H*.955,14,'center',500,P.ink);
  const u=Math.min(W*.098,H*.19),x0=W*.545,y0=H*.5,at=[[0,.35,'C'],[1,-.2,'C'],[2,.35,'O'],[3,-.2,'C'],[3,-1.35,'O'],[4,.35,'C']],b=[[0,1],[1,2],[2,3],[3,4,2],[3,5]],g=p*6,X=i=>[x0+at[i][0]*u,y0+at[i][1]*u+Math.sin(t*2+i)*1.6];x.lineCap='round';
  for(const[i,j,d]of b){const e=smooth(g-j);if(e<=0)continue;const[ax,ay]=X(i),[bx,by]=X(j);x.strokeStyle=P.ink;x.lineWidth=u*.12;const ex=lerp(ax,bx,e),ey=lerp(ay,by,e);if(d){seg(x,ax-u*.09,ay,ex-u*.09,ey);seg(x,ax+u*.09,ay,ex+u*.09,ey)}else seg(x,ax,ay,ex,ey)}
  at.forEach((a,i)=>{const e=smooth(g-i+.15);if(e<=0)return;const bad=Q.a===2&&Q.conf[i]<=.5;x.fillStyle=bad?P.dim:P.c(a[2]==='O'?'orange':'blue');disc(x,...X(i),u*.26*e);P.text(bad?'?':a[2],...X(i),u*.27,'center',700,P.on)});
  const note=['Triplet at 1.26','Quartet at 4.12','C–O stretch, 1241','Mass 43 fragment','C=O stretch, 1743','Singlet at 2.04'];if(g>0){const i=P.enc===undefined&&Q.focus>=0?Q.focus:Math.min(5,Math.floor(g));P.text(p>=1&&ok&&(P.enc!==undefined||Q.focus<0)?'Ethyl acetate':note[i],W*.75,H*.76,Math.min(18,W/26),'center',700,P.ink);P.text(p>=1&&ok&&(P.enc!==undefined||Q.focus<0)?'All eight peaks accounted for':'gives atom '+(i+1),W*.75,H*.83,14,'center',500,P.ink)}},
 // Imputation: a table with holes. Neighbouring rows and columns vote, and each hole fills.
 (x,W,H,p,t,P,ok)=>{const C=['Boils','Density','log P','Dipole','Solv.','Index'],Rw=[['Methanol',65,.79,-.77,1.70,-5.1,1.33],['Ethanol',78,.79,-.31,1.69,-5.0,1.36],['Acetone',56,.78,-.24,2.88,-3.8,1.36],['Acetonitrile',82,.79,-.34,3.92,-3.9,1.34],['Benzene',80,.88,2.13,0,-.9,1.50],['Toluene',111,.87,2.73,.36,-.9,1.50]],hole={'0-4':.3,'1-2':.55,'3-1':.2,'4-3':.7,'5-5':.45,'3-5':.85,'0-0':.62,'4-4':.9,'2-3':1/3,'2-4':2/3,'2-5':1},lw=Math.min(96,W*.2),top=30,cw=(W-lw)/6,ch=(H-top)/6,cc=['blue','green','orange','purple','blue','green'];
  const mn=C.map((_,j)=>Math.min(...Rw.map(r=>r[j+1]))),mx=C.map((_,j)=>Math.max(...Rw.map(r=>r[j+1])));C.forEach((c,j)=>P.text(c,lw+cw*(j+.5),15,Math.min(14.5,cw*.26),'center',600,P.ink));
  Rw.forEach((r,i)=>{P.text(r[0],lw-8,top+ch*(i+.5),Math.min(14.5,W/30),'right',i===2?700:500,P.ink);for(let j=0;j<6;j++){const X=lw+j*cw+2,Y=top+i*ch+2,w=cw-4,h=ch-4,v=r[j+1],z=hole[i+'-'+j],n=.16+.84*(v-mn[j])/(mx[j]-mn[j]),e=z===undefined?1:smooth((p-z)*6+1),mine=i===2&&j>2;
    x.globalAlpha=1;x.fillStyle=P.cell;x.fillRect(X,Y,w,h);
    if(e<1){const a=(1-e);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle=P.dim;x.globalAlpha=a*.8;x.lineWidth=2;const o=(t*10)%12;for(let q=-h;q<w+12;q+=12)seg(x,X+q+o,Y+h,X+q+h+o,Y);x.restore();
     if(e>0){x.globalAlpha=Math.sin(e*3.14)*.8;x.strokeStyle=P.c(cc[j]);x.lineCap='butt';for(let q=0;q<6;q++){if(q!==i){x.lineWidth=ch*.1;x.beginPath();x.moveTo(X+w/2,top+(q+.5)*ch);x.lineTo(X+w/2,Y+h/2);x.stroke()}if(q!==j){x.lineWidth=ch*.1;x.beginPath();x.moveTo(lw+(q+.5)*cw,Y+h/2);x.lineTo(X+w/2,Y+h/2);x.stroke()}}}}
    x.globalAlpha=e;x.fillStyle=P.c(cc[j]);x.fillRect(X,Y+h*(1-n),w,h*n);x.globalAlpha=1;
    if(mine&&e>.5){x.strokeStyle=P.ink;x.lineWidth=3;x.strokeRect(X+1,Y+1,w-2,h-2)}
    if(e>.6){const s=v<0?'−'+Math.abs(v).toFixed(j===4?1:2):j===0?String(v):v.toFixed(j===4?1:2),bad=mine&&Q.a===3&&Q.conf[j-3]<=.5;P.text(bad?'?':s,X+w/2,Y+h*.5,Math.min(14.5,cw*.27),'center',600,n>.55?P.on:P.ink,n>.3&&n<=.55?P.cell:null)}}})}];
// Shared runner: sizes the canvas, clears it and calls the current scene.
function runScene(cv,P,t,i=Q.a,p=Q.p,ok=Q.conf.every(c=>c>.5)){const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!==(W*d|0)||cv.height!==(H*d|0)){cv.width=W*d;cv.height=H*d}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);P.i=i;P.begin?.(x,W,H);x.save();SCENES[i](x,W,H,p,t,P,ok);x.restore();P.end?.(x,W,H);return x}
const textOn=(x,font)=>(s,X,Y,z,al='center',w=500,c,halo)=>{x.save();x.globalAlpha=1;x.globalCompositeOperation='source-over';x.font=`${w} ${z}px ${font}`;x.textAlign=al;x.textBaseline='middle';if(halo){x.lineWidth=4;x.strokeStyle=halo;x.lineJoin='round';x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y);x.restore()};
