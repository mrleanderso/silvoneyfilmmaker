const $=s=>document.querySelector(s),room=$('.room'),cam=$('#camera'),movie=$('dialog'),vid=$('video'),score=$('#score'),sound=$('#sound'),names=['O primeiro olhar','O primeiro colo','O abraço da família'];let quiet=false,drag=null,reading=false;
function render(){const v=Number(cam.value)/100;[...room.children].forEach((pane,i)=>{const a=(i-v)*.84,x=Math.sin(a)*room.clientWidth*.55,z=(Math.cos(a)-1)*390;pane.style.transform='translateX(-50%) translate3d('+x+'px,0,'+z+'px) rotateY('+(-a*35)+'deg)';pane.style.zIndex=Math.round(100+z);pane.style.filter='brightness('+(1-Math.min(.55,Math.abs(i-v)*.34))+')'});$('#caption').value=names[Math.round(v)];cam.setAttribute('aria-valuetext',names[Math.round(v)])}
cam.oninput=render;addEventListener('resize',render);render();room.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,start:+cam.value};room.setPointerCapture(e.pointerId)};room.onpointermove=e=>{if(drag){cam.value=drag.start+(drag.x-e.clientX)/room.clientWidth*210;render()}};room.onlostpointercapture=()=>drag=null;
$('#cut').oninput=e=>$('.split').style.setProperty('--cut',e.target.value+'%');
score.volume=.3;function start(){if(!quiet&&!movie.open&&!document.hidden&&!reading)score.play().catch(()=>{})}score.onplaying=()=>sound.textContent='Silenciar trilha';score.onpause=()=>sound.textContent=quiet?'Trilha desligada':'Ativar trilha';sound.onclick=()=>{quiet=!score.paused;if(quiet)score.pause();else start()};document.addEventListener('pointerup',e=>{if(![sound,$('#watch'),$('#speak')].includes(e.target))start()});$('#watch').onclick=()=>{window.speechSynthesis?.cancel();movie.showModal();score.pause();vid.muted=quiet;vid.currentTime=0;vid.play().catch(()=>{})};movie.onclose=()=>{vid.pause();start()};document.addEventListener('visibilitychange',()=>{if(document.hidden){score.pause();vid.pause();window.speechSynthesis?.cancel()}});
if('speechSynthesis' in window){const btn=$('#speak');btn.hidden=false;btn.onclick=()=>{if(reading){speechSynthesis.cancel();reading=false;btn.textContent='Ouvir leitura';start();return}const speech=new SpeechSynthesisUtterance($('#words').textContent);speech.lang='pt-BR';speech.rate=.9;reading=true;score.pause();btn.textContent='Parar leitura';speech.onend=speech.onerror=()=>{reading=false;btn.textContent='Ouvir leitura';start()};speechSynthesis.speak(speech)}}
const motion=matchMedia('(prefers-reduced-motion:reduce)'),canvas=$('#atmos'),ctx=canvas.getContext('2d');
let px=0,py=0,phase=0,pending=0;const root=document.documentElement;
function draw(){
 pending=0;if(!ctx)return;
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#141322';ctx.fillRect(0,0,w,h);
 const depth=motion.matches?0:scrollY/h, t=depth*.4+phase;
 for(const [ax,ay,color] of [[.84,.2,'#604258'],[.93,.84,'#255251'],[.12,.9,'#694640']]){
   const x=w*(ax+px*.032),y=h*(ay+py*.04);const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(w*.63,h*.64));g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 // Thin contour lines follow a twisted surface; the viewpoint shifts with the visitor.
 for(let i=0;i<72;i++){
   const v=i/71;ctx.beginPath();
   for(let j=0;j<=54;j++){const u=j/54;
     const x=(u*1.3-.15)*w;
     const bend=Math.sin(u*5.7+t+px*.45);
     const y=h*(.62+.22*bend+.09*Math.sin(u*10-t)+(v-.5)*(.14+.22*Math.cos(u*5+t))+py*.035);
     if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   ctx.strokeStyle=i<35?'rgba(237,181,143,.18)':'rgba(145,213,207,.16)';ctx.lineWidth=.75;ctx.stroke();
 }
}
function invalidate(){if(!pending)pending=requestAnimationFrame(draw)}
function aim(e){if(motion.matches)return;px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;root.style.setProperty('--x',px.toFixed(3));root.style.setProperty('--y',py.toFixed(3));invalidate()}
document.addEventListener('pointermove',aim,{passive:true});document.addEventListener('pointerdown',aim,{passive:true});addEventListener('scroll',invalidate,{passive:true});addEventListener('resize',invalidate);motion.addEventListener('change',invalidate);draw();
const frames=[['assets/encontro.webp','O primeiro colo'],['assets/claro-beijo.webp','O primeiro beijo'],['assets/ensaios/foto-51.webp','A família reunida']];let frame=0,origin=null;
function change(dir){frame=(frame+dir+frames.length)%frames.length;const image=$('.aperture img');image.src=frames[frame][0];image.alt=frames[frame][1];$('#legend').value=frames[frame][1];if(!motion.matches){image.animate([{opacity:.35,transform:'translateZ(-45px) rotateY('+dir*9+'deg)'},{opacity:1,transform:'translateZ(0)'}],{duration:360,easing:'ease-out'});phase+=dir*.14;invalidate()}}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);const portal=$('.aperture');portal.onpointerdown=e=>{origin=e.clientX;portal.setPointerCapture(e.pointerId)};portal.onpointerup=e=>{if(origin!==null&&Math.abs(e.clientX-origin)>32)change(e.clientX<origin?1:-1);origin=null};portal.onpointercancel=()=>origin=null;portal.ondragstart=()=>false;

start()
