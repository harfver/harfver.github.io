// index.html ile skor/daily.js aynı günün harflerini üretiyor mu?
import fs from 'fs';import vm from 'vm';import {dailyBag,trDay} from './daily.js';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const pick=n=>{const m=html.match(new RegExp('(const '+n+'=[^\\n]*|function '+n+'\\([^\\n]*)'));if(!m)throw n;return m[0]};
const code=['const CELLS=25;const VOW=new Set(\'AEIİOÖUÜ\'.split(\'\'));',pick('FREQ'),pick('FREQ2'),pick('FREQ2_FROM'),html.match(/function makeBag[\s\S]*?return bag;\n\}/)[0],pick('fnv'),pick('mulberry32'),pick('dailyBag'),pick('trDay'),'globalThis.r={dailyBag,trDay}'].join('\n');
const ctx={};vm.createContext(ctx);vm.runInContext(code,ctx);
let bad=0;for(let i=-30;i<500;i++){const d=trDay(-i);if(JSON.stringify(ctx.r.dailyBag(d))!==JSON.stringify(dailyBag(d)))bad++}
console.log('530 gün karşılaştırıldı, fark:',bad,'| örnek bugün:',dailyBag(trDay()).join(''));
if(bad)process.exit(1);
