/* Dois Olhares — a single camera, five installations. No visitor data is sent by this module.
   Three.js is loaded only near the exhibit; the DOM fallback remains functional. */
const $=s=>document.querySelector(s);
const shell=$('#journey-shell'),track=$('#journey-track'),view=$('#journey-viewport'),host=$('#journey-canvas'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[
 {k:'01 — A CHEGADA',title:'Antes do primeiro abraço.',copy:'Existe um instante em que a espera termina e uma nova história começa.',photo:'assets/ensaios/foto-32.webp'},
 {k:'02 — DOIS OLHARES',title:'Você também faz parte da história.',copy:'O rosto de quem chegou. O olhar de quem esperou. Dois lados do mesmo encontro.',photo:'assets/ensaios/foto-35.webp'},
 {k:'03 — O ÁLBUM',title:'Cada página, uma descoberta.',copy:'Vire as páginas deste álbum digital para conhecer outros registros do nascimento.',photo:'assets/ensaios/foto-05.webp'},
 {k:'04 — O TEMPO',title:'Daqui a muitos anos.',copy:'Imagine rever essas imagens com seu filho. O tempo passa, mas o início da história permanece.',photo:'assets/ensaios/foto-51.webp'},
 {k:'05 — A CARTA',title:'Uma memória para entregar no futuro.',copy:'Abra a carta e imagine o que você gostaria que seu filho soubesse sobre aquele dia.',photo:'assets/claro-beijo.webp'}
];
const album=[
 {photo:'assets/ensaios/foto-05.webp',caption:'01 · Um instante a três.'},
 {photo:'assets/ensaios/foto-06.webp',caption:'02 · O primeiro abraço.'},
 {photo:'assets/ensaios/foto-30.webp',caption:'03 · Carinho na maternidade.'},
 {photo:'assets/ensaios/foto-31.webp',caption:'04 · O primeiro beijo.'}
];
let current=0,page=0,letterOpen=false,manualStill=false,visible=false,engine=null,loading=false,failed=false,raf=0,scrollRAF=0,pointer={x:0,y:0},gesture=null,scrollProgress=0,manualUntil=0;
const still=()=>manualStill||motion.matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const nav=[...document.querySelectorAll('[data-journey]')],object=$('#journey-object'),note=$('#journey-object-note'),cta=$('#journey-cta');
function refreshObject(){
 object.hidden=current!==2&&current!==4;cta.hidden=current!==4||!letterOpen;note.textContent='';
 if(current===2){object.textContent=page===album.length-1?'Voltar à primeira página ↗':'Virar a página ↗';note.textContent=album[page].caption+' / '+album[(page+1)%album.length].caption;$('#journey-fallback-photo').src=album[page].photo;$('#journey-fallback-secondary').src=album[(page+1)%album.length].photo}
 if(current===4){object.textContent=letterOpen?'Fechar carta':'Abrir a carta ↗';note.textContent=letterOpen?'Você talvez não se lembre desse dia. Mas poderá ver o quanto já era amado.':'';object.setAttribute('aria-expanded',String(letterOpen));shell.classList.toggle('letter-open',letterOpen)}
 else{object.removeAttribute('aria-expanded');shell.classList.remove('letter-open')}
}
function setScene(index,announce=false){
 const i=clamp(Math.round(index),0,4);if(i===current&&shell.dataset.initialized)return;current=i;shell.dataset.initialized='true';shell.dataset.scene=String(i);
 const entry=scenes[i];$('#journey-fallback-secondary').src=i===1?'assets/retrato.webp':i===2?album[(page+1)%album.length].photo:'assets/encontro.webp';$('#journey-kicker').textContent=entry.k;$('#journey-scene-title').textContent=entry.title;$('#journey-scene-copy').textContent=entry.copy;$('#journey-number').textContent='0'+(i+1)+' / 05';$('#journey-fallback-photo').src=entry.photo;
 nav.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));$('#journey-prev').disabled=i===0;$('#journey-next').disabled=i===4;refreshObject();
 if(announce)$('#journey-live').textContent=entry.k+'. '+entry.title;
}
function measureScroll(){const sticky=track.querySelector('.journey-sticky'),style=getComputedStyle(sticky),top=parseFloat(style.top)||0,span=Math.max(0,track.offsetHeight-sticky.offsetHeight);if(style.position!=='sticky'){ $('#journey-hint').textContent='Deslize ou use as setas';return}$('#journey-hint').textContent='Role ou use as setas';
 if(span<5||still())return;const p=clamp((top-track.getBoundingClientRect().top)/span,0,1)*4;
 if(performance.now()<manualUntil)return;scrollProgress=p;setScene(p);
}
function go(i){const target=clamp(i,0,4);scrollProgress=target;setScene(target,true);manualUntil=performance.now()+650;
 const sticky=track.querySelector('.journey-sticky'),top=parseFloat(getComputedStyle(sticky).top)||0,span=Math.max(0,track.offsetHeight-sticky.offsetHeight);
 if(span>5&&!still()&&getComputedStyle(sticky).position==='sticky')window.scrollTo({top:window.scrollY+track.getBoundingClientRect().top-top+span*target/4,behavior:'auto'});
 invalidate();
}
function invalidate(){if(!raf&&visible&&!document.hidden&&engine)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;if(!engine||!visible||document.hidden)return;try{const moving=engine.draw(scrollProgress,current,page,letterOpen,pointer,still(),now);if(moving)invalidate()}catch{fallback()}}
function scheduleScroll(){if(!scrollRAF)scrollRAF=requestAnimationFrame(()=>{scrollRAF=0;measureScroll();invalidate()})}
nav.forEach(b=>b.onclick=()=>go(+b.dataset.journey));$('#journey-prev').onclick=()=>go(current-1);$('#journey-next').onclick=()=>go(current+1);
object.onclick=()=>{if(current===2){page=(page+1)%album.length;refreshObject();invalidate()}else if(current===4){letterOpen=!letterOpen;refreshObject();invalidate()}};
view.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?4:current+(e.key==='ArrowLeft'?-1:1))}else if(e.key==='Enter'&&(current===2||current===4)){e.preventDefault();object.click()}});
view.addEventListener('pointermove',e=>{if(still()||e.pointerType==='touch')return;const r=view.getBoundingClientRect();pointer.x=clamp((e.clientX-r.left)/r.width*2-1,-1,1);pointer.y=clamp((e.clientY-r.top)/r.height*2-1,-1,1);shell.style.setProperty('--jx',pointer.x.toFixed(3));shell.style.setProperty('--jy',pointer.y.toFixed(3));invalidate()});
view.addEventListener('pointerleave',()=>{pointer={x:0,y:0};shell.style.setProperty('--jx','0');shell.style.setProperty('--jy','0');invalidate()});
view.addEventListener('pointerdown',e=>{if(e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};try{view.setPointerCapture(e.pointerId)}catch{}});
view.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))go(current+(dx<0?1:-1));else if(Math.abs(dx)<8&&Math.abs(dy)<8&&engine&&shell.dataset.engine==='webgl'){const hit=engine.pick(e.clientX,e.clientY);if(hit==='album'&&current===2||hit==='letter'&&current===4)object.click()}else if(Math.abs(dx)<8&&Math.abs(dy)<8&&(current===2||current===4))object.click()});
view.addEventListener('pointercancel',()=>gesture=null);view.addEventListener('lostpointercapture',()=>gesture=null);
function updateMotion(){shell.classList.toggle('is-still',still());track.classList.toggle('is-still',still());$('#journey-motion').setAttribute('aria-pressed',String(still()));$('#journey-motion').textContent=still()?'Ativar movimento':'Reduzir movimento';if(still()){scrollProgress=current;pointer={x:0,y:0};shell.style.setProperty('--jx','0');shell.style.setProperty('--jy','0')}else if(visible)loadEngine();invalidate()}
$('#journey-motion').onclick=()=>{if(motion.matches)return;manualStill=!manualStill;updateMotion();if(!still())go(current)};$('#journey-motion').disabled=motion.matches;motion.addEventListener('change',()=>{$('#journey-motion').disabled=motion.matches});motion.addEventListener('change',updateMotion);
window.addEventListener('scroll',scheduleScroll,{passive:true});window.addEventListener('resize',()=>{engine?.resize();scheduleScroll()});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else invalidate()});
function fallback(){failed=true;shell.dataset.engine='fallback';$('#journey-engine').textContent='Modo leve';engine?.dispose();engine=null}
async function loadEngine(){
 if(loading||failed||engine||still())return;loading=true;
 try{
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
  engine=buildWorld(T);engine.resize();invalidate();
 }catch(e){fallback()}finally{loading=false}
}
if('IntersectionObserver'in window){
 const near=new IntersectionObserver(es=>{if(es[0].isIntersecting){loadEngine();near.disconnect()}},{rootMargin:'350px'});near.observe(view);
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){measureScroll();invalidate()}else{cancelAnimationFrame(raf);raf=0}},{threshold:.02});io.observe(view);
}else{visible=true;loadEngine()}
setScene(0);updateMotion();scheduleScroll();

function buildWorld(T){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<800?1.25:1.65));renderer.setClearColor(0x101010);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x101010);scene.fog=new T.Fog(0x101010,15,43);
 const camera=new T.PerspectiveCamera(43,1,.1,110),ray=new T.Raycaster(),mouse=new T.Vector2();
 const spacing=16,groups=[],architecture=[],textures=new Map(),loader=new T.TextureLoader(),targets=[],materials=new Set(),geometries=new Set();let dead=false,travel=scrollProgress,eyeX=0,eyeY=0,flip=0,flap=0,displayPage=0,lastFrame=0,ready=false,loaded=0,textureErrors=0;
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.82,metalness:.08,...extra});materials.add(m);return m};
 const black=mat(0x151515),wall=mat(0x272727),paper=mat(0xe4e4e4),edge=mat(0x9a9a9a,{metalness:.55,roughness:.38}),floor=mat(0x1c1c1c,{roughness:.76});
 const lightMat=new T.MeshBasicMaterial({color:0xe4e4e4});materials.add(lightMat);
 function mesh(parent,geometry,material,x=0,y=0,z=0){geometries.add(geometry);const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
 function box(parent,w,h,d,material,x=0,y=0,z=0){return mesh(parent,new T.BoxGeometry(w,h,d),material,x,y,z)}
 function plane(parent,w,h,material,x=0,y=0,z=0){return mesh(parent,new T.PlaneGeometry(w,h),material,x,y,z)}
 function texture(path){if(textures.has(path))return textures.get(path);const rec={map:null,aspect:1,listeners:[],failed:false};textures.set(path,rec);
 loader.load(path,tex=>{if(dead){tex.dispose();return}tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());rec.map=tex;loaded++;rec.aspect=tex.image.width/tex.image.height;rec.listeners.forEach(fn=>fn(rec));invalidate()},undefined,()=>{rec.failed=true;textureErrors++;invalidate()});return rec}
 function fitPhoto(parent,path,w,h,x=0,y=0,z=.045){
  const m=new T.MeshBasicMaterial({color:0x404040,toneMapped:false});materials.add(m);const p=plane(parent,1,1,m,x,y,z);p.userData.bounds=[w,h];
  function set(src){const r=texture(src);p.userData.src=src;const apply=entry=>{if(dead||p.userData.src!==src)return;const a=entry.aspect;const fw=Math.min(w,h*a),fh=fw/a;p.scale.set(fw,fh,1);m.map=entry.map;m.color.set(0xffffff);m.needsUpdate=true;invalidate()};if(r.map)apply(r);else{m.map=null;m.color.set(0x353535);p.scale.set(w,h,1);m.needsUpdate=true;r.listeners.push(apply)}}set(path);return{p,set}
 }
 function frame(parent,path,w,h,x,y,z,rotation=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);box(g,w+.16,h+.16,.13,edge);box(g,w,h,.11,black,0,0,.02);const image=fitPhoto(g,path,w-.14,h-.14,0,0,.086);return {g,image}}
 function portal(parent,z,w=9,h=5.8){box(parent,.055,h,.08,lightMat,-w/2,h/2,z);box(parent,.055,h,.08,lightMat,w/2,h/2,z);box(parent,w,.055,.08,lightMat,0,h,z)}
 for(let i=0;i<5;i++){const room=new T.Group(),g=new T.Group();room.position.z=-i*spacing;g.position.z=-i*spacing;scene.add(room,g);architecture.push(room);groups.push(g);const finish=mat([0x191919,0x454545,0x303030,0x161616,0x333333][i]);box(room,12,.18,spacing,floor,0,-.09,-2);box(room,.16,6,spacing,finish,-6,3,-2);box(room,.16,6,spacing,finish,6,3,-2);portal(room,-7.5,10,5.8);const lamp=new T.PointLight(0xffffff,[18,28,24,16,26][i],19,2);lamp.position.set(0,5.4,3);room.add(lamp);if(i===0){for(let k=0;k<3;k++)box(room,8,.04,.08,lightMat,0,5.5,3-k*2.1)}if(i===1){for(const x of [-2.2,2.2])box(room,1.8,.04,.13,lightMat,x,5.4,1.5)}if(i===2){box(room,6,.04,.1,lightMat,0,5.4,1.5);box(room,7,.06,4,finish,0,.03,0)}if(i===3){for(let k=0;k<4;k++)portal(room,3-k*2.1,9-k*.6,5.7-k*.4)}if(i===4){box(room,4,.04,.13,lightMat,0,5.4,1.3);box(room,6.8,.07,4,finish,0,.03,0)}}
 scene.add(new T.AmbientLight(0xffffff,.8));const fill=new T.DirectionalLight(0xffffff,1.4);fill.position.set(1,7,6);scene.add(fill);
 // 1. Suspended film strip: the sequence is visible without cropping the source.
 const first=groups[0];box(first,8.8,3.6,.14,black,0,2.8,0);for(let i=0;i<3;i++){const x=(i-1)*2.85;frame(first,['assets/ensaios/foto-32.webp','assets/encontro.webp','assets/claro-beijo.webp'][i],2.65,2.85,x,2.8,.12);for(let j=0;j<5;j++){const px=x-1.05+j*.52;box(first,.16,.10,.04,edge,px,4.48,.1);box(first,.16,.10,.04,edge,px,1.12,.1)}}box(first,.04,4.2,.04,edge,-4,4.5,0);box(first,.04,4.2,.04,edge,4,4.5,0);
 // 2. Paired prints, placed as a diptych instead of overlaying and clipping photographs.
 frame(groups[1],'assets/retrato.webp',3.55,3.85,-1.95,2.8,0,.13);frame(groups[1],'assets/ensaios/foto-35.webp',3.55,3.85,1.95,2.8,0,-.13);
 // 3. A physical album: hinged front page, two image surfaces, stacked paper and pedestal.
 const ag=new T.Group();groups[2].add(ag);ag.position.set(0,2.25,.15);ag.rotation.x=-.11;box(groups[2],5.4,1.1,2.5,black,0,.55,0);
 box(ag,6.8,3.8,.22,black);for(let i=0;i<5;i++)box(ag,6.5,3.55,.035,paper,0,0,.14+i*.04);
 album.forEach(entry=>texture(entry.photo));const left=fitPhoto(ag,album[0].photo,2.9,3.12,-1.59,0,.37),right=fitPhoto(ag,album[1].photo,2.9,3.12,1.59,0,.37);box(ag,.07,3.56,.09,edge,0,0,.35);
 const hinge=new T.Group();hinge.position.set(0,0,.40);ag.add(hinge);const turning=box(hinge,3.18,3.52,.025,paper,1.59,0,0);const turnPhoto=fitPhoto(hinge,album[1].photo,2.9,3.12,1.59,0,.025);hinge.visible=false;
 targets.push({kind:'album',mesh:ag});
 // 4. Portal of time: three spatial thresholds and a framed memory beyond.
 const time=groups[3];frame(time,'assets/ensaios/foto-51.webp',3.6,3.25,0,2.5,-3.4);frame(time,'assets/ensaios/foto-13.webp',2.2,2.8,-3.7,2.5,-.4,.28);frame(time,'assets/ensaios/foto-30.webp',2.2,2.8,3.7,2.5,-.4,-.28);
 // 5. An envelope with a real articulated flap and a sliding letter.
 const eg=new T.Group();eg.position.set(0,2.55,0);groups[4].add(eg);box(groups[4],4.8,1.05,2.3,black,0,.525,0);
 box(eg,5.6,3.2,.19,paper);const card=new T.Group();card.position.set(0,0,.14);eg.add(card);box(card,4.7,2.8,.035,mat(0xf1f1f1));fitPhoto(card,'assets/claro-beijo.webp',3.9,2.25,0,0,.04);
 const front=box(eg,5.6,1.72,.09,paper,0,-.72,.25);const fold=new T.Group();fold.position.set(0,1.6,.31);eg.add(fold);
 const shape=new T.Shape();shape.moveTo(-2.8,0);shape.lineTo(2.8,0);shape.lineTo(0,-2.05);shape.closePath();const flapMat=mat(0xd5d5d5,{side:T.DoubleSide});mesh(fold,new T.ShapeGeometry(shape),flapMat);box(eg,.33,.33,.12,edge,0,-.45,.32);targets.push({kind:'letter',mesh:eg});
 function resize(){if(dead)return;const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=Math.max(43,Math.min(82,2*Math.atan(5.2/(10.7*Math.max(.45,camera.aspect)))*180/Math.PI));camera.updateProjectionMatrix();invalidate()}
 function draw(progress,active,nextPage,open,p,reduce,now){
  if(dead)return false;const dt=lastFrame?Math.min(50,now-lastFrame):16;lastFrame=now;const ease=reduce?1:1-Math.exp(-dt/135);travel+=(progress-travel)*ease;eyeX+=(p.x-eyeX)*ease;eyeY+=(p.y-eyeY)*ease;
  const mobile=camera.aspect<1.15,dist=10.7,z=-travel*spacing;camera.position.set(eyeX*(mobile?.16:.38),2.8-eyeY*.15,z+dist);camera.lookAt(eyeX*.12,2.65,z-.4);const nearest=clamp(Math.floor(travel+.39),0,4);for(let i=0;i<groups.length;i++){groups[i].visible=i>=nearest&&i<=nearest+1;architecture[i].visible=Math.abs(i-travel)<2.1}const transition=Math.abs(travel-Math.round(travel));shell.style.setProperty('--journey-transition',String(reduce?0:Math.min(.38,transition*.62)));
  if(nextPage!==displayPage&&flip===0){flip=.001;turnPhoto.set(album[(displayPage+1)%album.length].photo)}
  if(flip>0){flip=reduce?1:Math.min(1,flip+dt/480);hinge.visible=flip<1;hinge.rotation.y=-Math.PI*flip;if(flip===1){displayPage=nextPage;left.set(album[displayPage].photo);right.set(album[(displayPage+1)%album.length].photo);flip=0;hinge.visible=false}}
  const goal=open?1:0;flap+=(goal-flap)*ease;fold.rotation.x=-Math.PI*.94*flap;card.position.y=flap*1.35;card.position.z=.14+flap*.25;
  renderer.render(scene,camera);if(!ready&&loaded===textures.size&&loaded>0){ready=true;shell.dataset.engine='webgl';$('#journey-engine').textContent='Experiência imersiva'}if(!ready&&textureErrors>0){queueMicrotask(fallback);return false}
  return Math.abs(progress-travel)>.002||Math.abs(p.x-eyeX)+Math.abs(p.y-eyeY)>.006||flip>0||Math.abs(goal-flap)>.004;
 }
 function pick(x,y){const r=view.getBoundingClientRect();mouse.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);for(const t of targets){if(t.mesh.parent.visible&&ray.intersectObject(t.mesh,true).length)return t.kind}return ''}
 function dispose(){if(dead)return;dead=true;textures.forEach(r=>r.map?.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();renderer.domElement.remove()}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 return {resize,draw,pick,dispose};
}
