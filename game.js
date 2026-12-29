// Hidden game. Left lane: molecules fall toward your product, and break into smaller ones when hit. Right lane: a stream of power-ups. You cannot be in both.
// Five stages, a boss at the end of each, and a weapon to pick in between. Charge and weapons carry over from stage to stage. The molecules are in foes.js.
// One electron is one particle: every shot of every weapon lets go of exactly as many particles as there are electrons.
// Rate upgrades make the shots come faster, and power upgrades make each particle bigger and stronger.
// Up to three abilities are held, and set off with a click, a tap or the space bar.
const WPN={
 ray:['Cathode ray','A fast, narrow beam','blue'],fan:['Corona','A fan that widens as you charge up','purple'],xray:['Hard X-ray','Goes through everything in line','green'],
 fret:['Energy transfer','Jumps from target to target','purple'],burst:['Exotherm','A flask that bursts on what it hits','orange'],seek:['Nucleophile','Finds the nearest target by itself','green'],
 orbit:['d-Orbitals','Circles you and shreds what it touches','orange'],cryo:['Cryostat','Slows whatever it hits','gray']};
// abilities: name, what it does, and how many seconds it lasts
const ABLE={bomb:['Quench','clears the small enemies',0],laser:['Laser','burns through everything above you',2.4],rewind:['Time reversal','takes back the last three seconds',0],cold:['Absolute zero','nearly stops the enemies',4.5],
 magnet:['Magnet','pulls in every power-up',7],chain:['Chain reaction','whatever breaks sets off its neighbors',6],twin:['Enantiomer','your mirror image fires too',8]};
const STAGE=[['Initiation','Peroxide'],['Propagation','Carbocation'],['Runaway','Living polymer'],['Poisoning','Poisoned catalyst'],['Explosion','Combinatorial explosion']];
// seconds between shots, and the punch of one particle
const FIRE={ray:[.26,.5],fan:[.4,.8],xray:[.5,.6],fret:[.42,.55],burst:[.62,1],seek:[.44,.42],orbit:[.38,.36],cryo:[.36,.42]};
// how much of each pattern lands on a moving target, measured, so that targets are as tough as the weapons are good
const LAND={ray:1,fan:.6,xray:1.1,fret:.9,burst:.9,seek:1.5,orbit:.9,cryo:.75};
// the charging lane starts here, as a share of the width
const LANE=.78,NMAX=99,HOLD=3;
const HARD={foe:.34,foeL:.012,foeT:.0035,boss:[14,12,15,10,10],bolt:9,heal:22};
// the stream on the right: seconds between power-ups, and how often each kind comes. Each is worth little, and there are many
//   e: an electron   m: a tenth more electrons   r: rate   p: power   h: health   s: a shell that stops hits   c: a catalyst, twice the rate for a while   a: an ability   b: takes electrons away
const DROP={every:.4,odds:{e:26,m:2,r:20,p:20,h:4,s:3,c:4,a:6,b:9}};
class Game{
 constructor(W,H,r=Math.random){Object.assign(this,{W,H,r,wp:{ray:1},stage:0,cycle:0,hp:100,lag:100,hurtT:0,score:0,mode:'cards',shake:0,pops:[],rings:[],txt:[],t:0,rate:1,pow:1,ease:1,bag:['bomb'],deck:[],met:new Set(),got:0});this.tx=this.x=W*.3;this.begin()}
 begin(){this.mode='run';this.st=0;this.n=Math.max(this.n||0,3+this.stage*2+this.cycle*6);this.save={n:this.n,rate:this.rate,pow:this.pow,hp:Math.max(70,this.hp),bag:[...this.bag]};this.ws=6;this.ls=9;this.foes=[];this.born=[];this.gates=[];this.row=[];this.shots=[];this.bolts=[];this.arcs=[];this.past=[];this.rec=0;this.rew=0;this.fx={};this.shell=0;this.wave=null;this.boss=null;this.fs=.6;this.gs=.3;this.cd={};this.cd2={};this.dps=0;this.msg=3.2;this.say=null}
 get py(){return this.H-(this.demo?30:92)}
 hit(d){if(this.shell>0){this.shell--;this.rings.push({x:this.x,y:this.py,R:46,t:0,c:'blue'});return}this.hp-=d;this.hurtT=.35;this.shake=Math.max(this.shake,d>9?.22:.12)}
 get lvl(){return this.stage+this.cycle*5}
 gap(w){return Math.max(.1,FIRE[w][0]/this.rate/(1+(this.wp[w]-1)*.12))}
 dmg(w){return FIRE[w][1]*this.pow*(1+(this.wp[w]-1)*.35)}
 pop(x,y,c,k=1){if(this.pops.length<70)this.pops.push({x,y,c,k,t:0})}
 note(s,x=this.x,y=this.py-34){if(this.demo)return;if(this.txt.length>5)this.txt.shift();this.txt.push({s,x,y,t:0})}
 // damage, with the place where it landed. Methane lets go of its hydrogens on the way
 hurt(o,d,w,X=o.x,Y=o.y){if(o.hp<=0||o.safe>0)return;o.hp-=d;o.hit=.09;this.dps+=d;if(w==='cryo')o.slow=1.6;if(o.hp<=0){this.kill(o,X,Y);return}
  if(MOLS[o.kind]?.peel&&!this.demo)while(o.at.length-1>Math.ceil(o.hp/o.m*4)){const[hx,hy]=o.P.at(-1);o.at=o.at.slice(0,-1);o.bd=o.bd.slice(0,-1);place(o);this.piece('H',o,Math.atan2(hy-o.y,hx-o.x),hx,hy)}}
 piece(kind,o,a,x,y,q={}){this.born.push(this.foe(kind,{x,y,b:o.b*KID,kx:Math.cos(a)*150,ky:Math.sin(a)*110-50,safe:.14,...q}))}
 kill(o,X,Y,whole){this.score+=o.boss?500:Math.ceil(5+(o.at.length-1)*3);this.pop(o.x,o.y,o.boss?'orange':o.at[0][3],o.boss?3:1);if(o.boss){this.shake=.5;return}if(this.demo)return;const m=MOLS[o.kind];
  if(m.loot)this.gates.push({k:'a',v:this.next(),x:o.x,y:o.y,fly:1});if(whole)return;
  if(m.cut&&o.at.length>2){let i=0,b=1e9;o.P.forEach((p,j)=>{const d=Math.hypot(p[0]-X,p[1]-Y);if(d<b){b=d;i=j}});i=clamp(i,1,o.at.length-2);
   for(const[f,t]of[[0,i],[i+1,o.at.length]]){const k=t-f,P=o.P.slice(f,t),x=P.reduce((s,p)=>s+p[0],0)/k,y=P.reduce((s,p)=>s+p[1],0)/k;this.born.push(this.foe('PE',{x,y,len:k,a:o.a,b:o.b,hp:o.m*.55*k/o.at.length,kx:(f?1:-1)*Math.cos(o.a)*110,ky:-30,safe:.14}))}}
  else m.to?.forEach((k,i,l)=>{const a=(o.a||0)+i*6.2832/l.length+(l.length===2?3.1416:0);this.piece(k,o,a,o.x+Math.cos(a)*o.rad*.5,o.y+Math.sin(a)*o.rad*.5)});
  if(m.bang){this.boom(o.x,o.y,112,o.b*2.6,'purple');this.shake=Math.max(this.shake,.16)}if(this.fx.chain>0)this.boom(o.x,o.y,88,o.b*1.3,'orange')}
 boom(x,y,R,d,c){if(this.rings.length<24)this.rings.push({x,y,R,t:0,c});for(const o of this.foes)if(o.hp>0&&!(o.safe>0)&&Math.hypot(o.x-x,o.y-y)-o.rad*.6<R)this.hurt(o,d,'boom')}
 // the toughness of a chlorine atom right now
 get unit(){const L=this.lvl;return Math.max(1.3+L*1.6+this.st*.05*(1+L*.45),this.power()*(HARD.foe+HARD.foeL*L+HARD.foeT*this.st))}
 foe(kind,q={}){const m=MOLS[kind],b=q.b??this.unit,hp=q.hp??b*m.hp,o={kind,x:this.W*(.08+this.r()*.6),v:m.v,p:this.r()*9,a:m.chain?(this.r()-.5)*.9:this.r()*6.28,spin:m.chain?(this.r()-.5)*.5:(this.r()-.5)*1.8,...q,b,hp,m:hp};
  const s=m.chain?polymerOf(q.len||m.chain):m;o.y=q.y??-50;build(o,s.at,s.bd,kind==='C60'||kind==='C6H6'?1.12:1.3);if(q.y===undefined)o.y=-o.rad;if(m.at?.length>1||m.chain)if(!this.met.has(kind)&&!this.demo){this.met.add(kind);o.tag=3}return o}
 // which enemy comes next: by the odds of this stage
 draw(ok=()=>1){const s=this.stage,l=Object.entries(MOLS).filter(([k,m])=>m.w[s]&&ok(k,m));let q=this.r()*l.reduce((a,[,m])=>a+m.w[s],0);for(const[k,m]of l)if((q-=m.w[s])<=0)return k;return'Cl'}
 // the abilities come in a shuffled order, so that each turns up before any comes twice
 next(){if(!this.deck.length){this.deck=Object.keys(ABLE);for(let i=this.deck.length-1;i>0;i--){const j=Math.floor(this.r()*(i+1));[this.deck[i],this.deck[j]]=[this.deck[j],this.deck[i]]}}return this.deck.pop()}
 spawnBoss(){const{W,stage,cycle}=this,base=[260,560,980,1600,2600][stage]*(1+cycle*1.8),est=this.power()*HARD.boss[stage]*this.ease,hp=Math.round(Math.max(base*.6,est)/10)*10,mk=(o,B)=>build({boss:1,x:W*.4,y:-70,hp,m:hp,v:1,a:0,p:this.r()*9,...o},...B);
  this.boss={hp0:hp,t:0,cd:2.5,name:STAGE[stage][1]};
  if(stage===0)this.foes.push(mk({id:'a',x:W*.28,hp:hp/2,m:hp/2},BOSS.peroxide(-1)),mk({id:'b',x:W*.48,hp:hp/2,m:hp/2},BOSS.peroxide(1)));
  else if(stage===2)for(let i=0;i<12;i++)this.foes.push(mk({id:i,seg:i,hp:hp/12,m:hp/12,y:-60-i*8},BOSS.link(i)));
  else this.foes.push(mk({ring:0},[0,BOSS.cation,0,BOSS.metal,BOSS.burst][stage](0)))}
 power(){let s=0;for(const w in this.wp)s+=this.n*this.dmg(w)/this.gap(w)*LAND[w];return s}
 // a shot is a small cloud of particles, one for every electron, arranged in the weapon's own way
 shoot(w,x=this.x){const{H,n}=this,y=this.py-18,d=this.dmg(w),V=H*1.05,k=this.wp[w],c=WPN[w][2],z=Math.min(3.4,1.75*Math.sqrt(this.pow)),S=(a,o={})=>{const v=V*(o.f||1);this.shots.push({x:x+(o.dx||0),y:y-(o.dy||0),vx:Math.sin(a)*v,vy:-Math.cos(a)*v,d,w,r:z,c,...o})},
  block=(cols,gx,gy,f)=>{for(let i=0;i<n;i++){const q=Math.floor(i/cols),m=Math.min(cols,n-q*cols),p=i-q*cols-(m-1)/2;f(p*gx,-q*gy,i)}};
  if(w==='fan'){const A=Math.min(1.15,.16+n*.014+k*.08),rows=Math.ceil(n/22),m=Math.ceil(n/rows);for(let i=0;i<n;i++){const q=Math.floor(i/m),e=Math.min(m,n-q*m);S(e>1?((i%m)/(e-1)-.5)*A:0,{dy:-q*9})}}
  else if(w==='xray')block(Math.min(30,n),3.2,16,(dx,dy)=>S(0,{dx,dy,pierce:99,r:2,long:13}));
  else if(w==='fret')block(Math.ceil(Math.sqrt(n)*.8),7,9,(dx,dy,i)=>S(0,{dx,dy,chain:i%4?0:2+k}));
  else if(w==='burst')S(0,{flask:n,r:5+Math.sqrt(n)*1.5,f:.7});
  else if(w==='seek')for(let i=0;i<n;i++)S((this.r()-.5)*2.2,{seek:1,f:.45+this.r()*.25});
  else if(w==='cryo')for(let i=0;i<n;i++)S((this.r()-.5)*.12,{dx:(this.r()-.5)*(16+Math.sqrt(n)*9),dy:-this.r()*(10+n*.7),f:.8,pierce:1});
  else block(w==='orbit'?2:Math.ceil(Math.sqrt(n*1.4)),5.4,6.5,(dx,dy)=>S(0,{dx,dy,f:1.1}))}
 // sets off one of the abilities you hold
 use(i=0){const k=this.bag[i];if(this.mode!=='run'||!k||this.rew>0||(k==='rewind'&&this.past.length<12))return false;this.bag.splice(i,1);this.say={s:ABLE[k][0],t:1.3};
  if(k==='bomb'){this.wave={x:this.x,y:this.py,R:20};this.shake=.3}else if(k==='rewind')this.back();else this.fx[k]=(this.fx[k]||0)+ABLE[k][2];return true}
 back(){this.rew=1;this.len=this.past.length;this.fx.laser=0;this.wave=null}
 gain(k){if(this.bag.length<HOLD){this.bag.push(k);this.say={s:ABLE[k][0]+': '+ABLE[k][1],t:2.4}}else{this.add(3);this.note('Full: +3 e⁻')}}
 // past the most electrons that can be carried, more of them turn into power
 add(v){const n=this.n+v;if(n>NMAX)this.pow*=1+.01*(n-NMAX);this.n=clamp(n,1,NMAX)}
 take(g){this.got++;const k=g.k;if(k==='e')this.add(1);else if(k==='m'){const v=Math.max(2,Math.round(this.n*.1));this.add(v);this.note('+'+v+' e⁻')}
  else if(k==='r'){this.rate*=1.022;this.note('Rate +2%')}else if(k==='p'){this.pow*=1.028;this.note('Power +3%')}else if(k==='h'){this.hp=Math.min(100,this.hp+3);this.note('Health +3')}
  else if(k==='s'){this.shell=3;this.say={s:'Noble gas shell: stops three hits',t:2}}else if(k==='c'){this.fx.cat=(this.fx.cat||0)+5;this.say={s:'Catalyst: twice the rate',t:2}}
  else if(k==='a')this.gain(g.v);else if(k==='b'){const v=Math.max(1,Math.round(this.n*.05));this.n=Math.max(1,this.n-v);this.note('−'+v+' e⁻')}
  this.pop(g.x,g.y,k==='b'?'gray':k==='e'||k==='m'?'orange':'green',.6)}
 // time reversal: a second in which everything runs backward. You keep what you have collected since
 rewind(dt){const b=this.past;this.rew=Math.max(0,this.rew-dt);const to=Math.floor(this.rew*this.len);let s;while(b.length>to&&b.length)s=b.pop();
  if(s){this.foes=s.foes;this.bolts=s.bolts;this.boss=s.boss;this.st=s.st;this.fs=s.fs;this.ws=s.ws;this.ls=s.ls;this.old=s.hp}
  for(const q of this.shots){q.x-=q.vx*dt*2;q.y-=q.vy*dt*2}this.shots=this.shots.filter(q=>q.y<this.py&&q.y>-20);for(const g of this.gates)if(!g.fly)g.y-=this.H*.5*dt;
  if(this.rew<=0){this.hp=Math.min(100,Math.max(this.hp,this.old||0,30));this.lag=this.hp;this.past=[];this.shots=[];this.gates=this.gates.filter(g=>g.y>-60)}}
 step(dt,keys={}){const{W,H}=this;this.t+=dt;this.hurtT=Math.max(0,this.hurtT-dt);this.lag=this.lag>this.hp?Math.max(this.hp,this.lag-dt*34):this.hp;this.shake=Math.max(0,this.shake-dt);
  const age=(l,k)=>{l.forEach(p=>p.t+=dt*k);return l.filter(p=>p.t<1)};this.pops=age(this.pops,2.4);this.rings=age(this.rings,2.6);this.txt=age(this.txt,1.1);if(this.say&&(this.say.t-=dt)<0)this.say=null;if(this.mode!=='run')return;
  if(keys.ArrowLeft)this.tx-=W*1.3*dt;if(keys.ArrowRight)this.tx+=W*1.3*dt;this.tx=clamp(this.tx,18,W-18);this.x=lerp(this.x,this.tx,1-Math.exp(-dt*14));
  if(this.rew>0){this.rewind(dt);return}
  if(!this.demo&&(this.rec-=dt)<0){this.rec=Math.max(0,this.rec+.05);this.past.push({foes:this.foes.map(o=>({...o})),bolts:this.bolts.map(b=>({...b})),boss:this.boss&&{...this.boss},hp:this.hp,st:this.st,fs:this.fs,ws:this.ws,ls:this.ls});if(this.past.length>60)this.past.shift()}
  for(const k in this.fx)this.fx[k]=Math.max(0,this.fx[k]-dt);const cold=this.fx.cold>0?.22:1,ct=dt*cold;this.st+=ct;this.msg-=dt;
  const L=this.lvl,T=22;
  if(this.demo){this.msg=0;this.tx=W*(.5+.16*Math.sin(this.t*1.3));if(this.foes.length<this.demo.length){this.wait=(this.wait||0)+dt;if(this.wait>.55){this.wait=0;const q=this.demo.find(q=>!this.foes.some(o=>o.q===q));this.foes.push(this.foe(q[3],{q,x:W*q[0],y:H*q[1],hp:q[2],b:1}))}}}else{
  if(!this.boss&&this.st>T)this.spawnBoss();
  // larger molecules are followed by a longer pause, since there is more in them to break
  if((this.fs-=ct)<0&&(!this.boss||this.stage===4)){const k=this.draw((k,m)=>this.st>6||!m.bang);this.fs=(this.boss?2.4:Math.max(.26,.86-L*.05-this.st*.017))*clamp(toll(k)/1.55,.5,3.4);this.foes.push(this.foe(k))}
  // now and then a fullerene drifts by with an ability inside
  if((this.ls-=ct)<0&&!this.boss){this.ls=13;this.foes.push(this.foe('C60'))}
  // a wave: a row that has to be cut through, sometimes with an explosive in the middle, or small ones that cross into the charging lane
  if((this.ws-=ct)<0&&!this.boss){this.ws=7.5-Math.min(2,L*.3);const m=5+Math.min(3,L);if(this.r()<.55||!L){const k=this.draw((k,q)=>q.w[this.stage]&&toll(k)<(L?2.2:1.2)&&!q.bang),big=MOLS[k].at.length>1,c=big?Math.min(m,5):m;for(let i=0;i<c;i++){const o=this.foe(L&&c%2&&i===(c-1)/2&&this.r()<.6?'NI3':k);o.x=W*(.08+.58*i/(c-1));o.y=-o.rad-Math.abs(i-(c-1)/2)*16;o.v=.95;this.foes.push(o)}}
   else for(let i=0;i<m;i++){const o=this.foe(i%2?'H':'H2');o.x=W*.2+i*8;o.y=-24-i*34;o.v=1.8;o.dx=W*.26;this.foes.push(o)}}
  // the stream of power-ups, with now and then a string of electrons
  if((this.gs-=dt)<0){let k=this.row.shift();if(!k){const O=DROP.odds;let q=this.r()*Object.values(O).reduce((a,b)=>a+b);for(k in O)if((q-=O[k])<=0)break;if((k==='r'||k==='p')&&this.n<14&&this.r()<.55)k='e';if(k==='e'&&this.r()<.14)this.row=Array(5).fill('e')}this.gs=this.row.length?.17:DROP.every*(this.boss?1.35:1)*(.8+this.r()*.4);this.side=!this.side;this.gates.push({k,x:W*(this.side?.838:.944),y:-26,v:k==='a'?this.next():0,p:this.r()*9})}
  }
  const cat=this.fx.cat>0?2:1,tw=this.fx.twin>0;this.x2=tw?clamp(W-this.x,18,W-18):null;
  for(const w in this.wp){this.cd[w]=(this.cd[w]??0)-dt*cat;if(this.cd[w]<0){this.cd[w]=this.gap(w);if(this.shots.length<3000){this.shoot(w);if(tw)this.shoot(w,this.x2)}}}
  // targets
  const B=this.boss;if(B)B.t+=ct;
  for(const o of this.foes){o.hit=Math.max(0,(o.hit||0)-dt);o.slow=Math.max(0,(o.slow||0)-dt);o.safe=Math.max(0,(o.safe||0)-dt);if(o.tag)o.tag=Math.max(0,o.tag-dt);const sl=(o.slow?.5:1)*cold;
   if(this.demo){o.x=W*o.q[0]+Math.sin(this.t*1.1+o.p)*5;o.a+=o.spin*dt;place(o);continue}
   if(!o.boss){o.a+=o.spin*sl*dt;if(o.kx||o.ky){o.x+=o.kx*dt*cold;o.y+=o.ky*dt*cold;const q=Math.exp(-dt*4.5*cold);o.kx=Math.abs(o.kx*q)<2?0:o.kx*q;o.ky=Math.abs(o.ky*q)<2?0:o.ky*q}
    o.y+=H*(.092+L*.009)*o.v*sl*dt;o.x+=(Math.sin(this.t*2+o.p)*36/(1+o.rad*.03)+(o.dx||0))*dt*sl;o.x=clamp(o.x,Math.min(o.rad,W*.3),o.dx?W-16:Math.max(W*.4,W*LANE-o.rad-4));place(o);
    // from the second stage, some of them fire back
    if(L&&MOLS[o.kind].fire&&o.y>30&&o.y<H*.5&&(o.cd=(o.cd??1+this.r()*2)-dt*cold)<0){o.cd=3.4-Math.min(1.4,L*.25);const a=(this.x-o.x)/(this.py-o.y);this.bolts.push({x:o.x,y:o.y+o.rad*.7,vx:a*H*.3,vy:H*.3})}
    if(o.y+o.rad>this.py-14&&touch(o,this.x,this.py,12)){o.hp=0;this.hit(this.harm(o));this.pop(o.x,o.y,o.at[0][3])}continue}
   const down=H*[.021,.02,.017,.018,.015][this.stage]*sl*dt;
   if(o.seg!==undefined){const q=B.t*.55-o.seg*.15;const X=W*.39+Math.sin(q*1.9)*W*.32,Y=lerp(o.y,H*.13+q*H*.03+Math.cos(q*3.1)*30+(o.seg?0:4),1-Math.exp(-ct*5));if(ct)o.a=Math.atan2(Y-o.y,X-o.x)||0;o.x=X;o.y=Y}
   else{o.y=o.y<H*.16?o.y+H*.14*ct:o.y+down;const mate=o.id&&this.foes.find(f=>f.boss&&f!==o&&f.hp>0);o.x=o.id?(mate?W*.39+(o.id==='a'?-1:1)*(42+Math.sin(B.t*1.3)*7)+Math.sin(B.t*.7)*W*.12:W*.39+Math.sin(B.t*1.7+(o.id==='a'?0:2))*W*.27):W*.39+Math.sin(B.t*.8)*W*.2;o.a=o.id?Math.sin(B.t*1.1)*.16:B.t*(this.stage===3?-.7:.45);
    if(this.stage===4){const k=Math.min(12,Math.floor((1-o.hp/o.m)*13));if(k!==o.ring){o.ring=k;build(o,...BOSS.burst(k))}}}place(o)}
  if(B){B.cd-=ct;const l=this.foes.filter(o=>o.boss&&o.hp>0);
   if(B.cd<0&&l.length){const o=l[Math.floor(this.r()*l.length)];B.cd=[1.35,1.6,1.2,1.7,1.75][this.stage]/(1+this.cycle*.2);const a=(this.x-o.x)/(this.py-o.y);for(const s of [[0],[-.24,0,.24],[-.1,.1],[-.2,0,.2],[-.13,.13]][this.stage])this.bolts.push({x:o.x,y:o.y+o.rad*.8,vx:(a+s)*H*(.34+L*.012),vy:H*(.34+L*.012)});if(this.stage===4&&l[0].hp<l[0].m*.9)l[0].hp=Math.min(l[0].m,l[0].hp+l[0].m*.012)}
   if(!l.length){this.foes.forEach(o=>this.pop(o.x,o.y,o.at[0][3]));this.foes=[];this.born=[];this.bolts=[];this.mode='clear';this.hp=Math.min(100,this.hp+HARD.heal);this.deal()}
   if(l.some(o=>o.y>this.py-36))this.hp=0}
  for(const b of this.bolts){b.x+=b.vx*ct;b.y+=b.vy*ct;if(Math.abs(b.y-this.py)<15&&Math.abs(b.x-this.x)<17){b.y=1e4;if(!this.shell)this.n=Math.max(1,this.n-Math.ceil(this.n*.03));this.hit(HARD.bolt);this.pop(this.x,this.py,'purple')}}this.bolts=this.bolts.filter(b=>b.y<H+10);
  // the quench: a front that runs outward and takes everything small, and a bite out of a boss
  if(this.wave){const q=this.wave,R=q.R;q.R+=H*1.5*dt;for(const o of this.foes){const d=Math.hypot(o.x-q.x,o.y-q.y);if(o.hp>0&&d<q.R&&(!o.boss||d>=R)){if(o.boss)this.hurt(o,this.boss.hp0*.08/(this.stage===2?6:this.stage?1:2),'bomb');else{o.hp=0;this.kill(o,o.x,o.y,1)}}}this.bolts=this.bolts.filter(b=>Math.hypot(b.x-q.x,b.y-q.y)>q.R);if(q.R>H*1.15)this.wave=null}
  // the laser: a column above you
  if(this.fx.laser>0)for(const X of tw?[this.x,this.x2]:[this.x])for(const o of this.foes)if(o.hp>0&&o.y<this.py&&o.P.some(p=>Math.abs(p[0]-X)<p[2]+11))this.hurt(o,this.power()*(o.boss?1.6:4)*dt,'laser',X,o.y);
  // shields on the poisoned catalyst: only piercing shots get through
  const sh=this.stage===3&&B?this.foes.find(o=>o.boss):null;this.sh=sh?[0,1,2].map(i=>({x:sh.x+Math.cos(B.t*1.5+i*2.09)*84,y:sh.y+Math.sin(B.t*1.5+i*2.09)*84})):[];
  const burst=[];for(const s of this.shots){if(s.life&&(s.life-=dt)<=0){s.dead=1;continue}if(s.seek){const o=this.near(s.x,s.y,1e4,s.seen||[]);if(o){const a=Math.atan2(o.x-s.x,-(o.y-s.y)),V=H*.8;s.vx=lerp(s.vx,Math.sin(a)*V,1-Math.exp(-dt*7));s.vy=lerp(s.vy,-Math.cos(a)*V,1-Math.exp(-dt*7))}}
   s.x+=s.vx*dt;s.y+=s.vy*dt;if(!s.pierce&&this.sh.some(q=>Math.hypot(q.x-s.x,q.y-s.y)<17)){s.dead=1;continue}
   for(const o of this.foes){const Q=o.rad+s.r+6,X=s.x-o.x,Y=s.y-o.y;if(X>Q||X<-Q||Y>Q||Y<-Q||o.hp<=0||o.safe>0||!touch(o,s.x,s.y,s.r+(s.long?6:0))||s.seen?.includes(o))continue;if(s.pierce)(s.seen=s.seen||[]).push(o);this.hurt(o,s.flask?s.d*s.flask:s.d,s.w,s.x,s.y);
    // the flask lets all its particles go at once, in every direction
    if(s.flask){this.pop(s.x,s.y,'orange',.8);for(let i=0;i<s.flask;i++){const a=i*2.39996,v=H*(.3+.3*this.r());burst.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:s.d,w:s.w,r:Math.min(3.4,1.75*Math.sqrt(this.pow)),c:'orange',life:.32,seen:[o],ember:1})}}
    if(s.chain){let a=o;const got=[o];for(let i=0;i<s.chain;i++){const b=this.near(a.x,a.y,130,got);if(!b)break;this.arcs.push({a:[a.x,a.y],b:[b.x,b.y],t:0});this.hurt(b,s.d*3,s.w);got.push(b);a=b}}
    if(!s.pierce||--s.pierce<0){s.dead=1;break}}}
  if(burst.length)this.shots.push(...burst);
  this.orb=[];if(this.wp.orbit){const m=this.n,k=this.wp.orbit;for(const X0 of tw?[this.x,this.x2]:[this.x])for(let i=0;i<m;i++){const b=i%3,a=this.t*(3.6-b*.5)+i/m*6.283*3;this.orb.push([X0+Math.cos(a)*(50+b*10+k*3),this.py-6+Math.sin(a)*(36+b*8+k*2)])}for(const[X,Y]of this.orb)for(const o of this.foes)if(o.hp>0&&touch(o,X,Y,4))this.hurt(o,this.dmg('orbit')*dt*9,'orbit',X,Y)}
  this.arcs.forEach(a=>a.t+=dt*6);this.arcs=this.arcs.filter(a=>a.t<1);
  // power-ups: anything good in the lane comes to you once you are there, and what takes electrons away has to be run into
  const inLane=this.x>W*LANE-6;for(const g of this.gates){const good=g.k!=='b',dx=this.x-g.x,dy=this.py-g.y,d=Math.hypot(dx,dy);if(good&&(g.fly||this.fx.magnet>0&&g.y>H*.08||inLane&&d<74)){g.pull=(g.pull||H*.25)+H*2.4*dt;const k=Math.min(1,g.pull*dt/(d||1));g.x+=dx*k;g.y+=dy*k}else g.y+=H*.2*dt;
   if(Math.hypot(this.x-g.x,this.py-g.y)<(good?26:23)){g.hit=1;this.take(g)}}
  for(const o of this.foes)if(!o.boss&&!this.demo&&o.hp>0&&o.y>this.py+22){o.hp=0;this.hit(this.harm(o));this.pop(o.x,o.y,o.at[0][3])}
  this.foes=this.foes.filter(o=>o.hp>0);if(this.born.length){this.foes.push(...this.born);this.born=[]}this.shots=this.shots.filter(s=>!s.dead&&s.y>-20&&s.x>-20&&s.x<W+20&&s.y<H);this.gates=this.gates.filter(g=>!g.hit&&g.y<H);
  // a time reversal in hand saves you by itself
  if(this.hp<=0&&this.mode==='run'){const i=this.bag.indexOf('rewind');if(i>=0&&this.past.length>11){this.bag.splice(i,1);this.hp=1;this.say={s:'Saved by time reversal',t:2.2};this.back()}else{this.hp=0;this.mode='over'}}}
 // what an enemy costs when it gets through: more for the bigger ones
 harm(o){return Math.round(Math.min(16,3+3.6*MOLS[o.kind].hp*(o.kind==='PE'?o.at.length/7:1)))}
 near(x,y,R,not){let b=null,m=R;for(const o of this.foes){if(o.hp<=0||o.safe>0||not.includes(o)||o.y<-10)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<m){m=d;b=o}}return b}
 deal(){const a=Object.keys(WPN),out=[];while(out.length<3){const w=a[Math.floor(this.r()*a.length)];if(!out.includes(w)&&!(out.length===0&&this.wp[w]))out.push(w)}this.cards=out}
 pick(i){if(this.mode==='clear'&&this.cards[i]){const w=this.cards[i];this.wp[w]=(this.wp[w]||0)+1;this.ease=1;if(++this.stage>4){this.stage=0;this.cycle++}this.begin()}
  else if(this.mode==='over'){const s=this.save;this.n=s.n;this.rate=s.rate;this.pow=s.pow*1.08;this.ease*=.9;this.hp=100;this.bag=s.bag.length?[...s.bag]:['bomb'];this.begin()}}
}
let G;
function play(cfg){let d=$('#game');if(!d){d=document.body.appendChild(document.createElement('dialog'));d.id='game';d.innerHTML='<canvas tabindex="0" aria-label="Game. Steer with the pointer, a finger or the left and right arrow keys. Click, tap or press the space bar to use an ability you hold. Choose a weapon with 1, 2 or 3."></canvas><button>Close</button>';d.querySelector('button').onclick=()=>d.close()}
 d.showModal();const c=$('canvas',d),r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=r.width,H=r.height,x=c.getContext('2d');c.width=W*dpr;c.height=H*dpr;c.focus();G=new Game(W,H);if(cfg){Object.assign(G,cfg);G.begin()}let last=performance.now(),keys={},shown=0;
 const board=document.createElement('canvas'),finger=matchMedia('(pointer:coarse)').matches;
 const cH=Math.min(132,(H*.71-24)/3-10),cardY=i=>H*.27+cH/2+i*(cH+10),PW=150,demos=[],slot=i=>[W-37-(HOLD-1-i)*50,H-29];
 // a mouse steers as it moves, and its button sets off an ability. A finger steers as it drags, and a short tap, or a tap with a second finger, sets one off
 let hold=null;const steer=e=>G.tx=clamp(e.clientX-r.left,18,W-18);
 c.onpointermove=e=>{if(e.pointerType==='touch'){if(hold?.id!==e.pointerId)return;if(!hold.on&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<9)return;hold.on=1}steer(e)};
 c.onpointerdown=e=>{const X=e.clientX-r.left,Y=e.clientY-r.top;if(G.mode==='over'||G.mode==='clear'){if(performance.now()-shown<600)return;if(G.mode==='over')G.pick(0);else for(let i=0;i<3;i++)if(Math.abs(Y-cardY(i))<cH/2){G.pick(i);break}return}
  if(e.button)return;for(let i=0;i<G.bag.length;i++){const[a,b]=slot(i);if(Math.hypot(X-a,Y-b)<25){G.use(i);return}}
  if(e.pointerType!=='touch'){steer(e);G.use()}else if(hold)G.use();else hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),e}};
 c.onpointerup=e=>{if(hold?.id===e.pointerId){if(!hold.on)G.use();hold=null}};c.onpointercancel=e=>{if(hold?.id===e.pointerId)hold=null};
 d.onkeydown=e=>{if(e.key.startsWith('Arrow')){keys[e.key]=1;e.preventDefault()}else if('123'.includes(e.key)){if(G.mode==='run')G.use(+e.key-1);else G.pick(+e.key-1)}else if(e.key===' '&&e.target===c){e.preventDefault();if(!e.repeat)G.use()}else if(e.key==='Enter'&&G.mode==='over'&&e.target===c)G.pick(0)};d.onkeyup=e=>delete keys[e.key];
 const S=SITE.skin,F=S.font,tx=(s,X,Y,z,al='center',w=600,cl=col('--ink'))=>{x.font=`${w} ${z}px ${F}`;x.textAlign=al;x.textBaseline='middle';x.fillStyle=cl;x.fillText(s,X,Y)},on=()=>isDark()?'#0d0e10':'#fff';let pm='';
 const wrap=(t,w,z)=>{x.font=`500 ${z}px ${F}`;const o=[''];for(const q of t.split(' ')){const l=o.at(-1),n=l?l+' '+q:q;if(x.measureText(n).width>w&&l)o.push(q);else o[o.length-1]=n}return o};
 const disk=(X,Y,q)=>{x.beginPath();x.arc(X,Y,Math.max(0,q),0,6.2832)},line=(...p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
 // all particles of one color go into one path, however many there are
 const dots=(l,c)=>{if(!l.length)return;x.fillStyle=col('--f'+c);x.beginPath();for(const[X,Y,q]of l){x.moveTo(X+q,Y);x.arc(X,Y,q,0,6.2832)}x.fill()};
 const shots=g=>{const by={};for(const s of g.shots){const l=by[s.c]=by[s.c]||[];if(s.flask){for(let i=0;i<s.flask;i++){const q=Math.sqrt((i+.5)/s.flask)*s.r,a=i*2.39996+g.t*5;l.push([s.x+Math.cos(a)*q,s.y+Math.sin(a)*q,1.9])}}else if(!s.long)l.push([s.x,s.y,s.ember?s.r*(.4+s.life*2):s.r])}
  for(const c in by)dots(by[c],c);x.fillStyle=col('--fgreen');x.beginPath();for(const s of g.shots)if(s.long)x.rect(s.x-.9,s.y-s.long/2,1.8,s.long);x.fill();
  for(const a of g.arcs){x.globalAlpha=1-a.t;x.strokeStyle=col('--fpurple');x.lineWidth=2.5;line(a.a,[(a.a[0]+a.b[0])/2+9,(a.a[1]+a.b[1])/2-9],[(a.a[0]+a.b[0])/2-7,(a.a[1]+a.b[1])/2+6],a.b);x.globalAlpha=1}};
 // a molecule: its bonds, one to three lines each, and its atoms on top
 const mol=(o,t)=>{const k=o.hit?1.12:1;x.strokeStyle=col(o.slow?'--fgray':'--fink');x.lineCap='round';for(const[i,j,n]of o.bd){const a=o.P[i],b=o.P[j],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=-(b[1]-a[1])/L,uy=(b[0]-a[0])/L;x.lineWidth=o.boss?8:n>2?2.4:n>1?3:4.4;for(let q=0;q<n;q++){const e=(q-(n-1)/2)*(n>2?4.6:6);line([a[0]+ux*e,a[1]+uy*e],[b[0]+ux*e,b[1]+uy*e])}}
  for(let i=o.P.length-1;i>=0;i--){const[X,Y,q]=o.P[i],C=o.slow?'gray':o.at[i][3];if(o.boss&&!i){S.body(x,X,Y,q*k,C,o.p,t);continue}x.fillStyle=col('--board');disk(X,Y,q*k+2);x.fill();x.fillStyle=col('--f'+C);disk(X,Y,q*k);x.fill()}};
 // the player carries its electrons in shells of 2, 8, 18 and so on, one dot for each
 const you=(g,R,X=g.x,ghost)=>{x.globalAlpha=ghost?.6:1;S.body(x,X,g.py,R,'blue',2,g.t);const l=[];let i=0;for(const[k,q]of[[2,6],[8,11.5],[18,17],[32,22.5],[50,28]]){const m=Math.min(k,g.n-i);if(m<=0)break;for(let e=0;e<m;e++){const a=(g.t*(2.4-q*.05)*(q%2?-1:1)+e/m*6.2832)*(ghost?-1:1);l.push([X+Math.cos(a)*(R+q),g.py+Math.sin(a)*(R+q),2.1])}i+=m}dots(l,'orange');x.globalAlpha=1;if(!ghost&&g.orb?.length)dots(g.orb.map(([X,Y])=>[X,Y,2.6]),'orange');
  if(!ghost)for(let i=0;i<g.shell;i++){x.strokeStyle=col('--blue');x.lineWidth=2.5;x.beginPath();x.arc(X,g.py,R+34+i*5,g.t*(1.2-i*.3),g.t*(1.2-i*.3)+5.2);x.stroke()}};
 const pops=g=>{for(const p of g.pops){x.globalAlpha=1-p.t;for(let k=0;k<7;k++)S.body(x,p.x+Math.cos(k*.9)*p.t*34*p.k,p.y+Math.sin(k*.9)*p.t*34*p.k,5*(1-p.t*.6)*Math.min(2,p.k),p.c,k,g.t,1);x.globalAlpha=1}
  for(const p of g.rings){x.globalAlpha=(1-p.t)*.9;x.strokeStyle=col('--f'+p.c);x.lineWidth=1+6*(1-p.t);disk(p.x,p.y,p.R*Math.sqrt(p.t));x.stroke();x.globalAlpha=1}};
 // a weapon at work: the game itself, small, with your own number of electrons and two or three targets
 const demo=(w,k)=>{const g=new Game(PW*1.5,(cH-14)*1.5);g.demo=w==='xray'?[[.5,.44,0,'Cl2'],[.5,.13,0,'O2']]:w==='orbit'?[[.24,.6,0,'O'],[.78,.6,0,'O']]:[[.24,.2,0,'Cl2'],[.52,.13,0,'O'],[.78,.26,0,'O2']];g.wp={[w]:k};g.n=G.n;g.pow=G.pow;g.rate=G.rate;const h=g.power()*(w==='xray'||w==='fret'||w==='burst'?.45:.8);g.demo.forEach(q=>q[2]=h);return g};
 const preview=(g,X,Y,dt)=>{g.step(dt);x.save();x.beginPath();x.roundRect(X,Y,PW,cH-14,12);x.clip();x.fillStyle=col('--board');x.fillRect(X,Y,PW,cH-14);x.translate(X,Y);x.scale(1/1.5,1/1.5);for(const o of g.foes)mol(o,g.t);shots(g);pops(g);you(g,12);x.restore()};
 // the signs on the power-ups, about 20 px across
 const icon=(k,X,Y,s=1)=>{const c=x.fillStyle;x.save();x.translate(X,Y);x.scale(s,s);x.strokeStyle=c;x.lineWidth=2.6;x.lineCap='round';x.lineJoin='round';const o=(a,b,q)=>{disk(a,b,q);x.fill()};
  if(k==='bomb'){o(0,0,4);for(let i=0;i<8;i++){const a=i*.7854,q=i%2?8.5:10.5;o(Math.cos(a)*q,Math.sin(a)*q,1.7)}}
  else if(k==='laser'){x.lineWidth=3.4;line([0,-6],[0,5]);x.fillRect(-7,6,14,4.6);x.lineWidth=2;for(const q of[-1,1]){line([q*3.5,-8],[q*7,-11]);line([q*4.5,-4],[q*9,-4])}}
  else if(k==='rewind')for(const a of[-9,1]){x.beginPath();x.moveTo(a,0);x.lineTo(a+9,-7.5);x.lineTo(a+9,7.5);x.fill()}
  else if(k==='cold')for(let i=0;i<3;i++){const a=i*1.0472+.5236;line([Math.cos(a)*10,Math.sin(a)*10],[-Math.cos(a)*10,-Math.sin(a)*10]);o(Math.cos(a)*10,Math.sin(a)*10,2.3);o(-Math.cos(a)*10,-Math.sin(a)*10,2.3)}
  else if(k==='magnet'){x.lineWidth=5;x.lineCap='butt';x.beginPath();x.moveTo(-6.5,-9);x.lineTo(-6.5,1);x.arc(0,1,6.5,Math.PI,0,true);x.lineTo(6.5,-9);x.stroke();x.fillStyle=c;x.fillRect(-10,-10.5,7,1.6);x.fillRect(3,-10.5,7,1.6)}
  else if(k==='chain'){line([-8,6],[0,-7],[8,6]);o(-8,6,4.2);o(0,-7,4.2);o(8,6,4.2)}
  else if(k==='twin'){x.lineWidth=1.6;line([0,-10],[0,10]);for(const q of[-1,1]){x.beginPath();x.moveTo(q*3.5,-7);x.lineTo(q*3.5,7);x.lineTo(q*11.5,7);x.fill()}}
  else if(k==='r')for(const a of[-6,1]){line([-6,a+5],[0,a-1],[6,a+5])}
  else if(k==='p'){o(-8,0,2.4);o(3.5,0,6.6)}
  else if(k==='h'){x.lineWidth=5;x.lineCap='butt';line([-8,0],[8,0]);line([0,-8],[0,8])}
  else if(k==='s'){o(0,0,3.4);disk(0,0,8.5);x.stroke()}
  else if(k==='c'){x.beginPath();x.moveTo(3,-10);x.lineTo(-7,2);x.lineTo(-1,2);x.lineTo(-3,10);x.lineTo(7,-2);x.lineTo(1,-2);x.fill()}
  else if(k==='e'){x.lineWidth=3;line([-4.5,0],[4.5,0])}
  else if(k==='m'){x.lineWidth=2.6;line([-9,0],[-3,0]);line([3,0],[9,0])}
  else if(k==='b'){line([-5,-5],[5,5]);line([5,-5],[-5,5])}x.restore()};
 const chip=g=>{const{x:X,y:Y,k}=g,z={e:11,m:15,b:14,a:21}[k]||16;if(k==='b'){x.strokeStyle=col('--gray');x.lineWidth=3;disk(X,Y,z);x.stroke();x.fillStyle=col('--gray');icon(k,X,Y);return}
  if(k==='a'){x.fillStyle=col('--ink');disk(X,Y,z);x.fill();x.strokeStyle=col('--ink');x.lineWidth=2;x.globalAlpha=RM.matches?.6:.35+.35*Math.sin(G.t*6);disk(X,Y,z+5);x.stroke();x.globalAlpha=1;x.fillStyle=col('--board');icon(g.v,X,Y);return}
  x.fillStyle=col({e:'--forange',m:'--forange',h:'--fgreen',s:'--fgreen',c:'--fgreen'}[k]||'--fblue');disk(X,Y,z);x.fill();x.fillStyle=k==='e'||k==='m'?on():'#fff';icon(k,X,Y,.86)};
 (function f(now){if(!d.open)return;const dt=Math.min(.04,(now-last)/1000);last=now;if(hold&&!hold.on&&now-hold.t>190){hold.on=1;steer(hold.e)}for(let i=0,k=dt>.02?2:1;i<k;i++)G.step(dt/k,keys);if(G.mode!==pm){pm=G.mode;shown=performance.now()}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);if(G.shake&&!RM.matches)x.translate(Math.sin(now*.09)*G.shake*14,Math.cos(now*.11)*G.shake*10);if(board.m!==mode){board.m=mode;board.width=W*dpr;board.height=H*dpr;const b=board.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);S.back(b,W,H,0)}x.drawImage(board,0,0,W,H);
  if(G.fx.cold>0){x.globalAlpha=.16*Math.min(1,G.fx.cold);x.fillStyle=col('--fblue');x.fillRect(0,0,W*LANE,H);x.globalAlpha=1}
  if(G.fx.laser>0)for(const X of G.x2!==null&&G.x2!==undefined?[G.x,G.x2]:[G.x]){const w=22*Math.min(1,G.fx.laser*4);x.globalAlpha=.35;x.fillStyle=col('--forange');x.fillRect(X-w,42,w*2,G.py-54);x.globalAlpha=1;x.fillRect(X-w*.45,42,w*.9,G.py-54);x.fillStyle='#fff';x.fillRect(X-w*.14,42,w*.28,G.py-54)}
  G.gates.forEach(g=>g.fly||chip(g));
  const bs=G.foes.filter(o=>o.boss);if(G.stage===0&&bs.length===2){x.strokeStyle=col('--fink');x.lineWidth=9;line([bs[0].x,bs[0].y],[bs[1].x,bs[1].y])}
  for(const o of[...G.foes].reverse()){mol(o,G.t);if(o.boss)tx(Math.ceil(o.hp).toLocaleString('en-US'),o.x,o.y+1,o.seg!==undefined?12.5:o.at[0][2]>29?19:17,'center',750,on());else if(o.kind==='C60'){x.globalAlpha=.5+.5*Math.sin(G.t*5)**2;x.strokeStyle=col('--fgreen');x.lineWidth=2.5;disk(o.x,o.y,14);x.stroke();x.globalAlpha=1}}
  for(const o of G.foes)if(o.tag>0&&!o.boss&&o.y>30){x.globalAlpha=Math.min(1,o.tag*2);const m=MOLS[o.kind];x.font=`650 14px ${F}`;const s=m.n+', '+m.f,w=x.measureText(s).width/2+8,X=clamp(o.x,w+4,W*LANE-w),Y=o.y+o.rad+16;x.fillStyle=col('--off2');x.beginPath();x.roundRect(X-w,Y-12,w*2,24,8);x.fill();tx(s,X,Y+1,14,'center',650);x.globalAlpha=1}
  for(const q of G.sh||[])S.body(x,q.x,q.y,16,'blue',3,G.t);
  shots(G);
  for(const b of G.bolts){S.body(x,b.x,b.y,7,'purple',1,G.t,1)}
  pops(G);if(G.wave){x.strokeStyle=col('--fblue');for(const[a,w]of[[0,12],[-22,5],[-38,2.5]]){x.lineWidth=w;disk(G.wave.x,G.wave.y,G.wave.R+a);x.stroke()}}
  G.gates.forEach(g=>g.fly&&chip(g));
  if(G.mode!=='over'){const R=13;if(G.fx.twin>0&&G.x2!==null&&G.x2!==undefined)you(G,R,G.x2,1);you(G,R);const o=R+(G.n>60?36:G.n>28?30:G.n>10?25:G.n>2?19:14)+(G.shell?18:0);tx(Math.round(G.n)+' e⁻',G.x+o+52>W?G.x-o:G.x+o,G.py+14,15,G.x+o+52>W?'right':'left',750);if(G.fx.magnet>0){x.strokeStyle=col('--fgreen');x.lineWidth=2;for(let i=0;i<3;i++){const u=1-(G.t*1.2+i/3)%1;x.globalAlpha=(1-u)*.8;disk(G.x,G.py,30+u*70);x.stroke()}x.globalAlpha=1}}
  for(const p of G.txt){x.globalAlpha=Math.min(1,(1-p.t)*2);tx(p.s,clamp(p.x,44,W-46),p.y-p.t*46,15,'center',700);x.globalAlpha=1}
  if(G.rew>0){x.globalAlpha=.2;x.fillStyle=col('--fpurple');x.fillRect(0,0,W,H);x.globalAlpha=.85;x.fillStyle=col('--ink');for(let i=0;i<3;i++)icon('rewind',W*.39-44+((i*44-G.t*(RM.matches?0:140))%132+132)%132-22,H*.42,1.9);x.globalAlpha=1}
  // health: a bar under the player, in ten cells, with the last hit draining behind it, and beside it the abilities you hold
  {const X=14,w=slot(0)[0]-38-X,y=H-42,h=26,k=G.hp/100,low=G.hp<=30;x.fillStyle=col('--ink');x.fillRect(X-3,y-3,w+6,h+6);x.fillStyle=col('--board');x.fillRect(X,y,w,h);x.fillStyle=col('--fpurple');x.fillRect(X,y,w*G.lag/100,h);x.fillStyle=G.hurtT>.2?col('--ink'):low?col('--forange'):col('--fgreen');x.fillRect(X,y,w*k,h);x.fillStyle=col('--ink');for(let i=1;i<10;i++)x.fillRect(X+w*i/10-1,y,2,h);const s=`Health ${Math.ceil(G.hp)}`;x.font=`700 15px ${F}`;const tw=x.measureText(s).width+16;x.fillRect(X-3,y-22,tw,20);tx(s,X+5,y-11.5,15,'left',700,on());
   for(let i=0;i<HOLD;i++){const[a,b]=slot(i),k=G.bag[i];x.fillStyle=col(k?'--ink':'--board');disk(a,b,21);x.fill();x.strokeStyle=col(k?'--ink':'--gray');x.lineWidth=2;if(!k){disk(a,b,20);x.stroke()}else{x.fillStyle=col('--board');icon(k,a,b,1.1);if(!i){x.strokeStyle=col('--forange');x.lineWidth=3;disk(a,b,22.5);x.stroke()}}}}
  if(G.hurtT>0&&G.mode==='run'){x.globalAlpha=G.hurtT*.7;x.strokeStyle=col('--forange');x.lineWidth=14;x.strokeRect(0,0,W,H);x.globalAlpha=1}
  x.globalAlpha=.9;x.fillStyle=col('--off2');x.fillRect(0,0,W,42);x.globalAlpha=1;tx(`Stage ${G.stage+1}${G.cycle?', cycle '+(G.cycle+1):''}: ${STAGE[G.stage][0]}`,14,24,16,'left',700);tx(G.score.toLocaleString('en-US'),W-96,24,15,'right',500);
  let top=62;if(G.boss&&G.mode==='run'){const hp=bs.reduce((s,o)=>s+Math.max(0,o.hp),0),w=W-28;x.fillStyle=col('--fgray');x.fillRect(14,46,w,10);x.fillStyle=col('--forange');x.fillRect(14,46,w*hp/G.boss.hp0,10);top=76;if(G.boss.t<2.4)tx(G.boss.name,W/2,H*.5,30,'center',750)}
  else if(G.mode==='run'&&G.msg>0){tx(STAGE[G.stage][0],W*.39,H*.34,32,'center',750);if(!G.lvl)[['Every electron is one more particle to fire.',15],['Collect them on the right.',15],[(finger?'Tap':'Click')+' to use the ability you hold.',15]].forEach(([s,z],i)=>tx(s,W*.39,H*.41+i*24,z));else tx('Your electrons and weapons carry over.',W*.39,H*.41,15)}
  // what is running, and for how long
  if(G.mode==='run')for(const k in G.fx)if(G.fx[k]>0){const s=k==='cat'?'Catalyst':ABLE[k][0],l=k==='cat'?5:ABLE[k][2];x.font=`700 14px ${F}`;x.globalAlpha=.8;x.fillStyle=col('--off2');x.beginPath();x.roundRect(8,top-11,Math.max(102,x.measureText(s).width+12),26,7);x.fill();x.globalAlpha=1;tx(s,14,top,14,'left',700);x.fillStyle=col('--ink');x.fillRect(14,top+9,Math.min(1,G.fx[k]/l)*90,3);top+=31}
  if(G.say&&G.mode==='run'){x.globalAlpha=Math.min(1,G.say.t*3);x.font=`700 15px ${F}`;const L=wrap(G.say.s,W*LANE-40,15);x.font=`700 15px ${F}`;const w=Math.max(...L.map(l=>x.measureText(l).width))/2+12,Y=G.py-78-L.length*10;x.fillStyle=col('--ink');x.beginPath();x.roundRect(W*.39-w,Y-15,w*2,L.length*20+10,10);x.fill();L.forEach((l,i)=>tx(l,W*.39,Y+1+i*20,15,'center',700,col('--board')));x.globalAlpha=1}
  if(G.mode==='clear'||G.mode==='over'){x.globalAlpha=.86;x.fillStyle=col('--off2');x.fillRect(0,58,W,H-126);x.globalAlpha=1}
  if(G.mode==='clear'){tx(`${G.boss.name} neutralized`,W/2,H*.14,Math.min(24,W*.05),'center',750);tx(`Health is back up to ${Math.ceil(G.hp)}. Pick what to load next.`,W/2,H*.195,15,'center',500);
   if(demos.for!==G.cards){demos.for=G.cards;G.cards.forEach((w,i)=>demos[i]=demo(w,(G.wp[w]||0)+1))}
   G.cards.forEach((w,i)=>{const y=cardY(i),k=G.wp[w]||0,L=wrap(WPN[w][1],W-44-PW-40,14.5);S.slab(x,W/2,y,W-32,cH,['blue','green','purple'][i]);const t=y-(L.length*18+(k?18:0))/2;tx(WPN[w][0],32,t,19,'left',750,on());if(k)tx(`Level ${k+1}`,32,t+22,14.5,'left',700,on());L.forEach((l,j)=>tx(l,32,t+(k?42:24)+j*18,14.5,'left',500,on()));preview(demos[i],W-16-PW-7,y-cH/2+7,RM.matches?0:dt);if(RM.matches&&!demos[i].still){demos[i].still=1;for(let q=0;q<46;q++)demos[i].step(.025)}})}
  if(G.mode==='over'){tx('Decomposed',W/2,H*.4,34,'center',750);tx(`Stage ${G.stage+1+G.cycle*5}, ${G.score.toLocaleString('en-US')} points`,W/2,H*.47,16,'center',500);tx((finger?'Tap':'Click')+' to run this stage again at full health',W/2,H*.53,16)}
  requestAnimationFrame(f)})(last)}
