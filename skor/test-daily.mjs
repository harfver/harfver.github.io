// index.html ile skor/daily.js aynı günün harflerini üretiyor mu?
import fs from 'fs';import vm from 'vm';import {dailyOffers,trDay} from './daily.js';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const pick=n=>{const m=html.match(new RegExp('(const '+n+'=[^\\n]*|function '+n+'\\([^\\n]*)'));if(!m)throw n;return m[0]};
const code=['const VOW=new Set(\'AEIİOÖUÜ\'.split(\'\'));',pick('EASY'),html.match(/function makeOffer[\s\S]*?return o\}/)[0],pick('fnv'),pick('mulberry32'),pick('dailyOffers'),pick('trDay'),'globalThis.r={dailyOffers,trDay}'].join('\n');
const ctx={};vm.createContext(ctx);vm.runInContext(code,ctx);
let bad=0;for(let i=0;i<500;i++){const d=trDay(-i);if(JSON.stringify(ctx.r.dailyOffers(d))!==JSON.stringify(dailyOffers(d)))bad++}
console.log('500 gün karşılaştırıldı, fark:',bad,'| örnek bugün:',dailyOffers(trDay()).slice(0,3).map(o=>o.join('')).join(' '));
if(bad)process.exit(1);
