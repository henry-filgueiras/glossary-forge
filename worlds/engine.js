/* worlds: one roll of four dials (angle, density, symmetry, weight) shapes a place's name, script, sigil, skyline and signs.
   No DOM, no dependencies; every drawing function returns an SVG string. Same seed in, same world out.
   test.mjs pins worlds people have already seen, so run it after any change: node worlds/test.mjs */
/* ---------- randomness: every element has its own named stream, so moving a dial reshapes a world without reshuffling it ---------- */
const R=(...k)=>{let h=2166136261;for(const c of k.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(a,b,t)=>a+(b-a)*t,clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),f=n=>n.toFixed(1);

/* ---------- the temperament: four dials, 0 to 1 ---------- */
const DIALS=[
 {k:'a',name:'Angle',lo:'Round',hi:'Sharp',less:'rounder',more:'sharper'},
 {k:'d',name:'Density',lo:'Spare',hi:'Packed',less:'sparer',more:'busier'},
 {k:'s',name:'Symmetry',lo:'Loose',hi:'Mirrored',less:'looser',more:'more formal'},
 {k:'w',name:'Weight',lo:'Thin',hi:'Heavy',less:'lighter',more:'heavier'}];
const OBJ=['name','script','sigil','skyline','sign'];
const NOISE=.14;
const push=u=>u<.5?.5*(2*u)**1.7:1-.5*(2-2*u)**1.7;              // favour the ends over the bland middle
const roll=(...k)=>{const r=R('dials',...k),o={};for(const x of DIALS)o[x.k]=push(r());return o};
const lean=(base,seed,obj)=>{const r=R('noise',seed,obj),o={};for(const x of DIALS)o[x.k]=clip(base[x.k]+(r()-.5)*NOISE);return o};
const temper=(seed,base,shared)=>Object.fromEntries(OBJ.map(o=>[o,shared?lean(base,seed,o):roll(seed,'own',o)]));

/* ---------- one path function draws everything: corners stay hard or melt into curves ---------- */
const path=(p,r,closed,max=1e9)=>{const n=p.length,cut=(c,q)=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1])||1,t=Math.min(r,max/l);return[mix(c[0],q[0],t),mix(c[1],q[1],t)]};
  let s='';for(let i=0;i<n;i++){const c=p[i];if(!closed&&(i===0||i===n-1)||r<.02){s+=(s?'L':'M')+f(c[0])+' '+f(c[1]);continue}
    const A=cut(c,p[(i+n-1)%n]),B=cut(c,p[(i+1)%n]);s+=(s?'L':'M')+f(A[0])+' '+f(A[1])+'Q'+f(c[0])+' '+f(c[1])+' '+f(B[0])+' '+f(B[1])}
  return s+(closed?'Z':'')};
const bend=D=>(1-D.a)*.5;
const line=(d,c,w,D)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linejoin="${D.a>.5?'miter':'round'}" stroke-linecap="${D.a>.5?'butt':'round'}" stroke-miterlimit="3"/>`;
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`;

/* ---------- script ---------- */
const H=1.5;
const glyph=(seed,ch,D)=>{const r=R('glyph',seed,ch),k=clip((1-D.s)*1.25),out=[],n=1+Math.round(D.d*1.7);
  for(let i=0;i<4;i++){let x=r()<.5?0:.5,y=Math.floor(r()*4);const L=[[x,y]],len=3+(r()<.35);
    for(let g=0;g<20&&L.length<len;g++){const X=r()<.5?0:.5,Y=clip(y+Math.floor(r()*3)-1,0,3);
      if(L.some(q=>q[0]===X&&q[1]===Y))continue;x=X;y=Y;L.push([x,y])}
    const free=L.map(()=>[.5+r()*.5,r()*3]);
    if(i>=n||L.length<2)continue;
    const l=L.map(q=>[q[0],q[1]/3*H]),m=L.map((q,j)=>[mix(1-q[0],free[j][0],k),mix(q[1],free[j][1],k)/3*H]);
    out.push(l,m)}
  if(r()<.45)out.push([[.5,0],[.5,H]]);
  const dot=r()<.7&&D.d>.55;
  return{out,dot}};
const pen=D=>mix(.055,.27,D.w)*(1-.35*D.d);
const text=(seed,str,x,y,h,D,col)=>{const u=h/H,w=Math.max(1.4,pen(D)*u),sk=(1-D.s)*.22,gap=u*(mix(.62,.26,D.d))+w;let s='',X=x;
  for(const c of str){if(c===' '){X+=u*.75;continue}
    const g=glyph(seed,c,D);let d='';
    for(const p of g.out)d+=path(p.map(q=>[X+(q[0]+(H-q[1])*sk)*u,y+q[1]*u]),bend(D));
    s+=line(d,col,w,D);
    if(g.dot){const q=w*.62,cx=X+u*(.5+(H+.3)*sk),cy=y-u*.3;s+=fill(path([[cx,cy-q*1.3],[cx+q*1.3,cy],[cx,cy+q*1.3],[cx-q*1.3,cy]],bend(D),1),col)}
    X+=u+gap}
  return{s,w:X-x-gap}};

/* ---------- names: sharp places get k, t and i; round ones get m, l and o ---------- */
const CON={k:[1,.4],t:[.95,.25],z:[.85,.75],x:[.95,.6],g:[.7,1],d:[.6,.95],b:[.2,1],m:[.08,.8],l:[.12,.3],n:[.35,.35],w:[0,.55],s:[.65,.05],f:[.4,.08],h:[.2,0],r:[.55,.7],v:[.6,.55]},VOW={i:[1,.1],e:[.75,.3],a:[.5,.6],o:[.1,.8],u:[.05,.5]};
const pickBy=(set,D,r)=>{const e=Object.entries(set).map(([c,p])=>[c,Math.exp(-9*(p[0]-D.a)**2-4*(p[1]-D.w)**2)]);let t=r()*e.reduce((a,b)=>a+b[1],0);for(const[c,v]of e)if((t-=v)<=0)return c;return e[0][0]};
const BAD=/nig|kik|fag|fuk|kun|dik|gok|guk|tit|pis|kok|wop|spi|rap|naz|coo|hoe|hob|xex|sex|kak|dok/;
const naming=(seed,D,tag='')=>{for(let t=0;t<40;t++){const r=R('name',seed,tag,t),syl=()=>pickBy(CON,D,r)+pickBy(VOW,D,r)+(r()<D.d*.6?pickBy(CON,D,r):'');
    const A=syl(),B=syl(),C=syl();let n=D.s>.6?(D.d>.4?A+B+A:A+B):A+B+(D.d>.55?C:'');
    if(n.length<4)n+=C;if(!BAD.test(n))return n}return'lomena'};
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* ---------- sigil ---------- */
const sigil=(seed,cx,cy,rad,D,ink,ground)=>{const r=R('sigil',seed),n=3+Math.round(r()*1.4+D.d*3.6),k=1-D.s,b=bend(D),off=r()*6.28*k-Math.PI/2,sw=rad*mix(.02,.1,D.w);
  const J=Array.from({length:12},()=>[r()-.5,r()-.5,r()-.5,r()-.5]);
  const P=(R0,th)=>[cx+Math.cos(th)*R0*rad,cy+Math.sin(th)*R0*rad],step=Math.PI*2/n;
  const ring=(R0,dip,m=n*2)=>Array.from({length:m},(_,i)=>{const j=J[i%12];return P(R0*(i%2?dip:1)*(1+j[0]*k*.34),off+i*Math.PI*2/m+j[1]*k*.3)});
  const wide=mix(.2,.42,r()),mid=mix(.45,.62,r());let s=fill(path(ring(1,mix(.93,.74,D.a)),b,1),ink),d='',e='';
  for(let i=0;i<n;i++){const j=J[i],th=off+i*step+j[1]*k*.5,len=.8*(1+j[2]*k*.6);
    d+=path([P(.2,th),P(mid,th+step*wide),P(len,th),P(mid*(1+j[0]*k*.6),th-step*wide*(1-k*(j[3]+.5)))],b,1);
    if(D.d>.42){const q=th+step/2;e+=path([P(.3,q),P(.62*(1+j[3]*k*.7),q+j[0]*k*.6)],0)}}
  s+=line(d,ground,sw,D)+(e?line(e,ground,sw*.8,D):'');
  s+=fill(path(ring(mix(.1,.17,D.w),1,n),b,1),ground);
  if(D.d>.7)s+=line(path(ring(.9,mix(.97,.8,D.a)),b,1),ground,sw*.5,D);
  return s};

/* ---------- skyline: same arch profile for roofs, windows and doors ---------- */
const arch=(x,y,w,h,rise,D,lop=0)=>{const flat=(1-D.a)*w/2,c=x+w/2+lop*w;return[[x,y+h],[x,y],[c-flat,y-rise],...(flat>1?[[c+flat,y-rise]]:[]),[x+w,y],[x+w,y+h]]};
const topPath=(p,D)=>{const b=bend(D),n=p.length,c=(o,q,t)=>[mix(o[0],q[0],t),mix(o[1],q[1],t)];let s=`M${f(p[0][0])} ${f(p[0][1])}L${f(p[1][0])} ${f(p[1][1])}`;
  for(let i=2;i<n-2;i++){const t=b*1.0,q=p[i],A=c(q,p[i-1],i===2?t*1.9:t),B=c(q,p[i+1],i===n-3?t*1.9:t);s+=`L${f(A[0])} ${f(A[1])}Q${f(q[0])} ${f(q[1])} ${f(B[0])} ${f(B[1])}`}
  return s+`L${f(p[n-2][0])} ${f(p[n-2][1])}L${f(p[n-1][0])} ${f(p[n-1][1])}Z`};
/* Parts say which temperament they suit (a, d, s, w; left out = don't care). Shapes are plain points: the angle dial rounds them all.
   Roof points are [across, up], sitting on the eaves. Body tiers are [width at foot, width at top, share of height, sideways shift, bulge]. */
const ROOFS={spire:{a:1,w:.1,h:1.9,p:[[.5,1]]},gable:{a:.9,w:.7,h:.6,p:[[.5,1]]},lean:{a:.85,s:.05,h:.75,p:[[.04,1]]},
 saw:{a:.95,d:.9,s:.2,h:.55,p:[[0,.95],[.33,.2],[.34,.95],[.66,.2],[.67,.95]]},crown:{a:.9,d:.8,s:.9,h:.6,p:[[0,1],[.25,.4],[.5,1],[.75,.4],[1,1]]},
 steps:{a:.8,s:.95,w:.8,h:.75,p:[[0,.33],[.18,.33],[.18,.67],[.36,.67],[.36,1],[.64,1],[.64,.67],[.82,.67],[.82,.33],[1,.33]]},
 battlement:{a:.7,w:.95,h:.32,p:[[0,1],[.2,1],[.2,.4],[.4,.4],[.4,1],[.6,1],[.6,.4],[.8,.4],[.8,1],[1,1]]},
 mansard:{a:.5,w:.6,h:.55,p:[[.16,1],[.84,1]]},flat:{a:.5,d:.05,h:.16,p:[[0,1],[1,1]]},dome:{a:.05,w:.8,h:.7,p:[[0,1],[1,1]]},
 onion:{a:.12,d:.7,w:.25,h:1.15,p:[[-.2,.25],[-.02,.62],[.44,.7],[.5,1.2],[.56,.7],[1.02,.62],[1.2,.25]]},bell:{a:.15,w:.3,h:1.15,p:[[.2,.16],[.24,1],[.76,1],[.8,.16]]},
 twin:{a:.08,d:.95,h:.55,p:[[0,1],[.47,1],[.5,0],[.53,1],[1,1]]},shell:{a:.08,s:.05,h:.85,p:[[0,1.15],[.6,1],[.68,.3]]}};
const BODIES={plain:{d:.2,t:[[1,1,1]]},taper:{w:.95,a:.6,t:[[1.12,.76,1]]},flare:{w:.1,s:.3,t:[[.66,1.08,1]]},setback:{d:.6,s:.8,t:[[1,1,.55],[.66,.66,.45]]},
 tiers:{d:.95,s:.95,t:[[1,1,.38],[.76,.76,.34],[.52,.52,.28]]},barrel:{a:.03,w:.7,t:[[.8,.8,1,0,1.3]]},gourd:{a:.05,s:.3,d:.6,t:[[.9,.62,.55,0,1.3],[.62,.55,.45,0,.95]]},
 pile:{s:.02,d:.75,t:[[1,1,.4,0],[.86,.86,.32,.13],[.72,.72,.28,-.12]]},wedge:{a:.95,s:.15,t:[[1.1,.62,1,.2]]}};
const PANES={arch:{w:.5},slit:{w:.1,a:.7},gem:{s:.9,d:.6},ribbon:{w:.9,d:.15}};
const FEET={door:{d:.3},arcade:{s:.8,w:.35},stilts:{w:.05,s:.3},solid:{w:.95}};
const suits=(o,D)=>-['a','d','s','w'].reduce((z,k)=>z+(o[k]==null?.12:(o[k]-D[k])**2*(k==='a'?5:1.6)),0);
const kit=(set,D,seed,key,n)=>Object.entries(set).map(([id,o])=>[id,suits(o,D)+R('kit',seed,key,id)()*.6]).sort((p,q)=>q[1]-p[1]).slice(0,n).map(e=>e[0]);
const from=(list,u)=>list[Math.floor(u**1.3*list.length*.999)];
const skyline=(seed,x0,base,W,Ht,D,col,lit,tag='',badge)=>{const n=Math.max(3,Math.round((4+D.d*8)*clip(W/900,.62,1.25))),k=clip((1-D.s)*1.15),b=bend(D);
  const more=Math.round(D.d+(1-D.s)),roofs=kit(ROOFS,D,seed,'roof',3+more),bodies=kit(BODIES,D,seed,'body',3+(more>1)),panes=kit(PANES,D,seed,'pane',2),feet=kit(FEET,D,seed,'foot',3);
  const own=i=>{const r=R('house',seed,tag,i);return Array.from({length:14},r)};
  const B=Array.from({length:n},(_,i)=>{const m=own(Math.min(i,n-1-i)),o=own(i+50),solo=o[13]<k;return m.map((v,j)=>j<5?mix(v,o[j],k):solo?o[j]:v)});
  const slots=B.map(q=>.5+1.1*q[0]),sum=slots.reduce((p,q)=>p+q,0);let x=x0,s='',win='',top='';
  const poly=(p)=>path(p,b,1),big=slots.reduce((m,v,i)=>v*(1.3-Math.abs((i+.5)/n*2-1)*.8)>slots[m]*(1.3-Math.abs((m+.5)/n*2-1)*.8)?i:m,0);
  /* one tower: stacked tiers, then a roof. Side turrets reuse it. */
  const tower=(cx,foot,bw,hh,body,roof,lop,q,holes)=>{let y=foot,d='',c=cx,w=bw;const spots=[];
    for(const[f0,f1,share,sh=0,bulge]of body.t){const h=hh*share,X=cx+sh*bw*mix(1,.3,D.s),lo=f0*bw/2,hi=f1*bw/2,o=bulge&&bulge*bw/2,j=D.a<.5?'Q':'L',y1=y-h;
      d+=`M${f(X-lo)} ${f(y+1)}`+(o?`${j}${f(X-o)} ${f(y-h/2)} ${f(X-hi)} ${f(y1)}`:`L${f(X-hi)} ${f(y1)}`)+`L${f(X+hi)} ${f(y1)}`+(o?`${j}${f(X+o)} ${f(y-h/2)} ${f(X+lo)} ${f(y+1)}`:`L${f(X+lo)} ${f(y+1)}`)+'Z';
      const e=hi*mix(1.06,1.2,D.w),th=mix(2,8,D.w);top+=`<rect x="${f(X-e)}" y="${f(y1-1)}" width="${f(e*2)}" height="${f(th)}" fill="${col}"/>`;
      spots.push([X,y,Math.min(lo,hi)*2,h]);y=y1;c=X;w=hi*2}
    const rise=Math.min(w*roof.h*mix(1.1,.85,D.w),Ht*.36),P=roof.p.map(([u,v])=>[c-w/2+w*(u+lop*v),y-v*rise]);
    s+=`<path d="${d}${holes||''}" fill="${col}" fill-rule="evenodd"/>`+fill(topPath([[c-w/2,y+2],[c-w/2,y],...P,[c+w/2,y],[c+w/2,y+2]],D),col);
    const off=v=>Math.abs(v[0]-c),peak=P.reduce((m,v)=>v[1]<m[1]-1||v[1]<m[1]+1&&off(v)<off(m)?v:m),mast=Ht*mix(.12,.06,D.w),mw=mix(1.5,6,D.w);
    if(q[4]<.25+.35*D.d){const px=roof.p.length===2?c+lop*w:mix(peak[0],c,(1-D.a)*.6),py=peak[1]+3;top+=line(`M${f(px)} ${f(py+rise*mix(.6,.15,D.a)+3)}V${f(py-mast)}`,col,mw,D);
      if(q[5]<.4){const g=mw*1.5+2;top+=fill(poly([[px,py-mast-g*1.6],[px+g,py-mast],[px,py-mast+g*1.6],[px-g,py-mast]]),col)}
      else if(q[5]<.75){const l=mast*.75;top+=fill(poly([[px,py-mast],[px+l,py-mast+l*.28],[px,py-mast+l*.56]]),col)}}
    return spots};
  B.forEach((q,i)=>{const slot=slots[i]/sum*W,star=i===big||(D.s>.75&&i===n-1-big),bw=slot*mix(.4,.96,D.w)/1.06,mid=1-Math.abs((i+.5)/n*2-1),roof=ROOFS[from(roofs,q[6])],body=BODIES[from(bodies,q[7])],
      hh=Math.max(Ht*.15,Ht*mix(.16+.66*q[1],.2+.36*q[1]+.4*mid,D.s)*mix(1,.84,D.w)*(star?1.12:1)-Math.min(bw*roof.h,Ht*.3)*.45),cx=x+slot/2+(slot-bw)*(q[2]-.5)*k,lop=(q[3]-.5)*k*.55,ft=from(feet,q[8]);
    /* foot: openings you can see through */
    const w0=Math.min(body.t[0][0],body.t[0][1])*bw,hx0=cx+(body.t[0][3]||0)*bw*mix(1,.3,D.s),t0=hh*body.t[0][2];let holes='',fh=0;
    if(lit&&ft!=='solid'&&t0>34){const m=ft==='door'?1:ft==='stilts'?2:Math.max(2,Math.round(w0/mix(34,20,D.d))),span=w0*.8/m,ow=ft==='door'?Math.min(w0*.34,22):span*mix(.82,.55,D.w);fh=Math.min(t0*(ft==='stilts'?.42:.3),ft==='door'?34:46);
      for(let c=0;c<m;c++){const hx=hx0-w0*.4+span*(c+.5)-ow/2;holes+=topPath(arch(hx,base-fh*.7,ow,fh*.7+1,fh*.3,D),D)}}
    if(D.d>.45&&bw>34&&q[9]<.65){const tw=bw*.3,th=hh*mix(.5,.85,q[10]);for(const e of D.s>.55?[-1,1]:[q[11]<.5?-1:1])tower(cx+e*bw*.55,base,tw,th,BODIES.plain,ROOFS[from(roofs,q[12])],lop,[0,0,0,0,1],'')}
    const spots=tower(cx,base,bw,hh,body,roof,lop,q,holes);
    let rose=null;if(badge&&star&&bw>44){const[X,y,w,h]=spots[0],R0=Math.min(w*.3,(h-fh)*.34);if(R0>12){rose=[X,y-h+R0*1.35,R0];top+=badge(...rose)}}
    if(lit){const cell=mix(40,20,D.d),kind=panes[q[10]<.72?0:1],r=R('win',seed,tag,q[11].toFixed(4));
      spots.forEach(([X,y,w,h],z)=>{const foot=z?0:fh,cols=Math.max(1,Math.floor(w*.84/(kind==='ribbon'?cell*1.5:cell))),cw=w*.84/cols,tall=kind==='slit'?1.9:kind==='ribbon'?.85:1.4,rows=Math.floor((h-foot-12)/(cell*tall)),ww=Math.min(cw,cell)*mix(.5,.42,D.w);
        for(let e=0;e<rows;e++)for(let c=0;c<cols;c++){const u=r(),v=r()-.5,g=r()-.5;if(u<.22*k+.04)continue;
          const px=X-w*.42+cw*(c+.5)+v*k*cw*.3,py=y-h+14+e*cell*tall+g*k*7;
          if(rose&&Math.hypot(px-rose[0],py+ww*.6-rose[1])<rose[2]+ww*1.1)continue;
          if(kind==='gem')win+=poly([[px,py],[px+ww*.6,py+ww*.75],[px,py+ww*1.5],[px-ww*.6,py+ww*.75]]);
          else if(kind==='ribbon'){const l=cw*.38;win+=poly([[px-l,py],[px+l,py],[px+l,py+ww*.55],[px-l,py+ww*.55]])}
          else{const vw=kind==='slit'?ww*.5:ww;win+=topPath(arch(px-vw/2,py+vw*.6,vw,kind==='slit'?ww*2:ww*1.15,vw*mix(.5,1,D.a),D),D)}}})}
    x+=slot});
  return s+top+(win?fill(win,lit):'')};

/* ---------- road sign ---------- */
const sign=(seed,cx,top,foot,maxW,h,D,S,words,col,ink,pole)=>{const r=R('sign',seed),k=1-D.s,n=Math.min(words.length,1+(D.d>.4)+(D.d>.78)),pw=mix(4,20,D.w)*h/60;let s='',y=top;
  s+=`<rect x="${f(cx-pw/2)}" y="${f(top-h*.3)}" width="${f(pw)}" height="${f(foot-top+h*.3)}" fill="${pole}"/>`;
  s+=fill(path([[cx-pw*1.1,top-h*.3],[cx,top-h*.3-pw*mix(1.6,2.8,D.a)],[cx+pw*1.1,top-h*.3]],bend(D)*.8,1),pole);
  for(let i=0;i<n;i++){let th=h*(i?.36:.5),t=text(seed,words[i],0,0,th,S,ink),pad=h*mix(.62,.4,D.a);const q=maxW/(t.w+pad*2);if(q<1){th*=q;pad*=q;t=text(seed,words[i],0,0,th,S,ink)}
    const w=t.w+pad*2+th*(1-S.s)*.3,ph=th*(mix(2.05,1.85,D.d)+.45*D.w),dir=r()<.5*k?-1:1,tilt=(r()-.5)*k*13,shift=(r()-.5)*k*Math.min(w*.35,Math.max(0,maxW*1.12-w)),p=ph*.42,l=dir<0?p:p*D.s,q2=dir>0?p:p*D.s,X=cx-w/2+shift;
    const box=(g)=>path([[X+g-l*.7,y+ph/2],[X+l*.4+g,y+g],[X+w-q2*.4-g,y+g],[X+w-g+q2*.7,y+ph/2],[X+w-q2*.4-g,y+ph-g],[X+l*.4+g,y+ph-g]],bend(D),1,ph*.55);
    s+=`<g transform="rotate(${f(tilt)} ${f(cx)} ${f(y+ph/2)})">`+fill(box(0),col)+line(box(ph*.09+pw*.12),ink,mix(1,5,D.w)*h/60,D)+text(seed,words[i],X+pad,y+(ph-th)/2+th*.03,th,S,ink).s+'</g>';
    y+=ph+h*mix(.34,.1,D.d)}
  return s};

/* ---------- sounds: [angle, weight, IPA, hint for English speakers, not in everyday English?]. h, w, y never close a syllable; the catch never opens one ---------- */
const SOUND={p:[.55,.1,'p','as in pin'],t:[.9,.25,'t','as in top'],k:[1,.5,'k','as in kit'],b:[.2,.95,'b','as in bog'],d:[.6,.85,'d','as in dig'],g:[.75,1,'ɡ','as in gut, never as in gem'],
 m:[.05,.75,'m','as in moon'],n:[.3,.35,'n','as in net'],l:[.05,.3,'l','as in loop'],s:[.65,.05,'s','as in sit'],z:[.85,.6,'z','as in zip'],f:[.4,.05,'f','as in fan'],v:[.55,.5,'v','as in van'],
 h:[.2,0,'h','as in hat'],w:[0,.55,'w','as in wool'],y:[.1,.15,'j','as in yes'],sh:[.35,.2,'ʃ','as in ship'],zh:[.3,.6,'ʒ','the middle of measure'],ch:[.8,.15,'tʃ','as in chip'],ts:[.95,.1,'ts','the end of cats',1],
 r:[.72,.8,'r','rolled on the tongue, as in Spanish perro',1],kh:[.95,.88,'x','the ch in Scottish loch: a dry scrape',1],gh:[.85,1,'ɣ','a g that never quite closes, like a gargle',1],q:[1,.85,'q','a k from as far back as you can reach',1],
 tl:[1,.62,'tɬ','t and l at once, air out of the sides',1],"'":[1,.72,'ʔ','the catch in the middle of uh-oh',1]};
const VOWEL={a:[.6,.75,'a','ah, as in father','ah'],e:[.8,.35,'e','eh, as in bed','eh'],i:[1,.1,'i','ee, as in see','ee'],o:[.25,.95,'o','oh, as in go','oh'],u:[.05,.6,'u','oo, as in moon','oo']};
const show=c=>c==="'"?'’':c,NOCODA=['h','w','y'],PAIRS=['kh','gh','sh','zh','ch','ts','tl'];
const RUDE=/shit|kunt|kum|tard|pus|ars|hor|jap|dag|goy|kaf|gyp|wog|coon/;
const near=(set,D,seed,key,n)=>Object.entries(set).map(([c,p])=>[c,-2.6*(p[0]-D.a)**2-2.2*(p[1]-D.w)**2+R('sound',seed,key,c)()*.35]).sort((x,y)=>y[1]-x[1]).slice(0,n).map(e=>e[0]);
const tongue=(seed,D)=>{const throaty=D.a*D.w,cons=near(SOUND,D,seed,'c',7+Math.round(D.d*5)),vow=near(VOWEL,D,seed,'v',3+Math.round(D.d*1.4)),r=R('tongue',seed);
  const heads=cons.filter(c=>c!=="'"),tails=cons.filter(c=>!NOCODA.includes(c)),first=r()<.35+.4*D.w,flip=r()<.5,book=new Map(),used=new Set();
  const make=(word,t)=>{const g=R('root',seed,word,t),n=g()<.42+.2*throaty?1:2,out=[];let last='';
    for(let i=0;i<n;i++){let o;for(let q=0;q<9;q++){o=heads[Math.floor(g()*heads.length)];if(o!==last&&!PAIRS.includes(last+o))break}
      const v=vow[Math.floor(g()**1.3*vow.length)],c=g()<(n===1?.85:.2+.4*throaty+.2*D.d)&&tails.length?tails[Math.floor(g()*tails.length)]:'';out.push([o,v,c]);last=c}
    return out};
  const root=word=>{const w=word.toLowerCase();if(book.has(w))return book.get(w);let s,key;for(let t=0;t<80;t++){s=make(w,t);key=s.flat().join('');if(!used.has(key)&&!BAD.test(key)&&!RUDE.test(key))break}
    used.add(key);book.set(w,s);return s};
  return{cons,vow,first,flip,root}};
const SKIP=['the','of','and','a','an','at','in','on'];
const content=s=>{const w=s.normalize('NFKD').replace(/[’']s\b/g,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean),k=w.filter(x=>!SKIP.includes(x.toLowerCase()));return(k.length?k:w).slice(0,4)};
const speak=(L,en)=>{let roots=content(en).map(L.root);if(L.flip)roots=roots.reverse();
  return{en,local:roots.map(r=>{const s=r.flat().map(show).join('');return s[0].toUpperCase()+s.slice(1)}).join(' '),
   say:roots.map(r=>r.map(([o,v,c],i)=>{const s=show(o)+VOWEL[v][4]+show(c);return(L.first?i===0:i===r.length-1)?s.toUpperCase():s}).join('-')).join(' '),
   ids:roots.flatMap((r,i)=>[...(i?[' ']:[]),...r.flat().filter(Boolean)])}};

/* ---------- the register: story names first, then dice that may only draw words nobody has used ---------- */
const HOW=['Leaning','Crooked','Gilded','Sleeping','Thirsty','Blind','Dancing','Hungry','Drowned','Laughing','Patient','Burnt'],BEAST=['Heron','Badger','Goose','Hare','Boar','Magpie','Otter','Ram','Eel','Fox','Toad','Stag'],
 KIND=['Forge','Mill','Well','Bridge','Gate','Market','Shrine','Ferry','Bakehouse','Tower'],MARK=['Ash','Widow','Salt','Crow','Bell','Thorn','Candle','Iron','Moss','Lantern','Cold','Honey','Bone','Copper','Rain','Winter'];
const register=(seed,pin)=>{const r=R('register',seed),taken=new Set(content(pin).map(w=>w.toLowerCase()));
  const draw=list=>{const start=Math.floor(r()*list.length);for(let i=0;i<list.length;i++){const w=list[(start+i*7)%list.length];if(!taken.has(w.toLowerCase())){taken.add(w.toLowerCase());return w}}return list[start]};
  const a=draw(HOW),b=draw(BEAST),inn=content(pin).length?pin.trim():`The ${a} ${b}`;
  return[inn,...Array.from({length:8},()=>{const k=draw(KIND);return`${draw(MARK)} ${k}`})]};

/* ---------- an alphabet needs letters you can tell apart: redraw any twin ---------- */
const alphabet=(seed,D,ids)=>{const seen=new Set(),map={' ':' '};for(const id of ids)for(let t=0;t<60;t++){const key=id+'~'+t,g=glyph(seed,key,D),sig=g.out.flatMap(l=>l.slice(1).map((q,i)=>[q.map(f).join(),l[i].map(f).join()].sort().join('>'))).sort().filter((v,i,z)=>v!==z[i-1]).join('|');
    if(sig&&g.out.length>1&&!seen.has(sig)||t===59){seen.add(sig);map[id]=key;break}}return map};

/* ---------- shortcut: a sharp, heavy, throaty culture ---------- */
const gutter=seed=>{const r=R('gutter',seed);return{a:.88+r()*.12,w:.68+r()*.3,s:.55+r()*.45,d:.35+r()*.4}};

export{R,mix,clip,DIALS,OBJ,NOISE,roll,lean,temper,gutter,path,glyph,text,naming,cap,sigil,skyline,sign,SOUND,VOWEL,tongue,speak,register,alphabet,content,kit};
