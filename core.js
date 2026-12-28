// Shared plumbing: routing, day and night, animation loop and the mock editor.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const PAGES=[['home','Home'],['research','Research'],['people','People'],['publications','Publications'],['blog','Blog'],['code','Data + Code']];
const ACC={home:'blue',research:'blue',people:'green',publications:'orange',blog:'purple',post:'purple',edit:'purple',code:'gray'};
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};

// Resolved colours for canvas and script drawing; refreshed when the theme flips.
const probe=document.body.appendChild(Object.assign(document.createElement('i'),{hidden:true}));let cols={};
function col(v){if(!cols[v]){probe.style.color=`var(${v})`;cols[v]=getComputedStyle(probe).color}return cols[v]}
function rgb(v){return col(v).match(/[\d.]+/g).slice(0,3).map(Number)}
// Night unless the reader has chosen day before. The choice is written on the root in both places the browser reads it from,
// and written again if the page around this one (some preview tools set a theme on what they show) puts something else there.
const root=document.documentElement,themeFns=[];
let mode=store.get('srg-theme')==='light'?'light':'dark';
const isDark=()=>mode==='dark';
const stamp=()=>{if(root.dataset.theme!==mode)root.dataset.theme=mode;if(root.style.colorScheme!==mode)root.style.colorScheme=mode};
function setTheme(t){mode=t==='dark'?'dark':'light';stamp();cols={};themeFns.forEach(f=>f(mode))}
const flip=()=>{setTheme(isDark()?'light':'dark');store.set('srg-theme',mode)};
// a blog post made from the template has its own day and night button; the site follows it
addEventListener('storage',e=>{if(e.key==='srg-theme'&&e.newValue&&e.newValue!==mode)setTheme(e.newValue)});
stamp();
let tries=0;setInterval(()=>tries=0,2000);
new MutationObserver(()=>{if((root.dataset.theme!==mode||root.style.colorScheme!==mode)&&tries++<20)stamp()}).observe(root,{attributes:true,attributeFilter:['data-theme','style']});

// Animation loops end when the view changes. With reduced motion they draw once, then only when poked.
let gen=0,pokes=[];
function loop(fn){const g=gen;let last=performance.now();
 const tick=n=>{if(g!==gen)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(!document.hidden)fn(dt,n/1000);if(!RM.matches)requestAnimationFrame(tick)};
 pokes.push(()=>RM.matches&&requestAnimationFrame(n=>{if(g===gen)fn(0,n/1000)}));requestAnimationFrame(tick)}
const poke=()=>pokes.forEach(f=>f());
addEventListener('resize',poke);themeFns.push(()=>setTimeout(poke,30));
RM.addEventListener('change',()=>location.reload());

const groupNames=['Savoie',...D.people.map(p=>p.n.split(' ').pop()),...D.alumni.map(p=>p.n.split(' ').pop()),'Miller'];
const reG=new RegExp('\\b('+[...new Set(groupNames)].join('|')+')\\b');
const authors=p=>p.a.split(/;\s*|,\s(?=[A-Z][^.]{2,}|[A-Z]\.\s?)/).map(s=>s.trim()).filter(Boolean);
const years=[...new Set(D.pubs.map(p=>p.y))].sort((a,b)=>b-a);
const link=(u,t,c='')=>u?`<a ${c&&`class="${c}"`} href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:t;
const nav=(cls='')=>PAGES.map(([k,n])=>`<a class="${cls}" data-p="${k}" href="#${k}">${n}</a>`).join('');

// Mock editor: shows the working feel of the group's writing screen. Nothing is stored or sent.
const editor=()=>`<section class="ed"><p class="ednote">Mock-up of the group editor. In the real site this screen sits behind a sign-in; nothing typed here is saved.</p>
<div class="edbar" role="toolbar" aria-label="Formatting"><button data-cmd="bold"><b>Bold</b></button><button data-cmd="italic"><i>Italic</i></button><button data-cmd="formatBlock" data-v="h2">Heading</button><button data-cmd="insertUnorderedList">List</button><button data-cmd="undo">Undo</button><button class="go" id="submit">Submit for review</button></div>
<h1 contenteditable="true" spellcheck="false" aria-label="Post title">${D.post.title}</h1><p class="by">${D.post.by} · Draft</p>
<div class="edbody" contenteditable="true" aria-label="Post body">${D.post.body.map(p=>`<p>${p}</p>`).join('')}</div></section>`;
function wireEditor(){$$('[data-cmd]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>document.execCommand(b.dataset.cmd,false,b.dataset.v)});
 $('#submit').onclick=e=>e.target.textContent='A reviewer would now get this'}

let SITE;
// #post-<id> is one blog post. #post alone was the address of the first one.
function render(){let v=(location.hash.slice(1)||'home'),id='';if(/^post(-|$)/.test(v)){id=v.slice(5)||'cyclic-peptides';v=D.posts.some(p=>p.id===id)?'post':'blog'}if(!SITE.views[v]&&v!=='edit')v='home';gen++;pokes=[];
 document.title=(v==='home'?'':(PAGES.find(p=>p[0]===v)||['',v==='post'?D.posts.find(p=>p.id===id).t:'Editor'])[1]+', ')+'Savoie Research Group';document.body.dataset.view=v;const c=ACC[v];root.style.setProperty('--acc',`var(--${c})`);root.style.setProperty('--fill',`var(--f${c})`);cols={};
 $('#app').innerHTML=v==='edit'?editor():SITE.views[v](id);
 $$('[data-p]').forEach(a=>{const on=a.dataset.p===v||(a.dataset.p==='blog'&&(v==='post'||v==='edit'));on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(v==='edit')wireEditor();SITE.each?.(v);SITE.after?.[v]?.();
 scrollTo(0,0);if(parent!==self)parent.postMessage({srg:1,view:v},'*')}
function boot(s){SITE=s;$('.skip')?.addEventListener('click',e=>{e.preventDefault();const m=$('#app');m.tabIndex=-1;m.focus();m.scrollIntoView()});addEventListener('hashchange',render);
 // some preview tools hold back links inside a page, so page links set the address themselves
 document.addEventListener('click',e=>{const h=e.target.closest?.('a[href^="#"]:not(.skip)')?.getAttribute('href');if(h?.length>1&&!e.button&&!(e.metaKey||e.ctrlKey||e.shiftKey))location.hash=h},true);render();$$('[data-flip]').forEach(b=>b.onclick=flip);$$('[data-game]').forEach(b=>b.onclick=()=>play())}

