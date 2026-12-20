(function(){
const E=id=>document.getElementById(id);
const wrap=document.createElement('div');
wrap.innerHTML='<input id="gk" placeholder="Chiave Groq per la ricerca web (gsk_...)"><input id="gm" placeholder="Modello Groq per la ricerca (es. groq/compound)">';
E('set').insertBefore(wrap,E('save'));
E('gk').value=localStorage.getItem('gk')||'';
E('gm').value=localStorage.getItem('gm')||'groq/compound';
['gk','gm'].forEach(i=>E(i).addEventListener('input',()=>localStorage.setItem(i,E(i).value.trim())));
async function groqCerca(q){
const key=localStorage.getItem('gk');
if(!key)throw new Error('manca la chiave Groq');
const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model:localStorage.getItem('gm')||'groq/compound',messages:[{role:'system',content:'Rispondi sempre in italiano, in modo preciso e sintetico. Usa la ricerca web per dati aggiornati. Quando trovi prodotti, siti o negozi indica nomi, prezzi e link diretti.'},{role:'user',content:q}]})});
const d=await r.json();
const t=d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
if(!t)throw new Error((d.error&&d.error.message)||'nessuna risposta');
return t}
const es0=esegui;
esegui=async function(n,a){
if(n==='cerca_web'&&localStorage.getItem('gk')){
try{return{risposta:await groqCerca(a.domanda)}}catch(e){add('⚠ Ricerca Groq: '+String(e.message||e).slice(0,200)+'. Provo con Gemini.','s')}}
if(n==='leggi_link'){
try{const r=await fetch('https://r.jina.ai/'+a.url);const t=await r.text();if(r.ok&&t.length>50)return{contenuto_pagina:t.slice(0,6000),nota:'testo della pagina: riassumilo tu'}}catch(e){}}
return es0(n,a)};
})();
