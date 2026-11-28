'use strict';
/* Guia local: não usa IA externa, armazenamento ou transmissão de texto digitado. */
function sfBirthGuide(){
 const descriptions={
  'Fotografia':'As fotografias guardam expressões, detalhes e abraços. Você recebe imagens tratadas em galeria digital, para revisitar e compartilhar com quem escolher.',
  'Filme':'O filme preserva o movimento e a sequência dos momentos do nascimento. Você recebe um filme editado, conforme a cobertura combinada.',
  'Fotografia e filme':'As fotos guardam detalhes e o filme conta a sequência da chegada. A cobertura combinada permite reviver o nascimento das duas formas.'
 };
 const faqs={
  price:'O valor depende do tipo de parto e da cobertura escolhida. Não quero te passar um valor sem entender o que você precisa. O Silvoney pode confirmar o orçamento pelo WhatsApp.',
  hospital:'O registro depende da autorização da maternidade e da equipe médica. Se houver taxa hospitalar, ela fica a cargo da família. Vale confirmar as regras antes do parto.',
  process:'Você combina o tipo de cobertura com o Silvoney e informa o mês previsto. O acompanhante pode avisá-lo quando for ao hospital. O registro depende da disponibilidade e da autorização da equipe.',
  timing:'Se o bebê chegar antes da previsão, peça ao acompanhante para avisar o Silvoney quando for ao hospital. O atendimento de imprevistos depende da disponibilidade e da autorização.',
  delivery:'As fotos são entregues em galeria digital em até 20 dias úteis, com média de 70 imagens conforme o parto. Os prazos do filme e os demais detalhes dependem da cobertura contratada.',
  privacy:'A família pode optar por manter as imagens privadas. Qualquer autorização de publicação é combinada previamente.',
  payment:'São aceitos Pix, dinheiro ou cartão por link de pagamento, conforme combinado.',
  coverage:'Você pode escolher fotografia, filme ou os dois. Fotografia é ótima para guardar detalhes; filme para reviver a sequência; os dois complementam um ao outro.',
  normal:'Sim, o Silvoney registra parto normal e cesárea. A cobertura depende do tipo de parto, disponibilidade e autorização da maternidade.'
 };
 const state={coverage:'',birth:'',month:'',step:'coverage'};
 const options={
  coverage:[['photo','Fotografia'],['film','Filme'],['both','Foto + filme'],['unsure','Ainda não sei']],
  birth:[['cesarean','Cesárea'],['normal','Parto normal'],['birth-skip','Ainda não sei']],
  month:[['month-skip','Ainda não tenho previsão']],
  done:[['price','Como saber o valor?'],['hospital','Autorização do hospital'],['delivery','Prazo de entrega'],['edit','Alterar escolhas']]
 };
 const stages={coverage:'01 / 03 · Escolha do registro',birth:'02 / 03 · Tipo de parto',month:'03 / 03 · Previsão',done:'Sua conversa está pronta'};
 function prompt(){return state.step==='coverage'?'O que você mais gostaria de guardar desse dia?':state.step==='birth'?'Seu parto será normal, cesárea ou ainda não está definido?':state.step==='month'?'Já sabe o mês previsto? Não precisa ter uma data exata.':'Se quiser, posso esclarecer uma dúvida antes de você conversar com o Silvoney.'}
 function summary(){const items=[];if(state.coverage)items.push('Registro: '+state.coverage);if(state.birth)items.push('Tipo de parto: '+state.birth);if(state.month)items.push('Previsão: '+state.month.slice(5)+'/'+state.month.slice(0,4));return items}
 function finish(){state.step='done';const items=summary();return (items.length?'Olha o que combinamos até aqui:\n'+items.join('\n')+'\n\n':'Sem problema se você ainda não definiu tudo.\n\n')+'Agora você pode falar com o Silvoney para consultar valores, disponibilidade e os detalhes da cobertura. Não há compromisso.'}
 function choose(id,value){let reply='';if(['photo','film','both','unsure'].includes(id)){state.coverage={photo:'Fotografia',film:'Filme',both:'Fotografia e filme',unsure:''}[id];state.step='birth';reply=(descriptions[state.coverage]||'Tudo bem! Podemos conversar sobre as diferenças antes de você decidir.')+'\n\n'+prompt()}
 else if(['cesarean','normal','birth-skip'].includes(id)){state.birth={cesarean:'Cesárea',normal:'Parto normal','birth-skip':''}[id];state.step='month';reply='Entendi. A cobertura é combinada de acordo com o tipo de parto.\n\n'+prompt()}
 else if(id==='month-save'||id==='month-skip'){state.month=id==='month-save'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(value)?value:'';reply=finish()}
 else if(id==='edit'){state.step='coverage';reply='Claro! Vamos rever suas escolhas. '+prompt()}
 else if(faqs[id])reply=faqs[id]+'\n\n'+prompt();
 else reply='Essa é uma pergunta que o Silvoney pode esclarecer pessoalmente. Posso te orientar sobre registros, valores, autorização, entrega ou privacidade.\n\n'+prompt();return reply}
 function classify(text){const s=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(/preco|valor|quanto|orcamento|custa|pacote/.test(s))return'price';if(/privacidade|publicar|instagram|autorizacao.*imagem/.test(s))return'privacy';if(/hospital|maternidade|autorizacao|libera/.test(s))return'hospital';if(/atras|antes|adiant|imprevist|emergenc/.test(s))return'timing';if(/entrega|prazo|receb/.test(s))return'delivery';if(/pix|cartao|pagamento|parcel/.test(s))return'payment';if(/como funciona|acompanha|avisa|chega/.test(s))return'process';if(/\bnormal\b|cesarea|cesariana/.test(s)){if(state.step==='birth'&&/^(?:vai ser |sera |pretendo |parto )?(?:uma )?cesarea[.!]?$|^cesariana[.!]?$/.test(s))return'cesarean';if(state.step==='birth'&&/^(?:vai ser |sera |pretendo )?(?:parto )?normal[.!]?$/.test(s))return'normal';return'normal-faq'}if(/foto.*filme|filme.*foto|os dois|ambos/.test(s)&&state.step==='coverage')return'both';if(/fotografia|fotos?/.test(s)&&state.step==='coverage')return'photo';if(/filme|video/.test(s)&&state.step==='coverage')return'film';if(/foto|filme|video|cobertura/.test(s))return'coverage';if(/nao sei|indefinid/.test(s))return state.step==='birth'?'birth-skip':state.step==='month'?'month-skip':state.step==='coverage'?'unsure':'unknown';return'unknown'}
 function answer(text){if(state.step==='month'){const clean=text.trim();const iso=clean.match(/^(\d{4})-(0[1-9]|1[0-2])$/),br=clean.match(/^(0?[1-9]|1[0-2])\/(\d{4})$/);if(iso)return choose('month-save',clean);if(br)return choose('month-save',br[2]+'-'+br[1].padStart(2,'0'))}const id=classify(text);if(id==='normal-faq')return faqs.normal+'\n\n'+prompt();if(id==='normal'&&state.step!=='birth')return faqs.normal+'\n\n'+prompt();return choose(id)}
 function link(){const items=summary();return 'https://wa.me/5565984010597?text='+encodeURIComponent('Olá, Silvoney! Conheci a experiência Dois Olhares e gostaria de consultar informações sobre o registro do meu parto.'+(items.length?'\n'+items.join('\n'):''))}
 function reset(){state.coverage=state.birth=state.month='';state.step='coverage'}
 return {state,options,stages,prompt,choose,answer,link,reset};
}
(()=>{
 const dialog=document.querySelector('#guide-dialog');if(!dialog)return;
 const guide=sfBirthGuide(),log=document.querySelector('#guide-log'),actions=document.querySelector('#guide-actions'),input=document.querySelector('#guide-text'),form=document.querySelector('#guide-input'),wa=document.querySelector('#guide-wa'),stage=document.querySelector('#guide-stage'),launch=document.querySelector('#guide-launch');
 let opened=false,trigger=null,lastSelection='';
 function message(text,who='guide'){const node=document.createElement('div');node.className='guide-message'+(who==='user'?' user':'');node.textContent=text;log.append(node);log.scrollTop=log.scrollHeight}
 function refresh(){stage.textContent=guide.stages[guide.state.step];wa.href=guide.link();actions.replaceChildren();const selection=JSON.stringify([guide.state.coverage,guide.state.birth,guide.state.month]);if(lastSelection&&selection!==lastSelection)document.dispatchEvent(new CustomEvent('sf-guide-selection',{detail:{...guide.state}}));lastSelection=selection;
 if(guide.state.step==='month'){const row=document.createElement('div');row.className='guide-month-row';const month=document.createElement('input');month.type='month';month.setAttribute('aria-label','Mês previsto para o nascimento');month.value=guide.state.month;const save=document.createElement('button');save.type='button';save.textContent='Confirmar mês';save.className='guide-primary';save.disabled=!month.value;month.oninput=()=>save.disabled=!month.value;save.onclick=()=>{if(month.value)pick('month-save',month.value.slice(5)+'/'+month.value.slice(0,4),month.value)};row.append(month,save);actions.append(row)}
 for(const [id,label] of guide.options[guide.state.step]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.dataset.guideOption=id;btn.onclick=()=>pick(id,label);actions.append(btn)}
 if(guide.state.step!=='done'){for(const [id,label] of [['price','Valores'],['hospital','Maternidade']]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.dataset.guideOption=id;btn.onclick=()=>pick(id,label);actions.append(btn)}}if(guide.state.step==='birth'||guide.state.step==='done'){const example=document.createElement('button');example.type='button';example.textContent=guide.state.coverage==='Filme'?'Assistir a uma montagem ▷':'Ver fotografias do portfólio ↗';example.onclick=()=>{const film=guide.state.coverage==='Filme';dialog.close();requestAnimationFrame(()=>{if(film)document.querySelector('#watch').click();else{document.querySelector('#memorias').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});document.querySelector('#enter-room').focus({preventScroll:true})}})};actions.append(example)}log.scrollTop=log.scrollHeight}
 function pick(id,label,value){message(label,'user');message(guide.choose(id,value));refresh();const next=actions.querySelector('button:not(:disabled),input');next?.focus({preventScroll:true})}
 function reset(){guide.reset();log.replaceChildren();message('Oi! Que bom ter você aqui. Sou o guia interativo do Silvoney. Posso te mostrar as diferenças entre foto e filme, tirar dúvidas e preparar seu orçamento com ele.');message(guide.prompt());refresh()}
 function open(intent,source){trigger=source;if(!opened){reset();opened=true}if(intent==='coverage'||intent==='process'){message(intent==='coverage'?'Como funciona o registro?':'Como funciona no hospital?','user');message(guide.choose(intent));refresh()}if(!dialog.open){dialog.showModal();document.dispatchEvent(new CustomEvent('sf-guide-open'));dialog.querySelector('.guide-close').focus()}log.scrollTop=log.scrollHeight}
 document.querySelectorAll('[data-concierge]').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',()=>open(b.dataset.concierge,b))});
 document.querySelector('#guide-reset').onclick=()=>{reset();actions.querySelector('button')?.focus()};
 form.addEventListener('submit',e=>{e.preventDefault();const text=input.value.trim();if(!text)return;message(text,'user');input.value='';message(guide.answer(text));refresh();input.focus()});
 dialog.onclose=()=>{trigger?.focus();document.dispatchEvent(new CustomEvent('sf-guide-close'))};
 // Keep the launcher away from the direct booking area and other dialogs.
 if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{launch.hidden=entries[0].isIntersecting},{threshold:.18});io.observe(document.querySelector('#data'))}
 const benefit=document.querySelector('#coverage-benefit');const descriptions={'Fotografia':'Imagens tratadas em galeria digital para rever cada detalhe.','Filme':'Filme editado para reviver os momentos em movimento.','Fotografia e filme':'Galeria digital e filme editado: duas maneiras de reviver o mesmo dia.'};
 function updateBenefit(){const active=document.querySelector('[data-choice][aria-pressed="true"]');benefit.textContent=active?descriptions[active.dataset.choice]:'Fotografia: imagens tratadas em galeria digital. Filme: uma narrativa em movimento. Os dois: as duas formas de reviver.'}document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',updateBenefit));document.addEventListener('sf-booking-updated',updateBenefit);
})();
