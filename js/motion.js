'use strict';
(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)');const header=document.querySelector('.shell-header');const root=document.documentElement;
if(header){const bar=document.createElement('div');bar.className='sf-read-progress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';header.append(bar);let queued=false;const update=()=>{queued=false;const max=root.scrollHeight-innerHeight;bar.style.setProperty('--sf-read',String(max>0?Math.max(0,Math.min(1,scrollY/max)):0));header.classList.toggle('sf-header-scrolled',scrollY>12)};const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('pageshow',schedule);update();}
// Only animate visible elements, once. No pre-hide, no delays to interaction.
const photoSelector='.sf-cover-media img,.sf-home-grid .category img,.about figure img,.sf-signature-invite img,.sf-exhibit-print img,.shoot-grid .print img,.editorial-intro figure img,.editorial-story img,.bio-hero img,.story-photo img';
const copySelector='.sf-cover-copy,.section-title,.about-copy,.sf-signature-invite>div,.sf-exhibit-heading,.sf-film-inline>div,.shoot-gallery-title,.portfolio-intro,.editorial-intro>div,.editorial-close,.bio-intro,.journey-intro,.journey-exit';
const candidates=[...new Set([...document.querySelectorAll(photoSelector),...document.querySelectorAll(copySelector),''].filter(Boolean))];
let observer;
function motion(){
 observer?.disconnect();
 if(reduced.matches||!('IntersectionObserver'in window))return;
 observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  target.classList.add(target.matches(photoSelector)?'sf-enter-photo':'sf-enter-copy');observer.unobserve(target);
 }),{threshold:.1});
 candidates.filter(el=>!el.classList.contains('sf-enter-photo')&&!el.classList.contains('sf-enter-copy')).forEach(el=>observer.observe(el));
}
motion();reduced.addEventListener?.('change',motion);
// Subtle pointer parallax on photographic covers only. Translates, never scales or crops.
const hover=matchMedia('(hover:hover) and (pointer:fine)');
for(const surface of document.querySelectorAll('.sf-cover-media,.sf-signature-invite figure,.editorial-intro figure')){
 const target=surface.querySelector('img');if(!target)continue;target.classList.add('sf-depth-target');
 const reset=()=>{target.style.setProperty('--sf-depth-x','0px');target.style.setProperty('--sf-depth-y','0px')};
 surface.addEventListener('pointermove',e=>{if(reduced.matches||!hover.matches||e.pointerType==='touch')return;const r=surface.getBoundingClientRect();target.style.setProperty('--sf-depth-x',((e.clientX-r.left)/Math.max(1,r.width)-.5)*6+'px');target.style.setProperty('--sf-depth-y',((e.clientY-r.top)/Math.max(1,r.height)-.5)*4+'px')},{passive:true});
 surface.addEventListener('pointerleave',reset);reduced.addEventListener?.('change',reset);
}
})();


/* The floating contact is useful only when an inline WhatsApp action is not in view. */
;(()=>{
  const floating=document.querySelector('.sf-whatsapp-float');
  if(!floating||!('IntersectionObserver'in window))return;
  const actions=[...document.querySelectorAll('a[href*="wa.me/"]')].filter(a=>a!==floating&&!a.closest('dialog'));
  const visible=new Set();
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting,intersectionRatio})=>{
      if(isIntersecting&&intersectionRatio>=.9)visible.add(target);else visible.delete(target);
    });
    floating.dataset.sfSuppressed=String(visible.size>0);
  },{threshold:[0,.9,1]});
  actions.forEach(a=>observer.observe(a));
})();
