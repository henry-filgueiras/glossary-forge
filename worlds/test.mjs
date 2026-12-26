// node worlds/test.mjs
import crypto from 'node:crypto';
import*as E from './engine.js';
import*as P from './people.js';
let bad=0;
const ok=(name,pass,info='')=>{console.log(pass?'ok  ':'FAIL',name,info);if(!pass)bad++};
const hash=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
const world=(seed,base=E.roll(seed))=>{const T=E.temper(seed,base,true);return{T,name:E.cap(E.naming(seed,T.name))}};
const art=seed=>{const{T}=world(seed);return[E.text(seed,'aeklmost',0,0,40,T.script,'#000').s,E.sigil(seed,100,100,80,T.sigil,'#a00','#fff'),E.skyline(seed,0,500,900,300,T.skyline,'#000','#ff0'),E.sign(seed,200,60,300,300,60,T.sign,T.sign,['aeko'],'#088','#fff','#000')].map(hash).join(' ')};
/* worlds people have already seen must not change */
ok('seed 7970 is Xatexa',world(7970).name==='Xatexa');ok('seed 11 is Fafsu',world(11).name==='Fafsu');ok('seed 22 is Lulu',world(22).name==='Lulu');
const town=(seed,base,pin)=>{const T=E.temper(seed,base,true),L=E.tongue(seed,T.name);return{T,L,names:E.register(seed,pin).map(n=>E.speak(L,n)),town:E.speak(L,'village')}};
{const t=town(23,E.gutter(23),'The Prancing Pony');ok('village 23 is Righ, inn is Qagh Karig',t.town.local==='Righ'&&t.names[0].local==='Qagh Karig'&&t.names[0].say==='QAHGH kah-REEG')}
/* drawings: if a change is deliberate, print the new hashes and paste them in */
const GOLD={"11":"9757fde6e2 3233927cff 388704ff46 38342689d4","22":"179eee3b16 97d739bf56 3704cb1a60 06a85d4716","55":"ce8c3af833 2afc2930cd 6aca4ae3a6 e82a7da123","7970":"87dcc4ba88 4e39a98036 7fffa21c29 653054a174"};
for(const s in GOLD)ok('drawings of seed '+s,art(s)===GOLD[s],art(s)===GOLD[s]?'':art(s));
/* rules that must hold everywhere */
let rep=0,twin=0,nan=0;
for(let s=1;s<=1000;s++){const t=town(s,s%2?E.roll(s):E.gutter(s),s%3?'':'The Prancing Pony'),en=t.names.flatMap(n=>E.content(n.en)),lo=t.names.flatMap(n=>n.local.split(' '));
  if(new Set(en).size<en.length||new Set(lo).size<lo.length)rep++;
  const m=E.alphabet(s,t.T.script,[...t.L.cons,...t.L.vow]),ks=Object.keys(m).filter(k=>k!==' '),shapes=ks.map(k=>JSON.stringify(E.glyph(s,m[k],t.T.script).out));if(new Set(shapes).size<ks.length)twin++;
  if(s<=200&&/NaN|undefined/.test(E.skyline(s,0,500,900,300,t.T.skyline,'#000','#ff0')+E.sigil(s,1,1,80,t.T.sigil,'#a','#b')))nan++}
ok('1,000 villages, no word used twice',rep===0,rep);ok('1,000 alphabets, no two letters alike',twin===0,twin);ok('200 worlds draw cleanly',nan===0,nan);
/* people */
{const face=(C,id)=>P.portrait(C,id).match(/<g class="face">.*<\/g>/)[0],places=Array.from({length:60},(_,i)=>P.customs(i));let moved=0,broken=0,alike=0,blank=0;
  for(let id=1;id<=40;id++)if(new Set(places.map(C=>face(C,id))).size>1)moved++;
  ok('40 people keep their own face in 60 places',moved===0,moved);
  for(let s=0;s<2000;s++){const C=P.customs(s);if(/NaN|undefined/.test(P.portrait(C,s)+P.portrait(C,s,{ruler:true})))broken++;
    if(new Set(C.kinds.map(k=>k.hat+k.wrap)).size<C.n||new Set(C.kinds.map(k=>k.word)).size<C.n)alike++;if(C.kinds.some((_,i)=>/NaN|undefined/.test(P.garment(C,i,'hat')+P.garment(C,i,'wrap'))))blank++}
  ok('2,000 places draw their people cleanly',broken+blank===0,broken+blank);ok('2,000 places, every kind has its own dress and word',alike===0,alike);
  /* no garment may belong to women or to men: across many places the dice must be even */
  const tally={};for(let s=0;s<20000;s++){const C=P.customs(s);if(C.by==='birth')C.kinds.slice(0,2).forEach((k,j)=>{for(const g of[C.tells.includes('hat')&&k.hat,C.tells.includes('wrap')&&k.wrap])if(g)(tally[g]??=[0,0])[j]++})}
  const worst=Math.max(...Object.values(tally).map(([a,b])=>Math.abs(a-b)/Math.sqrt(a+b)));ok('no garment leans to women or to men',worst<4&&Object.keys(tally).length===27,worst.toFixed(1)+' sigma at most')}
process.exitCode=bad?1:0;
