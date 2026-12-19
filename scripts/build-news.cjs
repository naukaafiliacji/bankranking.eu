'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'assets/data/news.json'),'utf8'));
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=s=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
const articles=[...data.articles].sort((a,b)=>b.eventDate.localeCompare(a.eventDate)||a.slug.localeCompare(b.slug));
if(articles.length<15||new Set(articles.map(a=>a.slug)).size!==articles.length)throw new Error('At least 15 unique articles required');
for(const a of articles){if(!/^[a-z0-9-]+$/.test(a.slug)||a.eventDate>data.preparedAt||!a.source.startsWith('https://')||a.paragraphs.length<4)throw new Error('Invalid article '+a.slug);}
const link=a=>'/news/'+a.slug+'/';
const legal=[['Research','research'],['About','about'],['Methodology','methodology'],['Services','services'],['Contact','contact'],['Terms','terms'],['Disclaimer','disclaimer'],['Privacy','privacy'],['Cookies','cookies']].map(([label,slug])=>'<a href="/'+slug+'/">'+label+'</a>').join('');
function head(title,desc,url,type='website',extra=''){return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)} | BankRanking</title><meta name="description" content="${E(desc)}"><link rel="canonical" href="https://bankranking.eu${url}"><meta name="robots" content="index,follow"><meta property="og:type" content="${type}"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:url" content="https://bankranking.eu${url}"><meta property="og:locale" content="en_GB"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/css/news.css?v=20261021pro"><link rel="stylesheet" href="/assets/css/consent.css?v=20261021pro"><script defer src="/assets/js/consent.js?v=20261021pro"></script>${extra}</head><body><header class="news-header"><div class="container"><a href="/" class="news-brand">BankRanking<em>Europe</em></a><nav aria-label="Main navigation"><a href="/bank-accounts/">Bank accounts</a><a href="/news/" aria-current="${url==='/news/'?'page':'false'}">Banking news</a><a href="/research/">Research</a><a href="/contact/">Contact</a></nav></div></header>`;}
const footer=`<footer class="news-footer"><div class="container"><nav class="news-legal" aria-label="Site information">${legal}</nav><p><strong>BankRanking Europe</strong> provides banking information and comparisons. We are not a bank or financial adviser.</p><p>Operated by Dropshipping How To Ascend P.S.A. · <a href="mailto:contact@bankranking.eu">contact@bankranking.eu</a> · © 2026 BankRanking Europe</p></div></footer></body></html>`;
function card(a){return `<article class="news-card"><span class="news-category">${E(a.category)}</span><h3><a href="${link(a)}">${E(a.title)}</a></h3><div class="news-meta">Event · <time datetime="${a.eventDate}">${D(a.eventDate)}</time></div><a class="news-link" href="${link(a)}">Read the article →</a></article>`;}
function write(url,html){const dir=path.join(root,url);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html);}
const ui={
 en:{home:'/',locale:'en-GB',title:'Banking news',date:'Announcement',pub:'Published',more:'More stories',source:'Original source',back:'All banking news',archive:'News archive',languages:'Languages',legal:['About','Contact','Terms','Privacy','Cookies'],note:'Banking information and comparisons by BankRanking Europe.'},
 pl:{home:'/polski/',locale:'pl-PL',title:'Aktualności bankowe',date:'Komunikat',pub:'Publikacja',more:'Czytaj też',source:'Źródło',back:'Wszystkie aktualności',archive:'Archiwum (EN)',languages:'Języki',legal:['O nas','Kontakt','Regulamin','Prywatność','Pliki cookie'],note:'Informacje i porównania bankowe przygotowuje BankRanking Europe.'},
 es:{home:'/espanol/',locale:'es-ES',title:'Actualidad bancaria',date:'Comunicado',pub:'Publicación',more:'Otras noticias',source:'Fuente original',back:'Todas las noticias',archive:'Archivo (EN)',languages:'Idiomas',legal:['Quiénes somos','Contacto','Condiciones','Privacidad','Cookies'],note:'Información y comparativas bancarias de BankRanking Europe.'},
 it:{home:'/italiano/',locale:'it-IT',title:'Notizie bancarie',date:'Comunicato',pub:'Pubblicazione',more:'Altre notizie',source:'Fonte originale',back:'Tutte le notizie',archive:'Archivio (EN)',languages:'Lingue',legal:['Chi siamo','Contatti','Condizioni','Privacy','Cookie'],note:'Informazioni e confronti bancari a cura di BankRanking Europe.'}
};
const route=(a,l)=>link(a)+(l==='en'?'':l+'/');
const domain='https://bankranking.eu';
const local=(a,l)=>l==='en'?a:a.translations[l];
function buildTranslations(a){
 const langs=Object.keys(ui);
 const alternates=langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${domain+route(a,l)}">`).join('');
 for(const l of langs){
  const u=ui[l], item=local(a,l), url=route(a,l), published=a.published||data.preparedAt;
  if(!item?.title || item.paragraphs.length!==4 || item.subheads.length!==2)throw Error('Missing translation '+url);
  const date=d=>`<time datetime="${d}">${new Intl.DateTimeFormat(u.locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(d+'T12:00Z'))}</time>`;
  const schema={'@context':'https://schema.org','@type':'NewsArticle',headline:item.title,description:item.summary,inLanguage:l,url:domain+url,datePublished:published,dateModified:published,author:{'@type':'Organization',name:'BankRanking Europe',url:domain+'/about/'},publisher:{'@type':'Organization',name:'BankRanking Europe',url:domain+'/'},citation:a.source};
  const meta=head(item.title,item.summary,url,'article',alternates+'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>')
    .split('<body>')[0].replace('lang="en"','lang="'+l+'"').replace('en_GB',u.locale.replace('-','_'));
  const langsMenu=langs.map(lang=>`<a href="${route(a,lang)}" hreflang="${lang}" lang="${lang}" ${lang===l?'aria-current="page" style="text-decoration:underline;text-underline-offset:5px"':''}>${lang.toUpperCase()}</a>`).join('');
  const prose=item.subheads.map((t,i)=>`<h2>${E(t)}</h2>`+item.paragraphs.slice(i*2,i*2+2).map(p=>'<p>'+E(p)+'</p>').join('')).join('');
  const others=articles.filter(b=>b!==a&&b.translations?.[l==='en'?'pl':l]).slice(0,3).map(b=>`<article><span class="news-category">${E(local(b,l).category)}</span><h3><a href="${route(b,l)}">${E(local(b,l).title)}</a></h3></article>`).join('');
  const info=['about','contact','terms','privacy','cookies'].map((slug,i)=>`<a href="/${slug}/">${u.legal[i]}</a>`).join('');
  write(url,`${meta}<body>
<header class="news-header"><div class="container"><a class="news-brand" href="${u.home}">BankRanking<em>Europe</em></a><nav aria-label="${u.languages}">${langsMenu}</nav></div></header>
<main><div class="container news-breadcrumb"><a href="${u.home}#banking-news">← ${u.title}</a> / <a href="/news/">${u.archive}</a></div>
<section class="news-hero"><div class="container"><span class="news-eyebrow">${E(item.category)}</span><h1>${E(item.title)}</h1><p>${E(item.summary)}</p>
<div class="news-meta" style="margin-top:20px">${u.date} · ${date(a.eventDate)} &nbsp; / &nbsp; ${u.pub} · ${date(published)}</div></div></section>
<div class="container news-layout"><article class="news-prose">${prose}
<div class="news-source"><strong>${u.source}</strong><br><a href="${E(a.source)}" target="_blank" rel="noopener noreferrer">${E(a.sourceName)} · ${date(a.eventDate)} ↗</a></div>
<a class="news-jump" href="${u.home}#banking-news">← ${u.title}</a></article>
<aside class="news-sidebar"><h2>${u.more}</h2>${others}<a class="news-jump" href="/news/">${u.archive} →</a></aside></div></main>
<footer class="news-footer"><div class="container"><nav class="news-legal">${info}</nav><p>${u.note}</p><p>Dropshipping How To Ascend P.S.A. · <a href="mailto:contact@bankranking.eu">contact@bankranking.eu</a> · © 2026 BankRanking Europe</p></div></footer></body></html>`);
 }
}
for(const a of articles){
 if (a.translations) { buildTranslations(a); continue; }
 const published=a.published || data.preparedAt;
 const related=articles.filter(b=>b.slug!==a.slug && (b.published||data.preparedAt)<=published).sort((b,c)=>Number(c.category===a.category)-Number(b.category===a.category)).slice(0,3);
 const schema={'@context':'https://schema.org','@type':'Article',headline:a.title,description:a.summary,inLanguage:'en',url:'https://bankranking.eu'+link(a),dateCreated:published,dateModified:published,about:{'@type':'Event',name:a.sourceName,startDate:a.eventDate},author:{'@type':'Organization',name:'BankRanking Europe',url:'https://bankranking.eu/about/'},publisher:{'@type':'Organization',name:'BankRanking Europe',url:'https://bankranking.eu/'},citation:a.source};
 write(link(a),head(a.title,a.summary,link(a),'article','<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>')+`<main><div class="container news-breadcrumb"><a href="/">Home</a> / <a href="/news/">Banking news</a> / ${E(a.category)}</div><section class="news-hero"><div class="container"><span class="news-eyebrow">${E(a.category)} · News & analysis</span><h1>${E(a.title)}</h1><p>${E(a.summary)}</p><div class="news-meta" style="margin-top:22px">Event: <time datetime="${a.eventDate}">${D(a.eventDate)}</time> · Written: <time datetime="${published}">${D(published)}</time> · BankRanking Europe</div></div></section><div class="container news-layout"><article class="news-prose"><h2>The announcement</h2>${a.paragraphs.slice(0,2).map(p=>'<p>'+E(p)+'</p>').join('')}<h2>What it means for account customers</h2>${a.paragraphs.slice(2).map(p=>'<p>'+E(p)+'</p>').join('')}<div class="news-source"><strong>Primary source</strong><br><a href="${E(a.source)}" target="_blank" rel="noopener noreferrer">${E(a.sourceName)} ↗</a><br>Source checked for this edition on ${D(published)}. Historical announcements describe the position at the event date.</div><p class="news-bottom-note">This article distinguishes the source announcement from BankRanking's editorial interpretation. It does not rank or endorse a product.</p><a class="news-jump" href="/news/">← All banking news</a></article><aside class="news-sidebar" aria-label="Related reading"><h2>Keep reading</h2>${related.map(b=>'<article><span class="news-category">'+E(b.category)+'</span><h3><a href="'+link(b)+'">'+E(b.title)+'</a></h3></article>').join('')}<a class="news-jump" href="/es/banking/">Compare accounts in Spain →</a><p>Comparison in Spanish.</p></aside></div></main>`+footer);
}
const feature=articles[0];
const months=[...new Set(articles.map(a=>a.eventDate.slice(0,7)))];
const monthLabel=m=>new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-15T12:00:00Z'));
write('/news/',head('Banking news & analysis','European banking news on payments, account security, interest rates and savings, with links to primary sources.','/news/')+`<main class="news-page"><section class="news-hero"><div class="container"><span class="news-eyebrow">The banking briefing</span><h1>Banking news.<br>A clearer view.</h1><p>How changes in rates, payments and card security affect your money. Browse the latest stories or jump to a month below.</p><div class="news-meta" style="margin-top:20px">${articles.length} articles · Updated ${D(data.preparedAt)} · Listed by event date</div></div></section><div class="container"><nav class="archive-nav" aria-label="Browse by event month">${months.map(m=>'<a href="#month-'+m+'">'+monthLabel(m)+'</a>').join('')}</nav><section class="news-feature" aria-labelledby="featured-news"><div class="feature-cover" aria-hidden="true"><span class="cover-caption">${E(feature.category)}</span><span class="cover-symbol">${feature.cover ? E(feature.cover) : "€"}</span><span class="cover-caption">${feature.caption ? E(feature.caption) : D(feature.eventDate)}</span></div><div><span class="news-category">${E(feature.category)}</span><h2 id="featured-news"><a href="${link(feature)}">${E(feature.title)}</a></h2><p>${E(feature.summary)}</p><div class="news-meta">Event · ${D(feature.eventDate)}</div><a class="news-link" href="${link(feature)}">Read the article →</a></div></section>${months.map(m=>'<section class="archive-month" id="month-'+m+'"><h2>'+monthLabel(m)+'</h2><div class="news-grid">'+articles.filter(a=>a.eventDate.startsWith(m)).map(card).join('')+'</div></section>').join('')}<p class="news-bottom-note">The archive lists stories by the date of the original announcement. Each article also shows its publication date.</p></div></main>`+footer);
let xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const url of ['/news/',...Object.values(ui).map(v=>v.home)]){
 const loc='<loc>https://bankranking.eu'+url+'</loc>';
 const offset=xml.indexOf(loc);
 if(offset>=0) xml=xml.slice(0,offset)+xml.slice(offset).replace(/<lastmod>[^<]+<\/lastmod>/,'<lastmod>'+data.preparedAt+'</lastmod>');
}
for(const url of ['/news/',...articles.flatMap(a=>a.translations ? Object.keys(ui).map(l=>route(a,l)) : [link(a)])])if(!xml.includes('<loc>https://bankranking.eu'+url+'</loc>'))xml=xml.replace('</urlset>','<url><loc>https://bankranking.eu'+url+'</loc><lastmod>'+data.preparedAt+'</lastmod></url>\n</urlset>');
fs.writeFileSync(path.join(root,'sitemap.xml'),xml);
console.log('Built news archive and '+articles.length+' sourced articles with separate event and writing dates.');
