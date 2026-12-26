/* People for worlds/. A face is born, dress is worn, and the two never share dice.
   born()     the face: one person's own stream. It never sees the culture's dials.
   customs()  how a culture sorts people, how many kinds it sees, and which garment shows it.
   portrait() draws the first dressed by the second. No DOM; returns an SVG string for a 100 x 125 box. */
import{R,mix,clip,path,lean,roll,naming,cap,tongue,speak,temper,kit}from'./engine.js';
const f=n=>n.toFixed(1),many=(n,r)=>Array.from({length:n},r);
export const INK='#23262f',PAPER='#efe6d4',COAT='#a8492c',CLOTH='#e0a83c',GREY='#8f8c86';

/* ---------- born ---------- */
export const GENES=['fw','fh','jaw','chin','gap','eye','tilt','nl','nw','mw','mc','bt','bh','ba','lid'];
export const born=id=>{const r=R('born',id),G=Object.fromEntries(GENES.map(g=>[g,r()])),q=R('body',id),side=q()<.5?0:1,x=q();
  G.body=x<.08?.35+q()*.3:clip(Math.abs(side-q()**1.5*.34));   // 0 female, 1 male, about 8% somewhere between
  const y=R('years',id);y();G.age=y()**1.25;return G};
export const child=(a,b,id)=>{const r=R('child',id),G=Object.fromEntries(GENES.map(g=>[g,clip((r()<.5?a:b)[g]+(r()-.5)*.16)]));const o=born('child|'+id);G.body=o.body;G.age=o.age;return G};

/* ---------- garments: which temperament each suits (a, d, s, w; left out = don't care). kit() picks a culture's favourites ----------
   Hat points are [across, up]: across runs -1 to 1 over the brow, up is a share of the hat's height h. */
export const HATS={
 cone:{a:1,w:.15,h:1.35,p:[[0,1]]},
 peaks:{a:.9,d:.65,s:.8,h:.85,p:[[-1.05,1],[0,.55],[1.05,1]]},
 tall:{a:.7,s:.9,h:1.2,p:[[-.82,1],[.82,1]],brim:1.45},
 box:{a:.55,d:.3,s:.9,h:.62,p:[[-1.02,1],[1.02,1]]},
 cocked:{a:.95,w:.85,h:.8,p:[[-1.6,.95],[-.62,.6],[0,1.05],[.62,.6],[1.6,.95]]},
 steps:{a:.8,d:.9,s:.95,w:.8,h:1,p:[[-1,.35],[-.68,.35],[-.68,.7],[-.36,.7],[-.36,1],[.36,1],[.36,.7],[.68,.7],[.68,.35],[1,.35]]},
 plume:{a:.75,d:.1,s:.1,w:.05,h:.5,p:[[-.7,1],[.7,.75]],plume:1},
 bowl:{a:.1,w:.6,s:.8,h:.75,p:[[-1,1.05],[1,1.05]],brim:1.4},
 sun:{a:.2,d:.05,w:.25,h:.6,p:[[-.75,1.1],[.75,1.1]],brim:2},
 wound:{a:.05,d:.9,w:.9,h:.85,p:[[-1.35,.3],[-1.1,1.05],[0,1.25],[1.1,1.05],[1.35,.3]],folds:1},
 slouch:{a:.15,s:.05,w:.35,h:1.1,p:[[-.7,.9],[.6,1.1],[1.75,.65],[1.75,.05],[1.2,.5]]},
 pancake:{a:.05,s:.15,w:.8,h:.55,p:[[-1.2,.35],[-1.1,1],[1.5,1.15],[1.75,.3]]},
 cap:{a:.05,d:.25,w:.15,h:.5,p:[[-.95,1.1],[.95,1.1]]},
 veil:{a:.3,d:.35,w:.1,h:.36,p:[[-.98,1.1],[.98,1.1]],drape:1},
 hood:{a:.6,w:1,d:.15,h:.7,p:[[-.95,.7],[0,1.2],[.95,.7]],drape:1.3}};
export const WRAPS={shawl:{a:.6,w:.4,s:.6},cape:{a:.4,w:.95,s:.8},ruff:{d:1,s:.9},scarf:{a:.1,s:.15,w:.6},sash:{a:.75,s:.02,d:.3},beads:{a:.1,d:.7,w:.25},torc:{a:.2,d:.1,s:.9,w:.85},collar:{a:1,s:.9,w:.5},
 pendant:{d:.05,w:.05,s:.8},scales:{a:.85,d:.75,w:1},drape:{a:.15,s:.02,w:.5},bow:{a:.5,s:.85,w:.2,d:.4}};

/* garments easily taken for each other: one culture never uses two from a group to tell people apart */
const TWINS=[['box','cap','steps','pancake'],['tall','bowl','sun'],['wound','pancake'],['veil','hood'],['cone','peaks'],['cocked','peaks'],['beads','pendant'],['shawl','cape','drape','scales'],['pendant','bow']];
const apart=(set,D,seed,key,n)=>{const out=[];for(const g of kit(set,D,seed,key,99))if(out.length<n&&!TWINS.some(t=>t.includes(g)&&out.some(o=>t.includes(o))))out.push(g);return out};

/* ---------- customs: kinds of people are a culture's decision, so they get dice of their own, not the dials ---------- */
const SORT={none:[1],birth:[2,2,3],choice:[2,3,3,4],age:[2,3,3]};
const EN={birth:['woman','man','between'],age2:['young','grown'],age3:['young','grown','elder']};
export const customs=seed=>{const base=roll(seed),D=lean(base,seed,'dress'),r=R('customs',seed),u=r(),by=u<.12?'none':u<.5?'birth':u<.8?'choice':'age',n=SORT[by][Math.floor(r()*SORT[by].length)],v=r(),tells=by==='none'?[]:v<.42?['hat']:v<.76?['wrap']:['hat','wrap'];
  const T=temper(seed,base,true),L=tongue(seed,T.name),hats=apart(HATS,D,seed,'hat',n),wraps=apart(WRAPS,D,seed,'wrap',n),turn=Math.floor(r()*n);   // turn: which kind gets the favourite is luck
  const kinds=many(n,(_,i)=>{const en=by==='birth'?EN.birth[i]:by==='age'?EN['age'+n][i]:'',j=(i+turn)%n;
    return{en,word:speak(L,en||'kind'+i).local,hat:hats[tells.includes('hat')?j:0],wrap:wraps[tells.includes('wrap')?j:0]}});
  return{seed,name:cap(naming(seed,T.name)),D,by,n,tells,kinds}};
/* which kind is this person, here? */
export const kindOf=(C,id,G=born(id))=>{if(C.by==='birth')return C.n===3&&G.body>.34&&G.body<.66?2:G.body<.5?0:1;
  if(C.by==='age')return C.n===2?(G.age<.35?0:1):G.age<.3?0:G.age<.7?1:2;
  return Math.floor(R('chooses',C.seed,id)()*C.n)};

/* ---------- drawing ---------- */
const X=50,Y=62,TOP=93;
const kitOf=D=>{const b=(1-D.a)*.5,j=D.a>.5?'miter':'round',lw=mix(1,2.1,D.w);
  const raw=(d,fl,st,w=lw)=>`<path d="${d}" fill="${fl||'none'}"${st?` stroke="${st}" stroke-width="${f(w)}" stroke-linejoin="${j}" stroke-linecap="round" stroke-miterlimit="3"`:''}/>`;
  const at=p=>p.map(([x,y])=>[X+x,y]);
  return{b,lw,raw,shape:(p,fl=CLOTH,st=INK,w,r=b)=>raw(path(at(p),r,1),fl,st,w),cord:(p,st=INK,w,r=b)=>raw(path(at(p),r,0),0,st,w),
    gem:(x,y,g,fl=PAPER)=>raw(path(at([[x,y-g*1.5],[x+g,y],[x,y+g*1.5],[x-g,y]]),b,1),fl,INK,1)}};
const skin=kitOf({a:0,w:.5}).raw;   // the hand that draws faces belongs to no culture
const flip=p=>p.map(([x,y])=>[-x,y]);

const WRAP={
 shawl:(k,D,o)=>{const t=o.lop*13;return k.shape([[-o.sh-2,o.sy+2],[-10,89],[0,TOP+9],[10,89],[o.sh+2,o.sy+2],[o.sh-5,o.sy+13],[t,123],[-o.sh+5,o.sy+13]])+many(Math.round(D.d*3),(_,i)=>k.cord([[-o.sh+4+i*4,o.sy+5+i*.5],[t*.8,115-i*6],[o.sh-4-i*4,o.sy+5+i*.5]],INK,.9)).join('')},
 cape:(k,D,o)=>{const p=[[-8,88],[-o.sh-5,o.sy-2],[-o.sh-10,130],[-o.sh*.42,130],[-3,95]];return k.shape(p)+k.shape(flip(p))+k.gem(0,95,mix(2.4,4,D.w))},
 ruff:(k,D,o)=>{const m=9+Math.round(D.d*7),rx=mix(20,26,D.w),ring=(q,dip)=>many(m*2,(_,i)=>{const t=(i+.5)*Math.PI/m,z=q*(i%2?dip:1);return[Math.cos(t)*rx*z,92+Math.sin(t)*rx*.42*z]});return k.shape(ring(1,.84))+k.shape(ring(.66,.8),0,INK,.9)},
 scarf:(k,D,o)=>{const e=o.e,w=mix(6,10,D.w);return k.shape([[e*3,95],[e*(3+w),94],[e*(5+w),122],[e*4,125]])+(D.d>.35?k.cord([[e*4.5,114],[e*(4+w),112]],INK,1):'')+k.shape([[-12,83],[0,87],[12,83],[15,93],[0,100],[-15,93]])+k.cord([[-12,89],[0,94],[12,89]],INK,.9)},
 sash:(k,D,o)=>{const e=o.e,w=mix(6,12,D.w);return k.shape([[-e*(o.sh*.42),90],[-e*(o.sh*.42+w),91.5],[e*(o.sh*.62-w),130],[e*(o.sh*.62+w*.4),130]])+(D.d>.3?k.cord([[-e*(o.sh*.42+w*.5),92],[e*(o.sh*.62-w*.3),130]],INK,1):'')},
 beads:(k,D,o)=>{let s='';const n=1+Math.round(D.d*2),g=mix(1.9,2.9,D.w);for(let i=0;i<n;i++){const lo=11+i*9,m=6+i*2;for(let j=0;j<=m;j++){const t=j/m*2-1;s+=k.gem(t*(10+i*5),94+i*2+lo*(1-t*t)*(1+o.lop*t*.3),g*.85,CLOTH)}}return s},
 torc:(k,D,o)=>{const d=`M${X-13} 88C${X-12} 106 ${X+12} 106 ${X+13} 88`,w=mix(4,8,D.w);return k.raw(d,0,INK,w+2.4)+k.raw(d,0,CLOTH,w)+k.gem(0,101.5,w*.42)},
 collar:(k,D,o)=>{const u=mix(28,36,D.w),p=[[-5,99],[-17,93],[-u,62],[-9,80]];return k.shape(p)+k.shape(flip(p))+(D.d>.4?k.cord([[-9,93],[-u+6,69]],INK,1)+k.cord([[9,93],[u-6,69]],INK,1):'')},
 pendant:(k,D,o)=>{const x=o.lop*5,g=mix(4.4,6.5,D.w);return k.cord([[-9,90],[x,108],[9,90]],INK,1.4)+k.gem(x,111,g,CLOTH)},
 scales:(k,D,o)=>{const n=2+Math.round(D.d*2),side=e=>many(n,(_,i)=>{const t=n-1-i,y=o.sy+t*6.5;return k.shape([[e*(o.sh*.36),88+t*4],[e*(o.sh+2),y-3],[e*(o.sh+8),y+8],[e*(o.sh*.72),y+7.5],[e*(o.sh*.36),96+t*4]])}).join('');return side(-1)+side(1)},
 drape:(k,D,o)=>{const e=o.e,s=o.sh;return k.shape([[e*7,89],[e*(s+3),o.sy-1],[e*(s+8),130],[-e*s*.75,130],[-e*s*.3,112]])+many(1+Math.round(D.d*3),(_,i)=>k.cord([[e*(12+i*5),91+i*1.5],[e*(i*8-10),130]],INK,1)).join('')},
 bow:(k,D,o)=>{const u=mix(10,15,D.w),p=[[0,95],[-u,88],[-u*1.05,103]],q=[[-1,97],[-7,117],[-1.5,113]];return k.shape(q)+k.shape(flip(q))+k.shape(p)+k.shape(flip(p))+k.gem(0,95.5,2.6)}};

const crown=(D,o)=>{const n=3+Math.round(D.d*2)*(D.s>.5?2:1),p=[];for(let i=0;i<n;i++){const u=i/(n-1)*2-1;p.push([u,1-Math.abs(u)*mix(.1,.5,D.a)]);if(i<n-1)p.push([(i+.5)/(n-1)*2-1,mix(.45,.2,D.a)])}return{h:.95,p}};

/* C from customs(), id any string or number. opt: kind, G (a face from child()), ruler */
export const portrait=(C,id,opt={})=>{const G=opt.G||born(id),kind=C.kinds[opt.kind??kindOf(C,id,G)],D=C.D,k=kitOf(D),{b,raw}=k,c=R('dress',C.seed),p=R('wearer',C.seed,id),cs=many(4,c),ps=many(4,p),loose=1-D.s,e=cs[0]<.5?-1:1,lop=e*loose,young=clip((.3-G.age)*4);
  const m=G.body,jaw=clip(G.jaw*.62+m*.38),bt=clip(G.bt*.6+m*.4),fw=mix(15.5,21,G.fw)+m*.8,fh=mix(23.5,28,G.fh)-young*1.6,jw=fw*mix(.62,.95,jaw),ch=fw*mix(.2,.5,clip(G.chin*.6+m*.4)),nk=mix(6.4,9.2,m),hair=G.age>.78?GREY:INK;
  const mir=h=>[...h,...flip(h).reverse()],hat=opt.ruler?crown(D):HATS[kind.hat],o={sh:mix(32,42,D.w)+m*2-1,sy:TOP+mix(9,3,D.w),lop,e};
  const bw=fw+mix(1.5,4.5,D.w),y0=Y-fh*.72,up=Math.min(hat.h*mix(25,19,D.w)*mix(.92,1.08,ps[1]),y0-6),tip=([x,y])=>[x,y+x*lop*.14];
  let s='';
  if(hat.drape){const q=hat.drape,z=mix(5,9,D.w)*q;s+=k.shape(mir([[fw*.75,Y-fh-5],[fw+z,Y-fh*.55],[fw+z+2,Y+16],[fw+z+mix(3,9,cs[1]),106]]))}
  const hl=mix(4,32,ps[0]),hw=fw+mix(2.5,5.5,D.w);
  if(!hat.drape)s+=k.shape(mir([[hw*.7,Y-fh-3],[hw,Y-fh*.5],[hw+2,Y+hl*.5],[hw*.86,Y+hl]]),hair,0,0,.3);
  s+=raw(`M${f(X-nk)} ${Y+12}V100H${f(X+nk)}V${Y+12}`,PAPER)+raw(`M${f(X-nk)} ${Y+12}V94M${f(X+nk)} ${Y+12}V94`,0,INK,1.2);
  s+=k.shape([[-o.sh-6,130],[-o.sh,o.sy],[-nk-1,TOP-2],[lop*6,TOP+mix(6,16,cs[2])],[nk+1,TOP-2],[o.sh,o.sy],[o.sh+6,130]],COAT,INK,k.lw,b*.8);
  s+=WRAP[kind.wrap](k,D,o);
  /* the face: always the same hand, so a person stays the same person everywhere */
  s+='<g class="face">'+skin(path(mir([[fw*.62,-fh],[fw,-fh*.5],[fw,fh*.12],[jw,fh*.62],[ch,fh]]).map(([x,y])=>[X+x,Y+y]),.38,1),PAPER,INK,1.5);
  const eg=mix(6.4,9.2,G.gap),ew=mix(2.7,4.2,G.eye)+young*.4,eh=mix(1.3,2.5,G.lid)+young*.5,et=(G.tilt-.5)*2.4,ey=Y-1;
  for(const q of[-1,1]){const x=X+q*eg,u=v=>f(x+q*v),by=ey-mix(4.6,7.2,G.bh),ba=(G.ba-.5)*3.2;
    s+=skin(`M${u(-ew)} ${f(ey+et*.5)}Q${f(x)} ${f(ey-eh*1.7)} ${u(ew)} ${f(ey-et*.5)}Q${f(x)} ${f(ey+eh*1.3)} ${u(-ew)} ${f(ey+et*.5)}Z`,'#fbf7ec',INK,1)+`<circle cx="${f(x)}" cy="${f(ey-.1)}" r="${f(eh*.78)}" fill="${INK}"/>`;
    s+=skin(`M${u(-ew*.95)} ${f(by+ba)}Q${u(ew*.3)} ${f(by-1.8)} ${u(ew*1.35)} ${f(by-ba*.3+.6)}`,0,hair,mix(1,2.8,bt));
    if(G.age>.6)s+=skin(`M${u(-ew*.6)} ${f(ey+eh+2.2)}Q${f(x)} ${f(ey+eh+3.5)} ${u(ew*.8)} ${f(ey+eh+1.8)}`,0,INK,.7);
    if(G.age>.78)s+=skin(`M${u(-eg+5.2)} ${f(ey+13)}Q${u(-eg+8.6)} ${f(ey+15)} ${u(-eg+9)} ${f(ey+18.5)}`,0,INK,.8)}
  const ny=ey+mix(7,11.5,G.nl)-young,nw=mix(1.9,4.4,G.nw),my=mix(ny,Y+fh,.45),mw=mix(4,7.4,G.mw),mc=(G.mc-.3)*4;
  s+=skin(`M${X+1.2} ${f(ey+1.5)}L${f(X+nw)} ${f(ny-.9)}Q${f(X+nw*.6)} ${f(ny+1.2)} ${f(X-nw*.7)} ${f(ny)}`,0,INK,1.1);
  s+=skin(`M${f(X-mw)} ${f(my-mc*.5)}Q${X} ${f(my+mc)} ${f(X+mw)} ${f(my-mc*.5)}`,0,INK,1.5)+skin(`M${f(X-mw*.35)} ${f(my+3)}H${f(X+mw*.35)}`,0,INK,.8);
  s+='</g>';
  s+=k.shape([[-fw-1.4,Y-fh*.1],[-fw-2,Y-fh*.6],[-fw*.66,Y-fh-3.5],[fw*.66,Y-fh-3.5],[fw+2,Y-fh*.6],[fw+1.4,Y-fh*.1],[fw*.86,Y-fh*.5],[lop*6,Y-fh*.62],[-fw*.86,Y-fh*.5]],hat.drape?CLOTH:hair,hat.drape?INK:0,k.lw,.3);
  return s+hatOn(k,D,hat,{bw,y0,up,tip,lop,e})};

const hatOn=(k,D,hat,{bw,y0,up,tip,lop,e})=>{let s='';const side=hat.s!=null&&hat.s<.3?e:1,at=p=>p.map(tip);
  if(hat.plume)s+=k.shape(at([[side*bw*.55,y0-up*.5],[side*bw*.75,y0-up-9],[side*bw*1.7,y0-up-15],[side*bw*1.35,y0-up*.7-3]]),PAPER);
  const p=hat.p.map(([u,v])=>[side*u*bw+(hat.p.length<3||hat.s>.7?lop*7*v:0),y0-v*up]);if(side<0)p.reverse();
  s+=k.shape(at([[-bw,y0],...p,[bw,y0]]));
  if(hat.folds)for(const q of[-.55,0,.55])s+=k.cord(at([[-bw*.95,y0-up*(.25-q*.2)],[q*bw,y0-up*(.75-Math.abs(q)*.2)],[bw*(q+.55),y0-up*1.02+Math.abs(q)*4]]),INK,1);
  if(hat.brim){const B=bw*hat.brim;s+=k.shape(at([[-B,y0+1],[-bw*.98,y0-3],[bw*.98,y0-3],[B,y0+1],[bw*.9,y0+3.5],[-bw*.9,y0+3.5]]))}
  else s+=k.shape(at([[-bw*1.03,y0-mix(4,7,D.w)],[bw*1.03,y0-mix(4,7,D.w)],[bw*1.03,y0+1.5],[-bw*1.03,y0+1.5]]),D.w>.5?INK:PAPER,INK,1,.1);
  const n=hat.folds?1:D.d<.35?0:D.d<.7?1:3,y=y0-(hat.brim?5.5:mix(4,7,D.w)/2-.7);for(let i=0;i<n;i++)s+=k.gem(...tip([(i-(n-1)/2)*bw*.6,y]),mix(1.7,2.6,D.w));
  return s};

/* the garment by itself, for a key */
export const garment=(C,i,what)=>{const D=C.D,k=kitOf(D),c=R('dress',C.seed),cs=many(4,c),e=cs[0]<.5?-1:1,lop=e*(1-D.s),q=C.kinds[i];
  if(what==='hat'){const hat=HATS[q.hat],bw=19+mix(1.5,4.5,D.w);return(hat.drape?k.shape([[-bw*.7,34],[-bw*1.25,46],[-bw*1.45,96],[-bw*.85,96],[-bw*.8,46],[bw*.8,46],[bw*.85,96],[bw*1.45,96],[bw*1.25,46],[bw*.7,34]]):'')+hatOn(k,D,hat,{bw,y0:43,up:Math.min(hat.h*mix(25,19,D.w),37),tip:([x,y])=>[x,y+x*lop*.14],lop,e})}
  return WRAP[q.wrap](k,D,{sh:mix(32,42,D.w),sy:TOP+mix(9,3,D.w),lop,e})};
