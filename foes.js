// The enemies of the hidden game, as molecules. Each has atoms [element, x, y] and bonds [atom, atom, order], and the whole body can be hit.
//   hp: how tough, in units of a chlorine atom     v: how fast it falls     w: how often it comes, for stages one to five
//   to: what it breaks into     peel: loses its hydrogens one by one     bang: goes off and takes its neighbors along
//   cut: a chain that breaks where it was hit     fire: shoots back from the second stage on     loot: holds an ability
const EL={H:[6.5,'gray'],C:[9.5,'ink'],N:[10.5,'blue'],O:[11,'orange'],Cl:[12.5,'green'],P:[11.5,'purple'],I:[13,'purple'],Li:[9,'green'],M:[15.5,'gray'],c:[6,'ink']};
const around=(n,R,e,a0=0)=>Array.from({length:n},(_,i)=>[e,R*Math.cos(a0+i*6.2832/n),R*Math.sin(a0+i*6.2832/n)]),ring=(n,o=1,s=0)=>Array.from({length:n},(_,i)=>[s+i,s+(i+1)%n,typeof o==='function'?o(i):o]);
const MOLS={
 H:{n:'Hydrogen atom',f:'H',at:[['H',0,0]],bd:[],hp:.45,v:2,w:[3,2,2,1,1]},
 Cl:{n:'Chlorine atom',f:'Cl',at:[['Cl',0,0]],bd:[],hp:1,v:1,w:[5,3,1,1,1]},
 O:{n:'Oxygen atom',f:'O',at:[['O',0,0]],bd:[],hp:.75,v:1.25,w:[2,1,0,0,0]},
 C:{n:'Carbon atom',f:'C',at:[['C',0,0]],bd:[],hp:.7,v:1.1,w:[0,0,0,0,0]},
 P:{n:'Phosphorus atom',f:'P',at:[['P',0,0]],bd:[],hp:.6,v:1.35,w:[0,0,0,0,0]},
 H2:{n:'Hydrogen',f:'H₂',at:[['H',-7,0],['H',7,0]],bd:[[0,1,1]],hp:.7,v:1.6,to:['H','H'],w:[2,1,1,1,1]},
 HO:{n:'Hydroxyl radical',f:'HO•',at:[['O',-3,0],['H',13,-5]],bd:[[0,1,1]],hp:.8,v:1.35,w:[2,1,0,1,1]},
 Cl2:{n:'Chlorine',f:'Cl₂',at:[['Cl',-14,0],['Cl',14,0]],bd:[[0,1,1]],hp:1.9,v:.85,to:['Cl','Cl'],w:[2.5,2,1.5,1,1]},
 O2:{n:'Oxygen',f:'O₂',at:[['O',-13,0],['O',13,0]],bd:[[0,1,2]],hp:1.9,v:.9,to:['O','O'],w:[1,2,1,1,1]},
 N2:{n:'Nitrogen',f:'N₂',at:[['N',-13,0],['N',13,0]],bd:[[0,1,3]],hp:4,v:.6,w:[0,1,1,1.5,1.5]},
 CO:{n:'Carbon monoxide',f:'CO',at:[['C',-12,0],['O',12,0]],bd:[[0,1,3]],hp:1.3,v:1,w:[0,0,0,0,0]},
 H2O2:{n:'Hydrogen peroxide',f:'H₂O₂',at:[['O',-13,0],['O',13,0],['H',-22,-15],['H',22,15]],bd:[[0,1,1],[0,2,1],[1,3,1]],hp:2.2,v:.85,to:['HO','HO'],fire:1,w:[0,2,2,1,1]},
 CO2:{n:'Carbon dioxide',f:'CO₂',at:[['C',0,0],['O',-25,0],['O',25,0]],bd:[[0,1,2],[0,2,2]],hp:2.3,v:.8,to:['CO','O'],w:[0,1.5,1.5,1,1]},
 O3:{n:'Ozone',f:'O₃',at:[['O',0,-8],['O',-21,7],['O',21,7]],bd:[[0,1,2],[0,2,1]],hp:2.4,v:.85,to:['O2','O'],fire:1,w:[0,1.2,2,1.5,1.5]},
 CH4:{n:'Methane',f:'CH₄',at:[['C',0,0],['H',-14,-13],['H',14,-13],['H',-14,13],['H',14,13]],bd:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],hp:2.8,v:.75,peel:1,w:[0,.8,2,1,1]},
 C2H4:{n:'Ethylene',f:'C₂H₄',at:[['C',-11,0],['C',11,0],['H',-22,-12],['H',-22,12],['H',22,-12],['H',22,12]],bd:[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]],hp:1.4,v:1,w:[0,0,0,0,0]},
 C4H8:{n:'Cyclobutane',f:'C₄H₈',at:[['C',-14,-14],['C',14,-14],['C',14,14],['C',-14,14]],bd:ring(4),hp:2.8,v:.8,to:['C2H4','C2H4'],w:[0,0,1.6,1.2,1.2]},
 PE:{n:'Polymer',f:'(CH₂)ₙ',chain:7,cut:1,hp:3.6,v:.62,w:[0,0,2.4,1.2,1.6]},
 P4:{n:'White phosphorus',f:'P₄',at:[['P',0,0],...around(3,25,'P',-1.571)],bd:[[0,1,1],[0,2,1],[0,3,1],[1,2,1],[2,3,1],[3,1,1]],hp:3.2,v:.75,to:['P','P','P','P'],w:[0,0,.6,2,1.6]},
 NI3:{n:'Nitrogen triiodide',f:'NI₃',at:[['N',0,0],...around(3,25,'I',.52)],bd:[[0,1,1],[0,2,1],[0,3,1]],hp:1.5,v:.7,bang:1,w:[0,.5,1,1.8,1.5]},
 C2H2:{n:'Acetylene',f:'C₂H₂',at:[['C',-11,0],['C',11,0],['H',-27,0],['H',27,0]],bd:[[0,1,3],[0,2,1],[1,3,1]],hp:1.3,v:1.05,w:[0,0,0,0,0]},
 C6H6:{n:'Benzene',f:'C₆H₆',at:[...around(6,26,'C'),...around(6,43,'H')],bd:[...ring(6,i=>1+i%2),...Array.from({length:6},(_,i)=>[i,i+6,1])],hp:6,v:.5,to:['C2H2','C2H2','C2H2'],fire:1,w:[0,0,0,1,1.6]},
 C60:{n:'Filled fullerene',f:'Li@C₆₀',at:[['Li',0,0],...around(5,17,'C',-1.571).map(a=>['c',a[1],a[2]]),...around(10,33,'C',-1.571).map(a=>['c',a[1],a[2]])],bd:[...ring(5,1,1),...ring(10,1,6),...Array.from({length:5},(_,i)=>[1+i,6+i*2,1])],hp:2.6,v:.7,loot:1,w:[0,0,0,0,0]}};
// a chain of n carbons, drawn as a zigzag
const polymerOf=n=>({at:Array.from({length:n},(_,i)=>['C',(i-(n-1)/2)*17,i%2?6:-6]),bd:Array.from({length:n-1},(_,i)=>[i,i+1,1])});
// what it takes to get rid of one completely, with everything it breaks into. New ones are spaced by this
const KID=.6,TOLL={},toll=k=>TOLL[k]??=(m=>m.hp+(m.peel?4*KID*.45:0)+(m.cut?m.hp*.55:0)+(m.to||[]).reduce((s,q)=>s+KID*toll(q),0))(MOLS[k]);
// gives an enemy its body: atoms [x, y, radius, color, element] and bonds, and the circle that holds them. k spreads the atoms, so that the bonds show
const build=(o,at,bd,k=1)=>{o.at=at.map(([e,x,y,r,c])=>[x*k,y*k,r||EL[e][0],c||EL[e][1],e]);o.bd=bd;o.rad=Math.max(...o.at.map(a=>Math.hypot(a[0],a[1])+a[2]));place(o);return o};
const place=o=>{const c=Math.cos(o.a||0),s=Math.sin(o.a||0);o.P=o.at.map(a=>[o.x+a[0]*c-a[1]*s,o.y+a[0]*s+a[1]*c,a[2]])};
// does a circle of radius q at x, y touch any atom or bond?
const touch=(o,x,y,q)=>{if(Math.hypot(x-o.x,y-o.y)>o.rad+q)return false;for(const[X,Y,r]of o.P)if((x-X)**2+(y-Y)**2<(r+q)**2)return true;
 for(const[i,j]of o.bd){const a=o.P[i],b=o.P[j],X=b[0]-a[0],Y=b[1]-a[1],k=clamp(((x-a[0])*X+(y-a[1])*Y)/(X*X+Y*Y||1),0,1);if((x-a[0]-X*k)**2+(y-a[1]-Y*k)**2<(5+q)**2)return true}return false};
// the bosses, one body or more each
const BOSS={peroxide:s=>[[['O',0,0,29],['C',s*39,-16,17],['H',s*52,-34,9],['H',s*60,-10,9],['H',s*42,-40,9]],[[0,1,1],[1,2,1],[1,3,1],[1,4,1]]],
 cation:()=>{const at=[['C',0,0,30,'purple']],bd=[];for(let i=0;i<3;i++){const a=i*2.0944-1.571,q=at.length;at.push(['C',52*Math.cos(a),52*Math.sin(a),17]);bd.push([0,q,1]);for(const d of[-.36,0,.36]){at.push(['H',74*Math.cos(a+d),74*Math.sin(a+d),9]);bd.push([q,at.length-1,1])}}return[at,bd]},
 link:i=>[[['C',0,0,i?17:25,i%2?'green':'orange'],['H',0,-(i?22:31),8],['H',0,i?22:31,8]],[[0,1,1],[0,2,1]]],
 metal:()=>[[['M',0,0,27],...around(6,38,'M').map(a=>[...a,17])],[...ring(6,1,1),...Array.from({length:6},(_,i)=>[0,i+1,1])]],
 // grows a ring of atoms as it is worn down
 burst:k=>{const at=[['O',0,0,32]],bd=[],e=['N','C','Cl','P'];for(let i=0;i<k;i++){const ring=i<6?0:1,a=ring?(i-6)*1.047+.52:i*1.047,R=ring?72:48;at.push([e[i%4],R*Math.cos(a),R*Math.sin(a),13]);bd.push([ring?i-5:0,i+1,1])}return[at,bd]}};
