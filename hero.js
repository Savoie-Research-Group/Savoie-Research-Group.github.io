// The landing page pictures: one structure for each area the group works in, drawn into the wall of discs.
// A press starts a small chain reaction of turning discs at the pointer, and on the landing page the pictures change with it.
{
const GAP=.55; // clear space kept around each part, in discs, so that overlapping parts stay readable
const TAU=Math.PI*2,zig=(n,f)=>[...Array(n)].map((_,i)=>f(i));
const B=1,G=2,O=3,P=4,Y=5,K=6; // blue, green, orange, purple, gray, ink
const A=(p,r,k,o)=>({t:'a',p,r,k,...o}),L=(p,q,w,k,o)=>({t:'b',p,q,w,k,o:1,...o});

const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>unit(a.map((v,i)=>lerp(v,b[i],k)));
// Hydrogen directions follow from the neighbors: flat with 120 degree angles on a double bond, tetrahedral once the new bond is made.
const planar=(u,s)=>[-.5*u[0]-s*.866*u[1],-.5*u[1]+s*.866*u[0],-.5*u[2]],tetra=(u,v,s)=>{const b=unit(add(u,v)).map(q=>-q),n=unit(cross(u,v)),p=cross(n,b);return unit(add(add(b.map(q=>q*.62),p,s*.6),n,s*.5))};
// Butadiene meets ethylene. s runs from apart (0) to cyclohexene (1), and the double bonds move as it does.
const reaction=t=>{const c=(t*.11)%1;return react(c<.3?0:c<.52?smooth((c-.3)/.22):c<.86?1:1-smooth((c-.86)/.14),t)};
function react(s,t){const R=1.5,D=zig(6,i=>{const a=(i*60+30)*Math.PI/180;return[R*Math.cos(a)-1.05,R*Math.sin(a),0]});
 // corners 0 and 5 are the ethylene carbons, arriving from the side and slightly below the plane of the diene, 1 to 4
 for(const i of[0,5]){D[i][0]+=(1-s)*1.8;D[i][2]=lerp(-1.1,-.5,s)}
 const a=D.map((p,i)=>A(p,.44,i===0||i===5?B:K)),h=(i,d)=>{const q=add(D[i],d,1.12);a.push(L(D[i],q,.19,Y),A(q,.25,Y))},dir=(i,j)=>unit(sub(D[j],D[i]));
 // the terminal carbon i, bonded to j, gains the bond to m
 for(const[i,j,m]of[[1,2,0],[4,3,5],[0,5,1],[5,0,4]]){const u=dir(i,j),v=dir(i,m);const d=planar(u,1),e=planar(u,-1),p=tetra(u,v,1),q=tetra(u,v,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],w=dot(d,p)+dot(e,q)>dot(d,q)+dot(e,p);h(i,mix(d,w?p:q,s));h(i,mix(e,w?q:p,s))}
 for(const[i,j,k]of[[2,1,3],[3,2,4]])h(i,unit(add(dir(i,j),dir(i,k))).map(q=>-q));
 a.push(L(D[1],D[2],.3,K,{o:2-s}),L(D[3],D[4],.3,K,{o:2-s}),L(D[2],D[3],.3,K,{o:1+s}),L(D[0],D[5],.3,B,{o:2-s}));
 for(const[i,j]of[[0,1],[4,5]])a.push(s>.97?L(D[i],D[j],.3,B):L(D[i],D[j],.2+.1*s,B,{dash:3,f:s}));return a}

// Parts of a picture that can be exchanged for another kind. They change on a press, and now and then by themselves until someone presses.
const swaps={},turn=(id,n)=>{const s=swaps[id]=swaps[id]||{i:0,was:0,t:-99,at:wt,seen:wt,n};if(wt-s.seen>1)s.at=wt;s.seen=wt;return s},
 change=s=>{s.was=s.i;s.i=(s.i+1)%s.n;s.t=s.at=wt},
 // one place among many: the old part leaves (g grows to 1), then the new one arrives; w is how long this place waits
 trade=(s,w,d=.55)=>{const f=RM.matches?9:(wt-s.t-w)/d;return f<=0?[s.was,0]:f<1?[s.was,smooth(f)]:[s.i,1-smooth(clamp(f-1.05,0,1))]};
// A lithium ion and the four places around it. The whole shell turns, and it moves between three states: solvent alone,
// one anion in contact, and two. Only the places that differ change hands.
const EC=0,DMC=1,PF=2,PART=[['Ethylene carbonate','a solvent'],['Dimethyl carbonate','a solvent'],['Hexafluorophosphate, PF₆⁻','the anion']],
 SHELL=[[EC,EC,EC,EC],[PF,EC,DMC,EC],[PF,DMC,EC,PF]],STATE=['Four solvent molecules surround the lithium ion and keep the anion out','One anion takes the place of a solvent molecule, a contact ion pair','Two anions and two solvent molecules share the lithium ion'];
function solvent(a,k,W,g,tip){const q=1-g,at=(r,s,z,c)=>{const p=W(r,s);a.push(A(p,z*q,c,tip));return p},b=(p,r,w,o)=>a.push(L(p,r,w*q,K,o));if(q<.04)return;const o=at(1.95,0,.52,O);
 const c=at(3.15,0,.47,K),x=at(3.95,1.12,.52,O),y=at(3.95,-1.12,.52,O);b(o,c,.25,{o:2});b(c,x,.29);b(c,y,.29);if(k){b(x,at(4.65,1.98,.47,K),.29);b(y,at(4.65,-1.98,.47,K),.29)}else{const u=at(5.3,.78,.47,K),v=at(5.3,-.78,.47,K);b(x,u,.29);b(y,v,.29);b(u,v,.29)}
 if(g<.3)a.push(L([0,0,0],o,.13,G,{dash:3}))}
// octahedral, with one fluorine on the lithium
function anion(a,W,g,tip){const q=1-g,b=1.31;if(q<.04)return;const at=(p,r,c,e)=>{const v=W(...p);a.push(A(v,r*q,c,{...tip,...e}));return v},m=at([1.95+b,0,0],.86,P,{minus:1});let f;for(const d of [[-b,0,0],[b,0,0],[0,b,0],[0,-b,0],[0,0,b],[0,0,-b]]){const p=at([1.95+b+d[0],d[1],d[2]],.5,Y);f=f||p;a.push(L(m,p,.24*q,K))}if(g<.3)a.push(L([0,0,0],f,.13,G,{dash:3}))}
function electrolyte(t){const S=turn('shell',3),a=[A([0,0,0],.95,G,{plus:1,tip:'<b>Lithium ion</b>, Li⁺'})];if(!RM.matches&&(!S.set||SV==='home')&&wt-S.at>4.6)change(S);
 // the corners of a tetrahedron, two up and two down, so the lithium stays in view as it all turns
 [[1,1,0],[-1,1,0],[0,-1,1],[0,-1,-1]].forEach((d,m)=>{let[k,g]=trade(S,m*.28,.75);k=SHELL[k][m];if(SHELL[S.was][m]===SHELL[S.i][m])g=0;const e=.6155*d[1],h=Math.hypot(d[0],d[2]),u=[d[0]/h*Math.cos(e),Math.sin(e),d[2]/h*Math.cos(e)],v=[-d[0]/h*Math.sin(e),Math.cos(e),-d[2]/h*Math.sin(e)],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],
  
  // a solvent molecule keeps its flat side roughly toward the reader as the shell turns
  o=.3+.32*t,f=[-Math.sin(o),0,Math.cos(o)],l=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],w=k===PF?t*.5+m*.8:Math.atan2(dt(l,n),dt(l,v))+.42*Math.sin(t*.37+m*1.7),b=.1*Math.sin(t*.9+m*1.9)+g*1.1,c=Math.cos(w),z=Math.sin(w),W=(x,y,q=0)=>u.map((f,i)=>f*(x+b)+v[i]*(y*c-q*z)+n[i]*(y*z+q*c)),tip={tip:`<b>${PART[k][0]}</b>, ${PART[k][1]}`};
  k===PF?anion(a,W,g,tip):solvent(a,k,W,g,tip)});return a}

// A layered perovskite: whole corner-sharing lead iodide octahedra, with organic ammonium cations above, between and below.
const OV=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function perovskite(t){const a=[],SY=[-2.72,2.72];for(const y of SY)a.push(...perovskite.layer(y,P));
 for(const y of SY)for(const s of[-1,1])for(let i=0;i<4;i++){const w=.07*Math.sin(t*1.1+i*1.7+y+s),x=i*2-3,pt=zig(5,k=>[x+(k%2?.2:-.2)*s+w*k,y+s*(1.02+k*.33),0]);pt.forEach((p,k)=>{a.push(A(p,k?.2:.36,O));if(k)a.push(L(pt[k-1],p,.24,O))})}return a}
perovskite.layer=(y,col,n=5)=>{const a=[],seen=new Set;for(let i=0;i<n;i++){const c=[i*2-n+1,y,0];for(const x of[0,1])for(const v of[2,3])for(const z of[4,5])a.push({t:'f',c,k:col,p:[OV[x],OV[v],OV[z]].map(v=>v.map((q,k)=>q*.97+c[k]))});for(const v of OV){const p=v.map((q,k)=>q+c[k]),s=p.join();if(!seen.has(s)){seen.add(s);a.push(A(p,.18,K))}}}return a};

// One long chain in a loop. Where it opens, repeat units come off as monomers, and further round they join it again.
const mkChain=f=>{const n=900,p=zig(n+1,i=>f(i/n*TAU)),s=[0];for(let i=1;i<=n;i++)s.push(s[i-1]+Math.hypot(...p[i].map((v,k)=>v-p[i-1][k])));const lo=[0,1,2].map(k=>Math.min(...p.map(v=>v[k]))),hi=[0,1,2].map(k=>Math.max(...p.map(v=>v[k])));p.forEach(v=>{for(let k=0;k<3;k++)v[k]-=(lo[k]+hi[k])/2});let j=0;const T=zig(401,i=>{const g=s[n]*i/400;while(j<n-1&&s[j+1]<g)j++;const w=(g-s[j])/(s[j+1]-s[j]||1);return p[j].map((v,k)=>lerp(v,p[j+1][k],w))});return{len:s[n],w:hi[0]-lo[0]+3.8,h:hi[1]-lo[1]+2.4,at:u=>{u=((u%1)+1)%1*400;const i=Math.min(399,u|0);return T[i].map((v,k)=>lerp(v,T[i+1][k],u-i))}}};
const CH=mkChain(a=>[5.5*Math.cos(a)+1.75*Math.cos(3*a+.5),3.7*Math.sin(a)+2.05*Math.sin(4*a+.4),1.7*Math.sin(5*a+.8)]),CW2=mkChain(a=>[11.5*Math.cos(a)+.9*Math.cos(5*a),1.25*Math.sin(a)+1.55*Math.sin(6*a+.5),1.5*Math.sin(5*a+.8)]);
const polymer=t=>chainOf(t,CH);
function chainOf(t,CH){const n=Math.round(CH.len/.98),a=[],U=zig(n,i=>{const u=(((i+t*.42)/n)%1+1)%1,d=CH.at(u),e=CH.at(u+.004),tx=e[0]-d[0],ty=e[1]-d[1],l=Math.hypot(tx,ty)||1,free=smooth((u-.77)/.035)*(1-smooth((u-.965)/.03)),id=i,s=id%2?1:-1,out=free*(.5+1.5*hs(id,4))*(hs(id,2)>.5?1:-1),sp=1+0*free;return{u,free,s,x:[d[0]-ty/l*out+.16*free*Math.sin(t+id),d[1]+tx/l*out+.16*free*Math.cos(t*1.2+id),d[2]],nx:-ty/l,ny:tx/l,sp}});
 U.forEach((q,i)=>{const m=U[(i+1)%n];const kc=q.free>.35?G:O;a.push(A(q.x,.43,kc));const g=q.s*.74,h=[q.x[0]+q.nx*g,q.x[1]+q.ny*g,q.x[2]+.1];a.push(L(q.x,h,.17,K),A(h,.22,K));if(q.free<.25&&m.free<.25)a.push(L(q.x,m.x,.36,O))});return a}

// Stacked oligothiophenes with an acceptor (F4TCNQ) between them. The charge it leaves behind hops along the chains.
const semiconductor=t=>stack(t,4,[-1,0,1],[[-2.5,-3.25],[2.5,3.25]]);
function stack(t,NR,LY,DP){const a=[],H=6.5;LY.forEach((l,li)=>{const y=l*H,q=((t*.55+li*1.7)%(NR*2-2)),hop=q<NR-1?q:NR*2-2-q;let prev=null;for(let k=0;k<NR;k++){const f=(k+li)%2?-1:1,cx=(k-(NR-1)/2)*3.92+(li-1)*.5,p=zig(5,i=>{const w=f*Math.PI/2+i/5*TAU;return[cx+1.2*Math.cos(w),y,1.2*Math.sin(w)]});
   p.forEach((v,i)=>a.push(A(v,i?.31:.5,i?K:B)));for(let i=0;i<5;i++)a.push(L(p[i],p[(i+1)%5],.23,K));const g=Math.max(0,1-Math.abs(hop-k)*1.1);if(g>.2)a.push(A([cx,y,0],.62*g,B));
   const lf=f>0?p[1]:p[4],rt=f>0?p[4]:p[1];if(prev)a.push(L(prev,lf,.23,K));prev=rt}});
 for(const[x,y]of DP){const j=[x,y+.12*Math.sin(t*.9+x),0],W=(X,Z)=>[j[0]+X,j[1],Z],r=zig(6,i=>W(1.42*Math.cos(i*TAU/6),1.42*Math.sin(i*TAU/6)));r.forEach((v,i)=>{a.push(A(v,.3,O),L(v,r[(i+1)%6],.23,O));if(i%3){const F=W(2.72*Math.cos(i*TAU/6),2.72*Math.sin(i*TAU/6));a.push(L(v,F,.17,O),A(F,.36,O))}});
  for(const s of[-1,1]){const c=W(s*2.78,0);a.push(A(c,.27,O),L(r[s>0?0:3],c,.23,O,{o:2}));for(const z of[-1,1]){const n=W(s*4.02,z*2.15);a.push(L(c,n,.19,O),A(n,.34,O))}}}return a}

const shift=(a,x,y=0)=>a.map(s=>{const m=v=>[v[0]+x,v[1]+y,v[2]];return s.t==='a'?{...s,p:m(s.p)}:s.t==='b'?{...s,p:m(s.p),q:m(s.q)}:{...s,c:m(s.c),p:s.p.map(m)}});
const arrow=x=>[L([x-.75,0,0],[x+.75,0,0],.15,K),L([x+.75,0,0],[x+.32,.38,0],.15,K),L([x+.75,0,0],[x+.32,-.38,0],.15,K)];
const reactionW=t=>[...shift(react(0,t),-8.6),...arrow(-3.9),...shift(react(.5+.16*Math.sin(t*.9),t),.2),...arrow(4.3),...shift(react(1,t),8.9)];
function perovskiteW(t){const a=perovskite.layer(0,P,10);for(const s of[-1,1])for(let i=0;i<9;i++){const w=.07*Math.sin(t*1.1+i*1.7+s),x=i*2-8,pt=zig(6,k=>[x+(k%2?.2:-.2)*s+w*k,s*(1.02+k*.33),0]);pt.forEach((p,k)=>{a.push(A(p,k?.2:.36,O));if(k)a.push(L(pt[k-1],p,.24,O))})}return a}
// from this width up the home page has its two columns
const TWO=960;
const STRUCT=[
 {n:'Reaction discovery',d:'New bonds form as a diene meets an alkene',c:B,wide:{f:reactionW,w:23.6,h:6.1,yaw:-.12,am:.06},f:reaction,w:7.5,h:6.1,yaw:-.2,am:.13,tilt:.14},
 {n:'Perovskites',d:'Lead iodide layers with organic cations between them',c:P,wide:{f:perovskiteW,w:20.8,h:7.1,yaw:.2,am:.05,tilt:.2},f:perovskite,w:11.6,h:10.9,yaw:.42,am:.12,tilt:.24},
 {n:'Advanced plastics',d:'Designing polymers with controlled depolymerization, as in circular plastics',c:O,wide:{f:t=>chainOf(t,CW2),w:CW2.w,h:CW2.h-.6,am:.05},f:polymer,w:CH.w,h:CH.h,yaw:0,am:.14,tilt:.1},
 {n:'Battery electrolytes',get d(){return`${STATE[turn('shell',3).i]}. Click to change the shell`},c:G,f:electrolyte,w:10,h:8.4,yaw:.3,am:0,tilt:.2,spin:.32,tap(){const s=turn('shell',3);s.set=1;change(s)}},
 {n:'Organic semiconductors',d:'Dopants between stacked thiophene chains',c:B,wide:{f:t=>stack(t,7,[-.5,.5],[[-8.4,0],[0,0],[8.4,0]]),w:28.6,h:8.3,am:.04},f:semiconductor,w:17,h:14,yaw:0,am:.12,tilt:.62}];

// Colors go through the sampler as codes, so a part always comes out in exactly its own color.
const CODE=[null,[0,0,255],[0,255,0],[255,128,0],[255,0,255],[128,128,128],[0,0,0]],css=CODE.map(c=>c&&`rgb(${c})`);
const cut=(x,f)=>{x.globalCompositeOperation='destination-out';x.globalAlpha=1;f();x.globalCompositeOperation='source-over'};
// The outer edges of each picture, left, right, top and bottom, over its whole movement. With them a picture fills the height
// it is given. When its place gets narrower it keeps that size and runs past the sides, up to a point, and only then shrinks.
const FIT={'Advanced plastics':[-8.1,9.4,-6.4,6.4],'Reaction discovery':[-3.55,3.45,-2.72,2.83],'Battery electrolytes':[-5.1,5.1,-4.55,4.6],Perovskites:[-4.95,4.91,-5.1,5.07],'Organic semiconductors':[-7.82,7.82,-6.46,6.46],
  'Reaction prediction':[-6.4,6.4,-4.4,4.3],'Structure elucidation':[-6.45,6.45,-3.5,4],'Chemical imputation':[-4.8,4.8,-3.7,3.7],'Cyclic peptides':[-7.9,7.9,-6,6.2],'Agentic planning':[-6.1,6.25,-5,5],'Ligand patterns':[-5,5,-3.4,2.3],'Pocket Chess':[-5.7,5.7,-3.4,2.3],'Glucose binder':[-8.2,8.2,-6.2,6.6],'Force Field Finder':[-6,6.1,-4.6,4.2],'Process design':[-8.9,8.5,-4.6,6.1],Unmixing:[-7,7,-4.6,4.6],'Network weights':[-7.7,7.7,-4.45,4.45],ReactBench:[-6.4,6.4,-3.5,3.4],'Reaction energies':[-7.8,7.8,-4.7,6],'Graph attention':[-4.3,4.3,-4.2,4.2],
  YARP:[-5.75,5.45,-2.75,1.85],EGAT:[-4.35,4.7,-4.5,4.1],RGD1:[-7.8,7.8,-4.7,6],'∆2':[-6.65,6.6,-4.5,3.75]},
 // the same for the wide versions, which narrow pages use as a low band: the repeating ones run off both sides of the page
 FITW={'Ligand patterns':[-10.9,10.9,-2.5,1.4],'Reaction discovery':[-11.4,11,-2.83,2.78],'Organic semiconductors':[-13.7,13.2,-3.81,3.75],Perovskites:[-10,10,-2.8,2.8],'Cyclic peptides':[-10.4,10.9,-5.1,5.1],'Graph attention':[-10.8,10.8,-4.1,4.05],'Reaction energies':[-12.35,12.35,-5.5,4.9],'The group':[-12,12,-3.75,3.75],'By year':[-10,10,-1.9,2.1]},
 // the hybrid is as tall as its ligands, so its scale follows them as they are swapped
 tall=()=>{const s=turn('ligand',3),H=[3.74,3.98,4.62],h=lerp(H[s.was],H[s.i],RM.matches?1:smooth(clamp((wt-s.t-.3)/1.5,0,1)));return[-5.05,5.05,-h,h+.1]},
 // On the Blog page a picture is drawn wider when its place is wider than it is: its parts keep their size and move apart, or, with
 // `own`, there are more of them. This says by how much.
 SIDE={ReactBench:.88,'Process design':.86,Unmixing:.91,'Pocket Chess':.93,'Glucose binder':.92,'Network weights':.95,YARP:.79,EGAT:.97},
 edges=S=>{const e=FIT[S.n]||[-S.w/2,S.w/2,-S.h/2,S.h/2],k=SIDE[S.n]||1;return[e[0]*k,e[1]*k,e[2],e[3]]},
 widen=(S,r)=>{const e=edges(S);return clamp(r.width/r.height*(e[3]-e[2])/(e[1]-e[0]),1,1.8)},
 fit=(S,r)=>{let e=S.f===hybrid?tall():S.wideNow?(NAR()||S.n==='Cyclic peptides')&&FITW[S.n]:FIT[S.n];if(S.sx){e=edges(S);const k=S.own?S.own(S.sx):S.sx;e=[e[0]*k,e[1]*k,e[2],e[3]];const u=Math.min(r.height/(e[3]-e[2]),r.width/(e[1]-e[0]));return{u,x:-(e[0]+e[1])/2*u,y:-(e[2]+e[3])/2*u,o:0}}if(!e)return;const u=Math.min(r.height/(e[3]-e[2]),r.width*(SV==='home'&&innerWidth>=TWO?1.3:SV==='research'&&S.wideNow?1.7:S.f===spectrum?1:1.16)/(e[1]-e[0]));return{u,x:-(e[0]+e[1])/2*u,y:-(e[2]+e[3])/2*u,o:Math.max(0,(e[1]-e[0])*u-r.width)/2}};
function drawStructure(x,S,r,t,cell){const F0=fit(S,r),u=F0?F0.u:Math.min(r.width/S.w,r.height/S.h),cx=r.left+r.width/2+(F0?F0.x:0),cy=r.top+r.height/2+(F0?F0.y:0),yaw=S.yaw+S.am*Math.sin(t*.22)+(S.spin||0)*t,ca=Math.cos(yaw),sa=Math.sin(yaw),ce=Math.cos(S.tilt),se=Math.sin(S.tilt),g=cell*GAP,mn=cell*.62,flat=!S.spin,sx=S.own?1:S.sx||1; // depth lifts a part by where it stands in the picture's own frame, so rows stay level as it turns
 const T=([X,Y,Z])=>{const a=X*ca+Z*sa,b=-X*sa+Z*ca;return[cx+a*u*sx,cy-(Y*ce-(flat?Z:b)*se)*u,b*ce+Y*se]},Q=[];let lo=1e9,hi=-1e9;
 for(const s of S.own?S.f(t,S.sx||1):S.f(t)){if(s.t==='a'){const p=T(s.p);Q.push({...s,X:p[0],Y:p[1],z:p[2]+(s.plus?.0:0)})}else if(s.t==='b'){const p=T(s.p),q=T(s.q);Q.push({...s,p,q,z:Math.min(p[2],q[2])-.02})}
  else{const c=T(s.c),p=s.p.map(T),m=[0,1,2].map(k=>p.reduce((n,v)=>n+v[k],0)/p.length);if(m[2]<=c[2]+.02)continue;const a=[p[1][0]-p[0][0],p[1][1]-p[0][1]],b=[p[2][0]-p[0][0],p[2][1]-p[0][1]];if(Math.abs(a[0]*b[1]-a[1]*b[0])<u*u*.06)continue;const e=Math.hypot((c[0]-m[0])/u,(c[1]-m[1])/u,m[2]-c[2])||1,l=((c[0]-m[0])/u*.66+(c[1]-m[1])/u*.55)/e+.6;Q.push({...s,p,z:c[2]+.01,l:clamp(1.02-l*.44,.52,1)})}}
 for(const q of Q){lo=Math.min(lo,q.z);hi=Math.max(hi,q.z)}Q.sort((a,b)=>a.z-b.z);const fog=z=>hi-lo<.5?1:.78+.22*(z-lo)/(hi-lo);x.lineCap='butt';x.lineJoin='round';
 for(const q of Q){const c=css[q.k],F=fog(q.z);x.fillStyle=x.strokeStyle=c;
  if(q.t==='a'){const R=Math.max(q.r*u,mn*1.1);if(q.tip&&hits)hits.push({x:q.X,y:q.Y,r:R,tip:q.tip,u:q.u,id:q.id,part:q.part});cut(x,()=>disc(x,q.X,q.Y,R+g));x.globalAlpha=F;disc(x,q.X,q.Y,R);if(R>cell*2.6)cut(x,()=>{const h=x.createRadialGradient(q.X-R*.35,q.Y-R*.38,0,q.X-R*.35,q.Y-R*.38,R*.95);h.addColorStop(0,'rgba(0,0,0,.52)');h.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=h;disc(x,q.X,q.Y,R)});
   if((q.plus||q.minus)&&R>cell*2.4)cut(x,()=>{x.fillStyle='#000';const a=R*.52,b=Math.max(cell*.55,R*.13);x.fillRect(q.X-a,q.Y-b,2*a,2*b);if(q.plus)x.fillRect(q.X-b,q.Y-a,2*b,2*a)})}
  else if(q.t==='b'){const[a,b]=[q.p,q.q],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=Math.max(q.w*u,mn*1.7),ln=(o,W)=>{x.lineWidth=W;x.beginPath();x.moveTo(a[0]+nx*o,a[1]+ny*o);x.lineTo(b[0]+nx*o,b[1]+ny*o);x.stroke()};
   if(q.line){x.globalAlpha=q.line;ln(0,Math.max(cell*.62,q.w*u));continue}
   if(q.dash){x.globalAlpha=F;for(let i=0;i<q.dash;i++){const f=(i+1)/(q.dash+1);disc(x,lerp(a[0],b[0],f),lerp(a[1],b[1],f),w*(.55+.25*Math.sin(t*4-i*1.3)*(1-(q.f||0))))}continue}
   const o=q.o-1,two=o>.02&&w>cell*1.5,s=two?w*.78*o:0;cut(x,()=>ln(0,w+2*s+g*1.6));x.globalAlpha=F;if(two){ln(s,w*.8);ln(-s,w*.8)}else ln(0,w*(1+.5*o))}
  else{const m=[0,1].map(k=>q.p.reduce((n,v)=>n+v[k],0)/q.p.length),tri=k=>{x.beginPath();q.p.forEach(v=>x.lineTo(m[0]+(v[0]-m[0])*k,m[1]+(v[1]-m[1])*k));x.closePath();x.fill()};cut(x,()=>tri(1.04));x.globalAlpha=F*q.l;tri(1-Math.min(.16,cell*.6/u))}}
 x.globalAlpha=1}


// ---- the other pages
const nm=(p,x='')=>`<b>${esc(p.n)}</b>, ${p.r.toLowerCase()}${x}`,role=(p,i)=>!i?K:/postdoc/i.test(p.r)?B:O;
// Research: a network growing from one molecule, with the route that was looked for picked out at the end
const NET=(()=>{const N=[[-5.6,0,0,-1]],lay=[1,4,8,9];let st=0;for(let g=1;g<4;g++){const n=lay[g],o=N.length;for(let i=0;i<n;i++)N.push([-5.6+g*3.7+(hs(o+i,1)-.5)*.9,((i+.5)/n-.5)*8.6+(hs(o+i,2)-.5)*.5,(hs(o+i,3)-.5)*3,st+Math.min(lay[g-1]-1,Math.floor(i*lay[g-1]/n)),g]);st=o}const path=[];let k=N.length-3;while(k>=0){path.push(k);k=N[k][3]}return{N,path}})();
function network(t){const c=(t*.07)%1,g=c<.9?c/.42*3.4:3.4*(1-(c-.9)/.1),a=[],hot=c>.5&&c<.9?(c-.5)/.1:-1;NET.N.forEach((n,i)=>{const e=i?smooth(g-n[4]+.7-hs(i,6)*.5):1;if(e<=.02)return;const q=NET.path.indexOf(i),on=q>=0&&hot>NET.path.length-1-q,p=n.slice(0,3),m=i?NET.N[n[3]].slice(0,3):p,w=m.map((v,k)=>lerp(v,p[k],e));a.push(A(w,(i?.4:.72)*(.4+.6*e)*(on?1.25:1),on?O:i?B:K));if(i)a.push(L(m,w,on?.2:.11,on?O:K))});return a}
// Research: one inorganic layer. Every pocket holds the same organic cation, and a press replaces them all with the next kind
const LIG=['butylammonium','phenethylammonium','bithiophene ammonium'],LC=[O,B,P];
function hybrid(t){const S=turn('ligand',3),a=perovskite.layer(0,G);if(!RM.matches&&(!S.set||SV==='home')&&wt-S.at>4.6)change(S);
 [1,-1].forEach(s=>[0,1,2,3].forEach(i=>{const[k,g]=trade(S,i*.16+(s<0?.08:0)),q=1-g;if(q<.04)return;const c=LC[k],w=.08*Math.sin(t*1.1+i*1.7+s),R=(X,Y)=>[i*2-3+X+w*Y,s*(1.05+Y+g*.5),0],ch=n=>{const p=zig(n,j=>R(j%2?.2:-.2,j*.4));p.forEach((v,j)=>{a.push(A(v,(j?.2:.38)*q,c));if(j)a.push(L(p[j-1],v,.24*q,c))});return p},ring=(n,Y,z,f)=>{const p=zig(n,j=>R(z*Math.sin(j/n*TAU+f),Y-z*Math.cos(j/n*TAU+f)));p.forEach((v,j)=>a.push(A(v,.18*q,c),L(v,p[(j+1)%n],.22*q,c)));return p};
  if(k===0)ch(7);else if(k===1){const p=ch(3),r=ring(6,1.95,.68,0);a.push(L(p[2],r[0],.22*q,c))}else{const p=ch(2),r=ring(5,1.25,.55,0),z=ring(5,2.65,.55,0);a.push(L(p[1],r[0],.22*q,c),L(r[2],z[0],.22*q,c))}}));return a}
// Research: peaks of a spectrum become the atoms of the molecule that made them (paracetamol). The spectrum stays below, low and faded.
const PAR={a:[...zig(6,i=>[1.4*Math.cos(i*TAU/6),1.4*Math.sin(i*TAU/6),K]),[2.8,0,B],[3.5,1.21,K],[2.8,2.42,O],[4.9,1.21,K],[-2.8,0,O]],b:[[0,1,2],[1,2],[2,3,2],[3,4],[4,5,2],[5,0],[0,6],[6,7],[7,8,2],[7,9],[3,10]]};
function spectrum(t){const c=(t*.075)%1,s=c<.28?0:c<.5?smooth((c-.28)/.22):c<.88?1:1-smooth((c-.88)/.12),a=[],M=PAR.a.map((p,i)=>{const x=-5.6+((i*4)%11)*1.12,h=1.5+5.2*hs(i,12),e=smooth(s*1.5-hs(i,3)*.5);a.push(L([x,-3.4,0],[x,-3.4+h*lerp(1,.18,e),0],.2,P,{line:1-.25*e}));const w=[lerp(x,(p[0]-1)*1.32,e),lerp(-3.4+h,p[1]*1.32-.3,e),0];a.push(A(w,.3+.2*e,p[2]));return w});a.push(L([-6.3,-3.4,0],[6.3,-3.4,0],.13,K));for(let i=0;i<=10;i++)a.push(L([-6.16+i*1.232,-3.4,0],[-6.16+i*1.232,i%5?-3.68:-3.85,0],.1,K,{line:.85}));if(s>.93)for(const[i,j,o]of PAR.b)a.push(L(M[i],M[j],.26,K,{o:o||1}));return a}
// Research: a table of properties with gaps, filled in from what is known around them
const boxF=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];function box(c,h,k){return boxF.map(([x,s])=>{const u=(x+1)%3,v=(x+2)%3;return{t:'f',c,k,p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const q=c.slice();q[x]+=s*h;q[u]+=i*h;q[v]+=j*h;return q})}})}
function table(t){const a=[],f=(t*.09)%1;for(let j=0;j<6;j++)for(let i=0;i<8;i++){const c=[(i-3.5)*1.2,(j-2.5)*1.2,0],gap=hs(i,j+9)<.36;if(!gap){a.push(...box(c,.45,K));continue}const w=.12+.5*hs(i*3,j),e=smooth((f-w)/.07)*(1-smooth((f-.93)/.06));if(e>.05)a.push(...box(c,.45*e,P));else a.push(A(c,.13,P))}return a}
// People
function molecule(t){const n=D.people.length-1,a=[A([0,0,0],1.12,K,{tip:nm(D.people[0])})];D.people.slice(1).forEach((p,i)=>{const y=1-(i+.5)*2/n,q=Math.sqrt(1-y*y),f=i*2.39996,R=3.75+.18*Math.sin(t*.7+i*2),v=[q*Math.cos(f)*R*1.25,y*R*1.02,q*Math.sin(f)*R];a.push(A(v,.74,role(p,1),{tip:nm(p)}),L([0,0,0],v,.13,K))});return a}
const joined=p=>+(p.b.match(/joined the group in (20\d\d)/)||p.b.match(/20\d\d/)||[2026])[0].slice(-4);
function years5(t){const a=[],by={};D.people.slice(1).forEach(p=>(by[joined(p)]=by[joined(p)]||[]).push(p));const Y0=Object.keys(by).sort();Y0.forEach((y,i)=>{const x=(i-(Y0.length-1)/2)*2.5;a.push(L([x-.95,-4,0],[x+.95,-4,0],.16,K));by[y].forEach((p,k)=>a.push(A([x+.05*Math.sin(t+k+i),-3.05+k*1.68,0],.8,role(p,1),{tip:nm(p,`, joined in ${y}`)})))});return a}
function moleculeW(t){const P0=D.people.slice(1),n=P0.length,a=[A([0,0,0],1.2,K,{tip:nm(D.people[0])})];P0.forEach((p,i)=>{const f=i/n*TAU+t*.05,v=[Math.cos(f)*(i%2?11.2:7.4),Math.sin(f)*(i%2?2.75:2.2)+.12*Math.sin(t*.8+i),1.4*Math.sin(f*2+i)];a.push(A(v,.8,role(p,1),{tip:nm(p)}),L([0,0,0],v,.12,K))});return a}
function yearsW(t){const by={};D.people.slice(1).forEach(p=>(by[joined(p)]=by[joined(p)]||[]).push(p));const Y0=Object.keys(by).sort(),cs=Y0.map(y=>Math.ceil(by[y].length/2)),W=cs.reduce((n,c)=>n+c*1.85+1.3,-1.3),a=[];let x=-W/2;Y0.forEach((y,i)=>{by[y].forEach((p,k)=>a.push(A([x+.92+(k>>1)*1.85+.04*Math.sin(t+k+i),-.75+(k%2)*1.8,0],.84,role(p,1),{tip:nm(p,`, joined in ${y}`)})));a.push(L([x,-1.95,0],[x+cs[i]*1.85,-1.95,0],.14,K));x+=cs[i]*1.85+1.3});return a}
// Publications. A paper's color comes from words in its title.
const topic=p=>/perovskite/i.test(p.t)?P:/electrolyte|ion transport|battery|polysulfide|fluoride/i.test(p.t)?G:/polymer|polydiene|polybutadiene|polystyrene|PBDF|plastic/i.test(p.t)?O:/reacti|kinetic|transition state|pyrolysis|activation|prebiotic|degradation|dissociation curves/i.test(p.t)?B:K,ptip=p=>({tip:`<b>${esc(p.t)}</b> ${p.y}`,u:p.u});
// on a wide page the years are spread from margin to margin
const yearsWide=()=>Math.max(50,room().px/23.9);
function columns(t){const a=[],n=byYear.length,e0=t-ht,m=NAR()?2:3,g=NAR()?m+.55:(yearsWide()-m*1.02-.1)/(n-1);byYear.forEach((L0,i)=>L0.forEach((p,k)=>{const x=(i-(n-1)/2)*g+(k%m-(m-1)/2)*1.02,y=(NAR()?-4.6:-4.05)+Math.floor(k/m)*1.02,e=RM.matches?1:smooth(e0*1.5-i*.07-k*.03);if(e>.02)a.push(A([x,y+(1-e)*2,0],.47*e,topic(p),ptip(p)))}));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*g,y=NAR()?-5.4:-4.85;a.push(L([x-m/2,y,0],[x+m/2,y,0],.14,K))}return a}
// Publications as a graph: papers join the subjects their titles name, and papers written with the same people join each other
const SUBJ=[['Perovskites',P,/perovskite/i],['Electrolytes and ion transport',G,/electrolyte|ion transport|battery|polysulfide|fluoride/i],['Polymers',O,/polymer|polydiene|polybutadiene|polystyrene|PBDF|plastic/i],['Reactions and kinetics',B,/reacti|kinetic|transition state|pyrolysis|activation|prebiotic|degradation|dissociation curves/i],['Machine learning',K,/learning|autoencoder|latent|transformer|generative|\bAI\b|genetic algorithm|inverse design/i],['Molecular simulation',K,/coarse.grain|force.field|TAFFI|diffusion|glass formers|dynamics|in liquids|sampling|percolation|network calculations/i],['Organic electronics',K,/./]];
let KG=null,hot=-1;
// The graph fills its whole header. The room it has, and the page title it must leave readable, in its own units.
let rmK=null;const room=()=>{if(rmK&&wt-rmK.at<.4&&rmK.iw===innerWidth)return rmK;const e=$('.hero .art'),T=$('.hero .ft'),r=e.getBoundingClientRect(),t=T.getBoundingClientRect(),u=NAR()?18.5:Math.max(19,Math.min(26,r.width/48)),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,hit=t.bottom>r.top&&t.top<r.bottom;return rmK={at:wt,iw:innerWidth,px:r.width,w:r.width/u,h:r.height/u,t:hit?[(t.left-x)/u-1,(t.right-x)/u+.8,(y-t.bottom)/u-.25,(y-t.top)/u+.25]:null}};
// hubs stand across the header in this order; the black ones stay clear of the black title
const ORDER=[0,1,5,2,6,3,4];
function graph(R){const N=SUBJ.map((s,i)=>({hub:1,k:s[1],tip:`<b>${s[0]}</b>`,c:0})),E=[],au=p=>new Set(p.a.split(/[;,]\s*/).map(q=>q.trim()).filter(q=>q.length>3&&!/^([A-Z]\.[ -]?)+$|Savoie/.test(q)));
 const W=R.w/2-1,H=R.h/2-1,tall=R.w<R.h*2;ORDER.forEach((s,i)=>{const n=N[s];if(tall){n.x=[-.6,.55,0,-.62,.62,-.5,.45][i]*W;n.y=[.75,.8,.3,-.05,-.1,-.75,-.72][i]*H}else{n.x=((i+.5)/7*2-1)*W;n.y=(i%2?.58:-.55)*H}n.ax=n.x;n.ay=n.y});
 D.pubs.forEach((p,i)=>{let m=SUBJ.map((s,k)=>s[2].test(p.t)?k:-1).filter(k=>k>=0);if(m.length>1)m=m.filter(k=>k!==6);m=m.slice(0,2);const q=N.length,f=hs(i,31)*TAU,l=1+2*hs(i,32),x=m.reduce((v,k)=>v+N[k].x,0)/m.length,y=m.reduce((v,k)=>v+N[k].y,0)/m.length;N.push({k:SUBJ[m[0]][1],x:x+l*1.6*Math.cos(f),y:y+l*Math.sin(f),p,au:au(p),...ptip(p)});m.forEach(k=>{E.push([q,k]);N[k].c++});let best=0,z=-1;for(let w=7;w<q;w++){let c=0;N[q].au.forEach(v=>N[w].au.has(v)&&c++);if(c>best){best=c;z=w}}if(best>1)E.push([q,z])});
 N.slice(0,7).forEach(h=>h.tip+=`, ${h.c} papers`);
 // settle the layout: links pull, parts that stand too close push apart, and the title pushes everything off itself
 const near=Math.min(1.9,Math.sqrt(R.w*R.h/N.length)*.92);for(let it=0;it<220;it++){const s=1-it/260;for(const[i,j]of E){const a=N[i],b=N[j],x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1,f=Math.max(0,l-2.2)/l*.05*s;a.x+=x*f;a.y+=y*f;if(!b.hub){b.x-=x*f;b.y-=y*f}}
  for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i],b=N[j],x=a.x-b.x,y=a.y-b.y,m=a.hub||b.hub?near*1.25:near,d=x*x+y*y;if(d<m*m){const l=Math.sqrt(d)||.01,f=(m-l)/l*.32;a.x+=x*f;a.y+=y*f;b.x-=x*f;b.y-=y*f}}
  for(const a of N){if(a.hub){a.x+=(a.ax-a.x)*.3;a.y+=(a.ay-a.y)*.3}const t=R.t;if(t&&a.x>t[0]&&a.x<t[1]&&a.y>t[2]&&a.y<t[3])a.y+=(a.y>(t[2]+t[3])/2?t[3]-a.y:t[2]-a.y)*.6;a.x=clamp(a.x,-W,W);a.y=clamp(a.y,-H,H)}}
 return{N,E,k:[R.w,R.h,R.t].join()}}
function knowledge(t){const R=room();if(!KG||KG.k!==[R.w,R.h,R.t].join())KG=graph(R);const{N,E}=KG,a=[],e=N.map((n,i)=>{if(n.hub||RM.matches)return 1;const f=(t*.02+hs(i,41))%1;return smooth(f/.035)*(1-smooth((f-.74)/.035))}),pos=N.map((n,i)=>[n.x+.16*Math.sin(t*.5+i*1.3),n.y+.16*Math.cos(t*.43+i*2.1),n.hub?.6:0]);
 for(const[i,j]of E){const w=Math.min(e[i],e[j]);if(w<.15)continue;const h=hot===i||hot===j,q=pos[i].map((v,k)=>lerp(pos[j][k],v,w));a.push(L([pos[j][0],pos[j][1],h?-.5:-2],[q[0],q[1],h?-.5:-2],h?.13:.07,h?K:Y,{line:h?1:.75}))}
 N.forEach((n,i)=>{if(e[i]>.03)a.push(A(pos[i],(n.hub?.9:.46)*e[i]*(hot===i?1.3:1),n.k,{tip:n.tip,u:n.u,id:i}))});return a}
// Blog: a ring of eight amino acids moving between shapes
function peptide(t,s=1){const n=s>1.25?30:24,a=[],f=t*.35,p=zig(n,i=>{const w=i/n*TAU,R=4.35+(i%2?.3:-.3)+.5*Math.sin(2*w+f)+.35*Math.sin(3*w-f*1.3);return[R*1.18*s*Math.cos(w),R*.88*Math.sin(w),1.1*Math.sin(2*w-f*.8)+.5*Math.sin(3*w+f)]});p.forEach((v,i)=>{const k=i%3,o=unit([v[0],v[1],0]);a.push(A(v,k?.36:.42,k?K:B),L(v,p[(i+1)%n],.24,K));if(k===2){const q=add(v,o,(i%2?1:-1)*1.2);a.push(A(q,.4,O),L(v,q,.2,K,{o:2}))}if(k===1){const q=add(v,o,1.3);a.push(A(q,.62,P),L(v,q,.22,P))}});return a}
// the same ring drawn long: a cyclic peptide folded back on itself
function peptideW(t){const n=30,r0=2.15,Ls=n*1.31/2-Math.PI*r0,per=2*Ls+TAU*r0,a=[],at=u=>{u=((u%per)+per)%per;if(u<Ls)return[-Ls/2+u,r0,0,1];u-=Ls;if(u<Math.PI*r0){const f=Math.PI/2-u/r0;return[Ls/2+r0*Math.cos(f),r0*Math.sin(f),Math.cos(f),Math.sin(f)]}u-=Math.PI*r0;if(u<Ls)return[Ls/2-u,-r0,0,-1];u-=Ls;const f=-Math.PI/2-u/r0;return[-Ls/2+r0*Math.cos(f),r0*Math.sin(f),Math.cos(f),Math.sin(f)]},p=zig(n,i=>{const q=at(i*per/n),w=(i%2?.3:-.3)+.32*Math.sin(i*.7+t*.5);return{v:[q[0]+q[2]*w,q[1]+q[3]*w+.45*Math.sin(q[0]*.35+t*.4),.9*Math.sin(i*.8-t*.35)],o:[q[2],q[3],0]}});p.forEach(({v,o},i)=>{const k=i%3;a.push(A(v,k?.38:.44,k?K:B),L(v,p[(i+1)%n].v,.24,K));if(k===2){const q=add(v,o,(i%2?1:-1)*1.15);a.push(A(q,.42,O),L(v,q,.2,K,{o:2}))}if(k===1){const q=add(v,o,1.35);a.push(A(q,.68,P),L(v,q,.22,P))}});return a}
// the ring around the sugar it is meant to hold
const GLC=zig(6,i=>{const w=i*TAU/6;return[Math.cos(w)*1.08,Math.sin(w)*1.08,i%2?.28:-.28]});
function host(t,k){const a=peptide(t,k),c=Math.cos(t*.16),s=Math.sin(t*.16),R=([x,y,z])=>[x*c-y*s,x*s+y*c,z],p=GLC.map(R),O1=a.filter(q=>q.t==='a'&&q.k===O);p.forEach((v,i)=>{a.push(A(v,i?.42:.46,G),L(v,p[(i+1)%6],.26,G));if(!i)return;const o=add(v,unit([v[0],v[1],i%2?.5:-.5]),1.05);a.push(A(o,.36,G),L(v,o,.2,G));
 const h=O1.map(q=>[Math.hypot(...sub(q.p,o)),q.p]).sort((x,y)=>x[0]-y[0])[0];if(h&&h[0]<2.6)a.push(L(o,h[1],.12,G,{dash:3}))});return a}
// Agentic YARP: the search grows ring by ring. Each ring proposes more than can be run, most are set aside, and it goes on from the rest.
const RING=(()=>{const N=[{p:[0,0,0],d:0,m:-1,keep:1}],n=[1,9,20,30];let last=[0];for(let d=1;d<4;d++){const now=[];for(let i=0;i<n[d];i++){const w=(i+.5*(d%2))/n[d]*TAU,r=[0,1.75,3.3,4.75][d]+.25*(hs(i,d+80)-.5),p=[r*1.22*Math.cos(w),r*Math.sin(w),.5*(hs(i,d+84)-.5)];let m=last[0],b=1e9;for(const k of last){const e=Math.hypot(...sub(N[k].p,p));if(e<b){b=e;m=k}}const keep=d===3||(i*7+d)%n[d]<n[d]*.55;N.push({p,d,m,keep});if(keep)now.push(N.length-1)}last=now}const path=[];for(let k=N.length-9;k>=0;k=N[k].m)path.push(k);return{N,path}})();
function rings(t){const f=RM.matches?.8:t*.055%1,a=[],out=1-smooth((f-.94)/.05);RING.N.forEach((n,i)=>{const s=.05+(n.d-1)*.22,e=(i?smooth((f-s-.05*hs(i,87))/.05):1)*out,cut1=n.keep?1:1-smooth((f-s-.14)/.05),z=e*cut1;if(z<=.03){if(e<.5)a.push(A(n.p,.13,Y));return}const on=RING.path.includes(i)&&f>.72+.03*n.d,m=i?RING.N[n.m].p:n.p,w=m.map((v,k)=>lerp(v,n.p[k],smooth(e))),set=!i||n.keep&&f>s+.13;a.push(A(w,(i?set?.36:.25:.7)*(.35+.65*z)*(on&&i?1.25:1),on?O:!i?K:set?B:Y));if(i)a.push(L(m,w,on?.2:.09,on?O:K))});return a}
// Pocket Chess: pockets on a square grid, each holding one of two ligands. The patterns are the four the post opens with.
const PAT=[['checkerboard',(i,j)=>(i+j)%2],['stripes',i=>i%2],['random mixing',(i,j)=>hs(i*3+1,j+5)<.5?1:0],['separation',(i,j,n)=>i<n/2?0:1]];
const plate=(c,h,y,k)=>box([0,0,0],1,k).map(f=>({...f,c,p:f.p.map(([a,b,d])=>[c[0]+a*h,c[1]+b*y,c[2]+d*h])}));
function chess(t,nx=6,nz=6){const S=turn('chess',4),a=[];if(!RM.matches&&!S.set&&wt-S.at>5)change(S);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i-(nx-1)/2)*1.3,z=((nz-1)/2-j)*1.3,o=PAT[S.was][1](i,j,nx),n=PAT[S.i][1](i,j,nx);let[k,g]=trade(S,.05*(i+j),.45);k=PAT[k][1](i,j,nx);if(o===n)g=0;const q=1-g;a.push(...plate([x,-.2,z],.56,.16,P));if(q<.05)continue;
  if(k)a.push(A([x,.36*q,z],.44*q,O));else for(let m=0;m<3;m++)a.push(A([x,(.26+m*.46)*q,z],[.33,.25,.33][m]*q,K))}return a}
// Force Field Finder: a glass passes over the library and the setups under it come into view
const cols=s=>Math.round(12*s);
function finder(t,s=1){const nx=cols(s),a=[],c=[((nx-1)*.525-2.87)*Math.sin(t*.42),1.75*Math.sin(t*.31+1.2)],R=2.15;for(let i=0;i<nx;i++)for(let j=0;j<8;j++){const x=(i-(nx-1)/2)*1.05,y=(j-3.5)*1.05,u=x-c[0],v=y-c[1],d=Math.hypot(u,v)/R,k=[B,G,O,P][Math.floor(hs(i,j+90)*4)];if(d>=1){if(d>1.12)a.push(A([x,y,0],.2,Y));continue}const f=2.1/(1+1.1*d);if(d*f>.84)continue;a.push(A([c[0]+u*f,c[1]+v*f,1],.24+.4*(1-d),k))}
 const q=w=>[c[0]+R*Math.cos(w),c[1]+R*Math.sin(w),1.2];for(let i=0;i<44;i++)a.push(L(q(i/44*TAU),q((i+1.3)/44*TAU),.24,K));const w=-Math.PI/4,e=l=>[c[0]+l*Math.cos(w),c[1]+l*Math.sin(w),1.2];a.push(L(e(R+.05),e(R+2),.52,K));return a}
// ReactBench: a transition state is the top of the pass between two valleys. Two programs step toward it from the same guess,
// in 11 and 21 steps, the average each needed with tuned settings.
const PASS=(x,z)=>[x,-.17*x*x+.2*z*z-.1,z];
function pass(t){const a=[],X=4.4,Z1=3.3,line=(f,n)=>{let p=f(0);for(let i=1;i<=n;i++){const q=f(i/n);a.push(L(p,q,.05,K,{line:.8}));p=q}};for(let i=0;i<=6;i++)line(s=>PASS(-X+i/6*2*X,-Z1+s*2*Z1),12);for(let i=0;i<=4;i++)line(s=>PASS(-X+s*2*X,-Z1+i/4*2*Z1),16);
 const c=t*.1,n=Math.floor(c),f=RM.matches?.8:c-n,s=[[3.3,2.6],[-3.4,2.3],[-3,-2.7],[3.5,-2.4]][(n%4+4)%4],out=1-smooth((f-.93)/.06);let done=0;
 [[11,B,1.3,1],[21,O,-2.1,2.5]].forEach(([m,k,am,w])=>{const g=clamp((f-.06)/.62,0,1)*21,at=i=>{const u=i/m,r=1-smooth(u)*.5-u*.5,e=am*Math.sin(u*Math.PI*w)*(1-u*.4)*.8,l=Math.hypot(...s),v=PASS(s[0]*r-s[1]/l*e,s[1]*r+s[0]/l*e);v[1]+=.18;return v},h=Math.min(m,g),q=Math.floor(h);if(h>=m)done++;for(let i=0;i<=q;i++)a.push(A(at(i),.22*out,k));if(h<m){const p=at(q),b=at(q+1);a.push(A(p.map((v,y)=>lerp(v,b[y],smooth(h-q))),.5*out,k))}});
 const v=PASS(0,0);v[1]+=.25;a.push(A(v,done===2?.66*out+.4*(1-out):done?.52:.4,done?G:K));return a}
// Process design: methanol comes in, reacts over the bed, and two columns sort what leaves. The plant stays and its structure
// changes: heat recovered into the feed, a second bed, a side reactor on the recycle.
const along=(P,f)=>{const l=P.slice(1).map((q,i)=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1]));let d=clamp(f,0,1)*l.reduce((s,v)=>s+v,0);for(let i=0;i<l.length;i++){if(d<=l[i])return[lerp(P[i][0],P[i+1][0],d/l[i]),lerp(P[i][1],P[i+1][1],d/l[i])];d-=l[i]}return P[P.length-1]};
const FLOW={in:[[-7.4,-3.1],[-5.4,-3.1],[-5.4,3.7],[-2.9,3.7],[-2.9,0]],mid:[[-2.9,0],[-2.9,-3.1],[-.9,-3.1],[-.9,0],[.8,0]],dme:[[.8,0],[.8,4.2],[2.7,4.2]],low:[[.8,0],[.8,-4.2],[2.6,-4.2],[2.6,0],[4.2,0]],water:[[4.2,0],[4.2,-4.2],[7,-4.2]],back:[[4.2,0],[4.2,5.4],[-6.6,5.4],[-6.6,-3.1]]};
function plant(t){const S=turn('plant',3),a=[];if(!RM.matches&&!S.set&&wt-S.at>7)change(S);const g=RM.matches?1:smooth(clamp((wt-S.t)/.9,0,1)),on=i=>i===S.i?g:i===S.was?1-g:0,run=(P,k,w=.12,o={})=>P.slice(1).forEach((q,i)=>a.push(L([...P[i],-1],[...q,-1],w,k,o)));
 for(const n in FLOW)run(FLOW[n],K,.1,{line:.8});
 const vessel=(x,y,w,h,k,e=1)=>{if(e<.06)return;w*=e;h*=e;run([[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h],[x-w,y-h]],k,.2)},bed=(x,y,nx,ny,k,e=1)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)if(e>.1)a.push(A([x+(i-(nx-1)/2)*.46*e,y+(j-(ny-1)/2)*.46*e,.2],.17*e,k))};
 vessel(-2.9,.2,.85,2.1,K);bed(-2.9,.2,3,7,K);for(const[x,h]of[[.8,3.2],[4.2,3.2]]){vessel(x,0,.75,h,K);for(let i=0;i<6;i++)a.push(L([x-(i%2?.75:.35),-2.6+i*1.04,0],[x+(i%2?.35:.75),-2.6+i*1.04,0],.1,K))}
 const h=on(0);if(h>.06){const P1=[[-2.9,-2.5],[-4.15,-2.5],[-4.15,-.6],[-5.4,-.6]];run(P1,P,.2*h);for(let i=0;i<5;i++){const[x,y]=along(P1,(t*.22+i/5)%1);a.push(A([x,y,.6],.27*h,P))}a.push(A([-5.4,-.6,.5],.58*h,P))}
 vessel(-.9,-1.6,.62,1.05,P,on(1));bed(-.9,-1.6,2,4,P,on(1));vessel(-1.4,5.4,1.6,.62,P,on(2));bed(-1.4,5.4,6,2,P,on(2));
 const N=26,leg=(P,f,k,r=.3)=>{const[x,y]=along(P,f);a.push(A([x,y,1],r,k))};
 for(let i=0;i<N;i++){const c=t*.045+i/N,n=Math.floor(c),f=c-n,w=hs(i+n*31,93);
  if(f<.3)leg(FLOW.in,f/.3,B);else if(f<.5)leg(FLOW.mid,(f-.3)/.2,w<.42?O:w<.84?G:B);else if(w<.42){if(f<.68)leg(FLOW.dme,(f-.5)/.18,O)}else if(f<.72)leg(FLOW.low,(f-.5)/.22,w<.84?G:B);else if(w<.84){if(f<.87)leg(FLOW.water,(f-.72)/.15,G)}else leg(FLOW.back,(f-.72)/.28,B)}
 return a}
// Weight-space programming: a layer of a network starts from random weights, and new ones are written over them line by line
const wide13=s=>Math.round(13*s);
function weights(t,s=1){const a=[],nx=wide13(s),ny=8,c=RM.matches?.8:t*.075,n=Math.floor(c),f=c-n,at=(i,j)=>[(i-(nx-1)/2)*1.02,((ny-1)/2-j)*1.02,0],W=(i,j)=>Math.sin(i*.55+n*1.7+j*.35)*Math.cos(j*.8-n+i*.12),R=(i,j,m)=>hs(i*7+m*3+1,j+120)*2-1,head=clamp((f-.06)/.7,0,1)*nx*ny,back=smooth(clamp((f-.92)/.08,0,1));
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,e=smooth(clamp(head-k,0,1)),w=back>.5?R(i,j,n+1):e>.5?W(i,j):R(i,j,n),old=back>.5||e<=.5,q=Math.abs(1-2*(back>0?back:e)),r=(.13+.33*Math.abs(w))*(.25+.75*q);a.push(A(at(i,j),r,old?Y:w>0?B:O))}
 for(const x of[-1,1]){const X=x*(nx/2*1.02+.45),H=ny/2*1.02+.25;a.push(L([X,-H,0],[X,H,0],.17,K),L([X,H,0],[X-x*.75,H,0],.17,K),L([X,-H,0],[X-x*.75,-H,0],.17,K))}return a}
// Digital chromatography: the spectrum of a mixture, and the two spectra inside it coming out of noise
function unmix(t){const a=[],c=RM.matches?.8:t*.07,n=Math.floor(c),f=c-n,N=64,X=i=>-6.2+i*12.4/N,pk=(q,m)=>zig(m,k=>({x:-5.4+10.8*(k+.15+.7*hs(k+n*9,q))/m,h:.45+.55*hs(k+n*9,q+1),w:.045+.05*hs(k+n*9,q+2)})),one=pk(131,5),two=pk(135,4),
  S=(P,x)=>Math.min(1,P.reduce((s,p)=>s+p.h*p.w/((x-p.x)**2+p.w),0)),up=RM.matches?1:smooth(clamp(f/.1,0,1))*(1-smooth(clamp((f-.95)/.05,0,1))),clean=RM.matches?1:smooth(clamp((f-.16)/.5,0,1)),z=Math.floor(t*7);
 const row=(y,H,k,g,w)=>{let p=null;for(let i=0;i<=N;i++){const q=[X(i),y+H*g(X(i),i)*up,0];if(p)a.push(L(p,q,w,k));p=q}a.push(L([X(0),y-.32,0],[X(N),y-.32,0],.08,K))},
  out=(P,s)=>(x,i)=>lerp(.12+.5*hs(i+z*3,s),S(P,x),clean);
 row(1.75,2.5,K,x=>(.7*S(one,x)+.45*S(two,x)),.2);row(-1.35,1.95,B,out(one,141),.2);row(-4.1,1.95,G,out(two,143),.2);return a}
// The plain picture: a ball of linked points in the post's color, for a post without a picture of its own
const BALL=Array.from({length:26},(_,i)=>{const y=1-(i+.5)/13,q=Math.sqrt(1-y*y);return[4*q*Math.cos(i*2.39996),4*y,4*q*Math.sin(i*2.39996)]}),
 LINKS=BALL.flatMap((p,i)=>BALL.map((q,j)=>[i,j,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])]).filter(e=>e[1]!==i).sort((a,b)=>a[2]-b[2]).slice(0,3)).filter(([i,j],n,a)=>i<j||!a.some(e=>e[0]===j&&e[1]===i));
function ball(k,t){const v=BALL.map((p,i)=>p.map(x=>x*(1+.05*Math.sin(t*.8+i))));return[...v.map((p,i)=>A(p,i%4?.42:.62,i%4?K:k)),...LINKS.map(([i,j])=>L(v[i],v[j],.13,i%4&&j%4?K:k))]}
const plains=new Map,plainFor=p=>{if(!plains.has(p.id)){const k={blue:B,green:G,orange:O,purple:P}[p.c]||B;plains.set(p.id,{n:p.t,d:p.l,c:k,f:t=>ball(k,t),w:10.6,h:9.6,yaw:0,am:0,spin:.14,tilt:.2})}return plains.get(p.id)};
// Data and code
function profiles(t){const a=[],n=7;for(let j=0;j<n;j++){const z=(j-3)*1.75,H=3+3.2*hs(j,21),x0=-.6+1.6*(hs(j,22)-.5),dE=(hs(j,23)-.55)*3.4,E=x=>H*Math.exp(-((x-x0)**2)/1.9)+dE*smooth((x-x0+1.8)/3.6)-2.4,p=zig(19,i=>{const x=-5.4+i*.6;return[x,E(x),z]});p.forEach((v,i)=>i&&a.push(L(p[i-1],v,.17,K)));a.push(A(p[0],.36,B),A([x0,E(x0),z],.42,O),A(p[18],.36,G));const f=(t*.16+hs(j,5))%1,x=-5.4+10.8*smooth(f);a.push(A([x,E(x)+.38,z],.26,O))}return a}
// the same on a wide page: longer routes, one behind the other, each set back up and to the right of the one in front
function profilesW(t){const a=[],n=5;for(let j=0;j<n;j++){const z=(j-2)*2.3,b=zig(3,k=>({x:-7+k*7+.5*(hs(j*3+k,51)-.5),h:[3,3.9,2.5][k]+1*Math.sin(j*.9+k*2.1),d:[.7,-1.1,-.5][k]*(.7+.6*hs(j*3+k,53))})),E=x=>b.reduce((s,q)=>s+q.h*Math.exp(-((x-q.x)**2)/1.25)+q.d*smooth((x-q.x+1.8)/3.6),-1.6),N=44,X=i=>-11+i*22/N;for(let i=1;i<=N;i++)a.push(L([X(i-1),E(X(i-1)),z],[X(i),E(X(i)),z],.15,K));a.push(A([X(0),E(X(0)),z],.42,B),A([X(N),E(X(N)),z],.42,G));b.forEach(q=>a.push(A([q.x,E(q.x),z],.42,O)));const x=-11+22*((t*.07+hs(j,5))%1);a.push(A([x,E(x)+.45,z],.27,O))}return a}
const CAF={a:[[1.21,.7,K],[0,1.4,K],[-1.21,.7,B],[-1.21,-.7,K],[0,-1.4,B],[1.21,-.7,K],[2.54,1.13,B],[3.37,0,K],[2.54,-1.13,B],[2.98,2.46,K],[0,2.8,O],[-2.42,1.4,K],[-2.42,-1.4,O],[0,-2.8,K]],b:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0,2],[0,6],[6,7],[7,8,2],[8,5],[6,9],[1,10,2],[2,11],[3,12,2],[4,13]]};
const attention=t=>attend(t,CAF,.45),attentionW=t=>[...shift(attend(t,CAF,.45),-6.6),...shift(attend(t+1.1,PAR,1,-.5),5.3)];
function attend(t,M,cx,cy=0){const a=[],P1=M.a.map((p,i)=>[(p[0]-cx)*1.3,(p[1]+cy)*1.3,.12*Math.sin(t+i)]),on=[0,3,6,1,4,8][Math.floor(t*.5)%6],f=(t*.5%1);P1.forEach((v,i)=>a.push(A(v,i===on?.62:.46,M.a[i][2])));for(const[i,j,o]of M.b){const h=i===on||j===on;a.push(L(P1[i],P1[j],h?.3:.22,K,{o:o||1}));if(h){const m=i===on?j:i;for(let k=0;k<2;k++){const g=(f*2+k*.5)%1,v=P1[m].map((q,z)=>lerp(q,P1[on][z],g));v[2]+=1.2;a.push(A(v,.2,G))}}}return a}
// YARP: break two bonds, make two others, and see what is left. The start is 3-hydroperoxypropanal, a small molecule with many
// ways to react; the three outcomes keep every atom. Atoms: O, C, C, C, O, O, then the six hydrogens.
const KHP={k:[O,K,K,K,O,O,Y,Y,Y,Y,Y,Y],n:['a cyclic peroxide','acrolein and hydrogen peroxide','malondialdehyde and water'],
 p:[[[-3.65,-.35],[-2.4,.4],[-1.1,-.35],[.2,.4],[1.5,-.35],[2.8,.4],[3.7,-.2],[-2.4,1.45],[-1.5,-1.25,.6],[-.7,-1.25,-.6],[-.2,1.3,.6],[.6,1.3,-.6]],
  [[-2.75,1],[-1.38,.45],[0,1.45],[1.38,.45],[.85,-1.17],[-.85,-1.17],[-3.35,.2],[-1.75,-.25,.95],[-.42,2.35,.45],[.42,2.35,-.45],[2.2,.95,.55],[1.95,-.2,-.75]],
  [[-4.25,-.5],[-3.05,.3],[-1.75,-.45],[-.45,.3],[2.1,-.35],[3.4,.35],[4,-.45],[-3.05,1.35],[1.5,.5],[-1.75,-1.5],[-.45,1.35],[.5,-.2]],
  [[-4.25,-.5],[-3.05,.3],[-1.75,-.45],[-.45,.3],[.75,-.5],[3.2,.35],[3.95,-.4],[-3.05,1.35],[-2.15,-1.35,.6],[-1.35,-1.35,-.6],[2.45,-.4],[-.45,1.35]]],
 b:[{'0,1':2,'1,2':1,'2,3':1,'3,4':1,'4,5':1,'5,6':1,'1,7':1,'2,8':1,'2,9':1,'3,10':1,'3,11':1},{'0,1':1,'5,6':0,'0,6':1,'1,5':1},{'3,4':0,'2,8':0,'4,8':1,'2,3':2},{'4,5':0,'3,10':0,'5,10':1,'3,4':2}]};
const YW={back:.7,go:1,done:2.5,next:5.6};
function yarp(t){const S=turn('yarp',3),T=wt-S.t,a=[];if(!RM.matches&&!S.set&&T>YW.next)change(S);
 // first the last outcome goes back to the start, then the next one forms
 const m=T<YW.back&&!RM.matches?S.was:S.i,s=RM.matches?1:T<YW.back?(S.t<0?0:1-smooth(T/YW.back)):smooth(clamp((T-YW.go)/(YW.done-YW.go),0,1)),P1=KHP.p[m+1],b0=KHP.b[0],b1={...b0,...KHP.b[m+1]};
 const at=KHP.p[0].map((p,i)=>[0,1,2].map(k=>lerp(p[k]||0,P1[i][k]||0,s)+(k<2?.05*Math.sin(t*1.3+i*1.9+k):0)));
 at.forEach((p,i)=>a.push(A(p,i>5?.29:i&&i<4?.47:.54,KHP.k[i])));
 for(const q in b1){const[i,j]=q.split(',').map(Number),u=b0[q]||0,v=b1[q],w=i>5||j>5?.2:.3;
  if(u&&v)a.push(L(at[i],at[j],w,K,{o:lerp(u,v,s)}));else{const e=u?1-s:s;if(e>.8)a.push(L(at[i],at[j],w,K));else if(u?e>.12:e>.02)a.push(L(at[i],at[j],.2+.1*e,u?P:B,{dash:3,f:e}))}}
 return a}
// EGAT: one atom looks at its bonds, then at the bonds beyond them, and each bond passes on as much as it is weighted
const HOP=on=>{const d=CAF.a.map(()=>9),Q=[on];d[on]=0;while(Q.length){const i=Q.shift();for(const[p,q]of CAF.b)for(const[x,y]of[[p,q],[q,p]])if(x===i&&d[y]>8){d[y]=d[i]+1;Q.push(y)}}return d},PICK=[0,7,3,10,5,12],HOPS=PICK.map(HOP);
// on the stage there are two copies side by side, each with an atom of its own, since a molecule should not be drawn wider than it is
function egat(t,s){if(s)return[...shift(egat(t),-4.72),...shift(egat(t,0),4.72)];const S=turn('egat',PICK.length),T=wt-S.t,a=[];if(!RM.matches&&!S.set&&T>5.6)change(S);const I=s===0?(S.i+3)%PICK.length:S.i,d=HOPS[I],g=RM.matches?2:Math.min(3.4,T*.85),at=CAF.a.map((p,i)=>[(p[0]-.35)*1.32,(p[1]+.1)*1.32,.16*Math.sin(t*.9+i*1.4)]);
 at.forEach((v,i)=>{const e=smooth(clamp(g-d[i]+.55,0,1));a.push(A(v,d[i]?.46+.1*e:.68,!d[i]||e>.5?G:CAF.a[i][2]))});
 CAF.b.forEach(([i,j,o],n)=>{const k=Math.max(d[i],d[j]),e=smooth(clamp(g-k+.8,0,1)),w=.25+.75*hs(n+I*17,61);a.push(L(at[i],at[j],lerp(.2,.16+.3*w,e),K,{o:o||1}));if(e<.5||d[i]===d[j])return;
  const[p,q]=d[i]>d[j]?[i,j]:[j,i];for(let z=0;z<2;z++){const f=(t*.75+z*.5+hs(n,62))%1,v=at[p].map((c,y)=>lerp(c,at[q][y],f));v[2]+=1.3;a.push(A(v,.13+.14*w,o===2?O:B))}});return a}
// Delta squared: a cheap profile in front. Each of its points is moved back to better theory, up or down by a learned correction.
function delta(t){const a=[],c=t*.115,n=Math.floor(c),f=c-n,N=15,X=i=>-5.6+i*.8,h=3.4+1.4*hs(n,71),x0=-.5+1.2*(hs(n,72)-.5),dE=(hs(n,73)-.65)*2.4,E=(x,k)=>(h+[-1.3,.7,1.1][k])*Math.exp(-((x-x0-[.35,0,-.1][k])**2)/(2.1+[.9,0,-.2][k]))+(dE+[.8,-.1,-.4][k])*smooth((x-x0+1.8)/3.6)-2.2,out=smooth((f-.93)/.07),Z=[2.9,0,-2.9],col1=[K,O,P];
 // when a point of row k sets off for the row behind it, and when it lands
 const go=(k,i)=>RM.matches?1:clamp((f-(.1+k*.34)-i*.0125)/.1,0,1),fd=RM.matches?1:1-out,P0=(i,k)=>[X(i),E(X(i),k),Z[k]];
 for(let k=0;k<3;k++)for(let i=0;i<N;i++){const e=k?go(k-1,i):RM.matches?1:smooth(clamp(f*12-i*.05,0,1));if(e<=.02||fd<=.05)continue;if(k&&e<1){const p=P0(i,k-1),q=P0(i,k),s=smooth(e);a.push(A(p.map((v,y)=>lerp(v,q[y],s)+(y===1?.9*Math.sin(s*Math.PI):0)),.3,col1[k]));continue}
  a.push(A(P0(i,k),(k?.3:.24)*e*fd,col1[k]));const o=k?go(k-1,i-1):e;if(i&&o>=1||i&&!k)a.push(L(P0(i-1,k),P0(i,k),.17*e*fd,col1[k]))}
 return a}

const NAR=()=>innerWidth<861;
const SETS={get home(){return[STRUCT[2],STRUCT[0],STRUCT[3],SETS.projects[1]]},research:[4,1,0].map(i=>STRUCT[i]),
 projects:[{n:'Reaction prediction',d:'A network grows outward from one molecule until a route is found',c:B,f:network,w:13.4,h:10,yaw:0,am:.3,tilt:.12},{n:'Hybrid materials design',get d(){return`Every pocket of the inorganic layer holds ${LIG[turn('ligand',3).i]}. Click to replace them all`},c:G,tap(){const s=turn('ligand',3);s.set=1;change(s)},f:hybrid,w:11.4,h:9.8,yaw:.34,am:.12,tilt:.2},{n:'Structure elucidation',d:'The peaks of a spectrum become the molecule that made them',c:P,f:spectrum,w:13.4,h:8.6,yaw:0,am:.14,tilt:.08},{n:'Chemical imputation',d:'Missing properties are filled in from the known ones',c:P,f:table,w:10.8,h:8.2,yaw:.38,am:.16,tilt:.26},STRUCT[2],STRUCT[3]],
 people:[{n:'The group',d:'Point at or tap anyone for a name',c:G,wide:{f:moleculeW,w:26,h:7.6,spin:0,tilt:.08},f:molecule,w:11.4,h:9.4,yaw:0,am:0,spin:.09,tilt:.18},{n:'By year',d:'From the earliest to join, at left, to the newest',c:G,wide:{f:yearsW,w:24,h:5.2,am:.05},f:years5,w:13.4,h:9.8,yaw:0,am:.16,tilt:.06}],
 publications:[{n:'Papers by year',d:'',c:O,f:columns,get w(){return NAR()?36:yearsWide()},get h(){return NAR()?12.4:10.2},yaw:0,am:.03,tilt:.04},{n:'Knowledge graph',d:'',c:O,f:knowledge,get w(){return room().w},get h(){return room().h},yaw:0,am:0,tilt:0}],
 blog:[{n:'Ligand patterns',get d(){return`Two ligands share a perovskite layer, here in ${PAT[turn('chess',4).i][0]}`},c:P,wide:{f:t=>chess(t,17,4),w:26,h:6,yaw:.42,am:.05,tilt:.62},f:chess,w:12,h:9,yaw:.5,am:.08,tilt:.66},{n:'Cyclic peptides',d:'A ring of amino acids moving between shapes',c:P,wide:{f:peptideW,w:21.5,h:8.8,am:.06,tilt:.1},f:peptide,w:14.2,h:11.4,yaw:0,am:.2,tilt:.3}],
 // the pictures beside each blog post, matched to it by id. A post that has none here gets the plain one below
 posts:[{id:'reactbench',n:'ReactBench',d:'Two programs step from the same guess to a transition state. With tuned settings ORCA averaged 11 steps and NWChem 21',c:G,f:pass,w:12,h:9,yaw:.5,am:.16,tilt:.5},
  {id:'weight-space-programming',n:'Network weights',d:'New weights are written over the random ones a network starts from. Blue ones are positive and orange ones negative',c:P,f:weights,own:s=>(7.7+(wide13(s)-13)*.51)/7.7,w:15,h:9.6,yaw:0,am:.16,tilt:.1},
  {id:'digital-chromatography',n:'Unmixing',d:'The spectrum of a mixture, at the top, is separated into the spectra of its two components',c:O,f:unmix,w:13.4,h:9.6,yaw:0,am:.12,tilt:.06},
  {id:'agentic-yarp',n:'Agentic planning',d:'A reaction search grows ring by ring. Most proposals are set aside before the next ring, until a route is found',c:B,f:rings,w:12,h:10,yaw:0,am:.22,tilt:.22},
  {id:'pocket-chess',n:'Pocket Chess',get d(){return`Two ligands in the pockets of a layered perovskite: ${PAT[turn('chess',4).i][0]}. Click for another pattern`},c:O,f:chess,w:12,h:9,yaw:.5,am:.08,tilt:.66,tap:()=>next('chess',4)},
  {id:'cyclic-peptides',n:'Glucose binder',d:'A cyclic peptide closes around glucose, in green',c:P,f:host,own:s=>s,w:14.2,h:11.4,yaw:0,am:.2,tilt:.3},
  {id:'process-intensification',n:'Process design',get d(){return`A dimethyl ether plant ${['uses its reactor heat to warm the feed','gains a second catalyst bed','gains a side reactor on the recycle'][turn('plant',3).i]}. Click for another change`},c:O,f:plant,w:15,h:11,yaw:0,am:.08,tilt:.06,tap:()=>next('plant',3)},
  {id:'force-field-finder',n:'Force Field Finder',d:'Simulation setups come into view as the library is searched',c:G,f:finder,own:s=>(6.05+(cols(s)-12)*.525)/6.05,w:12,h:9,yaw:0,am:.1,tilt:.08}],
 code:[{n:'Reaction energies',d:'Reactants, transition states and products along many reactions',c:O,wide:{f:profilesW,w:25.4,h:9.9,yaw:.5,am:.12,tilt:.42},f:profiles,w:17,h:13,yaw:.5,am:.12,tilt:.42},{n:'Graph attention',d:'Each atom of a molecule gathers information along its bonds',c:G,wide:{f:attentionW,w:25,h:8.9,am:.08,tilt:.08},f:attention,w:9.8,h:8.8,yaw:0,am:.16,tilt:.2}],
 // the pictures beside each entry of the data and code page, in the order of the entries
 tools:[{n:'YARP',get d(){return`3-Hydroperoxypropanal breaks two bonds, makes two and becomes ${KHP.n[turn('yarp',3).i]}. Click for another outcome`},c:B,f:yarp,own:()=>1,w:9.6,h:5.4,yaw:0,am:.3,tilt:.16,tap:()=>next('yarp',3)},
  {n:'EGAT',d:'Each copy of caffeine shows one atom gathering information from further and further along its bonds. Click to choose other atoms',c:G,f:egat,own:()=>2.04,w:10,h:9,yaw:0,am:.26,tilt:.2,tap:()=>next('egat',PICK.length)},
  {n:'RGD1',d:'Each line is one reaction, from its reactant over the transition state to its product',c:O,f:profiles,w:17,h:13,yaw:.5,am:.12,tilt:.42},
  {n:'∆2',d:'A fast calculation, in front, is corrected point by point to two better levels of theory',c:P,f:delta,w:15,h:11,yaw:.42,am:.1,tilt:.42}]};
const next=(id,n)=>{const s=turn(id,n);s.set=1;change(s)},ITEMS=()=>SV==='code'?SETS.tools:SV==='blog'?D.posts.map(p=>SETS.posts.find(q=>q.id===p.id)||plainFor(p)):SETS.projects;
let SV='home',hits=null,shown=[];const SET=()=>SETS[SV]||[];
let hStop=0,hi=0,hAuto=0,swap=null;
// where the pictures are, in page coordinates, limited to those near the window
const slots=b=>$$('.art').map(e=>{let r=e.getBoundingClientRect();const y=scrollY;if(SV==='home'&&innerWidth>=TWO){const T=$('.ft svg')?.getBoundingClientRect().top;if(T)r={left:r.left,width:r.width,top:T,bottom:r.bottom,height:r.bottom-T}}return{S:e.dataset.j?ITEMS()[+e.dataset.j]:0,k:+e.dataset.k,r:{entry:!!e.dataset.j,stage:e.id==='big',left:r.left,top:r.top+y,width:r.width,height:r.height,bottom:r.bottom+y}}}).filter(s=>s.r.width&&(!b||s.r.bottom>b.j0*b.ch&&s.r.top<b.j1*b.ch));
// the low wide version is for the band at the head of a page; the picture beside an entry has the height for the full one
const shape=(S,r)=>r.stage?{...S,sx:widen(S,r)}:SV!=='home'&&S.wide&&!r.entry&&(NAR()&&(SV!=='people'||innerWidth>520)||r.width>r.height*2.3)?{...S,...S.wide,wideNow:1}:S;
function heroStart(v){rmK=null;SV=SETS[v]?v:'';hi=0;swap=null;hStop=0;hAuto=wt;hot=-1;shown=[];parts=[];press=[]}
function heroCap(){const c=$('#cap');if(!c)return;const S=SET()[hi];c.textContent='Show the next picture';c.setAttribute('aria-label',`${S.n}. ${S.d} Show the next picture`);c.onclick=()=>{const r=$('.art').getBoundingClientRect();hStop=SV!=='home';heroNext(r.left+r.width/2,r.top+scrollY+r.height/2);rmDraw()}}
function heroNext(X,Y){swap={i:hi,X,Y,t:wt,on:new Map};hi=(hi+1)%SET().length;hAuto=wt;hot=-1;heroCap()}

// smooth noise, for a front that arrives unevenly instead of as a ring
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=smooth(x-i),g=smooth(y-j),h=(a,b)=>hs(a*1.7+b*57.3,8);return lerp(lerp(h(i,j),h(i+1,j),f),lerp(h(i,j+1),h(i+1,j+1),f),g)};
const lc=document.createElement('canvas'),lc2=document.createElement('canvas');
// draw one picture at two samples per disc and read back colors and sizes for its part of the wall
function read(cv,S,b,x0,y0,w,h,r,t){const W=w*2,H=h*2;if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H)}const x=cv.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(2/b.cw,0,0,2/b.ch,-x0*2,-y0*2);drawStructure(x,shape(S,r),r,t,b.cw);return x.getImageData(0,0,W,H).data}
function heroWall(b,t){if(!RM.matches&&(!hStop||SV==="home")&&wt-hAuto>14&&!document.hidden&&scrollY<200){const r=$('.art')?.getBoundingClientRect();if(r)heroNext(r.left+r.width*.5,r.top+scrollY+r.height*.5)}
 if(swap&&(RM.matches||wt-swap.t>2.6))swap=null;const N=SET();hits=[];const E=9,a=swap?wt-swap.t:0;
 for(const s of slots(b)){const o=p=>p?fit(shape(p,s.r),s.r)?.o||0:0,X=E+Math.ceil(Math.max(o(s.S||N[(hi+s.k)%N.length]),swap&&!s.S?o(N[(swap.i+s.k)%N.length]):0)/b.cw),x0=clamp(Math.floor(s.r.left/b.cw)-X,0,b.c),x1=clamp(Math.ceil((s.r.left+s.r.width)/b.cw)+X,0,b.c),y0=clamp(Math.floor(s.r.top/b.ch)-E,0,b.r),y1=clamp(Math.ceil(s.r.bottom/b.ch)+E,0,b.r),w=x1-x0,h=y1-y0;if(w<1||h<1)continue;
  const D1=read(lc,s.S||N[(hi+s.k)%N.length],b,x0,y0,w,h,s.r,t);let D2=null,on=null;if(swap&&!s.S){const o=hits;hits=null;D2=read(lc2,N[(swap.i+s.k)%N.length],b,x0,y0,w,h,s.r,t);hits=o;on=swap.on.get(s.k);if(!on||on.length!==w*h){on=new Float32Array(w*h);for(let j=0,z=0;j<h;j++)for(let i=0;i<w;i++,z++)on[z]=.12+Math.hypot((x0+i+.5)*b.cw-swap.X,(y0+j+.5)*b.ch-swap.Y)/1500+.75*vn((x0+i)*.11,(y0+j)*.11)+.3*hs(z,6);swap.on.set(s.k,on)}}
  const lo=Math.max(y0,b.j0),up=Math.min(y1,b.j1),W=w*2;for(let j=lo;j<up;j++)for(let i=0;i<w;i++){const z=(j-y0)*w+i,D=on&&on[z]>a?D2:D1,q0=(j-y0)*2*W+i*2;let A0=0,m=0,o=0;for(const f of[q0,q0+1,q0+W,q0+W+1]){const v=D[f*4+3];A0+=v;if(v>m){m=v;o=f*4}}if(A0<250)continue;let e=1e9,k=0;for(let c=1;c<7;c++){const p=CODE[c],d=(p[0]-D[o])**2+(p[1]-D[o+1])**2+(p[2]-D[o+2])**2;if(d<e){e=d;k=c}}const q=j*b.c+x0+i;b.b[q]=k;b.v[q]=clamp((A0/1020-.18)*1.22,.12,1)}}
 shown=hits;hits=null}

// Particles leave the pictures as single discs of their color, drift and shrink. Each is shared between the four discs under it.
let parts=[],pt0=0,t0p=0;
// one round spot of a color, shared between the discs under it
const spot=(b,x,y,w,k)=>{const E=b.ex,fx=x/b.cw-.5,fy=y/b.ch-.5,i=Math.floor(fx),j=Math.floor(fy);for(let z=0;z<4;z++){const I=i+(z&1),J=j+(z>>1);if(I<0||J<b.j0||I>=b.c||J>=b.j1)continue;const q=J*b.c+I,e=w*Math.max(0,1-Math.hypot(fx-I,fy-J))**.6;if(e>.12&&e>E[q]&&b.fix[q]!==b.fn){E[q]=Math.min(1,e);b.ec[q]=k}}};
// Embers: a few faint particles of every color, all over every page, that rise slowly and go out. Their number follows the area.
let emb=[],en=0;
function embers(b,dt){const y0=b.j0*b.ch,y1=b.j1*b.ch,N=Math.round(b.W*(y1-y0)/EMBER);emb=emb.filter(p=>(p.a+=dt)<p.l&&p.y>y0&&p.y<y1);const first=!en;
 while(emb.length<N){const l=4+5*Math.random();emb.push({x:Math.random()*b.W,y:y0+Math.random()*(y1-y0),u:5*(Math.random()-.5),v:-3-7*Math.random(),a:l*Math.random()*(first?1:.25),l,k:1+en++%4,s:Math.random()*9,z:.6+.42*Math.random()})}
 for(const p of emb){p.x+=(p.u+6*Math.sin(p.a*.9+p.s))*dt;p.y+=(p.v+3*Math.cos(p.a*1.1+p.s*2))*dt;spot(b,p.x,p.y,p.z*Math.sin(Math.PI*p.a/p.l)**.7*(.88+.12*Math.sin(p.a*5+p.s)),p.k)}}
const EMBER=21000;
// The way into the game: one orange electron in the corner at the foot of the page, glowing in the discs of the wall
function electron(b,t){const e=$('footer button'),r=e?.getBoundingClientRect();if(!r?.width)return;const cx=(r.left+r.width/2)/b.cw-.5,cy=(r.top+scrollY+r.height/2)/b.ch-.5,I=Math.round(cx),J=Math.round(cy),g=RM.matches?.6:.5+.5*Math.sin(t*2.4),R=2.5+1.5*g+(e.matches(':hover,:focus-visible')?.9:0),n=6;
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const x=I+i,y=J+j,d=Math.hypot(i,j);if(x<0||y<b.j0||x>=b.c||y>=b.j1||d>R+1)continue;const q=y*b.c+x,s=d<1.5?1:clamp((R+1-d)/(R-.4),0,1)*(.62+.3*g);if(s>.1){b.b[q]=0;b.ex[q]=Math.max(b.ex[q],s);b.ec[q]=3}}}
function particles(b,dt,home){const E=b.eo;b.eo=b.ex;b.ex=E;E.fill(0);electron(b,wt);if(RM.matches||document.body.dataset.view==='post')return;embers(b,dt);
 if(home){pt0+=dt*(innerWidth<861?18:38);if(pt0>1){const sl=slots(b);let tr=0;while(pt0>1&&tr++<60){const s=sl[Math.floor(Math.random()*sl.length)];if(!s){pt0=0;break}const X=s.r.left+Math.random()*s.r.width,Y1=s.r.top+Math.random()*s.r.height,i=X/b.cw|0,j=Y1/b.ch|0,k=b.b[j*b.c+i];if(i<1||j<b.j0||i>=b.c-1||j>=b.j1||!k||k>4||b.fix[j*b.c+i]===b.fn)continue;const cx=s.r.left+s.r.width/2,cy=s.r.top+s.r.height/2,l=Math.hypot(X-cx,Y1-cy)||1,v=14+22*Math.random();parts.push({x:X,y:Y1,u:(X-cx)/l*v,v:(Y1-cy)/l*v-7,a:0,l:1.8+2.2*Math.random(),k,s:hs(t0p++,1)*9});pt0--}}}
 const mr=$('main').getBoundingClientRect();parts=parts.filter(p=>home&&(p.a+=dt)<p.l&&p.x>mr.left-6&&p.x<mr.right+6);for(const p of parts){p.x+=(p.u+12*Math.sin(p.a*1.7+p.s))*dt;p.y+=(p.v+12*Math.cos(p.a*1.4+p.s*2))*dt;const w=1.1*Math.min(1,p.a*3)*(1-p.a/p.l)**.7;spot(b,p.x,p.y,w,p.k)}}

// A press. Discs at the pointer turn over, and each may turn its neighbors, less often the further it gets. No ring: only the turning travels.
let press=[];
function chain(b,X,Y){const c0=Math.floor(X/b.cw),r0=Math.floor(Y/b.ch),R=20,on=new Map,Qu=[[0,c0,r0]];if(c0<0||r0<0||c0>=b.c||r0>=b.r)return on;while(Qu.length){let m=0;for(let i=1;i<Qu.length;i++)if(Qu[i][0]<Qu[m][0])m=i;const[t,i,j]=Qu[m];Qu[m]=Qu.at(-1);Qu.pop();const q=j*b.c+i;if(on.has(q))continue;const d=Math.hypot(i-c0,j-r0);on.set(q,[t,Math.max(t+.22,.55+1.15*Math.random()*(1.15-d/R))]);for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+e;if(I<0||J<0||I>=b.c||J>=b.r||on.has(J*b.c+I))continue;const D=Math.hypot(I-c0,J-r0),keep=D<2.3?1:.6-D/R*.24;if(D<R&&Math.random()<keep)Qu.push([t+.016+.05*Math.random()*Math.random()*2,I,J])}}return on}
function presses(b,t){const v=document.body.dataset.view,c=SV?SET()[hi].c:Math.max(1,ci(ACC[v]||'blue'));for(const p of press){p.on=p.on||chain(b,p.x,p.y);const a=t-p.t;for(const[q,[s,e]]of p.on)if(a>=s&&a<e&&q<b.n&&b.fix[q]!==b.fn){const k=b.b[q];b.b[q]=k&&k<7?0:c;b.v[q]=1}}press=press.filter(p=>t-p.t<4)}
// on the home page a press brings the next picture, so what a press does on the research page is left out there
const plain=s=>SV==='home'?s.replace(/(<br>|\. )Click to .*$/,''):s;
const hitAt=e=>{for(let i=shown.length-1;i>=0;i--){const h=shown[i];if(Math.hypot(h.x-e.pageX,h.y-e.pageY)<h.r+3)return h}},
 artAt=e=>slots().find(s=>e.pageX>s.r.left&&e.pageX<s.r.left+s.r.width&&e.pageY>s.r.top&&e.pageY<s.r.bottom),
 // what a picture shows, for pictures whose parts have no names of their own
 about=e=>{const s=artAt(e);if(!s||SV==='people'||SV==='publications')return;const S=s.S||SET()[(hi+s.k)%SET().length];return{tip:`<b>${S.n}</b><br>${plain(S.d)}`}},
 free='.sec,.pj>div:not(.fig),a,button,.hp';
addEventListener('click',e=>{if(e.target.closest('a,button,summary,input,dialog,[contenteditable]')||String(getSelection()))return;const on=!e.target.closest(free),h=on&&hitAt(e),k=$('#tip'),tap=e.pointerType==='touch',pj=e.target.closest('.pj,.st');const S=pj&&on&&artAt(e)?.S;if(S?.tap){S.tap(e);const g=about(e);if(g)tipAt(g,e);clearTimeout(tipT);if(tap)tipT=setTimeout(()=>k.hidden=true,2600);rmDraw();return}if(tap&&h){tipAt(h,e);return}k.hidden=true;if(h?.u){open(h.u,'_blank','noopener');return}if(!RM.matches)press.push({x:e.pageX,y:e.pageY,t:wt});if(tap&&pj&&on){const g=about(e);if(g)tipAt(g,e)}if(SV&&!e.target.closest('.sec,.pj')){hStop=SV!=='home';heroNext(e.pageX,e.pageY);rmDraw()}});
let tipT=0;const look=e=>{const k=$('#tip'),on=!e.target.closest?.(free),h=on&&hitAt(e),g=h||on&&about(e);hot=h?.id??-1;k.hidden=!g;document.body.style.cursor=h?.u||on&&e.target.closest?.('.art[role=button]')?'pointer':'';if(g)tipAt(g,e)};
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')look(e)});addEventListener('keydown',e=>{const a=e.target.closest?.('.art[role=button]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ITEMS()[+a.dataset.j].tap();rmDraw()}});addEventListener('scroll',()=>{$('#tip').hidden=true;hot=-1},{passive:true});
const tipAt=(h,e)=>{const k=$('#tip');if(k.dataset.s!==h.tip){k.dataset.s=h.tip;k.innerHTML=plain(h.tip)}k.hidden=false;
 // names follow the pointer; what explains a whole picture stands at its foot, so the picture stays in view
 const s=SV!=='people'&&SV!=='publications'&&artAt(e),r=s&&s.r,x=r?r.left+(r.width-k.offsetWidth)/2:e.clientX+14,y=r?r.bottom-scrollY+(e.target.closest?.('.pj,.st')?-6:4):e.clientY+18;k.style.transform=`translate(${Math.max(6,Math.min(x,innerWidth-k.offsetWidth-8))}px,${Math.min(y,innerHeight-k.offsetHeight-8)}px)`};
Object.assign(globalThis,{heroStart,heroCap,heroNext,heroWall,particles,presses,TWO,heroOn:()=>!!SV,heroShow:i=>{hStop=1;hi=i;swap=null;heroCap()}});
}
