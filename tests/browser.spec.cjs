const {test,expect}=require('@playwright/test');
const pages=['/','/partos.html','/ensaios.html','/sobre.html','/contato.html','/links','/imersao.html'];
for(const url of pages)test('carrega sem erros e sem overflow '+url,async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  expect(errors).toEqual([]);
});
test('menu abre e fecha no celular',async({page},info)=>{
  test.skip(info.project.name==='desktop');
  await page.goto('/');
  const menu=page.locator('.menu-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded','false');
});
test('galeria amplia e navega',async({page})=>{
  await page.goto('/partos.html#experiencia');
  await page.locator('.sf-exhibit-print--front').first().click();
  await expect(page.locator('#gallery')).toBeVisible();
  await page.locator('#next').click();
  await expect(page.locator('#photo-count')).toContainText('3 / 17');
  await page.locator('.close-gallery').click();
  await expect(page.locator('#gallery')).not.toBeVisible();
});

test('orçamento opcional e mensagens',async({page})=>{
  await page.goto('/partos.html#planejar');
  await expect(page.locator('#planejar')).toHaveAttribute('open','');
  await page.locator('[data-sf-choice="filme"]').click();
  await expect(page.locator('[data-sf-choice="filme"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('#sf-plan-hospital').fill('Hospital & Maternidade');
  const href=await page.locator('#sf-plan-send').getAttribute('href');
  expect(decodeURIComponent(href)).toContain('Cobertura: Filme');
  expect(decodeURIComponent(href)).toContain('Hospital & Maternidade');
});

test('ensaios personalizam o contato',async({page})=>{
  await page.goto('/ensaios.html');
  await page.locator('[data-album="familias"]').click();
  await expect(page.locator('#familias')).toBeVisible();
  expect(decodeURIComponent(await page.locator('#album-contact').getAttribute('href'))).toContain('família');
});
test('WhatsApp permanece sem JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/partos.html');
  await expect(page.locator('.sf-cover-primary')).toBeVisible();
  await context.close();
});




test('as fotografias têm destino direto sem JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/partos.html#galeria');
  const link=page.locator('.sf-exhibit-print--rear').first();
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href',/\.webp$/);
  expect(await link.evaluate(a=>getComputedStyle(a).pointerEvents)).not.toBe('none');
  await context.close();
});



for(const url of ['/','/partos.html'])test('capa editorial preserva fotografia e ações '+url,async({page})=>{
  await page.goto(url);
  const cover=page.locator('.sf-cover');
  await expect(cover.locator('h1')).toBeVisible();
  await expect(cover.locator('.sf-cover-primary')).toBeVisible();
  const geometry=await cover.evaluate(el=>{
    const image=el.querySelector('.sf-cover-media').getBoundingClientRect();
    const copy=el.querySelector('.sf-cover-inner').getBoundingClientRect();
    const button=el.querySelector('.sf-cover-primary').getBoundingClientRect();
    return {separate:image.right<=copy.left+1||copy.right<=image.left+1||image.bottom<=copy.top+1||copy.bottom<=image.top+1,button:button.height>=44,overflow:el.scrollWidth>el.clientWidth+2};
  });
  expect(geometry.separate).toBeTruthy();
  expect(geometry.button).toBeTruthy();
  expect(geometry.overflow).toBeFalsy();
});

test('contato prioriza orçamento no celular',async({page},info)=>{
  test.skip(info.project.name==='desktop');
  await page.goto('/contato.html');
  const positions=await page.locator('.editorial-contact').evaluate(el=>({
    action:el.querySelector('.editorial-contact-options').getBoundingClientRect().bottom,
    photo:el.querySelector('figure').getBoundingClientRect().top
  }));
  expect(positions.action).toBeLessThan(positions.photo);
});
test('álbum profundo abre a categoria certa e mantém histórico',async({page})=>{
  await page.goto('/ensaios.html#familias');
  await expect(page.locator('#familias')).toBeVisible();
  await page.locator('[data-album="retratos"]').click();
  await expect(page.locator('#retratos')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#familias')).toBeVisible();
  await expect(page.locator('[data-album="familias"]')).toHaveAttribute('aria-current','true');
});
test('menu restaura foco ao fechar com Escape',async({page},info)=>{
  test.skip(info.project.name==='desktop');
  await page.goto('/');
  const menu=page.locator('.menu-toggle');
  await menu.click();
  await page.locator('.shell-nav a').first().focus();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded','false');
});
test('ensaios recuperam falha de carregamento da imagem',async({page})=>{
  await page.goto('/ensaios.html');
  const first=page.locator('#retratos .print').first();
  const href=await first.getAttribute('href');
  // Force an image URL not already cached by the thumbnail.
  await first.evaluate(a=>{a.href+='?viewer=1'});
  await page.route(url=>url.pathname.endsWith('/'+href)&&url.searchParams.has('viewer'),route=>url.searchParams.has('retry')?route.continue():route.abort());
  await first.click();
  await expect(page.locator('#shoot-error')).toBeVisible();
  await expect(page.locator('#shoot-retry')).toBeVisible();
  await page.locator('#shoot-retry').click();
  await expect(page.locator('#shoot-error')).not.toBeVisible();
  await expect.poll(()=>page.locator('#shoot-large').evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
});

test('exposição contínua, navegação e ampliação',async({page})=>{
  await page.goto('/partos.html#experiencia');
  const root=page.locator('#experiencia');
  for(let i=1;i<=3;i++)await expect(root.locator('#exhibit-act-'+i)).toBeVisible();
  await root.locator('a[href="#exhibit-act-3"]').click();
  await expect(page).toHaveURL(/#exhibit-act-3$/);
  const photo=root.locator('#exhibit-act-3 .sf-exhibit-print--front');
  await photo.click();
  await expect(page.locator('#gallery')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(photo).toBeFocused();
});
test('link da bio chega à galeria 3D',async({page})=>{
  await page.goto('/links');
  await page.locator('a[href="/imersao.html"]').click();
  await expect(page.locator('h1')).toContainText('como foi quando eu nasci?');
});
test('primeiro ato e galeria funcionam sem JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/partos.html#experiencia');
  await expect(page.locator('#exhibit-act-1 .sf-exhibit-print--front')).toBeVisible();
  await expect(page.locator('.sf-exhibit-index')).toBeVisible();
  await expect(page.locator('#exhibit-act-2')).toBeVisible();
  await expect(page.locator('#exhibit-act-3')).toBeVisible();
  await expect(page.locator('#sf-gallery-panel')).toBeVisible();
  await context.close();
});

test('portfólio integrado não repete fotografias e mantém todos os registros',async({page})=>{
  await page.goto('/partos.html#experiencia');
  const collection=page.locator('[data-sf-photo]');
  expect(await collection.count()).toBe(17);
  const links=await collection.evaluateAll(nodes=>nodes.map(a=>a.href));
  expect(new Set(links).size).toBe(17);
  const more=page.locator('#sf-gallery-panel');
  await expect(more).not.toHaveAttribute('open','');
  await more.locator('summary').click();
  await expect(more).toHaveAttribute('open','');
  await expect(more.locator('a.photo-button')).toHaveCount(10);
});

test('exposição sem sobreposição e navegação nativa',async({page})=>{
  await page.goto('/partos.html#experiencia');
  const root=page.locator('#experiencia');
  for(let i=1;i<=3;i++){
    const act=root.locator('#exhibit-act-'+i);
    await expect(act).toBeVisible();
    await act.scrollIntoViewIfNeeded();
    const result=await act.evaluate(el=>{
      const s=el.querySelector('.sf-exhibit-stage').getBoundingClientRect();
      const p=[...el.querySelectorAll('.sf-exhibit-print')].map(a=>a.getBoundingClientRect());
      const overlap=Math.max(0,Math.min(p[0].right,p[1].right)-Math.max(p[0].left,p[1].left))*Math.max(0,Math.min(p[0].bottom,p[1].bottom)-Math.max(p[0].top,p[1].top));
      return {inside:p.every(r=>r.left>=s.left-2&&r.right<=s.right+2&&r.top>=s.top-2&&r.bottom<=s.bottom+2),overlap};
    });
    expect(result.inside).toBeTruthy();
    expect(result.overlap).toBe(0);
  }
});

test('Dois olhares permite trocar a foto, mover a câmera e assistir ao curta',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.getByRole('button',{name:'Próxima fotografia'}).click();
  await expect(page.locator('#legend')).toHaveText('O primeiro beijo');
  await page.locator('#camera').press('End');
  await expect(page.locator('#caption')).toHaveText('O abraço da família');
  await page.locator('#watch').click();
  await expect(page.locator('dialog video')).toBeVisible();
  await page.getByRole('button',{name:'Fechar ×'}).click();
  await expect(page.locator('.movie')).not.toBeVisible();
});


test('imersão personaliza WhatsApp sem exigir dados',async({page})=>{
  await page.goto('/imersao.html');
  const link=page.locator('#contact');
  await expect(link).toHaveAttribute('href',/wa\.me\/5565984010597/);
  await page.locator('#month').fill('2027-02');
  const film=page.locator('[data-choice="Filme"]');
  await film.click();
  await expect(film).toHaveAttribute('aria-pressed','true');
  const msg=decodeURIComponent(await link.getAttribute('href'));
  expect(msg).toContain('02/2027');
  expect(msg).toContain('Filme');
  await film.click();
  expect(decodeURIComponent(await link.getAttribute('href'))).not.toContain('Tenho interesse');
});
test('imersão permite percorrer as memórias por botões',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.locator('#room-prev').click();
  await expect(page.locator('#caption')).toHaveText('O primeiro olhar');
  await expect(page.locator('#room-prev')).toBeDisabled();
  await page.locator('#room-next').click();
  await expect(page.locator('#caption')).toHaveText('O primeiro colo');
});


test('imersão monocromática oferece rotação, ampliação e mensagens',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.locator('#hero-expand').click();
  await expect(page.locator('.photo-dialog')).toBeVisible();
  await expect(page.locator('.photo-dialog img')).toHaveAttribute('alt','O primeiro colo');
  await page.keyboard.press('Escape');
  await expect(page.locator('#hero-expand')).toBeFocused();
  await page.locator('[data-stop="200"]').click();
  await expect(page.locator('#caption')).toHaveText('O abraço da família');
  await page.locator('[data-letter="2"]').click();
  await expect(page.locator('#letter-text')).toContainText('quanto já era amado');
});
test('imersão respeita movimento reduzido',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await expect(page.locator('#orbit-toggle')).not.toBeVisible();
  await expect(page.locator('#room-next')).toBeVisible();
  await page.locator('#room-next').click();
  await expect(page.locator('#caption')).toHaveText('O abraço da família');
});

test('sala em tela ampla mantém controles e devolve o foco',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.locator('#enter-room').click();
  await expect(page.locator('.scene-dialog')).toBeVisible();
  await expect(page.locator('.scene-dialog #camera')).toBeVisible();
  await page.locator('[data-stop="0"]').click();
  await expect(page.locator('#caption')).toHaveText('O primeiro olhar');
  await page.locator('#room-expand').click();
  await expect(page.locator('.photo-dialog img')).toHaveAttribute('alt','O primeiro olhar');
  await page.locator('#photo-next').click();
  await expect(page.locator('.photo-dialog img')).toHaveAttribute('alt','O primeiro colo');
  await page.keyboard.press('Escape');
  await expect(page.locator('#room-expand')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#enter-room')).toBeFocused();
  await expect(page.locator('#scene-home #camera')).toBeVisible();
});
test('fotografias da imersão mantêm proporção e carregam',async({page})=>{
  await page.goto('/imersao.html');
  const photo=page.locator('.photo-mat img');
  await expect.poll(()=>photo.evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
  await expect(photo).toHaveCSS('object-fit','contain');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
});

test('janela do tempo permite escolher idades e mantém fotos reais',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.locator('[data-time="3"]').click();
  await expect(page.locator('#time-output')).toHaveText('18 anos');
  await expect(page.locator('#time-title')).toHaveText('Uma parte da própria história.');
  await expect(page.locator('#time-image')).toHaveAttribute('src','assets/ensaios/foto-51.webp');
  await expect(page.locator('#time-next')).toBeDisabled();
  await page.locator('#time-back').click();
  await expect(page.locator('#time-output')).toHaveText('10 anos');
  await page.locator('#time-range').press('Home');
  await expect(page.locator('#time-output')).toHaveText('Nascimento');
});
test('sala espacial aceita teclado diretamente',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  const room=page.locator('.room');
  await room.focus();
  await room.press('ArrowRight');
  await expect(page.locator('#caption')).toHaveText('O abraço da família');
  await room.press('Home');
  await expect(page.locator('#caption')).toHaveText('O primeiro olhar');
});

test('assinatura visual oferece seleção de fotogramas e perspectivas',async({page})=>{
  await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
  await page.locator('[data-frame="2"]').click();
  await expect(page.locator('#legend')).toHaveText('A família reunida');
  await expect(page.locator('[data-frame="2"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('#next').click();
  await expect(page.locator('[data-frame="0"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-look="100"]').click();
  await expect(page.locator('#cut')).toHaveValue('100');
  await expect(page.locator('[data-look="100"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-look="0"]').click();
  await expect(page.locator('#cut')).toHaveValue('0');
  await expect(page.locator('#look-note')).toContainText('quem esperou');
});
test('capítulos da imersão incluem o futuro',async({page})=>{
  await page.goto('/imersao.html');
  await expect(page.locator('.chapter-nav a')).toHaveCount(3);
  await page.locator('.chapter-nav a[href="#jornada"]').click();
  await expect(page).toHaveURL(/#jornada$/);
  await expect(page.locator('.chapter-nav a[href="#jornada"]')).toHaveAttribute('aria-current','location');
});

test('imersão sem chat mantém contato direto e escolhas de cobertura',async({page})=>{
 await page.goto('/imersao.html');
 await expect(page.locator('#guide-dialog, #guide-launch, [data-concierge]')).toHaveCount(0);
 await page.locator('.hero-copy a[href="#data"]').click();
 await expect(page).toHaveURL(/#data$/);
 await page.locator('[data-choice="Fotografia"]').click();
 await expect(page.locator('#coverage-benefit')).toContainText('galeria digital');
 await page.locator('#month').fill('2027-03');
 const link=decodeURIComponent(await page.locator('#contact').getAttribute('href'));
 expect(link).toContain('Fotografia');expect(link).toContain('03/2027');
});

test('redesign mantém narrativa, serviços e contato sem chat',async({page})=>{
 await page.goto('/imersao.html');
 await expect(page.locator('.hero h1')).toContainText('quando eu');
 await expect(page.locator('.chapter-nav a')).toHaveCount(3);
 await expect(page.locator('.birth-process>div')).toHaveCount(3);
 await page.locator('[data-choice="Fotografia e filme"]').click();
 await expect(page.locator('#coverage-benefit')).toContainText('Galeria digital e filme');
 await expect(page.locator('#contact')).toHaveAttribute('href',/wa\.me/);
 await expect(page.locator('#guide-dialog')).toHaveCount(0);
});

test('foto principal pode ser ampliada diretamente pelo teclado',async({page})=>{
 await page.goto('/imersao.html');const portal=page.locator('.aperture');
 await portal.focus();await portal.press('ArrowRight');await expect(page.locator('#legend')).toHaveText('O primeiro beijo');
 await portal.press('Enter');await expect(page.locator('.photo-dialog')).toBeVisible();await expect(page.locator('.photo-dialog img')).toHaveAttribute('alt','O primeiro beijo');
 await page.keyboard.press('Escape');await expect(portal).toBeFocused();
});
test('comparação mostra fotos inteiras e whatsapp acompanha escolhas',async({page})=>{
 await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();await expect(page.locator('.look-baby img')).toHaveCSS('object-fit','contain');
 await page.locator('[data-look="100"]').click();await expect(page.locator('.split')).toHaveClass(/is-single/);
 await page.locator('[data-look="50"]').click();await expect(page.locator('.split')).not.toHaveClass(/is-single/);
 await page.locator('[data-choice="Fotografia e filme"]').click();await page.locator('#month').fill('2027-05');
 expect(await page.locator('#quick-contact').getAttribute('href')).toBe(await page.locator('#contact').getAttribute('href'));
});
test('janela do tempo funciona por teclado',async({page})=>{
 await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();const stage=page.locator('.time-stage');await stage.focus();await stage.press('End');
 await expect(page.locator('#time-output')).toHaveText('18 anos');await stage.press('ArrowLeft');await expect(page.locator('#time-output')).toHaveText('10 anos');
});

test('trilha inicia com volume discreto e botão de silêncio',async({page})=>{
 await page.goto('/imersao.html');
 expect(await page.locator('#score').evaluate(audio=>audio.volume)).toBeCloseTo(.035,3);
 await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
 await page.locator('#sound').click();
 await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
 await page.locator('#sound').click();
 await expect(page.locator('#score').evaluate(audio=>audio.paused)).toBeTruthy();
});
test('viagem no tempo não reinicia ao continuar',async({page})=>{
 await page.goto('/imersao.html');await page.locator('#journey-extra > summary').click();
 await page.locator('[data-time="1"]').click();
 await page.locator('#time-play').click();
 await expect(page.locator('#time-output')).toHaveText('5 anos');
 await page.locator('#time-play').click();
 await expect(page.locator('#time-output')).toHaveText('5 anos');
 await page.locator('#time-play').click();
 await expect(page.locator('#time-output')).toHaveText('5 anos');
});


test('cápsula revela foto, guarda escolha e mantém memória até a carta sem WebGL',async({page})=>{
 await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());await page.goto('/imersao.html#jornada');
 const root=page.locator('#journey-shell'),action=page.locator('#journey-hotspot');
 await action.click();await expect(root).toHaveAttribute('data-revealed','true');await action.click();await expect(root).toHaveAttribute('data-scene','1');
 await action.click();await expect(root).toHaveAttribute('data-look','1');await action.click();await expect(root).toHaveAttribute('data-scene','2');
 await page.locator('[data-memory="2"]').click();await action.click();await expect(root).toHaveAttribute('data-scene','3');
 await expect(page.locator('#journey-fallback-photo')).toHaveAttribute('src','assets/ensaios/foto-31.webp');
 await page.locator('[data-age="3"]').click();await expect(root).toHaveAttribute('data-age','3');await action.click();await action.click();
 await expect(root).toHaveAttribute('data-letter','true');await expect(page.locator('#journey-letter-text')).toContainText('amado');await expect(page.locator('#journey-fallback-photo')).toHaveAttribute('src','assets/ensaios/foto-31.webp');
 await expect(page.locator('#journey-cta')).toHaveAttribute('href','#data');
});
test('cápsula tem navegação por teclado e não depende da rolagem',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/imersao.html#jornada');const view=page.locator('#journey-viewport');await view.focus();await view.press('End');await expect(page.locator('#journey-number')).toHaveText('05 / 05');await view.press('Enter');await expect(page.locator('#journey-object')).toHaveAttribute('aria-expanded','true');await page.evaluate(()=>window.scrollTo(0,0));await expect(page.locator('#journey-number')).toHaveText('05 / 05');await view.focus();await view.press('Home');await expect(page.locator('#journey-number')).toHaveText('01 / 05');
});
test('galerias complementares continuam opcionais',async({page})=>{await page.goto('/imersao.html');await expect(page.locator('#journey-extra')).not.toHaveAttribute('open','');await page.locator('#journey-extra > summary').click();await expect(page.locator('#olhares')).toBeVisible()});

test('redesign editorial mantém cor original e cobre todas as páginas',async({page})=>{
 for(const url of pages){await page.goto(url);await expect(page.locator('body')).toHaveClass(/sf-editorial/);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy()}
 for(const url of ['/','/partos.html']){await page.goto(url);await expect(page.locator('.sf-cover-media img')).toHaveCSS('filter','none');await expect(page.locator('.sf-cover-media img')).toHaveCSS('object-fit','contain');await expect(page.locator('.sf-cover-primary')).toHaveAttribute('href',/wa\.me/)}
 await page.goto('/');await expect(page.locator('.sf-signature-invite a')).toHaveAttribute('href','imersao.html');
});
test('cápsula continua clicável após redesign e conserva a imagem',async({page})=>{
 await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());
 await page.goto('/imersao.html#jornada');await page.locator('#journey-hotspot').click();await expect(page.locator('#journey-shell')).toHaveAttribute('data-revealed','true');
 await page.locator('[data-journey="2"]').click();await page.locator('[data-memory="1"]').click();await page.locator('#journey-hotspot').click();await expect(page.locator('#journey-fallback-photo')).toHaveAttribute('src','assets/ensaios/foto-06.webp');
 await page.locator('[data-journey="4"]').click();await page.locator('#journey-hotspot').click();await expect(page.locator('#journey-cta')).toBeVisible();
});

test('álbum selecionado mantém texto escuro e fundo claro no sistema editorial',async({page})=>{await page.goto('/ensaios.html#retratos');const a=page.locator('[data-album="retratos"]');await expect(a).toHaveAttribute('aria-current','true');await expect(a).toHaveCSS('color','rgb(17, 17, 17)');await expect(a.locator('small')).toHaveCSS('color','rgb(82, 82, 82)')});

test('cena 03: miniaturas limitadas, cinco capítulos equilibrados e escolha persistente',async({page})=>{
 await page.route('https://cdn.jsdelivr.net/**',r=>r.abort());await page.goto('/imersao.html#jornada');await page.locator('button[data-journey="2"]').click();
 await expect(page.locator('#journey-choices')).toBeVisible();
 const sizes=await page.locator('.capsule-choice-grid img').evaluateAll(els=>els.map(el=>({h:el.getBoundingClientRect().height,w:el.getBoundingClientRect().width})));
 expect(sizes.length).toBe(3);expect(sizes.every(s=>s.h>0&&s.h<=110&&s.w>0)).toBeTruthy();
 const stops=await page.locator('.journey-stops button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));expect(Math.max(...stops)-Math.min(...stops)).toBeLessThan(2);
 const before=await page.locator('#cut').inputValue();await page.locator('button[data-memory="1"]').click();
 await expect(page.locator('button[data-memory="1"]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#journey-fallback-photo')).toHaveAttribute('src','assets/ensaios/foto-06.webp');expect(await page.locator('#cut').inputValue()).toBe(before);
 await page.locator('#journey-hotspot').click();await expect(page.locator('#journey-shell')).toHaveAttribute('data-scene','3');await expect(page.locator('#journey-fallback-photo')).toHaveAttribute('src','assets/ensaios/foto-06.webp');
});
test('transições respeitam movimento reduzido e não escondem conteúdo',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('.sf-cover-media img')).toBeVisible();await expect(page.locator('.sf-cover-primary')).toBeVisible();
 await page.goto('/imersao.html#jornada');await page.locator('button[data-journey="2"]').click();await expect(page.locator('#journey-shell')).toHaveClass(/is-still/);await expect(page.locator('#journey-choices')).toBeVisible();
});
