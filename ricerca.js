(function(){
async function cercaLibera(q){
const basi=['https://www.bing.com/search?setlang=it&q=','https://html.duckduckgo.com/html/?q='];
for(const b of basi){
try{const r=await fetch('https://r.jina.ai/'+b+encodeURIComponent(q));const t=await r.text();if(r.ok&&t.length>300)return t.slice(0,7000)}catch(e){}}
throw new Error('La ricerca gratuita non ha dato risultati')}
const es0=esegui;
esegui=async function(n,a){
if(n==='cerca_web'){
try{return{risultati_di_ricerca:await cercaLibera(a.domanda),nota:'sono risultati grezzi di una ricerca web: usali per rispondere in italiano e cita i link che trovi; se non bastano dillo'}}catch(e){add('⚠ '+String(e.message||e),'s')}}
if(n==='leggi_link'){
try{const r=await fetch('https://r.jina.ai/'+a.url);const t=await r.text();if(r.ok&&t.length>50)return{contenuto_pagina:t.slice(0,6000),nota:'testo della pagina: riassumilo tu'}}catch(e){}}
return es0(n,a)};
add('🔎 Ricerca gratuita attiva','s');
})();
