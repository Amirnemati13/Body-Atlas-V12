(()=>{
'use strict';
const phi=(1+Math.sqrt(5))/2;
const T=(fa,en,icon,children=[],sheets=[])=>({fa,en,icon,children,sheets});
const tree=[
 T('محصول','Product','product',[
  T('محصولات شخصی و ابزار','Personal products & tools','personal',[
   T('پوشیدنی‌ها','Wearables','wear',[
    T('پوشاک و تجهیزات پوشیدنی','Clothing & wearables','wear',[],['06A','06B','01A','01B'])]),
   T('ابزار و وسایل دستی','Handheld products','tool',[
    T('ابزار و محصولات دستی','Tools & handheld products','tool',[],['06B','05A','04A','04B','08A'])])]),
  T('مبلمان و تجهیزات','Furniture & equipment','chair',[
   T('مبلمان','Furniture','chair',[
    T('مبلمان و سطوح کار','Furniture & work surfaces','chair',[],['02A','02B','03A','07A','07B','08A'])]),
   T('تجهیزات و حمل‌ونقل','Equipment & transport','machine',[
    T('ماشین‌آلات و تجهیزات','Machines & equipment','machine',[],['04A','04B','05A','05B','07A','07B','08A','09B']),
    T('وسایل نقلیه و جابه‌جایی','Vehicles & mobility','vehicle',[],['02A','03B','05A','05B','08A','09A'])])])]),
 T('فضا و مکان','Space & Place','space',[
  T('فضاهای داخلی','Indoor spaces','room',[
   T('فضای خصوصی','Private interiors','house',[
    T('فضاهای مسکونی','Residential spaces','house',[],['01A','01B','02B','03B','08A','08B','09A','09B'])]),
   T('فضای مشترک','Shared interiors','public',[
    T('فضای کار و آموزش','Work & education','desk',[],['02A','02B','07A','07B','08A','09B']),
    T('فضای خدماتی و عمومی','Public & service spaces','public',[],['03B','05B','08B','09A','09B'])])]),
  T('فضاهای خارجی','Outdoor spaces','outdoor',[
   T('فضای باز','Open environment','outdoor',[
    T('فضای شهری','Urban spaces','city',[],['01A','03B','08B','09A','09B']),
    T('منظر و فضای باز','Landscape & open space','outdoor',[],['01A','03B','08B','09A','09B'])])])])
];
let byId=new Map(), levels=[[],[],[],[]];
function index(nodes,parent=null,depth=0){nodes.forEach((n,i)=>{n.id=(parent?parent.id+'.':'')+(i+1);n.parent=parent;n.depth=depth;byId.set(n.id,n);levels[depth].push(n);index(n.children,n,depth+1)})} index(tree);

const supplementByLeaf={
 '1.1.1.1':['10A','10B'],
 '1.1.2.1':['10A','10B','13A'],
 '1.2.1.1':['10A','10B','11A','11B','12A','13A','15A'],
 '1.2.2.1':['10A','10B','13A','14A','15A'],
 '1.2.2.2':['10A','10B','11A'],
 '2.1.1.1':['10A','10B','11A','11B','12B','13B'],
 '2.1.2.1':['10A','10B','11A','13A','15A','15B'],
 '2.1.2.2':['10B','12B','13B','14B','15B'],
 '2.2.1.1':['10B'],
 '2.2.1.2':['10B']
};
for(const node of levels[3])node.sheets=[...new Set([...node.sheets,...(supplementByLeaf[node.id]||[])])];

const en=()=>window.atlasLanguage.current==='en', tr=(a,b)=>en()?b:a, name=n=>en()?n.en:n.fa;
const main=document.querySelector('.scene'), side=document.querySelector('.side-menu');
const stage=document.createElement('section');stage.id='cube-navigation';stage.setAttribute('aria-label','3D design category navigation');
stage.innerHTML='<div class="cube-field"><svg class="cube-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div><div class="cube-panel" hidden></div>';
main.append(stage);const sheetRail=document.createElement('nav');sheetRail.id='cube-sheet-rail';sheetRail.hidden=true;main.append(sheetRail);let railKey='';
const leafMemory=new Map();
const displayCode=code=>code.slice(-1)+code.slice(0,-1);
const field=stage.querySelector('.cube-field'), links=stage.querySelector('.cube-links'), crumb=stage.querySelector('.cube-crumb'), panel=stage.querySelector('.cube-panel');
const back=document.createElement('button');back.className='cube-rail menu-slot';back.type='button';back.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 9l11-6 11 6v14l-11 6-11-6z M5 9l11 6 11-6M16 15v14 M8 12l8 4 8-4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';side.insertBefore(back,document.getElementById('atlas-menu'));
let focus=null, selected=null, mode='tree', buttons=new Map(), current=null; const branchMemory=new Map(); let preserveReset=false;
const path=n=>{let a=[];while(n){a.unshift(n);n=n.parent}return a};
const isDesc=(n,p)=>!p||n.id===p.id||n.id.startsWith(p.id+'.');
const svgNS='http://www.w3.org/2000/svg';
function P(x,y,z){const d=1.09+.135*z;return [50+(x*.97+z*.10)*36/d,29.5+(.62-y)*36/d]}
const coords=p=>P(...p).map(v=>v.toFixed(2)).join(',');
function line(a,b,cls='ico-line'){return '<path class="'+cls+'" d="M'+coords(a)+'L'+coords(b)+'"/>'}
function poly(pts,cls){return '<polygon class="'+cls+'" points="'+pts.map(coords).join(' ')+'"/>'}
function box(x,y,z,w,h,d,frame=false){const A=[x,y,z],B=[x+w,y,z],C=[x+w,y+h,z],D=[x,y+h,z],E=[x,y,z+d],F=[x+w,y,z+d],G=[x+w,y+h,z+d],H=[x,y+h,z+d];if(frame)return [[E,F],[F,G],[G,H],[H,E],[A,E],[B,F],[C,G],[D,H],[A,B],[B,C],[C,D],[D,A]].map((e,i)=>line(...e,i<8?'cube-edge far':'cube-edge')).join('');return poly([D,C,G,H],'ico-top')+poly([B,F,G,C],'ico-side')+poly([A,B,C,D],'ico-face')}
function ring(cx,cy,cz,r,axis='z'){const p=Array.from({length:24},(_,i)=>{let a=i*Math.PI/12;return axis==='z'?[cx+r*Math.cos(a),cy+r*Math.sin(a),cz]:[cx,cy+r*Math.cos(a),cz+r*Math.sin(a)]});return '<polygon class="ico-ring" points="'+p.map(coords).join(' ')+'"/>'}
function ico(k){
 let s='';const b=(...a)=>s+=box(...a),l=(...a)=>s+=line(...a),r=(...a)=>s+=ring(...a);
 switch(k){
 case 'product':b(-.47,-.43,-.36,.55,.86,.62);b(.15,-.43,-.24,.32,.52,.47);l([-.4,.16,-.37],[.03,.16,-.37]);l([-.2,.33,-.37],[-.2,-.27,-.37]);break;
 case 'personal':case 'wear':b(-.25,-.38,-.15,.5,.68,.27);b(-.53,.03,-.12,.26,.24,.23);b(.27,.03,-.12,.26,.24,.23);r(0,.35,-.16,.13);if(k==='personal')b(.53,-.4,-.18,.11,.5,.12);break;
 case 'tool':b(-.09,-.52,-.12,.18,.75,.19);b(-.44,.17,-.2,.75,.22,.31);b(.21,.12,-.16,.13,.36,.24);break;
 case 'chair':b(-.38,-.08,-.38,.76,.13,.67);b(-.38,.04,.14,.76,.48,.15);for(let x of [-.32,.25])for(let z of [-.31,.18])b(x,-.5,z,.075,.43,.075);break;
 case 'machine':b(-.46,-.43,-.31,.92,.78,.61);b(-.36,.03,-.33,.68,.23,.025);r(-.18,-.19,-.35,.13);r(.19,-.19,-.35,.13);break;
 case 'vehicle':b(-.55,-.22,-.27,1.1,.24,.54);b(-.28,.02,-.21,.58,.27,.42);r(-.35,-.26,-.32,.16);r(.35,-.26,-.32,.16);break;
 case 'space':case 'room':b(-.49,-.48,-.46,.98,.07,.91);b(-.49,-.41,.38,.98,.85,.07);b(.42,-.41,-.46,.07,.85,.84);if(k==='room'){b(-.25,-.41,.05,.48,.26,.28)}else{r(-.08,.22,-.06,.11);b(-.16,-.38,-.14,.16,.47,.16)}break;
 case 'house':b(-.39,-.44,-.33,.78,.65,.66);s+=poly([[-.47,.21,-.39],[0,.58,-.39],[.47,.21,-.39]],'ico-top');s+=poly([[0,.58,-.39],[.47,.21,-.39],[.47,.21,.37],[0,.58,.37]],'ico-side');b(-.1,-.43,-.35,.2,.31,.025);break;
 case 'public':b(-.5,-.43,-.24,1,.1,.54);b(-.5,.3,-.24,1,.13,.54);for(let x of [-.42,-.08,.26])b(x,-.33,-.2,.13,.63,.17);break;
 case 'desk':b(-.5,.06,-.37,1,.1,.69);for(let x of [-.42,.34])for(let z of [-.29,.22])b(x,-.47,z,.08,.54,.08);b(-.23,.16,.07,.46,.36,.08);break;
 case 'city':b(-.5,-.45,-.32,.32,.78,.4);b(-.05,-.45,-.25,.29,1.0,.49);b(.28,-.45,-.28,.25,.56,.45);for(let y of [-.2,.04,.28])l([-.46,y,-.34],[-.22,y,-.34]);break;
 case 'outdoor':b(-.5,-.45,-.46,1,.06,.92);b(-.06,-.38,-.04,.12,.62,.12);for(let [x,y,z,q] of [[-.27,.09,-.18,.27],[.09,.17,-.08,.25],[-.1,.33,.08,.26]])b(x,y,z,q,q,q);l([-.45,-.36,-.37],[.43,-.36,.35]);break;
 }return s;
}
// All icon PNGs share this exact orthographic camera in Blender.
const yaw=Math.atan2(2.85,8.4),pitch=Math.atan2(2.18-.94,Math.hypot(2.85,8.4)),scale=100/2.36;
function iconProject(x,y,z){
 const X=Math.cos(yaw)*x+Math.sin(yaw)*y;
 const Y=-Math.sin(yaw)*Math.sin(pitch)*x+Math.cos(yaw)*Math.sin(pitch)*y+Math.cos(pitch)*(z-.94);
 return [50+X*scale,50-Y*scale].map(v=>v.toFixed(3)).join(',');
}
function iconEdge(a,b,cls='cube-edge far'){return '<path class="'+cls+'" d="M'+iconProject(...a)+'L'+iconProject(...b)+'"/>'}
function graphic(n){
 const h=1.06,lo=-.07,hi=lo+2*h;
 const A=[-h,-h,lo], B=[h,-h,lo], C=[h,h,lo], D=[-h,h,lo], E=[-h,-h,hi], F=[h,-h,hi], G=[h,h,hi], H=[-h,h,hi];
 const behind=[[D,C],[D,H],[C,G],[H,G],[A,D],[E,H],[B,C],[F,G]];
 const front=[[A,B],[A,E],[B,F],[E,F],[C,G]];
 return '<svg viewBox="-18 -18 136 136" aria-hidden="true"><g>'+behind.map(v=>iconEdge(...v)).join('')+'</g><image class="cube-symbol-render" href="./cube-icons-v3/'+n.id+'.png" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>'+front.map(v=>iconEdge(...v,'cube-edge front')).join('')+'</svg>';
}
for(const ns of levels)for(const n of ns){let b=document.createElement('button');b.type='button';b.className='cube-node';b.dataset.node=n.id;b.innerHTML=graphic(n)+'<span></span>';b.addEventListener('click',()=>choose(n));field.append(b);buttons.set(n.id,b)}
function labelButton(t,fn){let b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;return b}
function setCrumb(){crumb.replaceChildren(labelButton(tr('همه','All'),()=>{focus=null;selected=null;mode='tree';render()}))}
const rootOf=n=>n.id.split('.')[0];
// Contextual pairings: product use and environment of use, not a claim of equivalence.
const contextualPairs={
 '1.1':'2.1.1.1','1.1.1':'2.1.1.1','1.1.1.1':'2.1.1.1',
 '1.1.2':'2.1.2.1','1.1.2.1':'2.1.2.1',
 '1.2':'2.1.2.1','1.2.1':'2.1.2.1','1.2.1.1':'2.1.2.1',
 '1.2.2':'2.2.1.1','1.2.2.1':'2.1.2.2','1.2.2.2':'2.2.1.1',
 '2.1':'1.2.1.1','2.1.1':'1.2.1.1','2.1.1.1':'1.2.1.1',
 '2.1.2':'1.2.1.1','2.1.2.1':'1.2.1.1','2.1.2.2':'1.2.2.1',
 '2.2':'1.2.1.1','2.2.1':'1.2.1.1','2.2.1.1':'1.2.2.2','2.2.1.2':'1.2.1.1'
};
const sheetSet=n=>new Set(levels[3].filter(l=>isDesc(l,n)).flatMap(l=>l.sheets));
function contextualPath(n,other,remembered){
 const depth=n.depth;
 if(depth===0)return [other];
 const preferred=byId.get(contextualPairs[n.id]);
 // A chosen opposite route outranks suggested relationships. Extend it if needed.
 if(remembered&&remembered.depth>=depth)return path(remembered).slice(0,depth+1);
 let leaf=preferred;
 if(!leaf||!isDesc(leaf,remembered||other)){
  const src=sheetSet(n);
  const choices=levels[3].filter(l=>isDesc(l,remembered||other));
  const score=l=>l.sheets.filter(code=>src.has(code)).length/Math.sqrt(Math.max(1,src.size)*Math.max(1,l.sheets.length));
  choices.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));leaf=choices[0];
 }
 return path(leaf||remembered||other).slice(0,depth+1);
}

function clearPaths(){branchMemory.clear();focus=null;selected=null;current=null;mode='tree';render()}
function returnToNavigation(){if(document.body.classList.contains('orbit-idle')&&!document.body.classList.contains('orbit-social-mode'))return;preserveReset=true;try{document.getElementById('orbit-reset').click()}finally{preserveReset=false}}
function choose(n){
 const root=rootOf(n); const switching=focus&&rootOf(focus)!==root;
 if(switching&&n.depth===0&&branchMemory.has(root))n=branchMemory.get(root);
 returnToNavigation();
 focus=n;selected=n;branchMemory.set(root,n);
 mode=n.children.length?'tree':'leaf';if(mode==='leaf'){current=leafMemory.get(n.id)||n.sheets[0];window.atlasOpenSheet(current)}render()
}
function render(){
 back.title=tr('بازگشت به دسته‌بندی سه‌بعدی','Return to home');back.setAttribute('aria-label',back.title);stage.dir=en()?'ltr':'rtl';
 const sheetView=!document.body.classList.contains('orbit-idle')||document.body.classList.contains('orbit-social-mode');
 stage.hidden=false;
 stage.classList.toggle('cube-sheet-view',sheetView);
 if(innerWidth<=720&&sheetView){const readout=document.getElementById('orbit-readout');if(sheetRail.nextElementSibling!==readout)main.insertBefore(sheetRail,readout);if(stage.nextElementSibling!==sheetRail)main.insertBefore(stage,sheetRail)}
 else if(stage!==main.lastElementChild)main.append(stage);
 panel.hidden=sheetView||mode!=='shared';
 stage.classList.toggle('cube-panel-open',!sheetView&&mode==='shared');
 const active=focus?focus.children:tree;
 const rootDepth=focus?focus.depth+1:0;
 const pos=new Map();
 const nearWidth=(5/21*100)*1.34;
 const aspect=field.clientWidth/Math.max(1,field.clientHeight);
 const baseY=57;
 const horizon=Math.max(37,Math.min(50,baseY-nearWidth*aspect*.30));
 field.style.setProperty('--cube-horizon',horizon+'%');
 stage.classList.toggle('cube-has-path',!!focus||sheetView||branchMemory.size>0);
 const rows=sheetView||mode==='leaf'?[]:Array.from({length:Math.max(0,4-rootDepth)},(_,i)=>i===0?active:levels[rootDepth+i].filter(n=>isDesc(n,focus)));
 rows.forEach((row,depth)=>{
  if(!row.length)return;
  const w=nearWidth/Math.pow(phi,depth)*(focus?.90:1);
  const gap=Math.min(w*1.17,(focus?64:87)/Math.max(1,row.length-1));
  const y=depth===0?baseY:horizon+(baseY-horizon)/Math.pow(phi,depth)-5*depth;
  row.forEach((n,i)=>pos.set(n.id,{x:50+(i-(row.length-1)/2)*gap,y,w,depth,role:depth===0?'current':'preview'}));
 });
 if(focus||sheetView||branchMemory.size){
   const fr=field.getBoundingClientRect(),br=main.getBoundingClientRect(),sr=side.getBoundingClientRect();
   const desktop=innerWidth>720;
   const rightLimit=Math.min(innerWidth-12,sr.left>br.right?sr.left-8:innerWidth-70);
   const railLeft=desktop?(Math.max(12,br.left/2)-fr.left)*100/fr.width:10;
   const railRight=desktop?((br.right+rightLimit)/2-fr.left)*100/fr.width:90;
   const w=desktop?Math.min(13,Math.max(8,Math.min(br.left-24,rightLimit-br.right-12)*100/fr.width)):13;
   for(const n of tree)pos.set(n.id,{x:n.id==='1'?railLeft:railRight,y:20,w,depth:0,role:'path'});
   if(focus){
     for(const [i,n] of path(focus).entries())pos.set(n.id,{x:rootOf(n)==='1'?railLeft:railRight,y:20+i*19,w,depth:0,role:'path',suggested:false});
     const other=tree.find(n=>n.id!==rootOf(focus)),remembered=branchMemory.get(other.id);
     for(const [i,n] of contextualPath(focus,other,remembered).entries())pos.set(n.id,{x:other.id==='1'?railLeft:railRight,y:20+i*19,w,depth:0,role:'path',suggested:i>0&&(!remembered||!isDesc(remembered,n))});
   }
 }
 for(const n of byId.values()){
  const b=buttons.get(n.id),p=pos.get(n.id);
  b.hidden=!p;b.tabIndex=p&&p.role!=='preview'?0:-1;b.disabled=!!p&&p.role==='preview';
  b.setAttribute('aria-label',name(n));b.setAttribute('aria-pressed',String(n===selected));b.querySelector('span').textContent=name(n);
  if(!p)continue;
  b.dataset.depth=p.depth;b.dataset.role=p.role;b.classList.toggle('cube-selected',n===selected);b.classList.toggle('cube-contextual',!!p.suggested);
  b.title=p.suggested?name(n)+(en()?' (related suggested path)':' (مسیر مرتبط پیشنهادی)'):name(n);
  const opacity=p.role==='path'?(p.suggested?.67:(focus&&isDesc(focus,n))?1:branchMemory.has(rootOf(n))?.8:.65):[1,.54,.25,.11][p.depth];
  Object.assign(b.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',opacity,zIndex:String(p.role==='path'?16:p.depth===0?10:5-p.depth)});
 }
 links.innerHTML=[...pos].map(([id,p])=>{let n=byId.get(id),q=n.parent&&pos.get(n.parent.id);if(!q||q.role==='path'||p.role==='path')return '';return '<path d="M'+q.x+' '+(q.y-q.w*.25)+' L'+p.x+' '+(p.y+p.w*.24)+'" style="stroke-opacity:'+ [0,.12,.055,.025][p.depth]+'" />'}).join('');

 
 if(!sheetView&&mode==='shared')showShared();
 renderSheetRail(sheetView);
}
const sheetMap=new Map(window.ORBIT_ATLAS_DATA.cards.flatMap(c=>c.leaves.map(l=>[l.code,l])));
function renderSheetRail(sheetView){
 const active=sheetView&&mode==='leaf'&&focus&&!document.body.classList.contains('orbit-social-mode');
 sheetRail.hidden=!active;document.body.classList.toggle('cube-filtered-sheets',!!active);
 if(!active)return;
 const codes=[...new Set(focus.sheets)].sort();
 const key=focus.id+'|'+window.atlasLanguage.current;
 if(railKey!==key){
  railKey=key;sheetRail.replaceChildren();
  sheetRail.setAttribute('aria-label',en()?'Related atlas sheets':'شیت‌های مرتبط');
  for(const group of [...new Set(codes.map(c=>c.slice(0,2)))]){
   const row=document.createElement('div');row.className='cube-sheet-row';
   const symbol=document.createElement('button');symbol.type='button';symbol.className='cube-sheet-symbol';symbol.title=sheetLabel(codes.find(c=>c.startsWith(group)));symbol.setAttribute('aria-label',symbol.title);symbol.onclick=()=>{(row.querySelector('button[data-sheet][aria-pressed=true]')||row.querySelector('button[data-sheet]'))?.click()};symbol.innerHTML=window.atlasMenuIcon?.((Number(group)>9?([0,1,1,6,7,4][Number(group)-10]??0):Number(group)-1)).replace(/railf/g,'leafrailf')||'';
   row.append(symbol);
   const options=document.createElement('div');options.className='cube-sheet-codes';
   for(const code of codes.filter(c=>c.startsWith(group))){
    if(!sheetMap.has(code))continue;
    const b=labelButton(displayCode(code),()=>{current=code;leafMemory.set(focus.id,code);window.atlasOpenSheet(code)});
    b.dataset.sheet=code;b.title=sheetLabel(code);b.setAttribute('aria-label',displayCode(code)+' - '+sheetLabel(code));options.append(b);
   }
   row.append(options);sheetRail.append(row);
  }
 }
 for(const b of sheetRail.querySelectorAll('button[data-sheet]'))b.setAttribute('aria-pressed',String(b.dataset.sheet===current));
}
function sheetLabel(code){let l=sheetMap.get(code);return en()?(window.ATLAS_EN[l.name]||l.name):l.name}
function panelTop(title,desc){panel.replaceChildren();const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=desc;panel.append(h,p,labelButton(tr('↩ بازگشت به مکعب‌ها','↩ Back to cubes'),()=>{if(mode==='leaf'){focus=focus.parent;selected=focus;branchMemory.set(rootOf(focus),focus)}mode='tree';render()}));}
function addSheets(codes){let grid=document.createElement('div');grid.className='cube-sheet-list';for(const code of codes){const l=sheetMap.get(code);if(!l)continue;let btn=labelButton(code+' · '+sheetLabel(code),()=>{current=code;window.atlasOpenSheet(code);});grid.append(btn)}panel.append(grid)}
function showLeaf(n){panelTop(name(n),tr('شیت‌های مرتبط با نیازهای ارگونومیک این دسته. شیت‌های مشترک ممکن است در چند شاخه دیده شوند؛ داده‌ها تغییر نکرده‌اند.','Relevant ergonomic reference sheets. Shared measures can appear in different branches; source data is unchanged.'));addSheets(n.sheets)}
function showShared(){panelTop(tr('داده‌های پایه و مشترک','Shared foundational data'),tr('اندازه‌های بدن، رشد و داده‌های اجتماعی مستقل از دستهٔ طراحی‌اند.','Body dimensions, growth and social data apply across the design taxonomy.'));addSheets(['01A','01B']);panel.append(labelButton(tr('اطلاعات اجتماعی','Social data'),()=>{current='social';window.atlasOpenSocial()}))}

function backToCubes(){if(mode==='leaf'&&focus){let parent=focus.parent;focus=parent;selected=parent;branchMemory.set(rootOf(parent),parent);mode='tree';}returnToNavigation();render()}
back.onclick=()=>{returnToNavigation();clearPaths()};
window.addEventListener('atlas:sheet',e=>{if(mode==='leaf'&&focus&&focus.sheets.includes(e.detail.code)){current=e.detail.code;leafMemory.set(focus.id,current);renderSheetRail(true)}});
window.addEventListener('atlas:idle',e=>{if(e.detail&&!preserveReset&&mode==='leaf'&&focus){focus=focus.parent;selected=focus;branchMemory.set(rootOf(focus),focus);mode='tree'}render()});
window.addEventListener('atlas:language',render);window.addEventListener('resize',render);
window.addEventListener('atlas:social',render);
document.getElementById('orbit-reset').addEventListener('click',()=>{if(!preserveReset)clearPaths()});
if(new URLSearchParams(location.search).get('shared')==='1')mode='shared';
render();
window.CUBE_NAV={levels:levels.map(a=>a.length),tree,choose,render};
})();
