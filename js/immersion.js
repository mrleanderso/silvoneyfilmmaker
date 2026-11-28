'use strict';
(() => {
  const root=document.querySelector('.im-stage');
  const scenes=[...root.querySelectorAll('.im-scene')];
  const chapters=root.querySelector('.chapters');
  const tabs=[...chapters.querySelectorAll('button')];
  const mode=root.querySelector('#im-mode');
  const sound=root.querySelector('#im-sound');
  const movie=document.querySelector('.movie');
  const video=movie.querySelector('video');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0;
  let flat=reduced.matches;
  function select(index,focus=false){
    current=index;
    scenes.forEach((scene,i)=>{scene.hidden=!flat && i!==index});
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
    if(focus){
      const heading=scenes[index].querySelector('h1,h2');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      if(heading.getBoundingClientRect().top<0)heading.scrollIntoView({block:'start'});
    }
  }
  function updateMode(){
    root.dataset.mode=flat?'flat':'immersive';
    mode.textContent=flat?'Vista 3D':'Vista calma';
    mode.setAttribute('aria-pressed',String(flat));
    chapters.hidden=flat;
    select(current);
  }
  mode.hidden=sound.hidden=false;
  mode.onclick=()=>{flat=!flat;updateMode()};
  reduced.addEventListener('change',()=>{flat=reduced.matches;updateMode()});
  tabs.forEach((tab,i)=>tab.onclick=()=>select(i,true));
  root.querySelectorAll('[data-next]').forEach(link=>link.onclick=e=>{
    if(flat)return;
    e.preventDefault();select(Number(link.dataset.next),true);
  });
  updateMode();
  root.querySelectorAll('.story-art').forEach(art=>{
    const paper=art.querySelector('.paper');
    const fold=art.querySelector('.fold');
    const letter=art.querySelector('.letter');
    fold.hidden=false;
    fold.onclick=()=>{
      const open=letter.hidden;
      paper.classList.toggle('open',open);letter.hidden=!open;
      fold.setAttribute('aria-expanded',String(open));
      fold.textContent=open?'Fechar a carta':'Abrir a carta';
    };
    art.addEventListener('pointermove',e=>{
      if(flat||reduced.matches||e.pointerType==='touch')return;
      const box=art.getBoundingClientRect();
      root.style.setProperty('--mx',String((e.clientX-box.left)/box.width));
      paper.style.setProperty('--tilt-x',((e.clientX-box.left)/box.width-.5)*10+'deg');
      paper.style.setProperty('--tilt-y',((e.clientY-box.top)/box.height-.5)*-7+'deg');
    });
    art.addEventListener('pointerleave',()=>{paper.style.removeProperty('--tilt-x');paper.style.removeProperty('--tilt-y')});
  });
  const score=document.getElementById('score');
  let muted=false;
  try { muted=sessionStorage.getItem('sf-score-muted')==='yes'; } catch {}
  // The master level is also baked into the recording for mobile volume controls.
  score.volume=.42;
  function soundLabel(){
    sound.textContent=muted?'Som desligado':score.paused?'Ativar som':'Som baixo';
    sound.setAttribute('aria-pressed', String(!muted && !score.paused));
  }
  function startScore(){
    if(!muted && !movie.open && !document.hidden && score.paused)score.play().catch(soundLabel);
  }
  sound.addEventListener('click',()=>{
    muted=!score.paused && !muted;
    try {sessionStorage.setItem('sf-score-muted',muted?'yes':'no')} catch {}
    if(muted)score.pause();else startScore();
    soundLabel();
  });
  for(const type of ['playing','pause','error'])score.addEventListener(type,soundLabel);
  function startOnGesture(e){if(!sound.contains(e.target))startScore()}
  document.addEventListener('click',startOnGesture);
  document.addEventListener('pointerup',startOnGesture);
  document.addEventListener('keydown',startOnGesture);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){score.pause();video.pause()}else startScore();
  });
  addEventListener('pagehide',()=>score.pause());
  addEventListener('pageshow',startScore);
  soundLabel();startScore();
  const watch=root.querySelector('.watch');
  watch.onclick=e=>{
    if(!movie.showModal || e.ctrlKey || e.metaKey || e.shiftKey)return;
    e.preventDefault();
    movie.showModal();score.pause();video.currentTime=0;video.muted=muted;
    video.play().catch(()=>{});
  };
  movie.querySelector('.close').onclick=()=>movie.close();
  movie.addEventListener('close',()=>{video.pause();watch.focus({preventScroll:true});startScore()});
  const chat=root.querySelector('.im-chat'), message=chat.querySelector('.im-chat-message'), choices=chat.querySelector('.im-chat-choices'), answer=chat.querySelector('.im-chat-answer'), send=chat.querySelector('.im-send'), restart=chat.querySelector('.im-reset');
  let kind='',service='',favorite='';
  const choice=chat.querySelector('.film-choice');
  function updateChoice(){
    choice.hidden=!favorite;
    choice.textContent=favorite?'Momento escolhido · '+favorite:'';
    if(!send.hidden){
      const url=new URL(send.href);
      const base=url.searchParams.get('text').split(' O momento que escolhi:')[0];
      url.searchParams.set('text',base+(favorite?' O momento que escolhi: '+favorite+'.':''));
      send.href=url.href;
    }
  }
  function options(items,fn){choices.replaceChildren();items.forEach(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>fn(label));choices.append(b)})}
  function summary(){answer.textContent=[kind,service].filter(Boolean).join(' · ');answer.hidden=!answer.textContent}
  function begin(){kind=service='';summary();message.textContent='Você já sabe como será o parto?';send.hidden=true;restart.hidden=true;options(['Cesárea','Parto normal','Ainda não sei'],label=>{kind=label;summary();message.textContent='O que você gostaria de guardar desse dia?';options(['Fotografias','Filme','Fotografias e filme','Ainda quero conhecer'],label=>{service=label;summary();message.textContent='Tudo certo. Se quiser, podemos continuar pelo WhatsApp.';choices.replaceChildren();const text='Olá, Silvoney! Conheci a experiência Entre instantes e gostaria de saber mais. Tipo de parto: '+kind+'. Interesse: '+service+'.'+(favorite?' O momento que escolhi: '+favorite+'.':'');send.href='https://wa.me/5565984010597?text='+encodeURIComponent(text);send.hidden=false;restart.hidden=false;send.focus({preventScroll:true})});choices.firstElementChild?.focus({preventScroll:true})})}
  restart.addEventListener('click',()=>{begin();choices.firstElementChild?.focus()});chat.hidden=false;begin();
  const dialog=document.querySelector('.im-dialog'), large=dialog.querySelector('.im-large'), caption=dialog.querySelector('.im-dialog-caption');let opener=null;
  const save=dialog.querySelector('.film-save');
  function updateSave(){
    const chosen=favorite===large.alt;
    save.setAttribute('aria-pressed',String(chosen));
    save.textContent=chosen?'Remover escolha':'Escolher este momento';
  }
  save.addEventListener('click',()=>{
    favorite=favorite===large.alt?'':large.alt;
    updateSave();updateChoice();
    if(favorite)dialog.close();
  });
  root.querySelectorAll('.im-photo').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return;e.preventDefault();opener=a;large.src=a.href;large.alt=a.querySelector('img').alt;caption.textContent=large.alt;updateSave();dialog.showModal()}));
  dialog.querySelector('.im-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));large.addEventListener('error',()=>{caption.textContent='Não foi possível carregar a fotografia. Feche e tente novamente.'});large.addEventListener('load',()=>{caption.textContent=large.alt});
})();
