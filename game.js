// Hidden game. Left lane: radicals swarm toward your product. Right lane: charge gates. You cannot be in both.
// Five stages, a boss at the end of each, and a weapon to pick in between. Charge and weapons carry over from stage to stage.
// Health only comes back a little, after each boss.
// One electron is one particle: every shot of every weapon lets go of exactly as many particles as there are electrons.
// Rate upgrades make the shots come faster, and power upgrades make each particle bigger and stronger.
const WPN={
 ray:['Cathode ray','A fast, narrow beam','blue'],fan:['Corona','A fan that widens as you charge up','purple'],xray:['Hard X-ray','Goes through everything in line','green'],
 fret:['Energy transfer','Jumps from target to target','purple'],burst:['Exotherm','A flask that bursts on what it hits','orange'],seek:['Nucleophile','Finds the nearest target by itself','green'],
 orbit:['d-Orbitals','Circles you and shreds what it touches','orange'],cryo:['Cryostat','Slows whatever it hits','gray']};
const STAGE=[['Initiation','Peroxide'],['Propagation','Carbocation'],['Runaway','Living polymer'],['Poisoning','Poisoned catalyst'],['Explosion','Combinatorial explosion']];
// seconds between shots, and the punch of one particle
const FIRE={ray:[.26,.5],fan:[.4,.8],xray:[.5,.6],fret:[.42,.55],burst:[.62,1],seek:[.44,.42],orbit:[.38,.36],cryo:[.36,.42]};
// how much of each pattern lands on a moving target, measured, so that targets are as tough as the weapons are good
const LAND={ray:1,fan:.6,xray:1.1,fret:.9,burst:.9,seek:1.5,orbit:.9,cryo:.75};
// the charging lane starts here, as a share of the width
const LANE=.78,NMAX=99;
const HARD={foe:.17,foeL:.006,foeT:.0032,boss:[16,12,17,9.5,9],leak:9,big:18,bump:11,bolt:11,heal:22};
class Game{
 constructor(W,H,r=Math.random){Object.assign(this,{W,H,r,wp:{ray:1},stage:0,cycle:0,hp:100,lag:100,hurtT:0,score:0,mode:'cards',shake:0,pops:[],t:0,rate:1,pow:1,ease:1});this.tx=this.x=W*.3;this.begin()}
 begin(){this.mode='run';this.st=0;this.n=Math.max(this.n||0,3+this.stage*2+this.cycle*6);this.save={n:this.n,rate:this.rate,pow:this.pow,hp:Math.max(70,this.hp)};this.ws=6;this.foes=[];this.gates=[];this.shots=[];this.bolts=[];this.arcs=[];this.boss=null;this.fs=.6;this.gs=1.2;this.cd={};this.dps=0;this.msg=2.6}
 get py(){return this.H-(this.demo?30:82)}
 hit(d){this.hp-=d;this.hurtT=.35;this.shake=Math.max(this.shake,d>9?.22:.12)}
 get lvl(){return this.stage+this.cycle*5}
 gap(w){return Math.max(.1,FIRE[w][0]/this.rate/(1+(this.wp[w]-1)*.12))}
 dmg(w){return FIRE[w][1]*this.pow*(1+(this.wp[w]-1)*.35)}
 pop(x,y,c,k=1){if(this.pops.length<70)this.pops.push({x,y,c,k,t:0})}
 hurt(o,d,w){if(o.hp<=0)return;o.hp-=d;o.hit=.09;this.dps+=d;if(w==='cryo')o.slow=1.6;if(o.hp<=0)this.kill(o)}
 kill(o){this.score+=o.boss?500:Math.ceil(o.m);this.pop(o.x,o.y,o.boss?'orange':o.c,o.boss?3:1);if(o.boss)this.shake=.5;
  if(o.kind==='dimer'&&!o.kid)for(const s of[-1,1])this.foes.push({...this.foe('radical'),x:o.x+s*16,y:o.y,hp:o.m*.35,m:o.m*.35,kid:1})}
 foe(kind){const L=this.lvl,b=Math.max(1.4+L*1.7+this.st*.055*(1+L*.45),this.power()*(HARD.foe+HARD.foeL*L+HARD.foeT*this.st)),K={radical:[1,1,12,'orange'],hydride:[.55,2.1,9,'purple'],dimer:[2.4,.8,16,'green'],oligomer:[5.5,.55,22,'gray']}[kind];return{kind,x:this.W*(.06+this.r()*.62),y:-24,hp:b*K[0],m:b*K[0],v:K[1],rad:K[2],c:K[3],p:this.r()*9}}
 spawnBoss(){const{W,stage,cycle}=this,base=[300,620,1050,1700,2700][stage]*(1+cycle*1.8),est=this.power()*HARD.boss[stage]*this.ease,hp=Math.round(Math.max(base*.6,est)/10)*10,mk=o=>({boss:1,x:W*.4,y:-60,hp,m:hp,v:1,rad:46,c:'orange',p:this.r()*9,...o});
  this.boss={hp0:hp,t:0,cd:2.5,name:STAGE[stage][1]};
  if(stage===0)this.foes.push(mk({id:'a',x:W*.28,hp:hp/2,m:hp/2,rad:36}),mk({id:'b',x:W*.48,hp:hp/2,m:hp/2,rad:36}));
  else if(stage===2)for(let i=0;i<12;i++)this.foes.push(mk({id:i,seg:i,hp:hp/12,m:hp/12,rad:i?17:25,c:i%2?'green':'orange',y:-60-i*8}));
  else this.foes.push(mk({c:['','purple','','gray','orange'][stage],rad:stage===4?38:46}))}
 power(){let s=0;for(const w in this.wp)s+=this.n*this.dmg(w)/this.gap(w)*LAND[w];return s}
 // a shot is a small cloud of particles, one for every electron, arranged in the weapon's own way
 shoot(w){const{x,H,n}=this,y=this.py-18,d=this.dmg(w),V=H*1.05,k=this.wp[w],c=WPN[w][2],z=Math.min(3.4,1.75*Math.sqrt(this.pow)),S=(a,o={})=>{const v=V*(o.f||1);this.shots.push({x:x+(o.dx||0),y:y-(o.dy||0),vx:Math.sin(a)*v,vy:-Math.cos(a)*v,d,w,r:z,c,...o})},
  block=(cols,gx,gy,f)=>{for(let i=0;i<n;i++){const q=Math.floor(i/cols),m=Math.min(cols,n-q*cols),p=i-q*cols-(m-1)/2;f(p*gx,-q*gy,i)}};
  if(w==='fan'){const A=Math.min(1.15,.16+n*.014+k*.08),rows=Math.ceil(n/22),m=Math.ceil(n/rows);for(let i=0;i<n;i++){const q=Math.floor(i/m),e=Math.min(m,n-q*m);S(e>1?((i%m)/(e-1)-.5)*A:0,{dy:-q*9})}}
  else if(w==='xray')block(Math.min(30,n),3.2,16,(dx,dy)=>S(0,{dx,dy,pierce:99,r:2,long:13}));
  else if(w==='fret')block(Math.ceil(Math.sqrt(n)*.8),7,9,(dx,dy,i)=>S(0,{dx,dy,chain:i%4?0:2+k}));
  else if(w==='burst')S(0,{flask:n,r:5+Math.sqrt(n)*1.5,f:.7});
  else if(w==='seek')for(let i=0;i<n;i++)S((this.r()-.5)*2.2,{seek:1,f:.45+this.r()*.25});
  else if(w==='cryo')for(let i=0;i<n;i++)S((this.r()-.5)*.12,{dx:(this.r()-.5)*(16+Math.sqrt(n)*9),dy:-this.r()*(10+n*.7),f:.8,pierce:1});
  else block(w==='orbit'?2:Math.ceil(Math.sqrt(n*1.4)),5.4,6.5,(dx,dy)=>S(0,{dx,dy,f:1.1}))}
 step(dt,keys={}){const{W,H}=this;this.t+=dt;this.hurtT=Math.max(0,this.hurtT-dt);this.lag=this.lag>this.hp?Math.max(this.hp,this.lag-dt*34):this.hp;this.shake=Math.max(0,this.shake-dt);this.pops.forEach(p=>p.t+=dt*2.4);this.pops=this.pops.filter(p=>p.t<1);if(this.mode!=='run')return;
  this.st+=dt;this.msg-=dt;if(keys.ArrowLeft)this.tx-=W*1.3*dt;if(keys.ArrowRight)this.tx+=W*1.3*dt;this.tx=clamp(this.tx,18,W-18);this.x=lerp(this.x,this.tx,1-Math.exp(-dt*14));
  const L=this.lvl,T=22;
  if(this.demo){this.msg=0;this.tx=W*(.5+.16*Math.sin(this.t*1.3));if(this.foes.length<this.demo.length){this.wait=(this.wait||0)+dt;if(this.wait>.55){this.wait=0;const q=this.demo.find(q=>!this.foes.some(o=>o.q===q));this.foes.push({kind:'radical',q,x:W*q[0],y:H*q[1],hp:q[2],m:q[2],v:0,rad:q[3],c:q[4],p:q[0]*9})}}}else{
  if(!this.boss&&this.st>T)this.spawnBoss();
  if((this.fs-=dt)<0&&(!this.boss||this.stage===4)){const q=this.r();this.fs=this.boss?1.8:Math.max(.24,.86-L*.05-this.st*.017);this.foes.push(this.foe(q<.58||!L&&this.st<8?'radical':q<.76?'hydride':q<.93||L<1?'dimer':'oligomer'))}
  // a wave: a row that has to be cut through, and hydrides that cross into the charging lane
  if((this.ws-=dt)<0&&!this.boss){this.ws=7.5-Math.min(2,L*.3);const m=5+Math.min(4,L);if(this.r()<.5||!L)for(let i=0;i<m;i++){const o=this.foe('radical');o.x=W*(.06+.62*i/(m-1));o.y=-24-Math.abs(i-(m-1)/2)*16;this.foes.push(o)}else for(let i=0;i<m;i++){const o=this.foe('hydride');o.x=W*.2+i*8;o.y=-24-i*30;o.dx=W*.26;this.foes.push(o)}}
  if((this.gs-=dt)<0){this.gs=this.boss?3.6:2.5;const q=this.r(),v=1+Math.floor(L*.45+this.st*.05);this.gates.push({y:-26,...(q<.42?{k:'n',s:'+'+v+' e⁻',v}:q<.5?{k:'m',s:'×1.2 e⁻'}:q<.64?{k:'r',s:'Rate'}:q<.76?{k:'p',s:'Power'}:{k:'b',s:'−'+v+' e⁻',v:-v})})}
  }
  for(const w in this.wp){this.cd[w]=(this.cd[w]??0)-dt;if(this.cd[w]<0){this.cd[w]=this.gap(w);if(this.shots.length<3000)this.shoot(w)}}
  // targets
  const B=this.boss;if(B)B.t+=dt;
  for(const o of this.foes){o.hit=Math.max(0,(o.hit||0)-dt);o.slow=Math.max(0,(o.slow||0)-dt);const sl=o.slow?.5:1;
   if(this.demo){o.x=W*o.q[0]+Math.sin(this.t*1.1+o.p)*5;continue}if(!o.boss){o.y+=H*(.092+L*.009)*o.v*sl*dt;o.x=clamp(o.x+Math.sin(this.t*2+o.p)*36*dt+(o.dx||0)*dt,14,o.dx?W-16:W*(LANE-.07));
    // from the second stage, oligomers and dimers fire back
    if(L&&o.rad>=16&&o.y>30&&o.y<H*.5&&(o.cd=(o.cd??1+this.r()*2)-dt)<0){o.cd=3.4-Math.min(1.4,L*.25);const a=(this.x-o.x)/(this.py-o.y);this.bolts.push({x:o.x,y:o.y+o.rad,vx:a*H*.3,vy:H*.3})}
    if(o.y>this.py-20-o.rad&&Math.abs(o.x-this.x)<o.rad+13&&Math.abs(o.y-this.py)<o.rad+15){o.hp=0;this.hit(HARD.bump);this.pop(o.x,o.y,o.c)}continue}
   const down=H*[.021,.02,.017,.018,.015][this.stage]*sl*dt;
   if(o.seg!==undefined){const q=B.t*.55-o.seg*.15;o.x=W*.39+Math.sin(q*1.9)*W*.32;o.y=lerp(o.y,H*.13+q*H*.03+Math.cos(q*3.1)*30+(o.seg?0:4),1-Math.exp(-dt*5))}
   else{o.y=o.y<H*.14?o.y+H*.14*dt:o.y+down;const mate=o.id&&this.foes.find(f=>f.boss&&f!==o&&f.hp>0);o.x=o.id?(mate?W*.39+(o.id==='a'?-1:1)*(48+Math.sin(B.t*1.3)*8)+Math.sin(B.t*.7)*W*.17:W*.39+Math.sin(B.t*1.7+(o.id==='a'?0:2))*W*.31):W*.39+Math.sin(B.t*.8)*W*.26;if(this.stage===4)o.rad=38+34*(1-o.hp/o.m)}}
  if(B){B.cd-=dt;const l=this.foes.filter(o=>o.boss&&o.hp>0);
   if(B.cd<0&&l.length){const o=l[Math.floor(this.r()*l.length)];B.cd=[1.35,1.3,1.2,1.7,1.75][this.stage]/(1+this.cycle*.2);const a=(this.x-o.x)/(this.py-o.y);for(const s of [[0],[-.24,0,.24],[-.1,.1],[-.2,0,.2],[-.13,.13]][this.stage])this.bolts.push({x:o.x,y:o.y+o.rad,vx:(a+s)*H*(.34+L*.012),vy:H*(.34+L*.012)});if(this.stage===4&&l[0].hp<l[0].m*.9)l[0].hp=Math.min(l[0].m,l[0].hp+l[0].m*.012)}
   if(!l.length){this.foes.forEach(o=>this.pop(o.x,o.y,o.c));this.foes=[];this.bolts=[];this.mode='clear';this.hp=Math.min(100,this.hp+HARD.heal);this.deal()}
   if(l.some(o=>o.y>this.py-36))this.hp=0}
  for(const b of this.bolts){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.y-this.py)<15&&Math.abs(b.x-this.x)<17){b.y=1e4;this.n=Math.max(1,this.n-Math.ceil(this.n*.05));this.hit(HARD.bolt);this.pop(this.x,this.py,'purple')}}this.bolts=this.bolts.filter(b=>b.y<H+10);
  // shields on the poisoned catalyst: only piercing shots get through
  const sh=this.stage===3&&B?this.foes.find(o=>o.boss):null;this.sh=sh?[0,1,2].map(i=>({x:sh.x+Math.cos(B.t*1.5+i*2.09)*74,y:sh.y+Math.sin(B.t*1.5+i*2.09)*74})):[];
  const burst=[];for(const s of this.shots){if(s.life&&(s.life-=dt)<=0){s.dead=1;continue}if(s.seek){const o=this.near(s.x,s.y,1e4,s.seen||[]);if(o){const a=Math.atan2(o.x-s.x,-(o.y-s.y)),V=H*.8;s.vx=lerp(s.vx,Math.sin(a)*V,1-Math.exp(-dt*7));s.vy=lerp(s.vy,-Math.cos(a)*V,1-Math.exp(-dt*7))}}
   s.x+=s.vx*dt;s.y+=s.vy*dt;if(!s.pierce&&this.sh.some(q=>Math.hypot(q.x-s.x,q.y-s.y)<17)){s.dead=1;continue}
   for(const o of this.foes){const X=s.x-o.x,Y=s.y-o.y,Q=o.rad+s.r+(s.long?6:0);if(X*X+Y*Y>Q*Q||o.hp<=0||s.seen?.includes(o))continue;if(s.pierce)(s.seen=s.seen||[]).push(o);this.hurt(o,s.flask?s.d*s.flask:s.d,s.w);
    // the flask lets all its particles go at once, in every direction
    if(s.flask){this.pop(s.x,s.y,'orange',.8);for(let i=0;i<s.flask;i++){const a=i*2.39996,v=H*(.3+.3*this.r());burst.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:s.d,w:s.w,r:Math.min(3.4,1.75*Math.sqrt(this.pow)),c:'orange',life:.32,seen:[o],ember:1})}}
    if(s.chain){let a=o;const got=[o];for(let i=0;i<s.chain;i++){const b=this.near(a.x,a.y,130,got);if(!b)break;this.arcs.push({a:[a.x,a.y],b:[b.x,b.y],t:0});this.hurt(b,s.d*3,s.w);got.push(b);a=b}}
    if(!s.pierce||--s.pierce<0){s.dead=1;break}}}
  if(burst.length)this.shots.push(...burst);
  if(this.wp.orbit){const m=this.n,k=this.wp.orbit;this.orb=[];for(let i=0;i<m;i++){const b=i%3,a=this.t*(3.6-b*.5)+i/m*6.283*3;this.orb.push([this.x+Math.cos(a)*(50+b*10+k*3),this.py-6+Math.sin(a)*(36+b*8+k*2)])}for(const[X,Y]of this.orb)for(const o of this.foes)if(o.hp>0&&Math.hypot(o.x-X,o.y-Y)<o.rad+5)this.hurt(o,this.dmg('orbit')*dt*9)}else this.orb=[];
  this.arcs.forEach(a=>a.t+=dt*6);this.arcs=this.arcs.filter(a=>a.t<1);
  for(const g of this.gates){g.y+=H*.2*dt;if(!g.hit&&Math.abs(g.y-this.py)<16&&this.x>W*LANE-6){g.hit=1;this.pop(W*(1+LANE)/2,g.y,g.k==='b'?'gray':'green');if(g.k==='n'||g.k==='b')this.n+=g.v;if(g.k==='m')this.n=Math.max(this.n+1,Math.round(this.n*1.2));if(g.k==='r')this.rate*=1.12;if(g.k==='p')this.pow*=1.15;this.n=clamp(this.n,1,NMAX)}}
  for(const o of this.foes)if(!o.boss&&!this.demo&&o.hp>0&&o.y>this.py+24){o.hp=0;this.hit(o.kind==='oligomer'?HARD.big:HARD.leak)}
  this.foes=this.foes.filter(o=>o.hp>0);this.shots=this.shots.filter(s=>!s.dead&&s.y>-20&&s.x>-20&&s.x<W+20&&s.y<H);this.gates=this.gates.filter(g=>!g.hit&&g.y<H);
  if(this.hp<=0){this.hp=0;this.mode='over'}}
 near(x,y,R,not){let b=null,m=R;for(const o of this.foes){if(o.hp<=0||not.includes(o)||o.y<-10)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<m){m=d;b=o}}return b}
 deal(){const a=Object.keys(WPN),out=[];while(out.length<3){const w=a[Math.floor(this.r()*a.length)];if(!out.includes(w)&&!(out.length===0&&this.wp[w]))out.push(w)}this.cards=out}
 pick(i){if(this.mode==='clear'&&this.cards[i]){const w=this.cards[i];this.wp[w]=(this.wp[w]||0)+1;this.ease=1;if(++this.stage>4){this.stage=0;this.cycle++}this.begin()}
  else if(this.mode==='over'){const s=this.save;this.n=s.n;this.rate=s.rate;this.pow=s.pow*1.08;this.ease*=.9;this.hp=100;this.begin()}}
}
let G;
function play(cfg){let d=$('#game');if(!d){d=document.body.appendChild(document.createElement('dialog'));d.id='game';d.innerHTML='<canvas tabindex="0" aria-label="Game. Steer with the pointer or the left and right arrow keys. Choose a weapon with 1, 2 or 3."></canvas><button>Close</button>';d.querySelector('button').onclick=()=>d.close()}
 d.showModal();const c=$('canvas',d),r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=r.width,H=r.height,x=c.getContext('2d');c.width=W*dpr;c.height=H*dpr;c.focus();G=new Game(W,H);if(cfg){Object.assign(G,cfg);G.begin()}let last=performance.now(),keys={},shown=0;
 const board=document.createElement('canvas');
 const cH=Math.min(132,(H*.71-24)/3-10),cardY=i=>H*.27+cH/2+i*(cH+10),PW=150,demos=[];
 c.onpointermove=e=>G.tx=clamp(e.clientX-r.left,18,W-18);c.onpointerdown=e=>{c.onpointermove(e);if(performance.now()-shown<500)return;if(G.mode==='over')G.pick(0);else if(G.mode==='clear'){const y=e.clientY-r.top;for(let i=0;i<3;i++)if(Math.abs(y-cardY(i))<cH/2)G.pick(i)}};
 d.onkeydown=e=>{if(e.key.startsWith('Arrow')){keys[e.key]=1;e.preventDefault()}else if('123'.includes(e.key))G.pick(+e.key-1);else if(e.key==='Enter'&&G.mode==='over'&&e.target===c)G.pick(0)};d.onkeyup=e=>delete keys[e.key];
 const S=SITE.skin,F=S.font,tx=(s,X,Y,z,al='center',w=600,cl=col('--ink'))=>{x.font=`${w} ${z}px ${F}`;x.textAlign=al;x.textBaseline='middle';x.fillStyle=cl;x.fillText(s,X,Y)},on=()=>isDark()?'#0d0e10':'#fff';let pm='';
 const wrap=(t,w,z)=>{x.font=`500 ${z}px ${F}`;const o=[''];for(const q of t.split(' ')){const l=o.at(-1),n=l?l+' '+q:q;if(x.measureText(n).width>w&&l)o.push(q);else o[o.length-1]=n}return o};
 // all particles of one color go into one path, however many there are
 const dots=(l,c)=>{if(!l.length)return;x.fillStyle=col('--f'+c);x.beginPath();for(const[X,Y,q]of l){x.moveTo(X+q,Y);x.arc(X,Y,q,0,6.2832)}x.fill()};
 const shots=g=>{const by={};for(const s of g.shots){const l=by[s.c]=by[s.c]||[];if(s.flask){for(let i=0;i<s.flask;i++){const q=Math.sqrt((i+.5)/s.flask)*s.r,a=i*2.39996+g.t*5;l.push([s.x+Math.cos(a)*q,s.y+Math.sin(a)*q,1.9])}}else if(!s.long)l.push([s.x,s.y,s.ember?s.r*(.4+s.life*2):s.r])}
  for(const c in by)dots(by[c],c);x.fillStyle=col('--fgreen');x.beginPath();for(const s of g.shots)if(s.long)x.rect(s.x-.9,s.y-s.long/2,1.8,s.long);x.fill();
  for(const a of g.arcs){x.globalAlpha=1-a.t;x.strokeStyle=col('--fpurple');x.lineWidth=2.5;x.beginPath();x.moveTo(...a.a);x.lineTo((a.a[0]+a.b[0])/2+9,(a.a[1]+a.b[1])/2-9);x.lineTo((a.a[0]+a.b[0])/2-7,(a.a[1]+a.b[1])/2+6);x.lineTo(...a.b);x.stroke();x.globalAlpha=1}};
 // the player carries its electrons in shells of 2, 8, 18 and so on, one dot for each
 const you=(g,R)=>{S.body(x,g.x,g.py,R,'blue',2,g.t);const l=[];let i=0;for(const[k,q]of[[2,6],[8,11.5],[18,17],[32,22.5],[50,28]]){const m=Math.min(k,g.n-i);if(m<=0)break;for(let e=0;e<m;e++){const a=g.t*(2.4-q*.05)*(q%2?-1:1)+e/m*6.2832;l.push([g.x+Math.cos(a)*(R+q),g.py+Math.sin(a)*(R+q),2.1])}i+=m}dots(l,'orange');if(g.orb?.length)dots(g.orb.map(([X,Y])=>[X,Y,2.6]),'orange')};
 const pops=g=>{for(const p of g.pops){x.globalAlpha=1-p.t;for(let k=0;k<7;k++)S.body(x,p.x+Math.cos(k*.9)*p.t*34*p.k,p.y+Math.sin(k*.9)*p.t*34*p.k,5*(1-p.t*.6)*Math.min(2,p.k),p.c,k,g.t,1);x.globalAlpha=1}};
 // a weapon at work: the game itself, small, with your own number of electrons and two or three targets
 const demo=(w,k)=>{const g=new Game(PW*1.5,(cH-14)*1.5);g.wp={[w]:k};g.n=G.n;g.pow=G.pow;g.rate=G.rate;const h=g.power()*(w==='xray'||w==='fret'||w==='burst'?.45:.8);g.demo=w==='xray'?[[.5,.4,h,13,'orange'],[.5,.13,h,13,'purple']]:w==='orbit'?[[.28,.62,h,11,'orange'],[.74,.62,h,11,'purple']]:[[.26,.2,h,12,'orange'],[.52,.13,h,12,'green'],[.78,.24,h,12,'purple']];return g};
 const preview=(g,X,Y,dt)=>{g.step(dt);x.save();x.beginPath();x.roundRect(X,Y,PW,cH-14,12);x.clip();x.fillStyle=col('--board');x.fillRect(X,Y,PW,cH-14);x.translate(X,Y);x.scale(1/1.5,1/1.5);for(const o of g.foes)S.body(x,o.x,o.y,o.rad*(o.hit?1.12:1),o.slow?'gray':o.c,o.p,g.t);shots(g);pops(g);you(g,12);x.restore()};
 // what a charge gives, in the lane: that many dots, quicker shots, or bigger ones
 const gate=g=>{const X=W*(1+LANE)/2,w=W*(1-LANE)-12,t=G.t,h=52,Y=g.y;S.slab(x,X,Y,w,h,g.k==='b'?'gray':g.k==='n'||g.k==='m'?'green':'blue');const c=on();x.fillStyle=c;x.beginPath();const d=(a,b,q)=>{x.moveTo(a+q,b);x.arc(a,b,q,0,6.2832)},up=t*1.1%1;
  if(g.k==='r'||g.k==='p'){for(let i=0;i<4;i++){const u=(t*(g.k==='r'?.8+1.1*(t%2.4>1.2):.8)+i/4)%1;d(X-24+u*48,Y-10,g.k==='p'?1.8+3.6*u:2.4)}}
  else{const m=g.k==='m'?Math.max(1,Math.round(G.n*.2)):Math.abs(g.v),k=Math.min(m,18),z=Math.min(9,54/Math.min(k,9)),e=Math.min(1,up*1.6);for(let i=0;i<k;i++){const q=i%9,row=Math.min(9,k-Math.floor(i/9)*9);const o=g.k==='b'?1-e:e;d(X+(q-(row-1)/2)*z,Y-12+Math.floor(i/9)*7+(g.k==='b'?-1:1)*(1-o)*6,2.6*Math.max(.12,o))}}
  x.fill();tx(g.s,X,Y+11,15,'center',750,c)};
 (function f(now){if(!d.open)return;const dt=Math.min(.04,(now-last)/1000);last=now;G.step(dt,keys);if(G.mode!==pm){pm=G.mode;shown=performance.now()}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);if(G.shake&&!RM.matches)x.translate(Math.sin(now*.09)*G.shake*14,Math.cos(now*.11)*G.shake*10);if(board.m!==mode){board.m=mode;board.width=W*dpr;board.height=H*dpr;const b=board.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);S.back(b,W,H,0)}x.drawImage(board,0,0,W,H);
  G.gates.forEach(gate);
  const bs=G.foes.filter(o=>o.boss);if(G.stage===0&&bs.length===2){x.strokeStyle=col('--ink');x.lineWidth=9;x.beginPath();x.moveTo(bs[0].x,bs[0].y);x.lineTo(bs[1].x,bs[1].y);x.stroke()}
  for(const o of[...G.foes].reverse()){const R=o.rad*(o.hit?1.1:1);if(o.kind==='dimer'){S.body(x,o.x-R*.5,o.y,R*.72,o.c,o.p,G.t);S.body(x,o.x+R*.5,o.y,R*.72,o.c,o.p+1,G.t)}else S.body(x,o.x,o.y,R,o.slow?'gray':o.c,o.p,G.t);if(o.boss||o.rad>=16)tx(Math.ceil(o.hp).toLocaleString('en-US'),o.x,o.y+1,o.boss?(o.seg!==undefined?12.5:o.rad>44?25:20):13,'center',750,on())}
  for(const q of G.sh||[])S.body(x,q.x,q.y,16,'blue',3,G.t);
  shots(G);
  for(const b of G.bolts){S.body(x,b.x,b.y,7,'purple',1,G.t,1)}
  pops(G);
  if(G.mode!=='over'){const R=13;you(G,R);const o=R+(G.n>60?36:G.n>28?30:G.n>10?25:G.n>2?19:14);tx(Math.round(G.n)+' e⁻',G.x+o+52>W?G.x-o:G.x+o,G.py+20,15,G.x+o+52>W?'right':'left',750)}
  // health: one wide bar under the player, in ten cells, with the last hit draining behind it
  {const X=14,w=W-28,y=H-40,h=26,k=G.hp/100,low=G.hp<=30;x.fillStyle=col('--ink');x.fillRect(X-3,y-3,w+6,h+6);x.fillStyle=col('--board');x.fillRect(X,y,w,h);x.fillStyle=col('--fpurple');x.fillRect(X,y,w*G.lag/100,h);x.fillStyle=G.hurtT>.2?col('--ink'):low?col('--forange'):col('--fgreen');x.fillRect(X,y,w*k,h);x.fillStyle=col('--ink');for(let i=1;i<10;i++)x.fillRect(X+w*i/10-1,y,2,h);const s=`Health ${Math.ceil(G.hp)}`;x.font=`700 15px ${F}`;const tw=x.measureText(s).width+16;x.fillRect(X-3,y-22,tw,20);tx(s,X+5,y-11.5,15,'left',700,on())}
  if(G.hurtT>0&&G.mode==='run'){x.globalAlpha=G.hurtT*.7;x.strokeStyle=col('--forange');x.lineWidth=14;x.strokeRect(0,0,W,H);x.globalAlpha=1}
  x.globalAlpha=.9;x.fillStyle=col('--off2');x.fillRect(0,0,W,42);x.globalAlpha=1;tx(`Stage ${G.stage+1}${G.cycle?', cycle '+(G.cycle+1):''}: ${STAGE[G.stage][0]}`,14,24,16,'left',700);tx(G.score.toLocaleString('en-US'),W-96,24,15,'right',500);
  if(G.boss&&G.mode==='run'){const hp=bs.reduce((s,o)=>s+Math.max(0,o.hp),0),w=W-28;x.fillStyle=col('--fgray');x.fillRect(14,46,w,10);x.fillStyle=col('--forange');x.fillRect(14,46,w*hp/G.boss.hp0,10);if(G.boss.t<2.4)tx(G.boss.name,W/2,H*.5,30,'center',750)}
  else if(G.mode==='run'&&G.msg>0){tx(STAGE[G.stage][0],W*.4,H*.36,32,'center',750);if(!G.lvl){tx('Every electron is one more particle to fire.',W*.4,H*.43,15);tx('Collect them on the right.',W*.4,H*.47,15)}else tx('Your electrons and weapons carry over.',W*.4,H*.43,15)}
  if(G.mode==='clear'||G.mode==='over'){x.globalAlpha=.86;x.fillStyle=col('--off2');x.fillRect(0,58,W,H-126);x.globalAlpha=1}
  if(G.mode==='clear'){tx(`${G.boss.name} neutralized`,W/2,H*.14,24,'center',750);tx(`Health is back up to ${Math.ceil(G.hp)}. Pick what to load next.`,W/2,H*.195,15,'center',500);
   if(demos.for!==G.cards){demos.for=G.cards;G.cards.forEach((w,i)=>demos[i]=demo(w,(G.wp[w]||0)+1))}
   G.cards.forEach((w,i)=>{const y=cardY(i),k=G.wp[w]||0,L=wrap(WPN[w][1],W-44-PW-40,14.5);S.slab(x,W/2,y,W-32,cH,['blue','green','purple'][i]);const t=y-(L.length*18+(k?18:0))/2;tx(WPN[w][0],32,t,19,'left',750,on());if(k)tx(`Level ${k+1}`,32,t+22,14.5,'left',700,on());L.forEach((l,j)=>tx(l,32,t+(k?42:24)+j*18,14.5,'left',500,on()));preview(demos[i],W-16-PW-7,y-cH/2+7,RM.matches?0:dt);if(RM.matches&&!demos[i].still){demos[i].still=1;for(let q=0;q<46;q++)demos[i].step(.025)}})}
  if(G.mode==='over'){tx('Decomposed',W/2,H*.4,34,'center',750);tx(`Stage ${G.stage+1+G.cycle*5}, ${G.score.toLocaleString('en-US')} points`,W/2,H*.47,16,'center',500);tx('Tap to run this stage again at full health',W/2,H*.53,16)}
  requestAnimationFrame(f)})(last)}
