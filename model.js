// A small encoder-decoder transformer laid out for drawing: 3 encoder layers, 4 heads, then cross-attention that writes
// one output token at a time. The softmax, the mixing and the masking are computed. The scores that go in are set by hand
// from the chemistry of each example, so the pattern is an illustration and not a trained model.
const L=3,HD=4,GC=['blue','green','orange'];
const HEADS=['Neighbors','Same source','Across sources','Summary'];
// in: [group, label]. out: [group, label, {input index: score}, runner-up]
const TASKS=[
 {id:'reaction',c:'blue',name:'Reaction prediction',q:'The ability to predict reactions and their kinetics underpins many problems in chemistry and materials.',eg:'Butadiene meets ethylene',
  gi:['Reactants','Conditions','Bonds allowed to change'],go:['Mechanism','Kinetics','Product'],
  in:[[0,'C1=C2'],[0,'C3=C4'],[0,'C5=C6'],[1,'500 K'],[1,'Gas phase'],[2,'Break 3'],[2,'Form 3']],
  out:[[0,'Join C1–C6',{0:3,2:3,6:2.2},'Join C2–C6'],[0,'Join C4–C5',{1:3,2:3,6:2.2},'Join C3–C5'],[0,'C2=C3 forms',{0:2.6,1:2.6,5:2.4},'C1=C2 stays'],[1,'Concerted',{5:2.6,6:2.8,4:1.4},'Stepwise'],[1,'27 kcal/mol',{3:3,4:2,0:1.2,2:1.4},'44 kcal/mol'],[2,'Cyclohexene',{0:2,1:2,2:2.3,6:1.6},'Vinylcyclobutane']]},
 {id:'hybrid',c:'green',name:'Hybrid materials design',q:'Hybridized σ–π organic–inorganic systems open up the next generation of quantum materials.',eg:'Layered hybrid perovskites',
  gi:['Synthetic constraints','Materials availability','Figures of merit'],go:['Set of materials'],
  in:[[0,'Below 150 °C'],[0,'From solution'],[1,'Lead iodide'],[1,'Tin iodide'],[1,'Alkyl amines'],[1,'Thiophenes'],[2,'Band gap'],[2,'Stable in air']],
  out:[[0,'(BA)₂PbI₄',{4:3.2,2:2.8,0:1.8,1:1.6},'(BA)₂SnI₄'],[0,'(PEA)₂PbI₄',{2:3,1:2.4,6:2,4:1.4},'(PEA)₂SnI₄'],[0,'(4Tm)₂PbI₄',{5:3.4,2:2.4,7:2.8},'(4T)₂PbI₄'],[0,'(4Tm)₂SnI₄',{5:3.1,3:3.1,6:2.2},'(PEA)₂SnI₄']]},
 {id:'elucidation',c:'orange',name:'Structure elucidation',q:'Chemical inference from multimodal spectral sources.',eg:'An unknown from the separated mixture',
  gi:['Mass spectrum','Infrared','Proton NMR'],go:['Structure, as SMILES'],
  in:[[0,'m/z 43'],[0,'m/z 61'],[0,'m/z 88'],[1,'1743 cm⁻¹'],[1,'1241 cm⁻¹'],[2,'1.26 t, 3H'],[2,'4.12 q, 2H'],[2,'2.04 s, 3H']],
  out:[[0,'C',{5:3.6,6:1.6},'N'],[0,'C',{6:3.6,5:1.8,2:1},'O'],[0,'O',{4:3.3,6:2.2,1:1.8},'N'],[0,'C',{3:2.6,0:2.6,4:1.6},'C1'],[0,'(=O)',{3:4,0:1.4},'(O)'],[0,'C',{7:3.6,0:2.4},'CC']]},
 {id:'imputation',c:'purple',name:'Chemical imputation',q:'Given the few properties someone measured, what are the rest?',eg:'Filling the acetone row',
  gi:['Measured properties','Structure','Gaps in the table'],go:['Imputed values'],
  in:[[0,'Boils at 56 °C'],[0,'0.78 g/mL'],[0,'log P −0.24'],[1,'CC(=O)C'],[2,'Dipole ?'],[2,'Solvation ?'],[2,'Index ?']],
  out:[[0,'2.88 D',{3:3.4,0:1.8,4:2.6},'1.70 D'],[0,'−3.8 kcal/mol',{2:3.2,3:2.6,5:2.4},'−0.9 kcal/mol'],[0,'1.36',{1:3,3:2,6:2.4},'1.50']]}];
const pubFor=i=>D.maps[i].pub;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const Q={a:0,enc:0,k:0,fin:0,paused:false,head:-1,focus:-1,on:[],subs:[],say:'',
 get T(){return TASKS[this.a]},get n(){return this.T.in.length},get K(){return this.T.out.length},
 get cur(){return this.focus>=0?this.focus:Math.min(this.K-1,Math.floor(this.k))},
 get p(){return clamp(this.k/this.K,0,1)},
 area(i,keep){this.a=i;this.on=TASKS[i].in.map(()=>true);this.focus=-1;if(!keep)this.head=-1;this.score();this.at=this.goal.map(a=>a.map(h=>h.slice()));this.cr=this.cgoal.map(h=>h.slice());this.restart();this.fire()},
 restart(){this.enc=0;this.k=0;this.fin=0;if(RM.matches){this.enc=L+1;this.k=this.K;this.fin=1}poke()},
 fire(){this.subs.forEach(f=>f());poke()},
 toggle(i){if(this.on[i]&&this.on.filter(Boolean).length<3)return;this.on[i]=!this.on[i];this.score();this.restart();if(RM.matches){this.at=this.goal;this.cr=this.cgoal}this.fire()},
 // Scores to weights: softmax over the inputs still switched on.
 score(){const T=this.T,n=this.n,K=this.K,r=rng(77+this.a*13),on=this.on,soft=(s)=>{let z=0;const e=s.map((v,j)=>on[j]?Math.exp(v):0);z=e.reduce((a,b)=>a+b)||1;return e.map(v=>v/z)};
  const share=(i,j)=>T.out.reduce((s,o)=>s+(o[2][i]||0)*(o[2][j]||0),0)/9;
  this.goal=[...Array(L)].map((_,l)=>[...Array(HD)].map((_,h)=>{const m=[];for(let i=0;i<n;i++){const g=T.in[i][0],row=soft([...Array(n)].map((_,j)=>{const G=T.in[j][0],nz=r()*1.5;return nz+(h===0?-1.3*Math.abs(i-j)+(i===j?-1:1.6):h===1?(G===g?2.3:-1.2):h===2?(G!==g?.4+share(i,j)*(1+l*.5):-1.4):(j===(l*3+2)%n?2.6:0)+share(j,j)*.7)}));m.push(...row)}return m}));
  this.cgoal=[...Array(HD)].map((_,h)=>{const m=[];for(let k=0;k<K;k++)m.push(...soft([...Array(n)].map((_,j)=>(T.out[k][2][j]||0)*(.8+.35*((h+j+k)%3)/2)+r()*.8-.4)));return m});
  // confidence: how much of the evidence for this token is still visible
  this.conf=T.out.map((o,ki)=>{let s=0,z=0;for(const j in o[2]){z+=o[2][j];if(on[j])s+=o[2][j]}const f=s/z;return clamp([.97,.91,.94,.86,.95,.89][ki]/(1+Math.exp(-(f-.62)*11)),.06,.97)});
  // group make-up of every token after every layer
  this.rep=[T.in.map(t=>[0,1,2].map(g=>+(g===t[0])))];for(let l=0;l<L;l++){const P=this.rep[l];this.rep.push(P.map((v,i)=>v.map((x,g)=>.55*x+.45*P.reduce((s,q,j)=>s+q[g]*this.goal[l].reduce((z,h)=>z+h[i*n+j],0)/HD,0))))}
  this.orep=T.out.map((_,k)=>[0,1,2].map(g=>this.rep[L].reduce((s,q,j)=>s+q[g]*this.cgoal.reduce((z,h)=>z+h[k*n+j],0)/HD,0)))},
 A(l,i,j){const a=this.at[l],q=i*this.n+j;return this.head<0?(a[0][q]+a[1][q]+a[2][q]+a[3][q])/4:a[this.head][q]},
 C(k,j){const q=k*this.n+j,c=this.cr;return this.head<0?(c[0][q]+c[1][q]+c[2][q]+c[3][q])/4:c[this.head][q]},
 lab(k){return this.conf[k]>.5?this.T.out[k][1]:this.T.out[k][3]},
 step(dt){const k=1-Math.exp(-dt*5);for(let l=0;l<L;l++)for(let h=0;h<HD;h++)this.at[l][h].forEach((v,q)=>this.at[l][h][q]=lerp(v,this.goal[l][h][q],k));for(let h=0;h<HD;h++)this.cr[h].forEach((v,q)=>this.cr[h][q]=lerp(v,this.cgoal[h][q],k));
  if(this.paused||RM.matches)return;if(this.enc<L+1)this.enc=Math.min(L+1,this.enc+dt*(this.speed||.95));else if(this.k<this.K)this.k=Math.min(this.K,this.k+dt/(this.K>4?1.05:1.5));else{this.fin+=dt;if(this.fin>5&&this.focus<0&&this.on.every(Boolean)&&!this.stay)this.area((this.a+1)%4,true)}},
 phase(){const e=this.enc;return e<1?0:e<L+1?Math.floor(e):this.k<this.K?L+1:L+2},
 caption(){const T=this.T,f=this.phase(),off=this.on.filter(x=>!x).length;if(this.focus>=0||(f===L+1)){const k=this.cur,n=this.n,w=[...Array(n)].map((_,j)=>[this.C(k,j),j]).sort((a,b)=>b[0]-a[0]).slice(0,2),c=this.conf[k];return `Writing <b>${this.lab(k)}</b> (${Math.round((c>.5?c:1-c)*100)}% sure). It looks hardest at <b>${T.in[w[0][1]][1]}</b> and <b>${T.in[w[1][1]][1]}</b>.`}
  if(f===0)return `Embedding: each of the ${this.n} inputs becomes a vector.`;if(f<=L)return `Layer ${f} of ${L}: four attention heads let every input look at the others, then a feed-forward step updates each one.`;
  return off?`Finished with ${off} input${off>1?'s':''} hidden. ${this.conf.some(c=>c<=.5)?'Some of the answer has changed.':'The answer held up.'}`:`Finished. Hide an input and the model runs again without it.`}};
const STN=[['Embed','Every input is turned into a vector, plus a note of where it came from.'],['Layer 1','Attention lets each input gather context from the others. A feed-forward step then updates it.'],['Layer 2','The same operation on richer vectors. Residual connections carry the original through.'],['Layer 3','By now each vector describes its input in the light of all the rest.'],['Cross-attention','The decoder asks which encoded inputs matter for the next piece of the answer.'],['Softmax','Scores become probabilities. The likeliest token is written, then fed back in for the next one.']];
