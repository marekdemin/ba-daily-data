// Overí news.json a updates.json skôr, než sa zverejnia. node check.mjs
import fs from 'node:fs';
const D=new URL('./',import.meta.url),read=f=>JSON.parse(fs.readFileSync(new URL(f,D),'utf8')),bad=[],ok=(c,m)=>{if(!c)bad.push(m);};
const isDay=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&!Number.isNaN(Date.parse(x)),isTime=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x),url=x=>/^https:\/\/[^\s"<>]+$/.test(x),dow=x=>(new Date(x+'T12:00Z').getUTCDay()+6)%7+1;
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date()),text=(o,max,m)=>{for(const l of['sk','en','es'])ok(typeof o?.[l]==='string'&&o[l].trim()&&o[l].length<=max&&!/[<>]/.test(o[l]),`${m} ${l}: chýba, je dlhé alebo má značky`);};
const P=read('program.json'),n=read('news.json'),u=read('updates.json');
ok(isDay(n.date)&&n.date<=today,'news.date');ok(Array.isArray(n.items)&&n.items.length>=1&&n.items.length<=10,'news.items: 1 až 10');
for(const[i,x]of(n.items||[]).entries()){text(x.t,90,`správa ${i+1} titulok`);text(x.s,170,`správa ${i+1} veta`);ok(url(x.u),`správa ${i+1} adresa`);ok(typeof x.src==='string'&&x.src.length<40,`správa ${i+1} zdroj`);}
const rows=(k,f)=>{if(n[k]===undefined)return;let l;try{l=JSON.parse(n[k]);}catch{}ok(typeof n[k]==='string'&&Array.isArray(l),k+' musí byť text s JSON poľom');for(const x of l||[])f(x);};
rows('wx',x=>ok(isDay(x[0])&&x.length===5&&x.slice(1).every(Number.isFinite)&&x[2]>=x[3]&&x[2]<50&&x[3]>-10&&x[4]>=0&&x[4]<=100,'wx riadok '+JSON.stringify(x)));
rows('fb',x=>{const g=v=>v===null||Number.isInteger(v)&&v>=0&&v<30;ok(x.length===7&&isDay(x[0])&&(x[1]===''||isTime(x[1]))&&x[2]&&x[3]&&g(x[4])&&g(x[5])&&(x[4]===null)===(x[5]===null)&&typeof x[6]==='string'&&x[6],'fb riadok '+JSON.stringify(x));ok(x[4]===null||x[0]<=today,'fb výsledok pred zápasom '+JSON.stringify(x));if(x[6]==='repre')ok(/^[A-Z]{3}$/.test(x[2])&&/^[A-Z]{3}$/.test(x[3]),'repre chce kódy FIFA '+JSON.stringify(x));});
ok(Array.isArray(u.exceptions)&&Array.isArray(u.extra),'updates: exceptions a extra');
for(const x of u.exceptions||[]){const m=JSON.stringify(x);ok(isDay(x.iso)&&P.events.some(e=>e.v===x.v&&e.s===x.s&&e.d===dow(x.iso)),'výnimka nesedí na program: '+m);ok(['confirmed','changed','cancelled','unlisted'].includes(x.status)&&url(x.source)&&isDay(x.checked),'výnimka: '+m);ok(x.status!=='changed'||isTime(x.start)&&(!x.end||isTime(x.end))&&(!x.lesson||isTime(x.lesson)),'nový čas: '+m);}
for(const x of u.extra||[]){const m=JSON.stringify(x);ok(isDay(x.iso)&&P.venues[x.v]&&typeof x.n==='string'&&x.n.length<80&&!/[<>]/.test(x.n)&&isTime(x.s)&&(!x.e||isTime(x.e))&&(!x.k||isTime(x.k))&&url(x.source)&&isDay(x.checked),'jednorazová akcia: '+m);}
const key=x=>x.iso+x.v+x.s,k=(u.exceptions||[]).map(key);ok(new Set(k).size===k.length,'výnimky sa opakujú');
if(bad.length){console.error('NEZVEREJŇUJ:\n- '+bad.join('\n- '));process.exit(1);}
console.log(`v poriadku: ${n.items.length} správ, ${u.exceptions.length} výnimiek, ${u.extra.length} akcií`);
