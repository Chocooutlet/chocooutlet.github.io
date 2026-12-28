/* Partes comuns dos jogos Choco Outlet: som, cartões com a vaca e festa de fim de fase */
const $=i=>document.getElementById(i);
let ac,saida,mudo=false,festaN=0;
document.body.insertAdjacentHTML('beforeend',`<canvas id="fogos" hidden></canvas><div id="veu" hidden><div id="carta" role="dialog" aria-modal="true" aria-labelledby="tit"><div id="capa"><img class="lg" src="logo.png?v=04bf1a66" alt="Choco Outlet"><img id="heroi" src="vaca.webp?v=04bf1a66" alt="Vaca de óculos escuros acenando"></div><div id="fig"></div><h2 id="tit"></h2><p id="txt"></p><p id="extra" hidden></p><div id="botoes"></div></div></div>`);
function acorda(){const A=window.AudioContext||window.webkitAudioContext;if(A&&!ac)ac=new A();ac?.resume()}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function nota(m,d=.15,at=0,tipo='triangle',v=.2,ate){if(!ac||mudo)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at,hz=x=>440*2**((x-69)/12);
  o.type=tipo;o.frequency.setValueAtTime(hz(m),t);if(ate)o.frequency.exponentialRampToValueAtTime(hz(ate),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d)}
function chiado(at,d,freq,v,tipo='bandpass'){if(!ac||mudo)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;s.buffer=b;f.type=tipo;f.frequency.value=freq;g.gain.value=v;s.connect(f);f.connect(g);g.connect(saida||ac.destination);s.start(t)}
function palmas(d=4.5){for(let t=0;t<d;t+=.018)chiado(t+Math.random()*.03,.035,900+Math.random()*1500,(.12+Math.random()*.2)*Math.min(1,t*3+.2,(d-t)*1.2))}
function foguete(at){if(!ac||mudo)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(2300,t+.6);
  a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.07,t+.3);a.gain.linearRampToValueAtTime(.001,t+.62);o.connect(a);a.connect(saida);o.start(t);o.stop(t+.65);
  chiado(at+.65,.7,240,1.1,'lowpass');for(let i=0;i<9;i++)chiado(at+.8+Math.random()*.6,.03,3500,.18)}
function festa(){
  const n=++festaN,tela=$('fogos'),x=tela.getContext('2d'),W=tela.width=innerWidth,A=tela.height=innerHeight,cores=['#fff','#ffc531','#ff6a5c','#7fe0ff','#b6f36a'];
  if(ac&&!mudo){saida=ac.createGain();saida.connect(ac.destination)}
  palmas();const tiros=[0,.7,1.3,2,2.7,3.4];tiros.forEach(foguete);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  tela.hidden=false;let ps=[],t0=0,ant=0;const f=tiros.map((t,i)=>({t,x:W*(i%2?.62+Math.random()*.3:.08+Math.random()*.3),y:A*(.08+Math.random()*.22),c:cores[i%5]}));
  requestAnimationFrame(function q(ms){
    if(n!==festaN)return;t0||=ms;const t=(ms-t0)/1000,dt=Math.min(.05,(ms-(ant||ms))/1000);ant=ms;x.clearRect(0,0,W,A);x.globalAlpha=1;
    for(const k of f){const u=(t-k.t)/.65;if(u>0&&u<1){const y=A+(k.y-A)*(1-(1-u)**2);x.strokeStyle=k.c;x.lineWidth=4;x.beginPath();x.moveTo(k.x,y+26);x.lineTo(k.x,y);x.stroke()}
      else if(u>=1&&!k.ok){k.ok=1;for(let i=0;i<54;i++){const a=i/54*6.283,v=(i%3+1.4)*62;ps.push({x:k.x,y:k.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:1.5,c:i%3?k.c:'#fff'})}}}
    for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy=p.vy*.985+70*dt;p.v-=dt;x.globalAlpha=Math.max(0,Math.min(1,p.v));x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,3.4,0,7);x.fill()}
    ps=ps.filter(p=>p.v>0);if(t<5.6)requestAnimationFrame(q);else tela.hidden=true});
}
function fimFesta(){festaN++;$('fogos').hidden=true;if(saida){saida.disconnect();saida=null}}
const ESTRELA='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="m32 5 8.500 17.500L59 25 45 38.500 48.500 57 32 48 15.500 57 19 38.500 5 25l18.500-2.500z" fill="#ffc531" stroke="#d98a00" stroke-width="5" stroke-linejoin="round"/><path d="M26 28v4M38 28v4M26 38q6 5 12 0" fill="none" stroke="#4a1d12" stroke-width="3.500" stroke-linecap="round"/></svg>';
const estrelas=e=>[1,2,3].map(i=>`<span style="display:flex;${i>e?'filter:grayscale(1);opacity:.3':''}">${ESTRELA}</span>`).join('');
/* derrota: segura a tela uns segundos com o recado e só depois traz os botões;
   PORCENTAGEM=true mostra bem grande quanto da fase foi feito (desligada por enquanto) */
const PAUSA=3000,PORCENTAGEM=false;
function derrota(feito,repetir){
  const p=Math.max(0,Math.min(99,Math.floor(feito*100+1e-6)))||0,bs=$('botoes'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(PORCENTAGEM){$('fig').innerHTML=`<div id="feito" role="img" aria-label="Você concluiu ${p}% da fase ${fase}"><b>${calmo?p:0}%</b><span>da fase ${fase} concluída</span><i><u style="width:${p}%"></u></i></div>`;
  const num=$('feito').firstChild,t0=performance.now();if(!calmo)requestAnimationFrame(function sobe(){if(!num.isConnected)return;const u=Math.min(1,(performance.now()-t0)/900);num.textContent=Math.round(p*(1-(1-u)**3))+'%';if(u<1)requestAnimationFrame(sobe)})}
  const cria=(txt,fn,c)=>{const b=document.createElement('button');b.textContent=txt;b.className=c;b.onclick=()=>{acorda();nota(76);fn()};return b},r=cria('Repetir',repetir,'');
  /* "Sair" volta para a tela de jogos; fora dela não há para onde voltar */
  bs.replaceChildren(r,...(window.name==='jogoutlet'?[cria('Sair',()=>parent.postMessage('sair-do-jogo','*'),'b2')]:[]));
  bs.className='espera';setTimeout(()=>{if(!r.isConnected)return;bs.className='chega';r.focus({preventScroll:true})},PAUSA);
}
/* fig: html ou elemento; bots: [[texto, função], ...]; feito: parte da fase concluída (0 a 1), só na derrota */
function carta({fig='',tit,txt,extra='',bots,alegre=false,feito}){
  if(!ensina||/^Fase \d/.test(tit))ensina={fig,txt,extra};
  $('heroi').className=$('capa').className=alegre?'festa':'';
  typeof fig==='string'?$('fig').innerHTML=fig:$('fig').replaceChildren(fig);
  $('tit').textContent=tit;$('txt').textContent=txt;$('extra').textContent=extra;$('extra').hidden=!extra;
  $('botoes').replaceChildren(...bots.map(([t,fn],i)=>{const b=document.createElement('button');b.textContent=t;if(i)b.className='b2';b.onclick=()=>{acorda();fimFesta();$('veu').hidden=true;nota(76);fn()};return b}));
  $('botoes').className='';$('veu').hidden=false;
  if(feito===undefined)$('botoes').firstChild.focus({preventScroll:true});else derrota(feito,()=>{$('veu').hidden=true;bots[0][1]()});
}
/* botão "O que fazer?": pausa o jogo e mostra de novo o recado da fase */
let ensina=null;
$('som').insertAdjacentHTML('beforebegin','<button id="ajuda">O que fazer?</button>');
function ajuda(){if(!ensina||!$('veu').hidden)return;acorda();const jogava=on;on=false;carta({...ensina,tit:'O que fazer?',bots:[['Continuar',()=>{if(jogava)on=true}]]})}
/* abre já no toque: assim funciona mesmo com outro dedo no comando ou se o dedo escorregar um pouco */
$('ajuda').onpointerdown=e=>{e.preventDefault();e.stopPropagation();ajuda()};$('ajuda').onclick=()=>{$('ajuda').blur();ajuda()};
$('som').addEventListener('pointerup',e=>{if(!e.isPrimary)$('som').click()});
