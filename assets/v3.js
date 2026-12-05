/* RAMCE'S V3 — motion, hero, favoritos reales y asistente de regalos.
   Sin dependencias. Respeta prefers-reduced-motion. Se carga después de app.js. */
(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const WA='56927793657';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const raf=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
const motion=()=>!reduce.matches;

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}

/* ---------- Image fade-in ---------- */
const loaded=img=>img.classList.add('is-loaded');
$$('.real-image img').forEach(img=>{if(img.complete)loaded(img);else{img.addEventListener('load',()=>loaded(img),{once:true});img.addEventListener('error',()=>loaded(img),{once:true})}});
root.classList.add('v3');

/* ---------- Split text into masked words ---------- */
function split(el,html){
  if(html!=null)el.innerHTML=html;
  let n=0;
  const walk=node=>{[...node.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const frag=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(part=>{
        if(!part)return;
        if(/^\s+$/.test(part)){frag.append(' ');return}
        const w=document.createElement('span');w.className='split-w';
        const i=document.createElement('span');i.textContent=part;i.style.setProperty('--w',n++);
        w.append(i);frag.append(w);
      });
      c.replaceWith(frag);
    }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
  })};
  walk(el);el.classList.add('is-split');return n;
}

/* ---------- Intro (once per session) ---------- */
const hero=$('#hero');
let introDelay=0;
const intro=$('#intro');
if(root.classList.contains('has-intro')&&intro){
  introDelay=1450;
  try{sessionStorage.setItem('ramces-intro','1')}catch{}
  let done=false;
  const leave=()=>{if(done)return;done=true;root.classList.add('intro-leaving');setTimeout(()=>{root.classList.remove('has-intro','intro-leaving');intro.remove()},1050)};
  const t=setTimeout(leave,1500);
  intro.addEventListener('click',()=>{clearTimeout(t);leave()},{once:true});
}else intro?.remove();

/* ---------- Hero ---------- */
const slides=[
  {img:'assets/real3d/01-preview.webp',index:'01 — ATEMPORAL',short:'Solitario amatista',alt:'Vista previa ilustrativa de anillo solitario con amatista',
   title:'Joyas que cuentan<br>tu <em>historia.</em>',copy:'Piezas que acompañan tus momentos. Encuentra el brillo que habla de ti.'},
  {img:'assets/real3d/03-preview.webp',index:'02 — ESENCIA',short:'Doble corazón',alt:'Vista previa ilustrativa de anillo de doble corazón',
   title:'Cada detalle<br>dice <em>algo.</em>',copy:'Dos corazones entrelazados en oro 18k para celebrar las historias compartidas.'},
  {img:'assets/real3d/02-preview.webp',index:'03 — LUZ',short:'Zafiro ovalado',alt:'Vista previa ilustrativa de anillo con zafiro ovalado',
   title:'Belleza que<br>deja <em>huella.</em>',copy:'Un zafiro ovalado que captura la luz desde cada ángulo.'},
  {img:'assets/real3d/04-preview.webp',index:'04 — PLATA',short:'Corona amatista',alt:'Vista previa ilustrativa de anillo corona con amatista',
   title:'La esencia<br>de la <em>plata.</em>',copy:'Una corona de amatistas en plata 925, delicada y luminosa.'}
];
if(hero){
  const content=hero.querySelector('.hero-content'),title=$('#heroTitle'),copy=$('#heroCopy'),img=$('#heroImage'),index=$('#heroIndex'),
        nextBtn=$('#heroNext'),nextImg=nextBtn?.querySelector('img'),nextName=$('#heroNextName'),art=hero.querySelector('.hero-art'),
        dots=$$('[data-hero]'),pauseBtn=$('#heroPause');
  // preload all scenes
  slides.forEach(s=>{const i=new Image();i.src=s.img});
  [...content.children].forEach((el,i)=>el.style.setProperty('--i',i));
  hero.style.setProperty('--hero-delay',introDelay+'ms');
  split(title);
  root.classList.add('hero-booted');
  hero.classList.add('hero-ready');
  title.style.setProperty('--split-delay',(introDelay+120)+'ms');
  raf(()=>title.classList.add('split-in'));
  setTimeout(()=>title.style.removeProperty('--split-delay'),introDelay+1500);

  let cur=0,epoch=0;
  const setDots=()=>dots.forEach((d,i)=>d.setAttribute('aria-pressed',String(i===cur)));
  async function go(i){
    i=(i+slides.length)%slides.length;if(i===cur)return;
    const s=slides[i],nx=slides[(i+1)%slides.length],my=++epoch;cur=i;setDots();
    const pre=new Image();pre.src=s.img;try{await pre.decode()}catch{}
    if(my!==epoch)return;
    const apply=()=>{img.src=s.img;img.alt=s.alt;img.hidden=false;if(img.nextElementSibling)img.nextElementSibling.hidden=true;index.textContent=s.index;copy.textContent=s.copy;
      if(nextImg){nextImg.src=nx.img}if(nextName)nextName.textContent=nx.short};
    if(!motion()){apply();split(title,s.title);title.classList.add('split-in');return}
    title.classList.remove('split-in');title.classList.add('split-out');
    const ease='cubic-bezier(.16,1,.3,1)';
    const out=img.animate([{opacity:1,scale:1,filter:'blur(0px)',translate:'0 0'},{opacity:0,scale:.94,filter:'blur(10px)',translate:'-24px 6px'}],{duration:420,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    [copy,index].forEach(el=>el.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -8px'}],{duration:300,fill:'forwards'}));
    nextBtn?.animate([{opacity:1},{opacity:0,translate:'0 10px'}],{duration:300,fill:'forwards'});
    await out.finished.catch(()=>{});
    if(my!==epoch)return;
    apply();
    title.classList.remove('split-out');split(title,s.title);title.offsetWidth;
    raf(()=>title.classList.add('split-in'));
    out.cancel();
    img.animate([{opacity:0,scale:1.07,filter:'blur(12px)',translate:'30px 0'},{opacity:1,scale:1,filter:'blur(0px)',translate:'0 0'}],{duration:1100,easing:ease});
    [copy,index].forEach((el,k)=>{el.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation))a.cancel()});el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:700,delay:180+k*60,easing:ease,fill:'backwards'})});
    if(nextBtn){nextBtn.getAnimations().forEach(a=>{if(!(window.CSSAnimation&&a instanceof CSSAnimation))a.cancel()});nextBtn.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:800,delay:300,easing:ease,fill:'backwards'})}
    hero.querySelectorAll('.hero-sparkles i').forEach(sp=>{sp.style.animation='none';sp.offsetWidth;sp.style.animation=''});
  }
  dots.forEach((d,i)=>d.addEventListener('click',()=>go(i)));
  nextBtn?.addEventListener('click',()=>go(cur+1));
  // keyboard on carousel
  hero.addEventListener('keydown',e=>{if(e.target.closest('input'))return;if(e.key==='ArrowRight'&&e.target.closest('.hero-dots')){e.preventDefault();go(cur+1);dots[cur].focus()}if(e.key==='ArrowLeft'&&e.target.closest('.hero-dots')){e.preventDefault();go(cur-1);dots[cur].focus()}});
  // autoplay: CSS progress bar drives timing, animationend advances
  const pause={user:false,hover:false,focus:false,hidden:false,offscreen:false};
  const syncPause=()=>hero.classList.toggle('is-paused',Object.values(pause).some(Boolean));
  hero.querySelector('.hero-dots').addEventListener('animationend',e=>{if(e.animationName==='hero-progress'&&motion()&&!hero.classList.contains('is-paused'))go(cur+1)});
  art.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pause.hover=true;syncPause()}});
  art.addEventListener('pointerleave',()=>{pause.hover=false;syncPause()});
  hero.addEventListener('focusin',()=>{pause.focus=true;syncPause()});
  hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget)){pause.focus=false;syncPause()}});
  document.addEventListener('visibilitychange',()=>{pause.hidden=document.hidden;syncPause()});
  if('IntersectionObserver'in window)new IntersectionObserver(([en])=>{pause.offscreen=!en.isIntersecting;syncPause()},{threshold:.25}).observe(hero);
  const pauseIcon=on=>pauseBtn.innerHTML=on?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"></path></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"></path></svg>';
  pauseBtn?.addEventListener('click',()=>{pause.user=!pause.user;pauseBtn.setAttribute('aria-pressed',String(pause.user));pauseBtn.setAttribute('aria-label',pause.user?'Reanudar escenas':'Pausar escenas');pauseIcon(pause.user);syncPause()});
  // pointer parallax + light
  if(fine.matches&&art){
    let pr=0;
    art.addEventListener('pointermove',e=>{if(!motion())return;cancelAnimationFrame(pr);pr=requestAnimationFrame(()=>{const r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      art.style.setProperty('--px',((x-.5)*-22).toFixed(1)+'px');art.style.setProperty('--py',((y-.5)*-16).toFixed(1)+'px');
      art.style.setProperty('--mx',(x*100).toFixed(1)+'%');art.style.setProperty('--my',(y*100).toFixed(1)+'%')})});
    art.addEventListener('pointerleave',()=>{['--px','--py','--mx','--my'].forEach(p=>art.style.removeProperty(p))});
  }
}

/* ---------- Header: hide on scroll down, progress bar, scrollspy ---------- */
const header=$('.header'),bar=$('#scrollProgress'),mega=$('#megaPanel'),nav=$('#nav');
let lastY=scrollY,ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  bar?.style.setProperty('--p',max>0?(y/max).toFixed(4):0);
  const menuOpen=nav?.classList.contains('open')||(mega&&!mega.hidden)||document.querySelector('dialog[open]');
  if(y<220||y<lastY-6||menuOpen)header.classList.remove('is-hidden');
  else if(y>lastY+6)header.classList.add('is-hidden');
  lastY=y;ticking=false})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
header.addEventListener('focusin',()=>header.classList.remove('is-hidden'));
if('IntersectionObserver'in window){
  const links=$$('#nav a[href^="#"]');
  const spy=new IntersectionObserver(es=>es.forEach(en=>{const a=links.find(l=>l.getAttribute('href')==='#'+en.target.id);if(a)a.classList.toggle('is-current',en.isIntersecting)}),{rootMargin:'-45% 0px -50% 0px'});
  links.forEach(l=>{const t=document.querySelector(l.getAttribute('href'));if(t)spy.observe(t)});
  // tuck the floating button where the page already offers contact
  const fab=$('#contactOpen'),tuck=new Set();
  const fio=new IntersectionObserver(es=>{es.forEach(en=>en.isIntersecting?tuck.add(en.target):tuck.delete(en.target));fab?.classList.toggle('is-tucked',tuck.size>0)},{threshold:.15});
  ['.store-grid','footer'].forEach(s=>{const el=$(s);if(el)fio.observe(el)});
}

/* ---------- Scroll reveals ---------- */
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const t=en.target;t.classList.add('in');if(t.classList.contains('is-split'))t.classList.add('split-in');if(t.dataset.count)countUp(t);io.unobserve(t)}),{rootMargin:'0px 0px -10% 0px'}):null;
function watch(el,cls,delay){if(!el)return;if(cls)el.classList.add(cls);if(delay)el.style.setProperty('--d',delay+'ms');if(io&&motion())io.observe(el);else{el.classList.add('in','split-in');if(el.dataset.count)el.textContent=el.dataset.count}}
['.feature-content h2','.editorial-copy h2','.heritage>h2','#tienda .section-heading h2','#coleccion-real .catalog-heading-clean h2'].forEach(s=>{const h=$(s);if(h){split(h);watch(h)}});
$$('.stats>div').forEach((d,i)=>watch(d,'rv',i*90));
$$('.stats b').forEach(b=>watch(b));
['.heritage>.eyebrow','.real-credit','.footer-mark'].forEach(s=>watch($(s),'rv'));
['.feature-art','.editorial-art'].forEach(s=>watch($(s),'rv-clip'));
// counters
const years=new Date().getFullYear()-1979,yc=$('#yearsCount');if(yc&&years>0){yc.dataset.count=years;yc.textContent=years}
function countUp(el){const end=Number(el.dataset.count)||0;if(!motion()){el.textContent=end;return}const t0=performance.now(),dur=1600;
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=Math.round(end*e);if(k<1)requestAnimationFrame(step)};el.textContent='0';requestAnimationFrame(step)}

/* ---------- Card tilt + glare (mouse only) ---------- */
const track=$('#atelierTrack');
if(track&&fine.matches){
  let tr=0;
  track.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!motion()||track.classList.contains('dragging'))return;const card=e.target.closest('.real-card');if(!card)return;
    cancelAnimationFrame(tr);tr=requestAnimationFrame(()=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      card.classList.add('is-tilting');card.style.setProperty('--ry',((x-.5)*8).toFixed(2)+'deg');card.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg');
      card.style.setProperty('--gx',(x*100).toFixed(1)+'%');card.style.setProperty('--gy',(y*130).toFixed(1)+'%')})});
  $$('.real-card').forEach(c=>c.addEventListener('mouseleave',()=>{c.classList.remove('is-tilting');['--rx','--ry'].forEach(p=>c.style.removeProperty(p))}));
}

/* ---------- Magnetic buttons ---------- */
if(fine.matches)$$('.magnetic').forEach(b=>{
  b.addEventListener('pointermove',e=>{if(!motion())return;const r=b.getBoundingClientRect();b.style.translate=`${((e.clientX-r.left)/r.width-.5)*10}px ${((e.clientY-r.top)/r.height-.5)*8}px`});
  b.addEventListener('pointerleave',()=>{b.style.translate=''});
});

/* ---------- Catalog wishlist ---------- */
const WKEY='ramces-v3-wishlist';
const slug=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let wish=[];try{wish=JSON.parse(localStorage.getItem(WKEY))||[]}catch{}if(!Array.isArray(wish))wish=[];
const cards=$$('.real-card');
const cardInfo=card=>{const im=card.querySelector('.real-image img'),a=card.querySelector('.real-image');
  return {id:card.dataset.wishId,name:card.dataset.name,meta:card.querySelector('.real-info small')?.textContent||'',img:im?.dataset.detailSrc||im?.getAttribute('src')||'',url:a?.href||'',category:card.dataset.category,metal:card.dataset.metal,card}};
cards.forEach(card=>{const id=slug(card.dataset.name||'');card.dataset.wishId=id;const b=document.createElement('button');b.type='button';b.className='wish';b.dataset.wish=id;b.innerHTML=icon('heart');card.append(b)});
const saveWish=()=>{try{localStorage.setItem(WKEY,JSON.stringify(wish))}catch{}};
function syncWish(bump){
  wish=wish.filter(id=>cards.some(c=>c.dataset.wishId===id));
  $$('.wish').forEach(b=>{const on=wish.includes(b.dataset.wish),name=b.closest('.real-card')?.dataset.name||'';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Quitar de favoritos: ':'Guardar en favoritos: ')+name)});
  const c=$('#favoriteCount');if(c){c.textContent=wish.length;c.hidden=!wish.length;if(bump){c.classList.remove('bump');c.offsetWidth;c.classList.add('bump')}}
}
function toggleWish(id,btn){const on=wish.includes(id);wish=on?wish.filter(x=>x!==id):[...wish,id];saveWish();syncWish(!on);
  if(btn&&!on&&motion()){btn.classList.remove('pop');btn.offsetWidth;btn.classList.add('pop');setTimeout(()=>btn.classList.remove('pop'),650)}
  toast(on?'Eliminado de favoritos':'Guardado en tus favoritos ♡');if($('#drawer').open)renderWish()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wish]');if(b){e.preventDefault();e.stopPropagation();toggleWish(b.dataset.wish,b.classList.contains('wish')?b:null)}},true);
syncWish(false);

function openCard(card){const trigger=card.querySelector('[data-real-model]')||card.querySelector('.real-image');trigger?.click()}
function cardThumbnail(photo){
  return photo?`<img src="${esc(photo)}" alt="" loading="lazy">`:'';
}
function renderWish(){
  const body=$('#drawerBody');$('#drawerTitle').textContent='Tus favoritos';
  const list=wish.map(id=>cards.find(c=>c.dataset.wishId===id)).filter(Boolean).map(cardInfo);
  if(!list.length){body.innerHTML=`<div class="wish-empty">${icon('heart')}<h3>Aún no hay favoritos</h3><p>Toca el corazón de cualquier joya para guardarla aquí y consultarlas todas juntas.</p><button class="button dark" data-close-drawer>Explorar la colección</button></div>`;return}
  const msg='Hola, me interesan estas piezas de Ramce’s:\n'+list.map(p=>`• ${p.name}${p.url?' — '+p.url:''}`).join('\n');
  body.innerHTML=list.map((p,i)=>`<div class="wish-item${p.img?'':' wish-item-text'}" style="animation-delay:${i*50}ms">${cardThumbnail(p.img)}<div><small>${esc(p.meta)}</small><b>${esc(p.name)}</b><button type="button" class="wish-open" data-open-card="${esc(p.id)}">Ver pieza</button></div><button type="button" class="wish-remove" data-wish="${esc(p.id)}" aria-label="Quitar ${esc(p.name)}">${icon('close')}</button></div>`).join('')+
   `<div class="wish-cta"><a class="button dark" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${icon('message')} Consultar ${list.length===1?'esta pieza':'las '+list.length+' piezas'} por WhatsApp</a><button class="button outline" data-close-drawer>Seguir explorando</button></div><p class="muted">Tu selección se guarda solo en este navegador.</p>`;
}
const favBtn=$('#favoriteOpen');
if(favBtn)favBtn.onclick=()=>{const d=$('#dialog');if(d.open)$('#closeDialog').click();renderWish();if(!$('#drawer').open)$('#drawer').showModal()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-open-card]');if(!b)return;const card=cards.find(c=>c.dataset.wishId===b.dataset.openCard);if(!card)return;$('#drawer').close();openCard(card)});

/* ---------- Gift finder on the real catalog ---------- */
const occasions={
  amor:{label:'Amor o aniversario',words:['corazon','solitario','rubies','flor','zafiro']},
  fe:{label:'Fe y protección',words:['cristo','virgen','expedito']},
  cumple:{label:'Cumpleaños',words:['circon','floral','amatista','zafiro','aros','corona']},
  diario:{label:'Un detalle diario',words:['bolita','rombo','pulsera','aros','estrella','cintillo']}
};
const chips=(name,opts,checked)=>`<div class="chip-row">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}" ${v===checked?'checked':''}><span>${l}</span></label>`).join('')}</div>`;
function giftFinder(){
  const d=$('#dialog');if(d.open)$('#closeDialog').click();
  if($('#drawer').open)$('#drawer').close();
  $('#dialogTitle').textContent='Asistente de regalos';
  $('#dialogBody').innerHTML=`<div class="message-content" style="max-width:760px"><span class="eyebrow">UN DETALLE CON SENTIDO</span><h2>¿Qué quieres celebrar?</h2><p>Elige la ocasión y te sugerimos piezas de la colección real de Ramce’s.</p>
   <form class="gift-steps" id="giftForm"><fieldset><legend>Ocasión</legend>${chips('occ',Object.entries(occasions).map(([k,v])=>[k,v.label]),'amor')}</fieldset>
   <fieldset><legend>Tipo de joya</legend>${chips('cat',[['all','Cualquiera'],['Anillos','Anillos'],['Colgantes','Colgantes'],['Pulseras','Pulseras'],['Aros','Aros']],'all')}</fieldset>
   <fieldset><legend>Metal</legend>${chips('metal',[['all','Cualquiera'],['Oro','Oro 18k'],['Plata','Plata 925']],'all')}</fieldset></form>
   <div aria-live="polite" id="giftResults"></div><p class="muted">Precio y disponibilidad se confirman directamente con la joyería.</p></div>`;
  d.classList.remove('studio-expanded','product-flight','product-flight-done');
  if(!d.open)d.showModal();d.scrollTop=0;
  const form=$('#giftForm');
  const update=()=>{const f=new FormData(form),occ=occasions[f.get('occ')],cat=f.get('cat'),metal=f.get('metal');
    const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
    const list=cards.map(cardInfo).filter(p=>(cat==='all'||p.category===cat)&&(metal==='all'||p.metal===metal))
      .map(p=>({p,score:occ.words.reduce((s,w)=>s+(norm(p.name).includes(w)?2:0),0)+(p.card.dataset.modelId?1:0)}))
      .sort((a,b)=>b.score-a.score).slice(0,6);
    $('#giftResults').innerHTML=list.length?`<div class="gift-results">${list.map(({p},i)=>`<button type="button" class="gift-card" data-open-card="${esc(p.id)}" style="animation-delay:${i*60}ms">${cardThumbnail(p.img)}<span><small>${esc(p.meta)}</small><b>${esc(p.name)}</b></span></button>`).join('')}</div>`:'<p class="notice">No hay piezas con esa combinación. Prueba con otro tipo o metal.</p>'};
  form.addEventListener('change',update);update();
}
['giftOpen','footerGift','megaGift'].forEach(id=>{const b=document.getElementById(id);if(b)b.onclick=()=>{mega&&(mega.hidden=true);giftFinder()}});

/* ---------- Small conveniences ---------- */
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){e.preventDefault();$('#searchOpen')?.click()}});
$('#toTop')?.addEventListener('click',()=>scrollTo({top:0,behavior:motion()?'smooth':'instant'}));
})();
