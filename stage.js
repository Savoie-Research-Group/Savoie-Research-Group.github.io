// The Blog and the Data + Code pages: a list beside a stage, with one large picture and the text of the entry that is picked.
// A click, a tap or the arrow keys pick an entry, and links on the stage open it. It draws one picture however long the list gets.
//   items() gives [entry, its place in the data] in the order of the list; group, row and text write an entry's heading, line and
//   stage text; tap names what a press on the picture does, for pictures that answer to one
const listStage=({name,items,group,row,text,tap})=>{const S={sel:0,top:0},style=p=>`--c:var(--f${p.c});--ct:var(--${p.c})`;
 const html=h=>`<div class="split"><div class="ls" role="listbox" aria-label="${name}">${[...new Set(h.map(([p])=>group(p)))].map(g=>`<div role="group" aria-label="${g}"><h3 aria-hidden="true">${g}</h3>${h.map(([p],k)=>group(p)===g?`<div class="it" role="option" aria-selected="false" tabindex="-1" data-k="${k}" style="${style(p)}">${row(p)}</div>`:'').join('')}</div>`).join('')}</div><div class="st"><div class="art" id="big" data-j="${h[0][1]}"></div><div class="tx" id="pv" aria-live="polite"></div></div></div>`;
 const pick=k=>{const h=items(),a=$('#big');if(!h[k]||!a)return;S.sel=k;const[p,i]=h[k],w=tap(p);$('.split').style.cssText=style(p);a.dataset.j=i;a.setAttribute('role',w?'button':'img');a.setAttribute('aria-label',w||p.t||p.n);if(w)a.tabIndex=0;else a.removeAttribute('tabindex');$('#pv').innerHTML=text(p);
  $$('.it').forEach(e=>{const on=+e.dataset.k===k;e.setAttribute('aria-selected',on);e.tabIndex=on?0:-1});rmDraw()};
 // the picked entry stays in view in its list. On a phone it goes to the top of a long list, and the page goes back up to the stage
 const show=k=>{pick(k);const L=$('.ls'),a=$('.it[aria-selected=true]').getBoundingClientRect(),b=L.getBoundingClientRect(),s=$('.st').getBoundingClientRect(),behavior=RM.matches?'auto':'smooth';if(innerWidth<861||a.top<b.top+44)L.scrollBy({top:a.top-b.top-46,behavior});else if(a.bottom>b.bottom-8)L.scrollBy({top:a.bottom-b.bottom+12,behavior});if(s.top<0)scrollBy({top:s.top-10,behavior})};
 const draw=()=>{const h=items();$('#bl').innerHTML=h.length?html(h):'<p class="none">No posts match.</p>';const L=$('.ls');if(!L)return rmDraw();pick(Math.min(S.sel,h.length-1));L.scrollTop=S.top;L.addEventListener('scroll',()=>S.top=L.scrollTop,{passive:true});
  L.addEventListener('click',v=>{const e=v.target.closest('.it');if(e)show(+e.dataset.k)});
  L.addEventListener('keydown',v=>{const n=$$('.it').length-1,k={ArrowDown:S.sel+1,ArrowUp:S.sel-1,Home:0,End:n,Enter:S.sel,' ':S.sel}[v.key];if(k===undefined)return;v.preventDefault();show(clamp(k,0,n));$('.it[aria-selected=true]').focus({preventScroll:true})})};
 return{S,draw}};

// ---- Blog: newest first under the years, with a search
{const F={q:'',y:''},yr=p=>p.date.slice(0,4),to=p=>`href="#post-${p.id}"`,TAP={'pocket-chess':'Show another pattern','process-intensification':'Show another change to the plant'};
 const B=listStage({name:'Posts',group:yr,tap:p=>TAP[p.id],
  items:()=>D.posts.map((p,i)=>[p,i]).filter(([p])=>(!F.y||yr(p)===F.y)&&F.q.toLowerCase().split(/\s+/).every(w=>`${p.t} ${p.by} ${day(p.date)} ${p.l} ${p.d}`.toLowerCase().includes(w))),
  row:p=>`<b>${p.t}</b><span>${p.by}</span><time datetime="${p.date}">${day(p.date)}</time>`,
  text:p=>`<h2><a ${to(p)}>${p.t}</a></h2><p class="by">${p.by}, ${day(p.date)}</p><p class="ln">${p.l}</p><p class="what">${p.d}</p><p class="get"><a class="go" ${to(p)} aria-label="Read the post: ${p.t}">Read the post</a></p>`});
 const draw=()=>{B.draw();const n=$$('.it').length;$('#ct').textContent=`${n} ${n===1?'post':'posts'}`};
 VIEWS.blog=()=>{const ys=[...new Set(D.posts.map(yr))];return`<div class="bh">${head('Blog','plain')}<div class="tools"><input id="qs" type="search" placeholder="Search posts and authors" aria-label="Search posts and authors" autocomplete="off">${ys.length>1?`<div class="yrs" role="group" aria-label="Year">${['',...ys].map(y=>`<button data-y="${y}">${y||'All'}</button>`).join('')}</div>`:''}<span id="ct" aria-live="polite"></span></div></div><section class="blg" id="bl"></section><section class="sec"><p>For group members: <a href="#edit">sign in to write or edit a post</a>.</p></section>`};
 // coming back from a post keeps the search, the year and the place in the list
 AFTER.blog=()=>{const Y=$$('.tools [data-y]'),mark=()=>Y.forEach(b=>b.setAttribute('aria-pressed',b.dataset.y===F.y)),fresh=()=>{B.S.sel=B.S.top=0;draw()};$('#qs').value=F.q;mark();draw();$('#qs').oninput=e=>{F.q=e.target.value.trim();fresh()};Y.forEach(b=>b.onclick=()=>{F.y=b.dataset.y;mark();fresh()})}}

// ---- Data + Code: the programs, then the datasets
{const kind=c=>c.at==='figshare'?'Data':'Code',TAP={YARP:'Show another reaction',EGAT:'Choose other atoms'};
 const C=listStage({name:'Data and code',group:kind,tap:c=>TAP[c.n],
  items:()=>D.code.map((c,i)=>[c,i]).sort((a,b)=>kind(a[0]).localeCompare(kind(b[0]))),
  row:c=>`<b>${c.n}</b><span>${c.l}</span><i>${c.at}</i>`,
  text:c=>`<h2>${link(c.u,c.n)}</h2><p class="ln">${c.l}</p><p class="what">${c.d}</p><p class="get"><a class="go" href="${c.u}" target="_blank" rel="noopener" aria-label="Open ${c.n} on ${c.at}">Open on ${c.at}</a></p><div class="more">${drop(c.r.length>1?'Papers':'Paper',refs(c.r))}${c.files?drop('More files',`<ul class="files">${c.files.map(f=>`<li>${link(f[2],f[0])}<span>${f[1]}</span></li>`).join('')}</ul>`):''}${c.note?drop('A correction to early versions',`<p>${c.note}</p>`):''}</div>`});
 VIEWS.code=()=>`<div class="bh">${head('Data + Code','plain')}</div><section class="blg" id="bl"></section>`;
 AFTER.code=()=>C.draw()}
