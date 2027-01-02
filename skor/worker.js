// Harf Ver günlük sıralama sunucusu (Cloudflare Worker + Durable Object/SQLite)
import WORDS from '../words.txt';
import {dailyBag,trDay} from './daily.js';

const ORIGINS=['https://harfver.github.io','http://localhost:8150','http://127.0.0.1:8150'];
const DICT=new Set(WORDS.split('\n').map(w=>w.trim()).filter(Boolean));
const PTS={2:2,3:3,4:6,5:10},N=5,CELLS=25;
// genel sıralama: yılbaşından beri; en az GENEL_MIN gün (şimdilik şart yok: 1), son AKTIF_GUN günde oynamayan listede görünmez
const GENEL_FROM='2027-01-01',GENEL_MIN=1,AKTIF_GUN=7;
const low=s=>s.replace(/I/g,'ı').replace(/İ/g,'i').toLowerCase();
function bestLine(ch){for(let L=ch.length;L>=2;L--)for(let i=0;i+L<=ch.length;i++){const seg=ch.slice(i,i+L);if(seg.includes(''))continue;const w=seg.join('');if(DICT.has(low(w)))return{score:PTS[L],w}}return{score:0}}
function scoreGrid(g){let total=0;const words=[];
  for(let r=0;r<N;r++){const x=bestLine(g.slice(r*N,r*N+N));total+=x.score;if(x.w)words.push(x.w)}
  for(let c=0;c<N;c++){const x=bestLine([0,1,2,3,4].map(r=>g[r*N+c]));total+=x.score;if(x.w)words.push(x.w)}
  return{total,words}}
// kaba kelimeler adda geçerse ad "Oyuncu" olur
const BAD_WORD=['am','göt','got','sik','piç','pic','bok','oç','oc','mal'];
const BAD_PART=['orospu','yarak','yarrak','taşak','amcık','amına','amina','ibne','puşt','kahpe','gavat','sürtük','sikiş','sikis','siktir','yavşak','pezevenk','fuck','shit','bitch','dick','pussy','nigger','whore'];
function cleanName(n){n=String(n||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
  const l=low(n);if(!n||BAD_PART.some(b=>l.includes(b))||l.split(/[^a-zçğıöşü]+/).some(w=>BAD_WORD.includes(w)))return'Oyuncu';return n}

function cors(req){const o=req.headers.get('Origin');return{'Access-Control-Allow-Origin':ORIGINS.includes(o)?o:ORIGINS[0],'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400','Vary':'Origin'}}
const json=(req,obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...cors(req)}});

export default{
  async fetch(req,env){
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(req)});
    const u=new URL(req.url);
    if(!['/board','/score','/share'].includes(u.pathname))return json(req,{error:'yok'},404);
    const stub=env.BOARD.get(env.BOARD.idFromName('main'));
    const r=await stub.fetch(req);
    return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...cors(req)}});
  }
};

export class Board{
  constructor(ctx,env){this.sql=ctx.storage.sql;this.shift=+(env&&env.TEST_SHIFT_MS)||0; // yalnızca yerel testte: saat kaydırma

    this.sql.exec(`CREATE TABLE IF NOT EXISTS scores(day TEXT,pid TEXT,name TEXT,score INT,words TEXT,ts INT,PRIMARY KEY(day,pid))`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS byday ON scores(day,score DESC,ts)`);
    // oynama süresi (ms): eşit puanda kısa süre öne geçer; eski kayıtlarda yok (NULL) → eşitlerin sonuna
    const cols=this.sql.exec(`PRAGMA table_info(scores)`).toArray().map(c=>c.name);
    if(!cols.includes('ms'))this.sql.exec(`ALTER TABLE scores ADD COLUMN ms INT`);
    // tablo (25 harf) ve paylaşma: oyuncu isterse tablosunu diğerleri görür
    if(!cols.includes('grid'))this.sql.exec(`ALTER TABLE scores ADD COLUMN grid TEXT`);
    if(!cols.includes('pub'))this.sql.exec(`ALTER TABLE scores ADD COLUMN pub INT DEFAULT 0`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS ips(day TEXT,ip TEXT,n INT,PRIMARY KEY(day,ip))`)}
  // see: bu günün paylaşılan tablolarını görebilir mi (bugün için yalnızca kendisi oynadıysa; harfleri önceden görmesin)
  // seri: bu güne kadar arka arkaya oynanan gün sayısı (bir gün oynanmazsa baştan başlar)
  streak(pid,day){const prev=d=>new Date(Date.parse(d+'T12:00:00Z')-864e5).toISOString().slice(0,10);
    let k=0,d=day;for(const r of this.sql.exec(`SELECT day FROM scores WHERE pid=? AND day<=? ORDER BY day DESC LIMIT 400`,pid,day)){if(r.day!==d)break;k++;d=prev(d)}return k}
  // withStreak: bugünün sıralamasında isimlerin yanında 🔥
  board(day,pid,see,withStreak){
    const top=this.sql.exec(`SELECT pid,name,score,ms,pub,grid FROM scores WHERE day=? ORDER BY score DESC,ms IS NULL,ms,ts LIMIT 10`,day).toArray()
      .map(r=>({name:r.name,score:r.score,ms:r.ms,pub:!!(r.pub&&r.grid),grid:see&&r.pub&&r.grid?r.grid:undefined,streak:withStreak?this.streak(r.pid,day):undefined}));
    const total=this.sql.exec(`SELECT COUNT(*) n FROM scores WHERE day=?`,day).one().n;
    let me=null;
    if(pid){const m=this.sql.exec(`SELECT name,score,ts,ms,grid,pub FROM scores WHERE day=? AND pid=?`,day,pid).toArray()[0];
      if(m){const better=m.ms==null
          ?this.sql.exec(`SELECT COUNT(*) n FROM scores WHERE day=? AND (score>? OR (score=? AND (ms IS NOT NULL OR ts<?)))`,day,m.score,m.score,m.ts).one().n
          :this.sql.exec(`SELECT COUNT(*) n FROM scores WHERE day=? AND (score>? OR (score=? AND ms IS NOT NULL AND (ms<? OR (ms=? AND ts<?))))`,day,m.score,m.score,m.ms,m.ms,m.ts).one().n;
        me={name:m.name,score:m.score,ms:m.ms,rank:better+1,grid:m.grid||null,pub:!!m.pub}}}
    return{day,top,total,me}}
  // genel sıralama: oyuncunun kendi ortalaması (oynadığı günler). Son AKTIF_GUN günde oynamayan listede görünmez.
  // Seri: arka arkaya oynanan gün; bir gün oynanmazsa sıfırlanır (bugün henüz oynamadıysa dünden geriye sayılır).
  // Eşitlikte çok gün oynayan, sonra en yüksek tek gün puanı, sonra ad (A-Z).
  genel(pid,today){
    const rows=this.sql.exec(`SELECT pid,SUM(score) sum,COUNT(*) n,MAX(score) best,MAX(day) last FROM scores WHERE day>=? GROUP BY pid`,GENEL_FROM).toArray();
    const names=new Map(this.sql.exec(`SELECT s.pid,s.name FROM scores s JOIN (SELECT pid,MAX(day) d FROM scores WHERE day>=? GROUP BY pid) l ON s.pid=l.pid AND s.day=l.d`,GENEL_FROM).toArray().map(r=>[r.pid,r.name]));
    const days=new Map();for(const r of this.sql.exec(`SELECT pid,day FROM scores WHERE day>=?`,GENEL_FROM))(days.get(r.pid)||days.set(r.pid,new Set()).get(r.pid)).add(r.day);
    const prev=d=>new Date(Date.parse(d+'T12:00:00Z')-864e5).toISOString().slice(0,10);
    let back=today;for(let i=1;i<AKTIF_GUN;i++)back=prev(back);
    for(const r of rows){r.name=names.get(r.pid)||'Oyuncu';r.active=r.last>=back;
      const set=days.get(r.pid);let d=set.has(today)?today:prev(today),k=0;while(set.has(d)){k++;d=prev(d)}r.streak=k}
    const elig=rows.filter(r=>r.n>=GENEL_MIN&&r.active).sort((a,b)=>(b.sum*a.n-a.sum*b.n)||(b.n-a.n)||(b.best-a.best)||a.name.localeCompare(b.name,'tr'));
    const r1=v=>Math.round(v*10)/10;
    const top=elig.slice(0,20).map(r=>({name:r.name,avg:r1(r.sum/r.n),n:r.n,best:r.best,streak:r.streak}));
    let me=null;const m=pid&&rows.find(r=>r.pid===pid);
    if(m){const i=elig.indexOf(m);me={name:m.name,avg:r1(m.sum/m.n),n:m.n,best:m.best,streak:m.streak,rank:i<0?null:i+1,need:Math.max(0,GENEL_MIN-m.n),inactive:!m.active}}
    return{genel:true,today,from:GENEL_FROM,min:GENEL_MIN,aktif:AKTIF_GUN,top,total:elig.length,players:rows.length,me}}
  async fetch(req){
    const u=new URL(req.url),now=Date.now()+this.shift,today=trDay(0,now),yday=trDay(1,now);
    if(u.pathname==='/board'){
      const pid=(u.searchParams.get('pid')||'').slice(0,24);
      if(u.searchParams.get('view')==='genel')return Response.json(this.genel(pid,today));
      // dünün sıralaması ve tabloları da açılabilir
      if(u.searchParams.get('day')===yday){const b=this.board(yday,pid,true);return Response.json({...b,yesterday:true})}
      const played=!!pid&&this.sql.exec(`SELECT COUNT(*) n FROM scores WHERE day=? AND pid=?`,today,pid).one().n>0;
      const b=this.board(today,pid,played,true);
      const c=this.sql.exec(`SELECT name,score,ms FROM scores WHERE day=? ORDER BY score DESC,ms IS NULL,ms,ts LIMIT 1`,yday).toArray()[0];
      const y=pid?this.board(yday,pid,false).me:null;
      return Response.json({...b,champ:c?{day:yday,name:c.name,score:c.score,ms:c.ms}:null,yesterdayMe:y})}
    if(u.pathname==='/score'&&req.method==='POST'){
      let m;try{m=await req.json()}catch(e){return Response.json({error:'bozuk istek'},{status:400})}
      const day=String(m.day||''),pid=String(m.pid||'').slice(0,24);
      // gece yarısını geçen oyunlar için 30 dk tolerans
      const ok=day===today||(day===yday&&(now+3*3600e3)%864e5<30*60e3);
      if(!ok)return Response.json({error:'Bu günün oyunu kapandı.'},{status:400});
      if(!/^[a-z0-9]{4,24}$/.test(pid))return Response.json({error:'bozuk kimlik'},{status:400});
      const ip=req.headers.get('CF-Connecting-IP')||'?';
      const n=(this.sql.exec(`SELECT n FROM ips WHERE day=? AND ip=?`,day,ip).toArray()[0]||{n:0}).n;
      if(n>=30)return Response.json({error:'Çok fazla deneme.'},{status:429});
      this.sql.exec(`INSERT INTO ips(day,ip,n) VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1`,day,ip);
      // hamleleri kontrol et: her turda o günün harfi, boş bir kutuya
      const bag=dailyBag(day),mv=m.moves;
      if(!Array.isArray(mv)||mv.length!==CELLS)return Response.json({error:'eksik oyun'},{status:400});
      const g=Array(CELLS).fill('');
      for(let r=0;r<CELLS;r++){const [i,L]=mv[r]||[];if(!Number.isInteger(i)||i<0||i>=CELLS||g[i]||L!==bag[r])return Response.json({error:'geçersiz hamle'},{status:400});g[i]=L}
      const s=scoreGrid(g);
      // süre: 10 sn – 24 saat arası tam sayı, değilse kaydedilmez
      const ms=Number.isInteger(m.ms)&&m.ms>=10e3&&m.ms<=864e5?m.ms:null;
      this.sql.exec(`INSERT OR IGNORE INTO scores(day,pid,name,score,words,ts,ms,grid,pub) VALUES(?,?,?,?,?,?,?,?,0)`,day,pid,cleanName(m.name),s.total,s.words.join(','),now,ms,g.join(''));
      // puanlar genel sıralama için saklanır; 40 günden eski tabloları ve deneme sayaçlarını sil
      if(Math.random()<.02){const old=trDay(40,now);this.sql.exec(`UPDATE scores SET grid=NULL,pub=0 WHERE day<? AND grid IS NOT NULL`,old);this.sql.exec(`DELETE FROM ips WHERE day<?`,old)}
      const b=this.board(day,pid,true,day===today);
      return Response.json({...b,score:s.total})}
    // tablomu göster / gizle (bugün ya da dün)
    if(u.pathname==='/share'&&req.method==='POST'){
      let m;try{m=await req.json()}catch(e){return Response.json({error:'bozuk istek'},{status:400})}
      const day=String(m.day||''),pid=String(m.pid||'').slice(0,24);
      if(day!==today&&day!==yday)return Response.json({error:'Bu günün oyunu kapandı.'},{status:400});
      if(!/^[a-z0-9]{4,24}$/.test(pid))return Response.json({error:'bozuk kimlik'},{status:400});
      const r=this.sql.exec(`SELECT grid FROM scores WHERE day=? AND pid=?`,day,pid).toArray()[0];
      if(!r)return Response.json({error:'Bu gün oynamadın.'},{status:400});
      if(!r.grid)return Response.json({error:'Bu tablo paylaşılamıyor.'},{status:400});
      this.sql.exec(`UPDATE scores SET pub=? WHERE day=? AND pid=?`,m.ok?1:0,day,pid);
      return Response.json({ok:true,pub:!!m.ok})}
    return Response.json({error:'yok'},{status:404})}
}
