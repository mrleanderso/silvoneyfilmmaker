/* Dois Olhares — O primeiro dia. Para sempre.
   A memory travels with the visitor across the five scenes. No data is stored or transmitted. */
const $=s=>document.querySelector(s),shell=$('#journey-shell'),view=$('#journey-viewport'),host=$('#journey-canvas'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const memories=[
 {photo:'assets/ensaios/foto-05.webp',name:'O encontro',message:'Antes mesmo de conhecer seu rosto, já havia tanto amor esperando por você.'},
 {photo:'assets/ensaios/foto-06.webp',name:'O abraço',message:'No dia em que você chegou, coube um mundo inteiro dentro de um abraço.'},
 {photo:'assets/ensaios/foto-31.webp',name:'O beijo',message:'Você talvez não se lembre desse dia. Mas poderá ver o quanto já era amado.'}
];
const scenes=[
 ['01 — A REVELAÇÃO','Antes do primeiro abraço.','Há uma história começando. Toque para revelar uma fotografia real de nascimento.'],
 ['02 — DOIS OLHARES','Quem estava olhando para você?','Conheça dois lados do mesmo encontro. Veja o rosto de quem chegou e o olhar de quem esperou.'],
 ['03 — UMA LEMBRANÇA','O que você guardaria?','Escolha um instante do acervo. Essa mesma fotografia vai acompanhar você até o final.'],
 ['04 — O TEMPO','Imagine daqui a 18 anos.','A fotografia não muda. Quem a recebe, sim. Avance no tempo e imagine a sua família revivendo aquele dia.'],
 ['05 — A CARTA','Para quando você crescer.','Uma carta imaginada, com a lembrança que você escolheu. Abra o envelope e descubra o que esse registro poderia significar.']
];
const years=['00','05','10','18'],yearNotes=['Hoje · O começo de tudo.','5 anos · A primeira curiosidade sobre a própria história.','10 anos · Novas perguntas sobre quem estava ali.','18 anos · A oportunidade de ver o dia que não se lembra.'];
const nav=[...document.querySelectorAll('[data-journey]')],memoryButtons=[...document.querySelectorAll('[data-memory]')],ageButtons=[...document.querySelectorAll('[data-age]')];
const hotspot=$('#journey-hotspot'),object=$('#journey-object'),note=$('#journey-object-note'),cta=$('#journey-cta');
let state={scene:0,revealed:false,look:0,memory:0,saved:false,age:0,letter:false},manualStill=false,visible=false,engine=null,loading=false,failed=false,raf=0,pointer={x:0,y:0},gesture=null;
const still=()=>manualStill||motion.matches,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function selection(){return memories[state.memory]}
function setImage(el,path){if(el.getAttribute('src')!==path)el.setAttribute('src',path)}
function sync(announce=false){
 const s=state.scene,entry=scenes[s],m=selection();shell.dataset.scene=String(s);shell.dataset.revealed=String(state.revealed);shell.dataset.look=String(state.look);shell.dataset.age=String(state.age);shell.dataset.letter=String(state.letter);
 $('#journey-kicker').textContent=entry[0];$('#journey-scene-title').textContent=entry[1];$('#journey-scene-copy').textContent=entry[2];$('#journey-number').textContent='0'+(s+1)+' / 05';
 $('#journey-choices').hidden=s!==2;$('#journey-years').hidden=s!==3;$('#journey-message').hidden=s!==4||!state.letter;$('#journey-age').textContent=years[state.age];$('#journey-age').hidden=s!==3;
 $('#journey-saved').hidden=!state.saved||s<3;$('#journey-saved-label').textContent='Sua escolha: '+m.name;
 memoryButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.memory)));ageButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.age)));
 nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)));$('#journey-prev').disabled=s===0;$('#journey-next').disabled=s===4;
 object.hidden=s!==1&&s!==4;cta.hidden=s!==4||!state.letter;object.removeAttribute('aria-expanded');hotspot.removeAttribute('aria-expanded');
 const front=s===0?'assets/ensaios/foto-32.webp':s===1?(state.look?'assets/ensaios/foto-35.webp':'assets/retrato.webp'):m.photo;
 const back=s===1?(state.look?'assets/retrato.webp':'assets/ensaios/foto-35.webp'):m.photo;
 setImage($('#journey-fallback-photo'),front);setImage($('#journey-fallback-secondary'),back);
 let action='',label='',detail='';
 if(s===0){action=state.revealed?'Conhecer os dois olhares':'Revelar a memória';label=state.revealed?'O NASCIMENTO · FOTOGRAFIA REAL':'UM INSTANTE À ESPERA DE SER REVELADO';detail=state.revealed?'Um dia, essa imagem poderá responder à pergunta de uma vida inteira.':'';hotspot.setAttribute('aria-expanded',String(state.revealed))}
 if(s===1){action=state.look?'Escolher uma lembrança':'Ver o olhar dos pais';object.textContent=state.look?'Voltar ao olhar do bebê':'Ver o olhar dos pais';label=state.look?'O OLHAR DOS PAIS':'O PRIMEIRO OLHAR';detail=state.look?'Você também merece estar nessa história.':'O rosto de quem acabou de chegar.'}
 if(s===2){action='Guardar esta lembrança';label='A SUA ESCOLHA · '+m.name.toUpperCase();detail='Esta escolha acompanha apenas esta experiência.'}
 if(s===3){action=state.age===3?'Abrir a carta do futuro':'Avançar no tempo';label='A MESMA FOTOGRAFIA · '+(state.age===0?'HOJE':years[state.age]+' ANOS');detail=yearNotes[state.age]}
 if(s===4){action=state.letter?'Quero registrar meu parto':'Abrir a carta';label=state.letter?'PARA SEMPRE · '+m.name.toUpperCase():'UMA CARTA PARA O FUTURO';object.textContent=state.letter?'Fechar carta':'Abrir a carta';object.setAttribute('aria-expanded',String(state.letter));hotspot.setAttribute('aria-expanded',String(state.letter));$('#journey-letter-text').textContent=m.message}
 hotspot.textContent=action+' →';hotspot.setAttribute('aria-label',action);$('#journey-visual-label').textContent=label;note.textContent=detail;
 if(announce)$('#journey-live').textContent=entry[0]+'. '+entry[1]+'. '+detail;
 invalidate();
}
function animateChange(cls){if(still())return;shell.classList.remove(cls);void shell.offsetWidth;shell.classList.add(cls)}
function go(i){const next=clamp(i,0,4);if(next===state.scene)return;state.scene=next;if(next>2)state.saved=true;sync(true);if(!still()){view.classList.remove('scene-reveal');void view.offsetWidth;view.classList.add('scene-reveal');animateChange('scene-enter')}}
function act(){switch(state.scene){case 0:if(!state.revealed){state.revealed=true;sync(true)}else go(1);break;case 1:if(!state.look){state.look=1;sync(true)}else go(2);break;case 2:state.saved=true;go(3);break;case 3:if(state.age<3){state.age++;sync(true)}else go(4);break;case 4:if(!state.letter){state.letter=true;sync(true)}else{const destination=$('#data');destination.scrollIntoView({block:'start',behavior:still()?'auto':'smooth'});destination.querySelector('h2')?.focus({preventScroll:true})}break}}
function alternate(){if(state.scene===1){state.look=1-state.look;sync(true)}else if(state.scene===4){state.letter=!state.letter;sync(true)}}
hotspot.onclick=act;object.onclick=alternate;nav.forEach(b=>b.onclick=()=>go(+b.dataset.journey));$('#journey-prev').onclick=()=>go(state.scene-1);$('#journey-next').onclick=()=>go(state.scene+1);
memoryButtons.forEach(b=>b.onclick=()=>{if(state.memory===+b.dataset.memory)return;state.memory=+b.dataset.memory;state.saved=false;sync(true);animateChange('memory-change')});
ageButtons.forEach(b=>b.onclick=()=>{if(state.age===+b.dataset.age)return;state.age=+b.dataset.age;sync(true);animateChange('memory-change')});
view.addEventListener('keydown',e=>{if(e.target!==view)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?4:state.scene+(e.key==='ArrowLeft'?-1:1))}else if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}});
view.addEventListener('pointermove',e=>{if(still()||e.pointerType==='touch')return;const r=view.getBoundingClientRect();pointer.x=clamp((e.clientX-r.left)/r.width*2-1,-1,1);pointer.y=clamp((e.clientY-r.top)/r.height*2-1,-1,1);shell.style.setProperty('--jx',pointer.x.toFixed(3));shell.style.setProperty('--jy',pointer.y.toFixed(3));invalidate()});
view.addEventListener('pointerleave',()=>{pointer={x:0,y:0};shell.style.setProperty('--jx','0');shell.style.setProperty('--jy','0');invalidate()});
view.addEventListener('pointerdown',e=>{if(e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};try{view.setPointerCapture(e.pointerId)}catch{}});
view.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(state.scene+(dx<0?1:-1));else if(Math.hypot(dx,dy)<9)act()});
view.addEventListener('pointercancel',()=>gesture=null);view.addEventListener('lostpointercapture',()=>gesture=null);
function invalidate(){if(!raf&&visible&&!document.hidden&&engine)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;if(!engine||!visible||document.hidden)return;try{if(engine.draw(state,pointer,still(),now))invalidate()}catch{fallback()}}
function updateMotion(){shell.classList.toggle('is-still',still());$('#journey-motion').setAttribute('aria-pressed',String(still()));$('#journey-motion').textContent=still()?'Ativar movimento':'Reduzir movimento';$('#journey-motion').disabled=motion.matches;if(still()){if(engine){engine.dispose();engine=null;shell.dataset.engine='fallback';$('#journey-engine').textContent='Experiência em modo leve'}pointer={x:0,y:0};shell.style.setProperty('--jx','0');shell.style.setProperty('--jy','0')}else if(visible)loadEngine();invalidate()}
$('#journey-motion').onclick=()=>{manualStill=!manualStill;updateMotion()};motion.addEventListener('change',updateMotion);
function fallback(){failed=true;shell.dataset.engine='fallback';$('#journey-engine').textContent='Experiência em modo leve';engine?.dispose();engine=null;host.replaceChildren()}
async function loadEngine(){if(loading||failed||engine||still())return;loading=true;try{const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');if(still())return;engine=buildWorld(T);engine.resize();invalidate()}catch{fallback()}finally{loading=false}}
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){loadEngine();invalidate()}else{cancelAnimationFrame(raf);raf=0}},{threshold:.02});io.observe(view)}else{visible=true;loadEngine()}
window.addEventListener('resize',()=>{engine?.resize();invalidate()});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else invalidate()});
sync();updateMotion();

function buildWorld(T){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,50),world=new T.Group();scene.add(world);camera.position.set(0,.35,11);camera.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xffffff,0x555555,2.0));const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(-3,5,5);scene.add(key);const rim=new T.DirectionalLight(0xffffff,.8);rim.position.set(4,1,-3);scene.add(rim);
 const textures=new Map(),materials=new Set(),geometries=new Set(),loader=new T.TextureLoader();let dead=false,dirty=true,errors=0,last=0,oldScene=-1,entry=1,x=0,y=0,coverValue=0,foldValue=0,ageValue=0,pickValue=0;
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.83,metalness:.02,...extra});materials.add(m);return m};
 const ivory=mat(0xe7e5e2),gray=mat(0x333333),edge=mat(0x7e7e7e),black=mat(0x101010),white=mat(0xf0eeeb);
 function mesh(parent,geo,material,x=0,y=0,z=0){geometries.add(geo);const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m}
 function box(parent,w,h,d,m,x=0,y=0,z=0){return mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function photo(parent,w,h){
  const g=new T.Group();parent.add(g);box(g,w,h,.08,ivory);box(g,w-.20,h-.26,.04,black,0,.035,.045);
  const m=new T.MeshBasicMaterial({color:0x444444,toneMapped:false});materials.add(m);const p=mesh(g,new T.PlaneGeometry(1,1),m,0,.035,.07);
  function set(path){if(p.userData.path===path)return;p.userData.path=path;let record=textures.get(path);
   if(!record){record={texture:null,listeners:[],failed:false};textures.set(path,record);loader.load(path,tex=>{if(dead){tex.dispose();return}tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());record.texture=tex;record.listeners.forEach(fn=>fn());record.listeners=[];dirty=true;invalidate()},undefined,()=>{record.failed=true;errors++;invalidate()})}
   const apply=()=>{if(dead||p.userData.path!==path||!record.texture)return;const a=record.texture.image.width/record.texture.image.height,fw=Math.min(w-.26,(h-.34)*a);p.scale.set(fw,fw/a,1);m.map=record.texture;m.color.set(0xffffff);m.needsUpdate=true;dirty=true;invalidate()};
   if(record.texture)apply();else{m.map=null;m.color.set(0x444444);m.needsUpdate=true;p.scale.set(w-.26,h-.34,1);record.listeners.push(apply)}
  }return{g,set,ready:()=>!!m.map}
 }
 // No corridor. One studio-like stage, real spatial objects, and the chosen photo is carried through time.
 const groups=Array.from({length:5},()=>{const g=new T.Group();world.add(g);return g});
 const first=photo(groups[0],5.5,4.2);first.set('assets/ensaios/foto-32.webp');const cover=new T.Group();groups[0].add(cover);box(cover,5.65,4.35,.15,gray);box(cover,5.28,3.98,.025,black,0,0,.09);box(cover,1.0,.045,.03,edge,0,0,.12);box(cover,.045,.66,.03,edge,0,0,.12);
 const lookA=photo(groups[1],3.55,4.25),lookB=photo(groups[1],3.55,4.25);lookA.set('assets/retrato.webp');lookB.set('assets/ensaios/foto-35.webp');
 const picks=memories.map((m,i)=>{const p=photo(groups[2],3.8,4.5);p.set(m.photo);return p});
 const future=photo(groups[3],4.75,4.4);const rings=[];for(let i=0;i<4;i++){const m=new T.MeshBasicMaterial({color:0xa0a0a0,transparent:true,opacity:.15});materials.add(m);const r=mesh(groups[3],new T.TorusGeometry(2.8+i*.32,.009,6,88),m,0,0,-.25-i*.24);rings.push(r)}
 const envelope=new T.Group();groups[4].add(envelope);box(envelope,5.7,3.25,.16,ivory);const final=photo(envelope,4.05,3.55);final.g.position.set(0,0,.13);box(envelope,5.7,1.68,.10,white,0,-.78,.26);
 const flap=new T.Group();flap.position.set(0,1.63,.32);envelope.add(flap);const shape=new T.Shape();shape.moveTo(-2.85,0);shape.lineTo(2.85,0);shape.lineTo(0,-2.05);shape.closePath();mesh(flap,new T.ShapeGeometry(shape),mat(0xd6d4d1,{side:T.DoubleSide}));box(envelope,.35,.35,.05,gray,0,-.4,.37);
 function resize(){if(dead)return;const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=Math.max(39,Math.min(85,2*Math.atan(4.05/(11*Math.max(.45,camera.aspect)))*180/Math.PI));camera.updateProjectionMatrix();invalidate()}
 function draw(s,p,reduce,now){if(dead)return false;const dt=last?Math.min(45,now-last):16;last=now;const ease=reduce?1:1-Math.exp(-dt/125);if(oldScene!==s.scene){oldScene=s.scene;entry=reduce?1:0;dirty=true}entry=reduce?1:Math.min(1,entry+dt/420);x+=(p.x-x)*ease;y+=(p.y-y)*ease;world.rotation.set(-y*.07,x*.12,0);world.position.z=(entry-1)*.52;groups.forEach((g,i)=>g.visible=i===s.scene);
  const cg=s.revealed?1:0;coverValue+=(cg-coverValue)*ease;cover.position.set(coverValue*5.7,0,.2-coverValue*.1);cover.rotation.y=coverValue*.65;cover.visible=coverValue<.985;
  const favored=s.look;lookA.g.position.set(favored?-2.25:-1.5,0,favored?-.42:.20);lookB.g.position.set(favored?1.5:2.25,0,favored?.20:-.42);lookA.g.rotation.y=favored?.22:.06;lookB.g.rotation.y=favored?-.06:-.22;lookA.g.scale.setScalar(favored?.82:1);lookB.g.scale.setScalar(favored?1:.82);
  pickValue+=(s.memory-pickValue)*ease; if(Math.abs(s.memory-pickValue)<.005)pickValue=s.memory;
  picks.forEach((p,i)=>{const delta=i-pickValue;p.g.position.set(delta*1.65,Math.abs(delta)*-.15,-Math.abs(delta)*.7);p.g.rotation.y=delta*-.13;p.g.rotation.z=delta*-.045;p.g.scale.setScalar(1-Math.min(1,Math.abs(delta))*.22)});
  future.set(memories[s.memory].photo);final.set(memories[s.memory].photo);ageValue+=(s.age-ageValue)*ease;future.g.position.z=ageValue*.18;future.g.rotation.z=-.018*ageValue;rings.forEach((r,i)=>{r.material.opacity=i<=Math.round(ageValue)?(.24-i*.025):.045;r.rotation.z=ageValue*.08});
  const goal=s.letter?1:0;foldValue+=(goal-foldValue)*ease;flap.rotation.x=-Math.PI*.95*foldValue;final.g.position.y=foldValue*1.25;final.g.position.z=.14+foldValue*.26;final.g.visible=foldValue>.06;
  const ready=s.scene===0?!s.revealed||first.ready():s.scene===1?lookA.ready()&&lookB.ready():s.scene===2?picks.every(p=>p.ready()):s.scene===3?future.ready():final.ready();
  renderer.render(scene,camera);if(errors){queueMicrotask(fallback);return false}shell.dataset.engine=ready?'webgl':'fallback';$('#journey-engine').textContent=ready?'Experiência tridimensional':'Experiência interativa';dirty=false;
  return entry<1||Math.abs(p.x-x)+Math.abs(p.y-y)>.005||Math.abs(cg-coverValue)>.004||Math.abs(goal-foldValue)>.004||Math.abs(s.age-ageValue)>.005||Math.abs(s.memory-pickValue)>.005;
 }
 function dispose(){if(dead)return;dead=true;textures.forEach(r=>r.texture?.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();renderer.domElement.remove()}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 return{draw,resize,dispose};
}
