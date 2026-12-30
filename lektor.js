/* Lektor: polska wymowa (własne reguły) + głos „Gosia” (Piper, CC0) liczony na urządzeniu. Działa bez internetu. */
'use strict';
const SAM='aeiouyóąę',LB=['zero','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć','jedenaście','dwanaście','trzynaście','czternaście','piętnaście','szesnaście','siedemnaście','osiemnaście','dziewiętnaście'],DZ=['','','dwadzieścia','trzydzieści','czterdzieści','pięćdziesiąt','sześćdziesiąt','siedemdziesiąt','osiemdziesiąt','dziewięćdziesiąt'],ST=['','sto','dwieście','trzysta','czterysta','pięćset','sześćset','siedemset','osiemset','dziewięćset'];
const licz=n=>n<20?LB[n]:n<100?DZ[n/10|0]+(n%10?' '+LB[n%10]:''):n<1000?ST[n/100|0]+(n%100?' '+licz(n%100):''):n<1e6?((n/1000|0)==1?'':licz(n/1000|0)+' ')+'tysiąc '+(n%1000?licz(n%1000):''):String(n).split('').map(c=>LB[c]).join(' ');
/* litery → głoski; każda głoska to napis, samogłoski mają znacznik * */
const LIT=[['dzi','dʑ',1],['dź','dʑ'],['dż','dʒ'],['drz','dʒ'],['trz','tʃ'],['dz','dz'],['ch','x'],['cz','tʃ'],['sz','ʃ'],['rz','R'],['si','ɕ',1],['zi','ʑ',1],['ci','tɕ',1],['ni','ɲ',1],['ć','tɕ'],['ś','ɕ'],['ź','ʑ'],['ń','ɲ'],['ż','ʒ'],['c','ts'],['ł','w'],['w','v'],['h','x'],['g','ɡ'],['v','v'],['q','k'],['x','k s']];
const V={a:'a',e:'ɛ',i:'i',o:'ɔ',u:'u',y:'ɨ','ó':'u','ą':'Ą','ę':'Ę','é':'ɛ','ö':'ɛ','ü':'i','ä':'ɛ','á':'a'};
const BZ={b:'p',d:'t','ɡ':'k',v:'f',z:'s','ʑ':'ɕ','ʒ':'ʃ',dz:'ts','dʑ':'tɕ','dʒ':'tʃ'},DW=Object.fromEntries(Object.entries(BZ).map(([a,b])=>[b,a])),BEZ=new Set([...Object.values(BZ),'x']);
const LUZ=new Set('a czy dla i się w z nie na jej mi to że ze we do od pod nad przed bez ku o u mu go ci cię mnie by bo'.split(' '));
const WYJ={mrrr:'mrrr',hmm:'hmm',hm:'hm',brr:'brrr',ćśś:'tɕɕɕɕ',cii:'tɕˈiː',ufo:'ˈufɔ',ok:'ɔkˈɛj'};
function gloski(s,nast){s=s.replace(/rwsz/g,'rsz').replace(/sł$/,'s').replace(/dł$/,'t').replace(/tł$/,'t').replace(/au$/,'ał');const G=[];for(let i=0;i<s.length;){let ok=0;for(const[l,g,m]of LIT)if(s.startsWith(l,i)){const po=s[i+l.length];if(m){/* zmiękczenie: „i” znika przed samogłoską, inaczej zostaje */G.push({g});if(l=='ni'&&po&&SAM.includes(po))G.at(-1).m=1;if(!po||!SAM.includes(po))G.push({g:'i',v:1})}else for(const q of g.split(' '))G.push({g:q});i+=l.length;ok=1;break}if(ok)continue;const c=s[i];
  if(c=='i'&&s[i+1]&&SAM.includes(s[i+1])&&G.length&&!G.at(-1).v){if(!'jlrtd'.includes(G.at(-1).g))G.at(-1).m=1;else G.push({g:'j'});i++;continue}
  if(V[c]){let n=1;while(s[i+n]==c)n++;G.push({g:V[c],v:1,dl:n>2});if(n==2)G.push({g:V[c],v:1});i+=n;continue}if(/[a-z]/.test(c))G.push({g:c});i++}
 /* w, rz po bezdźwięcznych; upodobnienia wstecz; koniec wyrazu */
 for(let i=0;i<G.length;i++){const p=G[i-1];if(G[i].g=='R')G[i].g=p&&(BEZ.has(p.g))?'ʃ':'ʒ';else if(G[i].g=='v'&&p&&BEZ.has(p.g))G[i].g='f'}
 const kon=G.at(-1);if(kon&&BZ[kon.g]&&!nast)kon.g=BZ[kon.g];
 for(let i=G.length-2;i>=0;i--){const a=G[i],b=G[i+1];if(b.v||a.v)continue;if(BZ[a.g]&&BEZ.has(b.g))a.g=BZ[a.g];else if(DW[a.g]&&BZ[b.g]&&b.g!='v')a.g=DW[a.g]}
 /* ą, ę */
 for(let i=0;i<G.length;i++){const a=G[i];if(a.g!='Ą'&&a.g!='Ę')continue;const o=a.g=='Ą'?'ɔ':'ɛ',b=G[i+1]?.g;if(!b){a.g=o=='ɔ'?'ɔ̃':'ɛ';continue}if('wl'.includes(b))a.g=o;else if('pb'.includes(b)){a.g=o;G.splice(++i,0,{g:'m'})}else if(b=='k'||b=='ɡ'){a.g=o;G.splice(++i,0,{g:'ŋ'})}else if(/^(tɕ|dʑ|ɕ|ʑ)$/.test(b)){a.g=o;G.splice(++i,0,{g:'ɲ'})}else if(/^(t|d)/.test(b)){a.g=o;G.splice(++i,0,{g:'n'})}else a.g=o+'̃'}
 for(let i=0;i<G.length-1;i++)if('bɡ'.includes(G[i].g)&&G[i+1].g=='i')G[i].m=1;
 for(let i=0;i<G.length-1;i++)if(G[i].g=='n'&&/^[kɡ]$/.test(G[i+1].g))G[i].g='ŋ';
 return G}
function slowo(s,nast){if(WYJ[s])return WYJ[s];const lz=LUZ.has(s);if(!/[aeiouyóąęéöüäá]/.test(s)){if(s=='w'||s=='z'){const b=nast?gloski(nast,1)[0]:null,g=s=='w'?'v':'z';return b&&BEZ.has(b.g)?BZ[g]:g}
  /* pfff, mrrr, szsz: dźwięki, nie nazwy liter */return gloski(s,1).map(q=>q.g=='v'?'f':q.g).join('')}
 const G=gloski(s,0),sy=[];G.forEach((q,i)=>q.v&&sy.push(i));let k=Math.max(0,sy.length-2);if(/(liśmy|łyśmy|liście|łyście|[^z]yka|[^z]yki|[^z]ykę|[^z]yką|łby|łaby|liby|łyby)$/.test(s)&&sy.length>2&&s!='języka')k--;
 return G.map((q,i)=>(lz?'':i==sy[k]?'ˈ':k>1&&i==sy[0]?'ˌ':'')+q.g+(q.m?'ʲ':'')+(q.dl?'ː':'')).join('')}
/* tekst → zdania z głosek */
function wymowa(t){t=t.toLowerCase().normalize('NFC').replace(/\d+/g,n=>' '+licz(+n)+' ').replace(/[„”"«»()*#]/g,'').replace(/…|\.{2,}/g,'.').replace(/\s[-–—]\s|–|—/g,', ').replace(/,\s*,/g,',').replace(/([!?])[!?.,]+/g,'$1');
 return(t.match(/[^.!?\n]+[.!?]?/g)||[]).filter(z=>/[a-ząćęłńóśźż]/.test(z)).map(z=>{const W=z.match(/[a-zà-ÿąćęłńóśźż]+|[,.!?:;]/g)||[],o=[];W.forEach((w,i)=>{if(/[,.!?:;]/.test(w))o.push(w);else o.push((o.length?' ':'')+slowo(w,/[a-zżźćśół]/.test(W[i+1]||'')?W[i+1]:null))});let s=o.join('').replace(/^[,:; ]+/,'');return/[.!?]$/.test(s)?s:s+'.'})}
if(typeof importScripts=='function'&&typeof document=='undefined'){
 importScripts('ort.wasm.min.js');let S=null;const ID={};
 const start=async()=>{ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=self.location.href.replace(/[^/]*$/,'');const r=await fetch('glos.bin');if(!r.ok)throw Error('glos '+r.status);S=await ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()),{executionProviders:['wasm'],graphOptimizationLevel:'all'})};
 const ZN={"_":0,"^":1,"$":2," ":3,"!":4,"'":5,"(":6,")":7,",":8,"-":9,".":10,":":11,";":12,"?":13,"a":14,"b":15,"c":16,"d":17,"e":18,"f":19,"h":20,"i":21,"j":22,"k":23,"l":24,"m":25,"n":26,"o":27,"p":28,"q":29,"r":30,"s":31,"t":32,"u":33,"v":34,"w":35,"x":36,"y":37,"z":38,"æ":39,"ç":40,"ð":41,"ø":42,"ħ":43,"ŋ":44,"œ":45,"ǀ":46,"ǁ":47,"ǂ":48,"ǃ":49,"ɐ":50,"ɑ":51,"ɒ":52,"ɓ":53,"ɔ":54,"ɕ":55,"ɖ":56,"ɗ":57,"ɘ":58,"ə":59,"ɚ":60,"ɛ":61,"ɜ":62,"ɞ":63,"ɟ":64,"ɠ":65,"ɡ":66,"ɢ":67,"ɣ":68,"ɤ":69,"ɥ":70,"ɦ":71,"ɧ":72,"ɨ":73,"ɪ":74,"ɫ":75,"ɬ":76,"ɭ":77,"ɮ":78,"ɯ":79,"ɰ":80,"ɱ":81,"ɲ":82,"ɳ":83,"ɴ":84,"ɵ":85,"ɶ":86,"ɸ":87,"ɹ":88,"ɺ":89,"ɻ":90,"ɽ":91,"ɾ":92,"ʀ":93,"ʁ":94,"ʂ":95,"ʃ":96,"ʄ":97,"ʈ":98,"ʉ":99,"ʊ":100,"ʋ":101,"ʌ":102,"ʍ":103,"ʎ":104,"ʏ":105,"ʐ":106,"ʑ":107,"ʒ":108,"ʔ":109,"ʕ":110,"ʘ":111,"ʙ":112,"ʛ":113,"ʜ":114,"ʝ":115,"ʟ":116,"ʡ":117,"ʢ":118,"ʲ":119,"ˈ":120,"ˌ":121,"ː":122,"ˑ":123,"˞":124,"β":125,"θ":126,"χ":127,"ᵻ":128,"ⱱ":129,"0":130,"1":131,"2":132,"3":133,"4":134,"5":135,"6":136,"7":137,"8":138,"9":139,"̧":140,"̃":141,"̪":142,"̯":143,"̩":144,"ʰ":145,"ˤ":146,"ε":147,"↓":148,"#":149,"\"":150,"↑":151};
 let kol=Promise.resolve();
 onmessage=e=>{const{id,t,tp}=e.data;kol=kol.then(async()=>{try{if(!S)await start();if(!t){postMessage({id,gotowy:1});return}
  for(const z of wymowa(t)){const x=[1,0];for(const c of z)if(ZN[c]!==undefined)x.push(ZN[c],0);x.push(2);const o=await S.run({input:new ort.Tensor('int64',BigInt64Array.from(x.map(BigInt)),[1,x.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.from([BigInt(x.length)]),[1]),scales:new ort.Tensor('float32',new Float32Array([.6,tp||1.12,.7]),[3])}),d=Object.values(o)[0].data.slice();postMessage({id,d},[d.buffer])}
  postMessage({id,kon:1})}catch(err){postMessage({id,blad:String(err&&err.message||err)})}})}}
if(typeof module!='undefined')module.exports={wymowa,slowo};
