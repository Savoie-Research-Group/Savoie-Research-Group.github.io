// Page content. The parts the wall supplies:
// SITE.paint draws the wall for a page; SITE.title sets a title in that version's lettering.
const byYear=years.slice().reverse().map(y=>D.pubs.filter(p=>p.y===y)),mostPapers=Math.max(...byYear.map(a=>a.length));
// numbered from the first paper up, so a paper keeps its number as new ones arrive
const li=p=>`<li><span class="no">${D.pubs.length-D.pubs.indexOf(p)}</span>${link(p.u,esc(p.t))}<small>${esc(p.a)}. ${esc(p.v||p.j)}</small></li>`;
const footer=`<footer><span>Savoie Research Group, University of Notre Dame</span><button data-game aria-label="An unpaired electron"></button></footer>`;
$('#menu').innerHTML=`<a class="brand" href="#home">Savoie Research Group</a><nav aria-label="Pages">${nav('tb')}</nav>`;
$('#menu').insertAdjacentHTML('beforebegin','<div id="scrim"></div><button id="mb" aria-expanded="false" aria-controls="menu"><i aria-hidden="true">'+'<b></b>'.repeat(6)+'</i><span>Menu</span></button>');
document.body.insertAdjacentHTML('beforeend','<button id="dn"><i></i><span></span></button><p id="tip" hidden></p>');
$('#app').insertAdjacentHTML('afterend',footer);
const lab=()=>{$('#dn span').textContent=isDark()?'Day':'Night'};themeFns.push(lab);lab();$('#dn').addEventListener('click',flip);

// What each page's header is made of, in header units. Real data where there is some: people are people, papers are papers.
const hs=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const ttl=t=>`<h1 class="ft" aria-label="${t}" data-t="${t}"></h1>`;
const head=(t,c='')=>`<header class="hero sub ${c}"><div class="hp">${ttl(t)}</div><div class="art" data-k="0"></div><button id="cap"></button></header>`;
let ht=0;

// ---- home: the transformer, its controls, and the scene it is driving
const chips=(a,g,f)=>g.map((G,i)=>`<li class="g g${i}"><h3>${G}</h3><ol>${a.map((q,j)=>q[0]===i?f(q,j):'').join('')}</ol></li>`).join('');
const homeView=()=>`<section class="home"><div class="ttl"><h1 class="ft" id="tn"></h1><p id="tq" class="on"></p></div><div class="tabs" role="group" aria-label="Project">${TASKS.map((T,i)=>`<button data-a="${i}" style="--c:var(--f${T.c})">${T.name}</button>`).join('')}</div>
 <div class="tf"><div id="tf" role="img" aria-label="A transformer. Inputs pass through three attention layers, then cross-attention writes the outputs one at a time."></div><div class="stn">${STN.map((s,i)=>`<button data-st="${i}">${s[0]}</button>`).join('')}</div><ol id="ins" aria-label="Inputs. Press one to hide it from the model."></ol><ol id="outs" aria-label="Outputs"></ol></div>
 <div class="low"><div class="ctl"><p id="say"></p><div class="hds" role="group" aria-label="Attention heads"><button data-h="-1">All heads</button>${HEADS.map((h,i)=>`<button data-h="${i}">${h}</button>`).join('')}${RM.matches?'':'<button id="pause">Pause</button>'}</div></div>
 <figure class="sc"><canvas id="sc" role="img" aria-label="The current project's own animation"></canvas><figcaption id="eg"></figcaption></figure></div></section>
 <section class="sec two"><div><h2>Every project here is a new mapping</h2><p>We start from what is known about a problem and learn the function that leads to what is wanted. The model above is laid out like the ones we use: inputs become vectors, attention lets them inform each other, and the answer is written one piece at a time. Press an input to hide it and see what the answer loses. The attention pattern is set by hand from the chemistry, to illustrate the idea.</p></div><div><h2><a href="#post">${D.post.title}</a></h2><p>${D.post.sum}</p><p>${D.post.by}, ${D.post.date}</p></div></section>
 <section class="sec"><h2>Latest papers</h2><ul class="papers">${D.pubs.slice(0,5).map(li).join('')}</ul></section>`;
let geo={},gk='';
function measure(){const f=$('.tf');if(!f)return;const r=f.getBoundingClientRect(),b=s=>$$(s).map(e=>{const q=e.getBoundingClientRect();return{x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height,cx:q.left-r.left+q.width/2,cy:q.top-r.top+q.height/2}}),i=b('#ins button'),o=b('#outs button');geo={W:r.width,H:r.height,i,o,x0:Math.max(...i.map(q=>q.x+q.w)),x1:Math.min(...o.map(q=>q.x))};if(innerWidth<861)Object.assign(geo,{v:true,x0:8,x1:r.width-8,y0:Math.max(...i.map(q=>q.y+q.h)),y1:Math.min(...o.map(q=>q.y))-20})}
// station boundaries as fractions of the space between inputs and outputs
const ST=[0,.08,.285,.49,.695,.9,1],SX=(l,f=0)=>geo.x0+(geo.x1-geo.x0)*lerp(ST[l],ST[l+1],f);
function fillHome(){const T=Q.T;{const h=$('#tn');h.dataset.t=T.name;h.setAttribute('aria-label',T.name);titles()};$('#tq').innerHTML=T.q;const pb=pubFor(Q.a);$('#eg').innerHTML=`<b>${T.eg}</b> ${link(pb.u,esc(pb.t))}`;
 document.documentElement.style.setProperty('--fill',`var(--f${T.c})`);document.documentElement.style.setProperty('--acc',`var(--${T.c})`);
 $('#ins').innerHTML=chips(T.in,T.gi,(q,j)=>`<li><button data-i="${j}" style="--c:var(--f${GC[q[0]]})">${q[1]}</button></li>`);$('#outs').innerHTML=chips(T.out,T.go,(q,j)=>`<li><button data-o="${j}"><span></span><i></i></button></li>`);
 $$('#ins button').forEach(b=>b.onclick=()=>Q.toggle(+b.dataset.i));$$('#outs button').forEach(b=>{const k=+b.dataset.o,on=()=>{Q.focus=k;live(1)},off=()=>{Q.focus=-1;live(1)};b.onpointerenter=b.onfocus=on;b.onpointerleave=b.onblur=off;b.onclick=on});live(1);measure();SITE.reset?.()}
let lk='';
function live(force){const key=[Q.phase(),Q.cur,Math.floor(Q.k),Q.on.join(''),Q.head,Q.focus,Q.paused].join();if(key===lk&&!force)return;lk=key;if(!$('#say'))return;$('#say').innerHTML=Q.caption();
 $$('#ins button').forEach((b,i)=>{b.setAttribute('aria-pressed',Q.on[i]);b.title=Q.on[i]?'Hide this input':'Show this input'});
 $$('#outs button').forEach((b,k)=>{const got=k<Math.floor(Q.k)||Q.k>=Q.K,now=k===Q.cur&&Q.phase()>=L+1;b.classList.toggle('got',got||now);b.classList.toggle('now',now&&(Q.phase()===L+1||Q.focus===k));const c=Q.conf[k],q=Math.round((c>.5?c:1-c)*100);b.classList.toggle('flip',c<=.5);b.firstChild.textContent=got||now?Q.lab(k):'…';b.lastChild.textContent=got||now?q+'%':'';b.style.setProperty('--p',q+'%')});
 $$('.stn button').forEach((b,i)=>b.classList.toggle('now',i===Math.min(5,Q.phase())));$$('[data-h]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.h===Q.head));$$('.tabs [data-a]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.a===Q.a));const p=$('#pause');if(p)p.textContent=Q.paused?'Play':'Pause'}
const fit=(c,W,H)=>{const d=Math.min(2,devicePixelRatio||1);if(c.width!==(W*d|0)||c.height!==(H*d|0)){c.width=W*d;c.height=H*d}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);return x};
function afterHome(){let lastA=-1;Q.subs=[()=>{if(Q.a!==lastA){lastA=Q.a;fillHome()}else live(1)}];Q.area(Q.a,true);
 $$('.tabs [data-a]').forEach(b=>b.onclick=()=>{Q.stay=true;Q.area(+b.dataset.a)});$$('[data-h]').forEach(b=>b.onclick=()=>{Q.head=+b.dataset.h;live(1);poke()});$$('[data-st]').forEach(b=>b.onclick=()=>{$('#say').innerHTML=`<b>${STN[b.dataset.st][0]}.</b> ${STN[b.dataset.st][1]}`});const p=$('#pause');if(p)p.onclick=()=>{Q.paused=!Q.paused;live(1)};
 document.fonts.ready.then(()=>{measure();SITE.reset?.();poke()});
 loop((dt,t)=>{Q.step(dt);live();const f=$('.tf');if(Math.abs(f.clientWidth-geo.W)>1||Math.abs(f.clientHeight-geo.H)>1){measure();SITE.reset?.()}const s=$('#sc'),q=s.getBoundingClientRect();if(q.bottom>0&&q.top<innerHeight)SITE.scene(s,SITE.P,t,Q.a,Q.p,Q.conf.every(c=>c>.5))})}
// a problem's papers are named by how their titles start, or written out in full if they are not on the publications page
const ref=r=>{const p=typeof r==='string'?D.pub(r):r;return`<li>${link(p.u,esc(p.t))}<small>${esc(p.v||p.j)}</small></li>`};
const refs=r=>`<ul class="refs" aria-label="Papers">${r.map(ref).join('')}</ul>`,drop=(t,b)=>`<details><summary>${t}</summary>${b}</details>`;
const prob=i=>{const p=D.problems[i];return drop(esc(p.t),`<p>${esc(p.p)}</p>${p.r?refs(p.r):''}`)};
// one entry of the research page or of the data and code page: its picture on one side, and its name, subtitle and the rest on the other.
// tap names what a press on the picture does, for pictures that answer to one
const entry=(i,{n,c,q,tap,name},rest)=>`<section class="pj" style="--c:var(--f${c});--ct:var(--${c})"><div class="fig"><div class="art" data-j="${i}" ${tap?`role="button" tabindex="0" aria-label="${tap}"`:`role="img" aria-label="${n}"`}></div></div><div><h2>${name||n}</h2><p class="big">${q}</p>${rest}</div></section>`;
// Edited from the research statement on brettsavoie.com/about, for the whole group.
const ABOUT={lead:'Our group develops computational methods to accelerate research and technology transfer in chemical and materials design.',
 span:'Past and ongoing work spans automated reaction discovery and kinetic modeling of battery electrolyte degradation, multiscale modeling and design of plastics, and materials design projects in organic semiconductors, perovskites and advanced plastics. To succeed in these areas we have invented and adapted new machine learning methods that improve the speed of discovery.',
 now:'Our ongoing interests are in new modes of discovery in AI-enabled science and engineering. This includes effective multimodal inference over scientific corpora, workflows that maximize information content and reproducibility, and new ways of capturing and sharing research data.'};
const jr=p=>p.j.replace(/([a-z])$/,(m,c,i,s)=>/\b[A-Z][a-z]{0,5}$/.test(s)&&s.includes('.')?c+'.':c);
const NEWS=()=>[...D.posts.slice(0,2).map(p=>['Post',`<a href="#post-${p.id}">${p.t}. ${p.l}</a>`,`${p.by}, ${p.date}`]),...D.pubs.slice(0,2).map(p=>['Paper',link(p.u,esc(p.t)),`<i>${esc(jr(p))}</i> ${p.y}`]),['Dataset',link(D.code.find(c=>c.files).u,'RGD1, transition states and energies for 126,857 reactions'),'Open data on figshare']];
const ME='bsavoie2@nd.edu',mail=e=>`<a href="mailto:${e}">${e}</a>`;
// the title and the current interests on one side, one large picture on the other, and the rest across the page below
const landing=()=>`<header class="hero front"><div class="hp"><h1 class="ft" aria-label="Savoie Research Group" data-t="Savoie Research Group"></h1></div><div class="art" data-k="0"></div><section class="sec"><p>${ABOUT.now}</p></section><button id="cap"></button></header>
<section class="sec"><h2>Latest</h2><ul class="news">${NEWS().map(([k,t,s])=>`<li><span>${k}</span><b>${t}</b><p>${s}</p></li>`).join('')}</ul><p class="more"><a href="#publications">All publications</a><a href="#blog">Blog</a><a href="#code">Data + Code</a></p></section>
<section class="sec"><h2>Join or work with us</h2><p>The group is led by Brett Savoie. If you would like to join us or collaborate, please write to Brett at ${mail(ME)}.</p></section>`;
// the research areas, each with its subtitle and its problems
const AREAS=[...TASKS.map((T,i)=>({n:T.name,c:T.c,q:T.q,o:[[0,5],[2],[6],[7]][i]})),
 {n:'Advanced plastics',c:'orange',q:'We can ask much more of our plastics. We are trying to design plastics with tailored degradation and new properties.',o:[3]},
 {n:'Battery electrolyte design',c:'green',q:'New electrolytes, new chemistries, and new electrodes through better simulations.',o:[1,8]}];
const VIEWS={home:landing,
 research:()=>head('Research')+`<section class="sec res"><p class="big">${ABOUT.lead}</p><div><p>${ABOUT.span}</p></div><div><h2>Current interests</h2><p>${ABOUT.now}</p></div></section>${AREAS.map((T,i)=>entry(i,{...T,tap:{1:'Swap the ligands',5:'Change the solvation shell'}[i]},T.o.map(prob).join(''))).join('')}`,
 people:()=>head('People')+`<section class="sec"><ul class="ppl">${D.people.map((p,i)=>`<li style="--c:var(--f${i?['blue','green','orange','purple'][i%4]:'gray'})"><img src="img/${p.s}.jpg" alt="Portrait of ${p.n}"><div><h2>${p.n}</h2><p class="r">${p.r}</p>${p.e?`<p class="em">${mail(p.e)}</p>`:''}<p>${esc(p.b)}</p></div></li>`).join('')}</ul></section><section class="sec"><h2>Alumni</h2><p class="al">${D.alumni.map(a=>`<b>${a.n}</b>, ${a.y}${a.w?', '+esc(a.w):''}`).join('. ')}.</p></section>`,
 publications:()=>head('Publications','wide')+`<section class="sec"><div class="yrs" role="group" aria-label="Year"><button data-y="" aria-pressed="true">All</button>${years.map(y=>`<button data-y="${y}" aria-pressed="false">${y}</button>`).join('')}</div><ul class="papers" id="pl"></ul></section>`,
 blog:()=>head('Blog')+`<section class="sec"><h2>Project Week</h2><p>Most of these posts come from Project Week in December 2026, when members of the group each took a research project from concept to initial results in about a week, with AI agents carrying out much of the work.</p></section>${D.posts.map((p,i)=>entry(i,{n:p.t,c:p.c,q:p.l,tap:p.id==='pocket-chess'?'Show another pattern':'',name:`<a href="#post-${p.id}">${p.t}</a>`},`<p class="by">${p.by}, ${p.date}</p><p class="what">${p.d}</p><p class="get"><a href="#post-${p.id}" aria-label="Read the post: ${p.t}">Read the post</a></p>`)).join('')}<section class="sec"><p>For group members: <a href="#edit">sign in to write or edit a post</a>.</p></section>`,
 // a post keeps its author's own design, so it is shown whole, under a bar that leads back to the blog. Posts that keep their
 // own day or night setting (m names where they store it) open in the one the site is in
 post:id=>{const p=D.posts.find(p=>p.id===id),u=`posts/${p.id}/index.html`;if(p.m)store.set(p.m,isDark()?'dark':'light');return`<section class="read"><p class="rb"><a href="#blog">All posts</a><span><b>${p.t}</b> ${p.by}</span>${parent===self?`<a href="${u}" target="_blank">Open on its own</a>`:''}</p><iframe src="${u}" title="${p.t}, by ${p.by}"></iframe></section>`},
 code:()=>head('Data + Code')+D.code.map((c,i)=>entry(i,{...c,q:c.l,name:link(c.u,c.n),tap:['Show another reaction','Choose another atom'][i]},`<p class="what">${c.d}</p><p class="get">${link(c.u,`${c.n} on ${c.at}`)}</p>${c.files?drop('More files',`<ul class="files">${c.files.map(f=>`<li>${link(f[2],f[0])}<span>${f[1]}</span></li>`).join('')}</ul>`):''}${c.note?drop('A correction to early versions',`<p>${c.note}</p>`):''}${drop(c.r.length>1?'Papers':'Paper',refs(c.r))}`)).join('')};
const AFTER={
 // links to other sites open beside the post, since most sites refuse to be shown inside another page
 post(){const f=$('.read iframe');f.onload=()=>{try{f.contentDocument.querySelectorAll('a[href^="http"]').forEach(a=>{a.target='_blank';a.rel='noopener'})}catch{}f.focus()}},
 publications(){const f=y=>{$('#pl').innerHTML=D.pubs.filter(p=>!y||String(p.y)===y).map(li).join('');$$('.yrs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.y===y))};$$('.yrs button').forEach(b=>b.onclick=()=>f(b.dataset.y));f('')}};
// ---- the wall
const wall=document.body.insertAdjacentElement('afterbegin',Object.assign(document.createElement('div'),{id:'wall'}));wall.setAttribute('aria-hidden','true');
let FT=new Map;
function titles(){for(const k of FT.keys())if(!k.isConnected){flaps.delete(FT.get(k));FT.delete(k)}$$('.ft').forEach(h=>{if(h.dataset.t)SITE.title(h,h.dataset.t)})}
const flapTitle=o=>(h,t)=>{let f=FT.get(h);const s=innerWidth<861?.62:1;if(!f){f=new Flap(h,{...o,h:(o.h||52)*s*(document.body.dataset.view==='post'?.72:h.closest('.hp')?1.35:1)});FT.set(h,f)}f.say(t,h.parentElement.clientWidth-(h.closest('.hp')?0:2))};
let last=performance.now(),wt=0;
function tick(n){if(!RM.matches)requestAnimationFrame(tick);const dt=Math.min(.05,(n-last)/1000);last=n;if(!document.hidden&&!$('#game')?.open){wt+=dt;ptr.v*=Math.exp(-dt*2.5);SITE.paint(dt,RM.matches?9:wt);flaps.forEach(f=>f.el.isConnected?f.draw(dt):flaps.delete(f))}}
function rmDraw(){if(RM.matches)requestAnimationFrame(n=>{tick(n);tick(n+40)})}

// The sidebar. Its tiles rest off the left edge with only their rounded ends showing. They come in when the pointer comes
// near those ends, on a tap, or when a key moves the focus there, and leave as soon as the page itself is used. The day
// and night button in the corner does the same by itself, and also comes in with the tiles.
// On phones and tablets a Menu button in the corner opens it as well. While it is open there, a shade covers the page, so a
// tap beside the tiles only closes the menu, and a page still gliding from a flick does not close it.
{const B=document.body.classList,all=[];
 const part=(e,show)=>{let hov=false,foc=false,opn=false,eat=false,held=false,out=false,z;
  const sync=()=>show(out=hov||foc||opn,opn),P={e,toggle(){const o=!out;clearTimeout(z);hov=foc=false;opn=o;sync()},shut(){clearTimeout(z);if(out){hov=opn=foc=false;sync()}},hov:()=>hov,hold(){held=true}};
  e.addEventListener('pointermove',v=>{if(v.pointerType==='mouse'&&!held&&(v.movementX||v.movementY)){clearTimeout(z);if(!hov){hov=true;sync()}}});
  e.addEventListener('pointerleave',v=>{held=false;if(v.pointerType==='mouse'){clearTimeout(z);z=setTimeout(()=>{hov=opn=false;sync()},90)}});
  e.addEventListener('pointerdown',()=>{eat=!out&&B.contains('fold')},true);
  e.addEventListener('click',v=>{if(!eat)return;eat=false;v.preventDefault();v.stopPropagation();opn=true;sync()},true);
  e.addEventListener('focusin',v=>{if(v.target.matches(':focus-visible')){foc=true;sync()}});e.addEventListener('focusout',()=>{foc=false;sync()});
  sync();all.push(P);return P};
 const mb=$('#mb'),shade=$('#scrim'),TOUCH=matchMedia('(max-width:860px),(hover:none) and (pointer:coarse)');
 const menu=part($('#menu'),(o,tap)=>{B.toggle('fold',!o);B.toggle('over',o);B.toggle('tap',tap);mb.setAttribute('aria-expanded',o);mb.lastChild.textContent=o?'Close':'Menu'});
 mb.addEventListener('click',()=>menu.toggle());shade.addEventListener('click',()=>menu.shut());
 // a sideways swipe works too: out from the tiles' ends, and back again over the open menu or the shade
 {let x0=0,y0=0,on=false,done=false;for(const e of[$('#menu'),shade]){e.addEventListener('touchstart',v=>{const t=v.touches[0];x0=t.clientX;y0=t.clientY;on=v.touches.length===1;done=false},{passive:true});
  e.addEventListener('touchmove',v=>{const t=v.touches[0],dx=t.clientX-x0;if(!on||Math.abs(dx)<24||Math.abs(dx)<1.5*Math.abs(t.clientY-y0))return;on=false;if(dx>0===B.contains('fold')){done=true;menu.toggle()}},{passive:true});
  // the finger that swiped does not also press what it lifts from
  e.addEventListener('touchend',v=>{if(done&&v.cancelable)v.preventDefault();done=false})}}
 part($('#dn'),o=>B.toggle('dnx',o));
 addEventListener('pointerdown',e=>{if(e.target!==shade&&!mb.contains(e.target)&&!all.some(p=>p.e.contains(e.target)))all.forEach(p=>p.shut())},true);addEventListener('scroll',()=>{if(!TOUCH.matches)all.forEach(p=>p.hov()||p.shut())},{passive:true});
 // choosing a page puts the menu away, and it waits for the pointer to leave before it opens again
 $('#menu').addEventListener('click',e=>{if(e.target.closest('a')&&e.detail){menu.hold();menu.shut()}});
 addEventListener('keydown',e=>{if(e.key==='Escape'){document.activeElement?.blur();all.forEach(p=>p.shut())}})}
const start=s=>{boot({views:VIEWS,after:AFTER,...s,each(v){gs=v.length*1.7+v.charCodeAt(0);ht=wt;heroStart(v);if($('#cap'))heroCap();titles();s.each?.(v);rmDraw()}});document.fonts.ready.then(()=>{flaps.forEach(f=>f.all=true);titles();rmDraw()});requestAnimationFrame(tick);let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(()=>{FT.forEach((f,h)=>{h.replaceChildren();flaps.delete(f)});FT.clear();titles();rmDraw()},150)});if(RM.matches){addEventListener('scroll',rmDraw,{passive:true});themeFns.push(()=>setTimeout(rmDraw,40));Q.subs.push(rmDraw);const o=Q.fire;Q.fire=function(){o.call(this);rmDraw()}}};

// line the station labels up with the panels as drawn
let ck='';function cuts(c){const s=$('.stn');if(!s||geo.v)return;c[0]=Math.max(c[0],geo.x0+50);c[4]=Math.min(c[4],geo.x1-60);const a=[geo.x0,...c,geo.x1],w=a.slice(1).map((v,i)=>Math.max(8,v-a[i]).toFixed(0)+'fr').join(' ');if(w!==ck||!s.style.gridTemplateColumns){ck=w;s.style.gridTemplateColumns=w}}
// letters run through the alphabet before settling, for labels that are ordinary text
function riffle(el){if(RM.matches||el._r)return;const s=el.textContent,t0=performance.now();el._r=1;const f=n=>{const k=(n-t0)/26;el.textContent=[...s].map((c,i)=>i<k-5||!/[a-z0-9]/i.test(c)?c:RIF[Math.floor(Math.random()*26)]).join('');if(k<s.length+6&&el.isConnected)requestAnimationFrame(f);else{el.textContent=s;el._r=0}};requestAnimationFrame(f)}
// ---- the transformer as cells. Each layer is a panel of attention weights: a column per token read, a row per token updated.
let hc=0,hd4=0;const cw0=b=>b.cw<8;
function gridModel(b,dt,o={}){const{i,o:O,x0,x1}=geo,f=$('.tf');if(!i||!f)return;const r=f.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const n=Q.n,K=Q.K,e=Q.enc,cx=X=>Math.floor((X+r.left)/b.cw),cy=Y=>Math.floor((Y+r.top)/b.ch),put=o.put||((i,j,k,w)=>b.set(i,j,k,w));
 const A=cx(x0)+1,Z=cx(x1)-1,span=Z-A,yT=geo.v?geo.y0:44,yB=geo.v?geo.y1:geo.H-6,rows=Math.floor((yB-yT)/b.ch),multi=span>4*(2*n+1)+9,pn=multi?2*n+1:n,gp=Math.max(1,Math.floor((span-pn*4)/5)),hp=multi?2:1,vh=Math.max(1,Math.min(geo.v&&cw0(b)?4:o.vmax||3,Math.floor((rows-hp)/(hp*n)))),mr=geo.v?cy((yT+yB)/2):Math.round((cy(i[0].cy)+cy(i[n-1].cy))/2),one=!multi&&span<n*4+3,px=l=>one?A+((span-n)>>1):A+Math.max(1,Math.floor((span-pn*4-gp*3)/2))+l*(pn+gp),run=Math.floor(wt*13);
 // one panel at a time shows one head at a time, unless a head is chosen
 hc+=dt;if(!Q.paused&&hc>1.5){hc=0;hd4=(hd4+1)%4}const H1=Q.head>=0?Q.head:hd4,G=j=>1+Q.T.in[j][0];if(!multi&&Q.head<0)$$('[data-h]').forEach(q=>q.classList.toggle('cyc',+q.dataset.h===hd4));
 if(!geo.v)cuts([0,1,2,3].map(l=>(px(l)-gp/2)*b.cw-r.left).concat((px(L)+pn+gp/2)*b.cw-r.left));
 const Y0=(m)=>mr-Math.floor((m*vh*hp+hp-1)/2),W=(l,h,q,j)=>l<L?Q.at[l][h][q*n+j]:Q.cr[h][q*n+j];
 for(let l=0;l<=L;l++){if(one&&l!==clamp(Math.floor(e-1.001),0,L))continue;const m=l<L?n:K;for(const h of multi?[0,1,2,3]:[H1]){const ox=px(l)+(multi?(h%2)*(n+1):0),oy=Y0(m)+(multi?(h>>1)*(m*vh+1):0),fr=l<L?clamp((e-l-1)*1.35,0,1)*m:Q.focus>=0?K:e>=L+1?Q.k*1.02:0,off=multi&&Q.head>=0&&Q.head!==h;for(let q=0;q<m;q++)for(let j=0;j<n;j++){const on=Q.on[j]&&(l===L||Q.on[q])&&q<fr&&!off,w=on?W(l,h,q,j):0,hot=l===L&&q===Q.cur&&(Q.k<K||Q.focus>=0);for(let z=0;z<vh;z++)w>.05?put(ox+j,oy+q*vh+z,hot&&w<.12?6:G(j),clamp(w*2.4,.15,1),w):put(ox+j,oy+q*vh+z,5,.12,0)}}}
 if(geo.v)return;
 const wire=(x0,y0,x1,y1,k,on,ph)=>{const m=x0+Math.max(0,Math.min(x1-x0,1+ph%Math.max(1,x1-x0))),pt=[];for(let x=x0;x<=m&&x<x1;x++)pt.push([x,y0]);for(let y=y0;y!==y1;y+=Math.sign(y1-y0))pt.push([m,y]);for(let x=m;x<x1;x++)pt.push([x,y1]);pt.forEach(([x,y],q)=>{if(on>=1||q/pt.length<on)(o.wire||put)(x,y,k,(q-run+ph)%5===0?1:.42,-1,x!==m||y0===y1?0:y===y0?(y1>y0?2:3):y===y1?(y1>y0?4:5):1)})};
 const row=(m,j)=>multi?Y0(m)+Math.floor((j+.5)*(m*vh*2+1)/m):Y0(m)+j*vh+(vh>>1);
 for(let j=0;j<n;j++)if(Q.on[j]){wire(A-1,cy(i[j].cy),px(0),row(n,j),G(j),e*1.1,j%3);for(let l=0;l<L;l++){const rp=Q.rep[l+1][j],g=1+rp.indexOf(Math.max(...rp));for(let x=px(l)+pn;x<px(l+1);x++)if(e-l-1.7>(x-px(l)-pn)/gp*.25)(o.wire||put)(x,row(n,j),g,(x-run+j)%5===0?1:.42,-1,0)}}
 if(e>=L+1)for(let k=0;k<K;k++){const p=Q.focus>=0||Q.k>=K?1:clamp((Q.k-k)*1.8-.5,0,1);if(p>0)wire(px(L)+pn,row(K,k),Z+1,cy(O[k].cy),k===Q.cur?ci(Q.T.c):6,p,k%3)}}
// ---- the project animations get a finer board of the same parts
const boards=new Map;
function sceneBoard(cw,ch,cell,smp=sample,o={}){return(cv,PP,t,i,p,ok)=>{if(!cv.clientWidth)return;let ov=cv.nextElementSibling;if(!ov||!ov.classList.contains('ov')){ov=document.createElement('canvas');ov.className='ov';cv.after(ov)}
 let b=boards.get(cv);if(!b){for(const k of boards.keys())if(!k.isConnected)boards.delete(k);const s=innerWidth<861?.76:1,d=Math.min(2,devicePixelRatio||1),z=v=>Math.round(v*s*d)/d;boards.set(cv,b=new Board(cv,z(cw),z(ch),cell,{R:60,...o}));cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();if(!RM.matches)b.pr=[...(b.pr||[]),{x:e.clientX-r.left,y:e.clientY-r.top,t:wt}]})}b.size();const now=performance.now(),dt=Math.min(.05,(now-(b.l||now-16))/1000);b.l=now;ov.style.cssText=`left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cv.offsetWidth}px;height:${cv.offsetHeight}px`;
 if(!b.t||now-b.t>70||RM.matches){b.t=now;const q=[],P2=Object.create(PP);P2.text=(...a)=>q.push(a);smp(b,(x,W,H)=>SCENES[i](x,b.W,b.H,p,t,P2,ok));b.pr=(b.pr||[]).filter(k=>wt-k.t<4);for(const k of b.pr){k.on=k.on||chain(b,k.x,k.y);for(const[z,[s,e]]of k.on)if(wt-k.t>=s&&wt-k.t<e){const c=b.b[z];b.b[z]=c&&c<7?0:ci(TASKS[i].c);b.v[z]=1}}const x=fit(ov,b.W,b.H),T=textOn(x,'Archivo,sans-serif');q.forEach(([s,X,Y,z,al,w,c])=>{if(z<9)return;T(s,X,Y,Math.max(z,12.5),al,Math.max(600,w),c,c===PP.on?null:col('--board'))})}
 const r=cv.getBoundingClientRect();b.draw(dt||.016,ptr.x-r.left,ptr.y-r.top);if(RM.matches)b.draw(.05)}}
const FP={c:c=>col('--f'+c),get ink(){return col('--lit')},get dim(){return col('--fgray')},on:'#fff',get cell(){return 'rgba(0,0,0,0)'},get paper(){return rgb('--board')}};
// a standard wall painter: header picture, ground pattern and transformer, 20 times a second; parts move every frame
function wallPainter(cw,ch,cell,smp=sample,o={}){let b,acc=1,sy=0;const f=(dt,t)=>{const s=innerWidth<861?o.ph||.8:1,d=Math.min(2,devicePixelRatio||1),k=s+'/'+d;if(!b||b.s!==k){b=new Board(wall,Math.round(cw*s*d)/d,Math.round(ch*s*d)/d,cell,o);b.s=k}b.size();acc+=dt;if(acc>.05||RM.matches){acc=0;if(o.flat){b.b.fill(0);b.v.fill(1)}else smp(b,x=>0,(i,j)=>o.plain?0:ground((i+.5)*b.cw,(j+.5)*b.ch+scrollY*.5,t));o.over?.(b,t)}b.draw(dt||.016,ptr.x,ptr.y)};f.wave=(x,y)=>b?.wave(x,y);f.board=()=>b;return f}
