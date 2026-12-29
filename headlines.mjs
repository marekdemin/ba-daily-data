// Stiahne RSS novín a uloží najnovšie titulky do headlines.json. Bez knižníc. node headlines.mjs
// Berie len titulok, odkaz, čas a názov novín. Text článkov sa nesťahuje ani neukladá.
import fs from 'node:fs';
const D=new URL('./',import.meta.url),NOW=Date.now();
// v španielskych denníkoch nechá len to, čo ovplyvní človeka v meste
const CITY=/\b(subte|premetro|colectivos?|tren(es)?|aeroparque|ezeiza|aerol[ií]neas|paro (de|general|docente|nacional|en)|huelga|piquetes?|movilizaci[oó]n|cortes? (de|en) (calles?|luz|tr[aá]nsito|la autopista)|desv[ií]os?|autopistas?|boleto|feriados?|fin de semana largo|alerta|tormentas?|tiempo en buenos aires|c[oó]mo estar[aá] el (clima|tiempo)|ola de calor|apag[oó]n|ciudad de buenos aires|caba|porte[nñ][oa]s?|gobierno de la ciudad|amba|palermo|recoleta|san telmo|la boca|almagro|balvanera|puerto madero|villa crespo|microcentro|obelisco|tango|milongas?|d[oó]lar|turistas?)\b/i,CARD=/\bSUBE\b/;
const AWAY=/\b(mar del plata|c[oó]rdoba|rosario|santa fe|mendoza|tucum[aá]n|salta|formosa|chaco|misiones|neuqu[eé]n|chubut|r[ií]o negro|entre r[ií]os|jujuy|catamarca|san juan|san luis|la rioja|santa cruz|bariloche|pinamar|villa gesell|corrientes|hor[oó]scopo|quiniela|loter[ií]a|receta)\b/i;
const inCity=t=>CITY.test(t)||CARD.test(t);
export const FEEDS=[
 {src:'Buenos Aires Herald',l:'en',u:'https://buenosairesherald.com/feed',max:8,ok:x=>!/^https:\/\/buenosairesherald\.com\/(world|op-ed|the-archives)\//.test(x.u)},
 {src:'Buenos Aires Times',l:'en',u:'https://www.batimes.com.ar/feed',max:8,ok:x=>/\/news\/(argentina|economy|culture|sports)\//.test(x.u)},
 {src:'La Nación',l:'es',u:'https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/sociedad/?outputType=xml',max:8,ok:x=>inCity(x.t)&&!AWAY.test(x.t)},
 {src:'Infobae',l:'es',u:'https://www.infobae.com/arc/outboundfeeds/rss/category/sociedad/?outputType=xml',max:8,ok:x=>/infobae\.com\/(sociedad|tendencias)\//.test(x.u)&&!/\/policiales\//.test(x.u)&&inCity(x.t)&&!AWAY.test(x.t)}
];
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ',laquo:'«',raquo:'»',ldquo:'“',rdquo:'”',lsquo:'‘',rsquo:'’',ndash:'–',mdash:'—',hellip:'…'};
const chr=n=>n>31&&n<0x110000?String.fromCodePoint(n):'';
export const clean=s=>{let t=String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1');for(let i=0;i<2;i++)t=t.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi,(m,a,b,c)=>a?chr(+a):b?chr(parseInt(b,16)):ENT[c]??m);return t.replace(/<[^>]*>/g,'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim();};
const tag=(x,n)=>clean((x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`))||[])[1]||'');
export function parse(xml,f,now=NOW){const out=[];for(const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/g)){const t=tag(m[0],'title'),d=Date.parse(tag(m[0],'pubDate'));let u=tag(m[0],'link');try{const y=new URL(u);if(y.protocol!=='https:')continue;y.search='';y.hash='';u=y.href;}catch{continue;}
  if(t.length<12||t.length>200||!Number.isFinite(d)||d>now+36e5||now-d>3*864e5||/["\s]/.test(u))continue;const x={t,u,src:f.src,l:f.l,d:new Date(d).toISOString().slice(0,19)+'Z'};if(f.ok(x))out.push(x);}
 return out.sort((a,b)=>b.d.localeCompare(a.d)).slice(0,f.max);}
export function merge(lists){const seen=new Set();return lists.flat().sort((a,b)=>b.d.localeCompare(a.d)).filter(x=>{const k=x.t.toLowerCase().replace(/[^\p{L}\d]/gu,'').slice(0,60);if(seen.has(k)||seen.has(x.u))return false;seen.add(k).add(x.u);return true;}).slice(0,30);}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const F=new URL('headlines.json',D);let old={items:[]};try{old=JSON.parse(fs.readFileSync(F,'utf8'));}catch{}
 const got=await Promise.all(FEEDS.map(async f=>{try{const r=await fetch(f.u,{headers:{'user-agent':'ba-daily-data headline reader (RSS)','accept':'application/rss+xml, application/xml, text/xml'},signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status);const l=parse(await r.text(),f);console.log(`${f.src}: ${l.length}`);return l;}
  catch(e){console.log(`${f.src}: nedostupné (${e.message}), ostávajú staršie`);return old.items.filter(x=>x.src===f.src&&NOW-Date.parse(x.d)<3*864e5);}}));
 const items=merge(got);if(!items.length){console.error('Žiadne titulky, súbor ostáva.');process.exit(1);}
 fs.writeFileSync(F,JSON.stringify({at:new Date(NOW).toISOString().slice(0,19)+'Z',items},null,1)+'\n');console.log('spolu',items.length);}
