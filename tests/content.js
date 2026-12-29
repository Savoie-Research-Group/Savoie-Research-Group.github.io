// node tests/content.js [post id ...]
// Checks the posts and the profiles in content.js. Nothing to install. It also reads through the named posts, or the posts that
// differ from main when none is named, and lists what a person should look at before they become public.
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),root=path.join(__dirname,'..'),at=(...p)=>path.join(root,...p);
const D=new Function(fs.readFileSync(at('content.js'),'utf8')+'\nreturn D')(),hero=fs.readFileSync(at('hero.js'),'utf8');
const wrong=[],look=[],words=s=>s.trim().split(/\s+/).length,has=(o,k)=>typeof o[k]==='string'&&o[k].trim();
const MONTH='January|February|March|April|May|June|July|August|September|October|November|December';
const prose=(who,s)=>{if(/[\u2013\u2014]/.test(s))wrong.push(`${who}: use a comma or a period, not a long dash`);if(/<|>|&(?!amp;)/.test(s))wrong.push(`${who}: plain text only, no HTML, and write & as "and"`);if(/!/.test(s))wrong.push(`${who}: no exclamation marks`)};

// posts
const ids=D.posts.map(p=>p.id);
for(const p of D.posts){const w=`post ${p.id}`;
 for(const k of['id','t','by','date','l','d','c'])if(!has(p,k))wrong.push(`${w}: "${k}" is missing`);
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id))wrong.push(`${w}: the id may hold only small letters, digits and hyphens`);
 if(ids.filter(i=>i===p.id).length>1)wrong.push(`${w}: listed twice`);
 if(!fs.existsSync(at('posts',p.id,'index.html')))wrong.push(`${w}: posts/${p.id}/index.html does not exist`);
 if(!['blue','green','orange','purple'].includes(p.c))wrong.push(`${w}: the color must be blue, green, orange or purple`);
 if(!new RegExp(`^(${MONTH}) 20\\d\\d$`).test(p.date||''))wrong.push(`${w}: write the date as "December 2026"`);
 if(words(p.l||'')>20)wrong.push(`${w}: the summary line has ${words(p.l)} words, and 20 is the most`);
 if(words(p.d||'')<25||words(p.d||'')>75)wrong.push(`${w}: the preview has ${words(p.d||'')} words, and it should have 25 to 75`);
 for(const k of['l','d'])prose(`${w}, "${k}"`,p[k]||'')}
for(const f of fs.readdirSync(at('posts')))if(f!=='template'&&fs.statSync(at('posts',f)).isDirectory()&&!ids.includes(f))wrong.push(`posts/${f} is not listed in D.posts, but it would be public`);

// profiles
const RANK=['Principal Investigator','Postdoctoral Researcher','Graduate Student','Undergraduate Student'];let last=[-1,0];
for(const[i,p]of D.people.entries()){const w=`profile ${p.n}`;
 for(const k of['n','e','r','b','s'])if(!has(p,k))wrong.push(`${w}: "${k}" is missing`);
 const r=RANK.indexOf(p.r),y=+((p.b||'').match(/joined the group in (20\d\d)/)||[])[1];
 if(r<0)wrong.push(`${w}: the role must be one of ${RANK.join(', ')}`);if(i&&!y)wrong.push(`${w}: the text must say "joined the group in" and the year, which the picture on the People page uses`);
 if(r<last[0]||r===last[0]&&y<last[1])wrong.push(`${w}: people are listed by role, then by the year they joined`);last=[r,y||0];
 if(words(p.b||'')>45)wrong.push(`${w}: the text has ${words(p.b)} words, and 45 is the most`);prose(w,p.b||'');
 const f=at('img',`${p.s}.jpg`);if(!fs.existsSync(f)){wrong.push(`${w}: img/${p.s}.jpg does not exist`);continue}
 const b=fs.readFileSync(f);let o=2,W=0,H=0,meta=false;if(b[0]!==255||b[1]!==216){wrong.push(`${w}: img/${p.s}.jpg is not a JPEG`);continue}
 while(o<b.length-9&&b[o]===255){const m=b[o+1],n=b.readUInt16BE(o+2);if(m===0xE1)meta=true;if(m>=0xC0&&m<=0xCF&&![0xC4,0xC8,0xCC].includes(m)){H=b.readUInt16BE(o+5);W=b.readUInt16BE(o+7);break}o+=2+n}
 if(W!==H||W<320)wrong.push(`${w}: the photo is ${W} by ${H}, and it should be square and at least 320 by 320`);if(b.length>150e3)wrong.push(`${w}: the photo is ${Math.round(b.length/1e3)} KB, and 150 KB is the most`);if(meta)wrong.push(`${w}: the photo still has camera data, which can hold the place it was taken. Save it again without`)}

// what to look at in a post before it is public
let named=process.argv.slice(2),since='';
if(!named.length)for(const b of['origin/main','main'])try{since=b;const run=c=>execSync(c,{cwd:root,stdio:['ignore','pipe','ignore']}).toString();const out=run(`git diff --name-only ${b} -- posts`)+run('git ls-files --others --exclude-standard posts');named=[...new Set(out.split('\n').map(l=>l.split('/')[1]).filter(n=>n&&n!=='template'))];break}catch{since=''}
const TEXT=/\.(html?|css|js|json|csv|txt|md|svg|xml|ya?ml|py)$/i,cut=(s,n=110)=>s.replace(/\s+/g,' ').trim().slice(0,n);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
// the pieces of text a reader sees
const text=s=>s.replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi,'').split(/<[^>]+>/).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean),page0=fs.readFileSync(at('posts/template/index.html'),'utf8');
for(const id of named){const dir=at('posts',id);if(!fs.existsSync(dir)){wrong.push(`post ${id}: no such folder`);continue}
 if(!new RegExp(`\\bid:'${id}'`).test(hero))look.push(`${id}: has no picture of its own, so the Blog page shows the plain one`);
 for(const f of walk(dir)){const n=path.relative(root,f),size=fs.statSync(f).size;if(size>25e6)wrong.push(`${n}: ${Math.round(size/1e6)} MB, and 25 MB is the most`);else if(size>5e6)look.push(`${n}: ${Math.round(size/1e6)} MB, slow to open on a phone`);
  if(!TEXT.test(f))continue;const s=fs.readFileSync(f,'utf8'),all=r=>[...s.matchAll(r)];
  if(/\b(ghp|gho|ghs)_[A-Za-z0-9]{30,}|github_pat_\w{40,}|AKIA[0-9A-Z]{16}|sk-ant-[\w-]{20,}|xox[abp]-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(s))wrong.push(`${n}: holds what looks like a password or key`);
  const notes=all(/<!--([\s\S]*?)-->/g).map(m=>cut(m[1].replace(/[^\w\s.,:;'"()<>/-]|[-=_]{3,}/g,' '),1e4)).filter(c=>/[a-z]{3}/i.test(c)),long=notes.filter(c=>words(c)>7);
  for(const c of long)look.push(`${n}: hidden comment, readable by anyone, ${words(c)} words: "${cut(c)}"`);if(notes.length>long.length)look.push(`${n}: short hidden comments, readable by anyone: ${notes.length-long.length}`);
  for(const l of new Set(all(/\/(?:Users|home)\/[\w.-]+|[A-Z]:\\Users\\[\w.-]+/g).map(m=>m[0])))look.push(`${n}: a path from someone's computer: ${l}`);
  if(!/\.html?$/i.test(f))continue;
  const page=s.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi,'$1'),on=r=>[...page.matchAll(r)];
  for(const l of new Set([...on(/href=["'](https:\/\/github\.com\/[\w.-]+\/[\w.-]+)/g).map(m=>m[1]),...all(/https:\/\/github\.com\/Savoie-Research-Group\/[\w.-]+/gi).map(m=>m[0])]))look.push(`${n}: check that everyone can open ${l}`);
  for(const l of new Set(on(/<(?:script|img|iframe|video|source)\b[^>]*?\bsrc=["'](https?:\/\/[^"']+)|<link\b(?=[^>]*stylesheet)[^>]*?\bhref=["'](https?:\/\/[^"']+)/gi).map(m=>m[1]||m[2])))look.push(`${n}: loads a file from another site, keep a copy in the folder instead: ${l.slice(0,110)}`);
  for(const l of new Set(on(/(?<![-\w])(?:src|href)=["'](?!https?:|data:|mailto:|#|\/\/|javascript:)([^"'?#$+{}<>\s]+)/gi).map(m=>m[1])))if(!fs.existsSync(path.resolve(path.dirname(f),decodeURI(l))))look.push(`${n}: points to a file that is not there: ${l}`);
  const seen=text(s),left=text(page0).filter(t=>/First Author|Your opening/.test(t)||words(t)>4).filter(t=>seen.includes(t));
  if(left.length||/\b00 units/.test(seen.join(' ')))wrong.push(`${n}: text from the template is still in it: ${left.slice(0,3).map(t=>`"${cut(t,50)}"`).join(', ')}`);
  for(const l of new Set((seen.join(' ').match(/[^.]{0,50}\b(?:TODO|TBD|FIXME|placeholder|lorem ipsum|do not share|confidential|unpublished|in preparation|not (?:yet )?(?:been )?(?:audited|verified|published))\b[^.]{0,50}/gi)||[]).map(l=>cut(l))))look.push(`${n}: "${l}"`)}}

if(look.length)console.log(`To look at${since?`, in posts that differ from ${since}`:''}:\n`+look.map(s=>'  '+s).join('\n')+'\n');
if(wrong.length){console.log('To fix:\n'+wrong.map(s=>'  '+s).join('\n'));process.exit(1)}
console.log(`content.js: ${D.posts.length} posts and ${D.people.length} profiles are in order.`);
