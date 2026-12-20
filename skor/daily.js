// Günün oyunu: herkes aynı gün aynı harf seçeneklerini görür.
// DİKKAT: index.html'deki aynı fonksiyonlarla birebir aynı kalmalı (test: skor/test-daily.js).
export const EASY={A:12,E:11,İ:8,I:4,O:4,U:4,Ü:3,Ö:2,K:6,L:6,R:7,N:6,T:5,M:5,S:5,D:4,Y:4,B:3,Ş:3,Z:3,Ç:2,G:2,C:2,H:2,P:2,V:2};
const VOW=new Set('AEIİOÖUÜ'.split(''));
export function makeOffer(rnd){const pick=(pool,not)=>{pool=pool.filter(k=>!not.includes(k));const t=pool.reduce((a,k)=>a+EASY[k],0);let x=rnd()*t;for(const k of pool){x-=EASY[k];if(x<=0)return k}return pool[0]};
  const ks=Object.keys(EASY),o=[];o.push(pick(ks.filter(k=>VOW.has(k)),o));o.push(pick(ks.filter(k=>!VOW.has(k)),o));o.push(pick(ks,o));
  for(let i=o.length-1;i>0;i--){const j=rnd()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return o}
export function fnv(s){let h=0x811c9dc5;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h}
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function dailyOffers(day){const r=mulberry32(fnv('harfver:'+day));return Array.from({length:25},()=>makeOffer(r))}
// Türkiye saatiyle gün (UTC+3, yaz saati yok)
export const trDay=(back=0,now=Date.now())=>new Date(now+3*3600e3-back*864e5).toISOString().slice(0,10);
