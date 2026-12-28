// Runs inside the page, in any browser. Returns a list of what is wrong; an empty list is a pass.
function siteChecks(view){const bad=[],q=s=>document.querySelector(s),vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 const no=(c,m)=>{if(c)bad.push(m)};
 no(document.documentElement.scrollWidth>innerWidth+1,'page is wider than the window');
 const t=q('h1.ft svg');no(!t||!vis(t),'title missing');
 if(t){const r=t.getBoundingClientRect(),m=q('main').getBoundingClientRect();no(r.right>innerWidth+1||r.left<0,'title cut off');no(Math.abs(r.left-m.left)>8,'title not on the margin')}
 const M=q('main').getBoundingClientRect();no(Math.abs(M.left-(document.documentElement.clientWidth-M.right))>2,'margins differ');
 // the wall: discs drawn, and in more than one color
 const cs=[...document.querySelectorAll('#wall canvas')].filter(vis);no(!cs.length,'no wall');const seen=new Set;
 for(const c of cs){const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const x=c.getContext('2d');try{const d=x.getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=4*7)if(d[i+3]>200){const a=Math.max(d[i],d[i+1],d[i+2]),b=Math.min(d[i],d[i+1],d[i+2]);if(a-b>70)seen.add(d[i]>d[i+1]&&d[i]>d[i+2]?'orange':d[i+1]>d[i+2]?'green':d[i]>d[i+1]+10?'purple':'blue')}}catch(e){bad.push('wall unreadable '+e.message)}}
 if(!['post','edit','login'].includes(view))no(!seen.size,'no picture on the wall');
 no(getComputedStyle(q('#menu')).position!=='fixed','menu not fixed');no(document.querySelectorAll('#menu a').length<6,'menu incomplete');
 no(!/Archivo/.test(getComputedStyle(document.body).fontFamily),'font family');
 const bg=getComputedStyle(document.body).backgroundColor;no(!bg,'no background');
 for(const s of document.querySelectorAll('.sec'))if(vis(s)){const b=getComputedStyle(s,'::before').backgroundColor;if(/rgba\(0, 0, 0, 0\)|transparent/.test(b)){bad.push('a panel has no background');break}}
 for(const i of document.images)no(i.complete&&!i.naturalWidth,'image missing '+i.src);
 if(view==='home'){const s=q('.front .sec'),p=s.firstElementChild,a=q('.front .art').getBoundingClientRect(),b=s.getBoundingClientRect(),T=t.getBoundingClientRect();no(p.scrollHeight>s.clientHeight,'text runs out of the box');no(getComputedStyle(p).textAlign!=='justify','text not justified');if(innerWidth>=960){no(Math.abs(a.bottom-b.bottom)>3,'box and picture end at different heights');no(b.top-T.bottom>26,'gap under the title '+(b.top-T.bottom))}else no(b.top-a.bottom>30,'gap under the picture')}
 if(view==='publications')no(q('.no')?.textContent!=='116','numbering');
 no(!document.body.classList.contains('fold'),'sidebar open on arrival');
 return bad}
if(typeof module!=='undefined')module.exports=siteChecks;
