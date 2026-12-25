// Günün oyunu (Klasik): aynı gün herkese aynı 25 harf aynı sırayla gelir.
// DİKKAT: index.html'deki aynı fonksiyonlarla birebir aynı kalmalı (test: skor/test-daily.js).
export const EASY={A:12,E:11,İ:8,I:4,O:4,U:4,Ü:3,Ö:2,K:6,L:6,R:7,N:6,T:5,M:5,S:5,D:4,Y:4,B:3,Ş:3,Z:3,Ç:2,G:2,C:2,H:2,P:2,V:2};
const VOW=new Set('AEIİOÖUÜ'.split(''));
export function makeOffer(rnd){const pick=(pool,not)=>{pool=pool.filter(k=>!not.includes(k));const t=pool.reduce((a,k)=>a+EASY[k],0);let x=rnd()*t;for(const k of pool){x-=EASY[k];if(x<=0)return k}return pool[0]};
  const ks=Object.keys(EASY),o=[];o.push(pick(ks.filter(k=>VOW.has(k)),o));o.push(pick(ks.filter(k=>!VOW.has(k)),o));o.push(pick(ks,o));
  for(let i=o.length-1;i>0;i--){const j=rnd()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return o}
export function fnv(s){let h=0x811c9dc5;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h}
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const FREQ={A:11.9,E:8.9,İ:8.6,N:7.5,R:6.7,L:5.9,I:5.1,K:4.7,D:4.7,M:3.7,Y:3.3,U:3.2,T:3,S:3,B:2.8,O:2.5,Ü:1.9,Ş:1.8,Z:1.5,G:1.3,Ç:1.2,H:1.1,Ğ:1.1,V:1,C:1,Ö:.8,P:.8,F:.5};
export const FREQ2={A:41.1,E:26.6,İ:25.2,N:20.5,R:17.3,L:14.3,I:11.5,K:10.2,D:10.2,M:7.1,Y:6,U:5.7,T:5.2,S:5.2,B:4.7,O:4,Ü:2.6,Ş:2.4,Z:1.8,G:1.5,Ç:1.3,H:1.2,Ğ:1.2,V:1,C:1,Ö:.7,P:.7,F:.4};
export const FREQ2_FROM='2026-12-23';
export function makeBag(rnd,W=FREQ2){
  const pickW=pool=>{const t=pool.reduce((s,k)=>s+W[k],0);let x=rnd()*t;for(const k of pool){x-=W[k];if(x<=0)return k}return pool[0]};
  const v=Object.keys(W).filter(k=>VOW.has(k)),c=Object.keys(W).filter(k=>!VOW.has(k));
  const nv=9+Math.floor(rnd()*3),bag=[];
  for(let i=0;i<25;i++)bag.push(pickW(i<nv?v:c));
  for(let i=bag.length-1;i>0;i--){const j=rnd()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}
  return bag}
export const CAP3={A:4,E:3,İ:3,I:2,U:2,O:2,Ü:1,Ö:1,N:3,R:3,L:3,K:3,D:3,M:2,Y:2,T:2,S:2,B:2};
export const FREQ3_FROM='2026-12-26';
export function makeBag3(rnd){
  const n={},bag=[];
  const pickW=pool=>{pool=pool.filter(k=>(n[k]||0)<(CAP3[k]||1));const t=pool.reduce((s,k)=>s+FREQ2[k],0);let x=rnd()*t;for(const k of pool){x-=FREQ2[k];if(x<=0)return k}return pool[pool.length-1]};
  const v=Object.keys(FREQ2).filter(k=>VOW.has(k)),c=Object.keys(FREQ2).filter(k=>!VOW.has(k));
  for(let i=0;i<25;i++){const k=pickW(i<12?v:c);n[k]=(n[k]||0)+1;bag.push(k)}
  for(let i=bag.length-1;i>0;i--){const j=rnd()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}
  return bag}
export function dailyBag(day){const r=mulberry32(fnv('harfver-klasik:'+day));return day>=FREQ3_FROM?makeBag3(r):makeBag(r,day>=FREQ2_FROM?FREQ2:FREQ)}
// Türkiye saatiyle gün (UTC+3, yaz saati yok)
export const trDay=(back=0,now=Date.now())=>new Date(now+3*3600e3-back*864e5).toISOString().slice(0,10);
