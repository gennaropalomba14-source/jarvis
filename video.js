(function(){
const E=id=>document.getElementById(id);
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const st=document.createElement('style');
st.textContent=`#top button{flex:1;min-width:0;padding:10px 0}
#vc{display:none;position:fixed;inset:0;z-index:40;background:#000;color:#fff;font-family:sans-serif}
#av{position:absolute;inset:0;width:100%;height:100%}
#vglow{position:absolute;inset:0;pointer-events:none;transition:box-shadow .3s}
#vc.listen #vglow{box-shadow:inset 0 0 50px 8px rgba(46,155,79,.55)}
#vc.think #vglow{box-shadow:inset 0 0 50px 8px rgba(224,168,0,.45)}
#vtop{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:14px;right:14px;display:flex;justify-content:space-between;text-shadow:0 1px 4px #000}
#vsub{position:absolute;left:12px;right:12px;bottom:130px;max-height:24dvh;overflow:auto;text-align:center;font-size:17px;text-shadow:0 1px 5px #000,0 0 3px #000;white-space:pre-wrap}
#vbar{position:absolute;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:18px}
#vbar button{width:64px;height:64px;border-radius:50%;font-size:26px;padding:0;background:rgba(255,255,255,.2);color:#fff;border:0}
#vbar #vend{background:#d93636}
#vbar button.on{background:#fff;color:#000}
#vset{display:none;position:absolute;inset:0;z-index:2;background:#000;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;text-align:center}
#vset img{max-width:100%;max-height:55dvh;border-radius:12px;touch-action:manipulation}
#vset button{font-size:16px;padding:12px 18px;border-radius:12px;border:0;background:#2de2c3;color:#04201b;font-weight:bold}
#vset button.sec{background:#333;color:#fff}
#vdot{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #2de2c3;border-radius:50%;display:none;pointer-events:none}`;
document.head.appendChild(st);
const vc=document.createElement('div');vc.id='vc';
vc.innerHTML='<canvas id="av"></canvas><div id="vglow"></div><div id="vtop"><b>Jarvis</b><span id="vlab"></span></div><div id="vsub"></div><div id="vbar"><button id="vmuto">🎤</button><button id="vcam">🖼</button><button id="vend">⏹</button></div><div id="vset"><div id="vhint"></div><div id="vwrap" style="position:relative;display:inline-block"><img id="avp"><div id="vdot"></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button id="vpick" class="sec">🖼 Scegli immagine</button><button id="vok">✅ Fatto</button><button id="vx" class="sec">Annulla</button></div></div><input type="file" id="vf" accept="image/*" style="display:none">';
document.body.appendChild(vc);
const bv=document.createElement('button');bv.id='bvid';bv.textContent='🎥';E('top').insertBefore(bv,E('call'));
let vcOn=false,avviata=false,audioOn=false,avImg=null,mx=.5,my=.7,amp=0,tgt=0,tgtT=0,muto=false,grace=0,raf=0,wl=null,vnTmp=false,tmp=null,tmpPos=null;
/* ---------- immagine ---------- */
function carica(){const d=localStorage.getItem('avatar');if(!d)return false;avImg=new Image();avImg.src=d;try{const p=JSON.parse(localStorage.getItem('avatarPos')||'{}');mx=p.x==null?.5:p.x;my=p.y==null?.7:p.y}catch(e){}return true}
function riduci(file){return new Promise(res=>{const im=new Image();im.onload=()=>{const s=Math.min(1,720/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85))};im.src=URL.createObjectURL(file)})}
function setMuto(v){muto=v;E('vmuto').classList.toggle('on',v)}
function aggiornaSetup(){const has=!!tmp;E('vwrap').style.display=has?'inline-block':'none';if(has)E('avp').src=tmp;E('vdot').style.display='none';E('vhint').textContent=has?'Tocca sull immagine il punto della bocca (il centro delle labbra): serve per farla muovere mentre parla.':'Scegli un immagine tua: un disegno, un personaggio inventato o una tua foto.';E('vok').style.display=has?'inline-block':'none'}
function setup(){tmp=localStorage.getItem('avatar');tmpPos=null;E('vset').style.display='flex';aggiornaSetup()}
E('vpick').onclick=()=>E('vf').click();
E('vf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;tmp=await riduci(f);tmpPos=null;aggiornaSetup()};
E('avp').onclick=e=>{const r=E('avp').getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;tmpPos={x,y};const d=E('vdot');d.style.display='block';d.style.left=(x*r.width)+'px';d.style.top=(y*r.height)+'px'};
E('vok').onclick=()=>{if(!tmpPos){E('vhint').textContent='Prima tocca sull immagine il punto della bocca.';return}try{localStorage.setItem('avatar',tmp);localStorage.setItem('avatarPos',JSON.stringify(tmpPos))}catch(e){E('vhint').textContent='Immagine troppo grande per essere salvata: provane una più piccola.';return}carica();E('vset').style.display='none';if(!avviata)avvia();else setMuto(false)};
E('vx').onclick=()=>{E('vset').style.display='none';if(!avviata)chiudi();else setMuto(false)};
/* ---------- chiamata ---------- */
async function avvia(){avviata=true;grace=Date.now()+5000;setMuto(false);E('vsub').textContent='';if(!C.vn){C.vn='Kore';vnTmp=true}try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}if(call){call=false;stopAudio();await sl(700)}chiamata('Inizia la videochiamata: salutami in una frase breve e chiedimi come puoi aiutarmi.')}
function chiudi(){vcOn=false;avviata=false;cancelAnimationFrame(raf);if(call){call=false;stopAudio()}E('vc').style.display='none';E('vset').style.display='none';if(vnTmp){C.vn='';vnTmp=false}if(wl){try{wl.release()}catch(e){}wl=null}setStato('idle')}
bv.onclick=()=>{if(vcOn)return;if(!C.k){add('Inserisci prima la chiave Gemini nelle impostazioni.','s');return}vcOn=true;E('vc').style.display='block';raf=requestAnimationFrame(frame);if(carica())avvia();else setup()};
E('vend').onclick=chiudi;
E('vmuto').onclick=()=>setMuto(!muto);
E('vcam').onclick=()=>{setMuto(true);setup()};
/* ---------- animazione ---------- */
function frame(t){
if(!vcOn)return;
if(avviata&&!call&&Date.now()>grace){chiudi();return}
raf=requestAnimationFrame(frame);
const cv=E('av'),dpr=Math.min(window.devicePixelRatio||1,2);
const W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);
if(!avImg||!avImg.complete||!avImg.naturalWidth)return;
const iw=avImg.naturalWidth,ih=avImg.naturalHeight;
const s=Math.max(W/iw,H/ih)*(1.02+.006*Math.sin(t/900));
const dx=(W-iw*s)/2+Math.sin(t/1700)*W*.004,dy=(H-ih*s)/2;
if(audioOn){if(t>tgtT){tgt=Math.random()<.2?0:.35+Math.random()*.65;tgtT=t+70+Math.random()*90}amp+=(tgt-amp)*.45}else amp+=(0-amp)*.35;
const off=amp*ih*s*.03,sy=my*ih;
g.drawImage(avImg,0,0,iw,ih,dx,dy,iw*s,ih*s);
if(off>.8){
g.fillStyle='rgba(30,5,10,.8)';g.beginPath();g.ellipse(dx+mx*iw*s,dy+sy*s+off*.5,iw*s*.06,off*.55,0,0,6.283);g.fill();
g.drawImage(avImg,0,sy,iw,ih-sy,dx,dy+sy*s+off,iw*s,(ih-sy)*s)}}
/* ---------- collegamenti con Jarvis ---------- */
const ss0=setStato;
setStato=function(s){ss0(s);const m={listen:'Ti ascolto…',think:'Sto pensando…',speak:'',idle:''};E('vlab').textContent=m[s]||'';vc.classList.remove('listen','think','speak');if(s&&s!=='idle')vc.classList.add(s)};
const asc0=ascolta;
ascolta=async function(){
if(!vcOn||!avviata)return asc0();
let vuoti=0;
while(call&&vcOn){
if(muto){await sl(400);continue}
const t=await asc0();
if(t)return t;
if(++vuoti>=8){E('vsub').textContent='Videochiamata terminata per inattività.';return ''}
await sl(250)}
return ''};
const inv0=invia;
invia=async function(t,i,f){if(vcOn)E('vsub').textContent='🗣 '+t;const a=await inv0(t,i,f);if(vcOn)E('vsub').textContent=a;return a};
const sp0=speechSynthesis.speak.bind(speechSynthesis);
speechSynthesis.speak=function(u){u.addEventListener('start',()=>{audioOn=true});u.addEventListener('end',()=>{audioOn=false});u.addEventListener('error',()=>{audioOn=false});sp0(u)};
const st0=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...a){audioOn=true;this.addEventListener('ended',()=>{audioOn=false});return st0.apply(this,a)};
})();
