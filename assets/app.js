/* Ramce's V2.5 Premium — local-only demo. No payments, transmissions, accounts or tracking. */
(()=>{'use strict';const $=id=>document.getElementById(id), money=n=>Number(n).toLocaleString('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}),icon=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=name=>window.RAMCES_ASSETS?.[name]||'assets/'+name;
const key='ramces-v2-demo-';function read(k,d){try{const v=JSON.parse(localStorage.getItem(key+k));return v??d}catch{return d}}function save(k,v){try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
const original=window.RAMCES_CATALOG, mods=read('inventory',{});let items=original.map(p=>({...p,...(mods[p.id]||{})})), bag=read('bag',[]),favorites=read('favorites',[]),orders=read('orders',[]);if(!Array.isArray(bag))bag=[];if(!Array.isArray(favorites))favorites=[];if(!Array.isArray(orders))orders=[];let reservations=read('reservations',[]);if(!Array.isArray(reservations))reservations=[];let category='Todas',query='',sort='featured',drawerMode='bag',active3D=null,activeProduct=null,toastTimer;const categories=['Todas','Anillos','Aros','Collares','Pulseras','Oro','Plata'];const find=id=>items.find(p=>p.id===id);const available=id=>Math.max(0,(find(id)?.stock||0)-bag.filter(x=>x.id===id).reduce((s,x)=>s+x.qty,0));function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}function counts(){let b=bag.reduce((s,x)=>s+x.qty,0),f=favorites.length;for(const [el,n] of [[$('bagCount'),b]]){if(!el)continue;el.textContent=n;el.hidden=!n}save('bag',bag);save('favorites',favorites)}

// Shared-element transition: keep the catalog PNG visible until the interactive viewer appears.
let pendingProductFlight=null;
function cancelProductFlight(){if(pendingProductFlight){pendingProductFlight();pendingProductFlight=null}}
function productFlightOrigin(source){
  if(!source||$('dialog').open||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return null;
  const img=source.matches('img')?source:source.querySelector('img.real-png, img:not(.alt)');
  if(!img||!img.complete||!img.naturalWidth)return null;
  const r=img.getBoundingClientRect();if(r.width<10||r.height<10||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return null;
  const st=getComputedStyle(img);return {src:img.currentSrc||img.src,rect:r,padding:st.padding,fit:st.objectFit||'contain',image:img};
}
function prepareProductFlight(origin){if(origin)$('dialog').classList.add('product-flight')}
// V2.5.2: product-specific optical zoom from the photograph into the clean 3D stage.
const jewelFocus={
  '01':{x:.476,y:.591,w:.245,h:.212},
  '02':{x:.497,y:.665,w:.344,h:.147},
  '03':{x:.500,y:.649,w:.346,h:.150},
  '04':{x:.566,y:.626,w:.377,h:.166}
};
function playProductFlight(origin,stage,id){
  const focus=jewelFocus[id];
  if(!focus||!origin||!stage)return playStandardProductFlight(origin,stage);
  const dlg=$('dialog'),from=origin.rect,to=stage.getBoundingClientRect();
  if(!dlg.open||to.width<10||to.height<10){dlg.classList.remove('product-flight');return;}
  const probe=origin.image;
  if(!probe?.naturalWidth)return playStandardProductFlight(origin,stage);
  // Resolve the actual image pixels inside the padded object-fit:contain box.
  const st=getComputedStyle(probe),num=k=>parseFloat(st[k])||0;
  const cw=Math.max(1,from.width-num('paddingLeft')-num('paddingRight')),
        ch=Math.max(1,from.height-num('paddingTop')-num('paddingBottom'));
  const fit=Math.min(cw/probe.naturalWidth,ch/probe.naturalHeight),
        w=probe.naturalWidth*fit,h=probe.naturalHeight*fit;
  const left=from.left+num('paddingLeft')+(cw-w)/2,top=from.top+num('paddingTop')+(ch-h)/2;
  const ghost=document.createElement('div');ghost.className='product-flight-image jewel-focus-flight';ghost.setAttribute('aria-hidden','true');
  Object.assign(ghost.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
  const full=document.createElement('img'),core=document.createElement('img');
  for(const img of [full,core]){img.src=origin.src;img.alt='';img.draggable=false;ghost.append(img)}
  full.className='jewel-flight-full';core.className='jewel-flight-core';
  // Soft-edged focus follows the visible stone/metal; the box layer fades independently.
  const mask=`radial-gradient(ellipse ${focus.w*64}% ${focus.h*82}% at ${focus.x*100}% ${focus.y*100}%, #000 38%, #000e 62%, transparent 100%)`;
  core.style.maskImage=mask;core.style.webkitMaskImage=mask;dlg.append(ghost);
  const originalOpacity=probe.style.opacity;probe.style.opacity='0';
  const centerX=to.left+to.width*.5,centerY=to.top+to.height*.48;
  const scale=Math.min(5.5,Math.max(1.15,Math.min(to.width,to.height)*.52/(w*focus.w)));
  const mid=1+(scale-1)*.66;
  const target=k=>`translate(${centerX-left-w*focus.x*k}px,${centerY-top-h*focus.y*k}px) scale(${k})`;
  const duration=900,opts={duration,fill:'both',easing:'linear'};
  const movement=ghost.animate([
    {transform:'translate(0px,0px) scale(1)',offset:0,easing:'cubic-bezier(.25,.65,.24,1)'},
    {transform:target(mid),offset:.46,easing:'cubic-bezier(.2,.6,.25,1)'},
    {transform:target(scale),offset:.78,easing:'ease-out'},
    {transform:target(scale*1.025),offset:1}
  ],opts);
  const boxFade=full.animate([{opacity:1,offset:0},{opacity:1,offset:.09},{opacity:0,offset:.44},{opacity:0,offset:1}],opts);
  const coreFade=core.animate([{opacity:0,offset:0},{opacity:0,offset:.05},{opacity:1,offset:.22},{opacity:1,offset:.52},{opacity:0,offset:.86},{opacity:0,offset:1}],opts);
  const modelFade=stage.animate([{opacity:0,offset:0},{opacity:0,offset:.39},{opacity:1,offset:.87},{opacity:1,offset:1}],opts);
  const shell=[$('dialogTitle'),dlg.querySelector('.detail-content'),dlg.querySelector('.detail-visual .visual-controls'),dlg.querySelector('.visual-help')].filter(Boolean).map(el=>el.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:330,delay:550,easing:'ease-out',fill:'both'}));
  let finished=false;const cleanup=()=>{if(finished)return;finished=true;stage.removeEventListener('pointerdown',cleanup);probe.style.opacity=originalOpacity;ghost.remove();[movement,boxFade,coreFade,modelFade,...shell].forEach(a=>a.cancel());dlg.classList.add('product-flight-done');dlg.classList.remove('product-flight');if(pendingProductFlight===cleanup)pendingProductFlight=null};
  pendingProductFlight=cleanup;movement.finished.then(cleanup,cleanup);stage.addEventListener('pointerdown',cleanup,{once:true});
}
function playStandardProductFlight(origin,stage){
  const dlg=$('dialog');if(!origin||!stage||!dlg.open){dlg.classList.remove('product-flight');return;}
  const from=origin.rect,to=stage.getBoundingClientRect();if(to.width<10||to.height<10){dlg.classList.remove('product-flight');return;}
  const ghost=document.createElement('img');ghost.className='product-flight-image';ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.src=origin.src;
  Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px',padding:origin.padding,objectFit:origin.fit,boxSizing:'border-box'});
  dlg.append(ghost);
  const scale=Math.min(to.width/from.width,to.height/from.height)*1.06,dx=to.left+(to.width-from.width*scale)/2-from.left,dy=to.top+(to.height-from.height*scale)/2-from.top;
  const zoom=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:1,offset:0},{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:1,offset:.72},{transform:`translate(${dx}px,${dy}px) scale(${scale*1.025})`,opacity:0,offset:1}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});
  const reveal=stage.animate([{opacity:0,offset:0},{opacity:0,offset:.62},{opacity:1,offset:1}],{duration:650,easing:'linear',fill:'both'});
  const shell=[$('dialogTitle'),dlg.querySelector('.detail-content'),dlg.querySelector('.detail-visual .visual-controls'),dlg.querySelector('.visual-help')].filter(Boolean).map(el=>el.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:350,delay:220,easing:'ease-out',fill:'both'}));
  let finished=false;const cleanup=()=>{if(finished)return;finished=true;ghost.remove();[zoom,reveal,...shell].forEach(a=>a.cancel());dlg.classList.add('product-flight-done');dlg.classList.remove('product-flight');if(pendingProductFlight===cleanup)pendingProductFlight=null};
  pendingProductFlight=cleanup;zoom.finished.then(cleanup,cleanup);
  // A user can interact immediately; if they touch the viewer during the animation, finish it.
  stage.addEventListener('pointerdown',cleanup,{once:true});
}

function showModal(title,body,origin=null){cancelProductFlight();$('dialog').classList.remove('product-flight-done');dispose3D();prepareProductFlight(origin);if($('drawer').open)$('drawer').close();$('dialog').classList.remove('studio-expanded');$('dialogTitle').textContent=title;$('dialogBody').innerHTML=body;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
function dispose3D(){if(active3D){active3D.dispose?.();active3D=null}}
function closeModal(){cancelProductFlight();dispose3D();if($('dialog').open)$('dialog').close()}
function goCatalog(f='Todas',q=''){const field=$('realSearch');if(field)field.value=q;closeMega();$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');revealOfficial(f,true)}
function render(){if(!$('products')){counts();return}let list=items.filter(p=>(category==='Todas'||p.category===category||p.metal===category)&&matchesQuery(p,query));if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'es'));$('catalogTitle').textContent=query?`Resultados para “${query}”`:category==='Todas'?'Colección de prueba':category;$('filterTabs').innerHTML=categories.map(f=>`<button data-filter="${f}" class="${f===category?'active':''}" aria-pressed="${f===category}">${f}</button>`).join('');$('results').textContent=`${list.length} ${list.length===1?'pieza':'piezas'}`;$('noResults').hidden=!!list.length;$('products').innerHTML=list.map(p=>`<article class="product"><button class="product-visual" data-product="${p.id}" aria-label="Ver ${esc(p.name)}"><img src="${asset(p.model+'.webp')}" alt="Modelo ilustrativo de ${esc(p.name)}" loading="lazy" decoding="async" width="820" height="820"><img class="alt" src="${asset(p.model+'-alt.webp')}" alt="" loading="lazy" decoding="async" width="820" height="820">${p.tag?`<span class="tag">${esc(p.tag)}</span>`:''}<span class="model-mark">${icon('cube')} 360°</span></button><button class="icon-button fav ${favorites.includes(p.id)?'on':''}" data-fav="${p.id}" aria-label="${favorites.includes(p.id)?'Quitar de':'Añadir a'} favoritos: ${esc(p.name)}" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button><div class="product-info"><small>${esc(p.finish)} · ${esc(p.category)}</small><h3><button class="product-name" data-product="${p.id}">${esc(p.name)}</button></h3><span class="product-price">${money(p.price)}</span><button class="product-add" data-product="${p.id}" ${p.stock<=0?'disabled':''}>${p.stock>0?'Ver pieza':'Sin stock demo'}</button></div></article>`).join('');counts();if(typeof observeNew==='function')observeNew($('products').querySelectorAll('.product'))}
function toggleFavorite(id){if(!find(id))return;let on=favorites.includes(id);favorites=on?favorites.filter(x=>x!==id):[...favorites,id];render();if($('drawer').open&&drawerMode==='favorites')renderDrawer();if(activeProduct===id&&$('detailFav')){$('detailFav').innerHTML=icon('heart')+(on?' Guardar en favoritos':' Quitar de favoritos');$('detailFav').setAttribute('aria-pressed',String(!on))}notify(on?'Eliminado de favoritos':'Guardado en favoritos')}
function showProduct(id,studio=false,source=null){const origin=productFlightOrigin(source);let p=find(id);if(!p)return;activeProduct=id;let ring=p.category==='Anillos';showModal('Colección / '+p.category,`<div class="detail"><div class="detail-visual"><div class="detail-image" id="detailImage"><img src="${asset(p.model+'.webp')}" alt="Modelo de ${esc(p.name)}"></div><div class="visual-controls"><button data-view="front" class="active" aria-pressed="true">Vista 01</button><button data-view="alt" aria-pressed="false">Vista 02</button><button data-view="3d" aria-pressed="false">${icon('cube')} Explorar 360°</button></div><div class="visual-controls" id="rotationControls" hidden><button data-rotate="-1" aria-label="Girar izquierda">←</button><button data-rotate="1" aria-label="Girar derecha">→</button><button data-zoom="-1" aria-label="Alejar">−</button><button data-zoom="1" aria-label="Acercar">+</button><button id="resetModel">Restablecer</button><button id="expandModel" aria-pressed="false">Ampliar</button><label class="light-control">Ambiente <select id="modelLight"><option value="neutral">Estudio</option><option value="warm">Cálido</option><option value="cool">Frío</option></select></label></div><p class="visual-help" id="visualHelp">Representación digital ilustrativa.</p></div><div class="detail-content"><span class="eyebrow">RAMCE’S / CONCEPTO</span><h2>${esc(p.name)}</h2><p>${esc(p.finish)}</p><p class="price">${money(p.price)}</p><p>${esc(p.description)}</p><div class="notice">Producto y precio de demostración. No corresponde a inventario confirmado.</div>${ring?`<label for="size">Talla de ejemplo (CL)</label><select id="size"><option value="">Selecciona una talla</option>${[10,12,14,16,18,20].map(x=>`<option>${x}</option>`).join('')}</select><button id="detailSizeGuide" class="text-button small-link">¿Cuál es mi talla?</button>`:''}<button id="addDetail" class="button dark" ${available(id)<=0?'disabled':''}>${available(id)>0?'Añadir a la bolsa':'Sin unidades disponibles'} ${icon('bag')}</button><button id="reserveDetail" class="button outline" ${available(id)<=0?'disabled':''}>Reservar para retiro (demo)</button><button id="detailFav" class="button outline" aria-pressed="${favorites.includes(id)}">${icon('heart')} ${favorites.includes(id)?'Quitar de favoritos':'Guardar en favoritos'}</button><details><summary>Material y cuidados</summary><p>Acabado ilustrado: ${esc(p.finish)}. La composición, medidas y recomendaciones se confirmarán con la joyería.</p></details><details><summary>Envíos y retiro</summary><p>Las condiciones definitivas serán acordadas con la tienda. El checkout de esta versión es simulado.</p></details><details><summary>Referencia</summary><p>${esc(p.id)} · modelo conceptual.</p></details></div></div>${relatedMarkup(p)}`,origin);$('addDetail').onclick=()=>{let size=ring?$('size').value:'Única';if(!size){$('size').focus();notify('Selecciona una talla de ejemplo');return}addBag(id,size);closeModal();openDrawer('bag')};$('detailFav').onclick=()=>toggleFavorite(id);$('reserveDetail').onclick=()=>reserve(p,ring?$('size').value:'Única');if(ring)$('detailSizeGuide').onclick=()=>sizeGuide(p.id);$('expandModel').onclick=()=>{const expanded=$('dialog').classList.toggle('studio-expanded');$('expandModel').setAttribute('aria-pressed',String(expanded));$('expandModel').textContent=expanded?'Reducir':'Ampliar'};$('modelLight').onchange=e=>{$('detailImage').dataset.light=e.target.value};setView('3d');playProductFlight(origin,$('detailImage'))}
function spriteViewer(el,p){const div=document.createElement('div');div.className='sprite-view';div.setAttribute('role','img');div.setAttribute('aria-label','Secuencia de rotación de '+p.name);div.style.backgroundImage=`url("${asset(p.model+'-360.webp')}")`;el.replaceChildren(div);let frame=0,zoom=1,start=null,initial=0;const paint=()=>{let f=((Math.round(frame)%24)+24)%24;div.style.backgroundPosition=`${(f%6)*100/5}% ${Math.floor(f/6)*100/3}%`;div.style.transform=`scale(${zoom})`};paint();div.addEventListener('pointerdown',e=>{start=e.clientX;initial=frame;div.setPointerCapture?.(e.pointerId)});div.addEventListener('pointermove',e=>{if(start!==null){frame=initial+(e.clientX-start)/15;paint()}});['pointerup','pointercancel'].forEach(t=>div.addEventListener(t,()=>start=null));return {rotate:d=>{frame+=d;paint()},zoom:d=>{zoom=Math.max(.75,Math.min(1.7,zoom+d));paint()},reset:()=>{frame=0;zoom=1;paint()},dispose:()=>{}}}
function setView(mode){let p=find(activeProduct),el=$('detailImage');if(!p||!el)return;dispose3D();el.dataset.mode=mode;el.dataset.light='neutral';if($('modelLight'))$('modelLight').value='neutral';document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===mode);b.setAttribute('aria-pressed',String(b.dataset.view===mode))});$('rotationControls').hidden=mode!=='3d';$('visualHelp').textContent='Representación digital ilustrativa.';if(mode!=='3d'){el.innerHTML=`<img src="${asset(p.model+(mode==='alt'?'-alt':'')+'.webp')}" alt="Vista de ${esc(p.name)}">`;return}let canvas=document.createElement('canvas');canvas.width=960;canvas.height=960;canvas.setAttribute('aria-label','Modelo tridimensional interactivo de '+p.name);el.replaceChildren(canvas);try{let v=window.Jewels.view(canvas,p.model,{interactive:true});if(v){active3D={rotate:d=>v.rotate(d*.24,0),zoom:d=>v.zoom(d),reset:v.reset,dispose:v.dispose};$('visualHelp').textContent='Arrastra para girar libremente; usa + y − para acercar.';return}}catch(e){console.warn('WebGL no disponible',e)}active3D=spriteViewer(el,p);$('visualHelp').textContent='Vista 360° alternativa de 24 perspectivas: arrastra horizontalmente o usa las flechas.'}
function addBag(id,size){let p=find(id);if(!p||available(id)<1){notify('No hay más unidades de ejemplo');return}let line=bag.find(x=>x.id===id&&x.size===size);if(line)line.qty++;else bag.push({id,size,qty:1});counts();notify('Añadido a tu bolsa')}
function total(){return bag.reduce((s,x)=>s+(find(x.id)?.price||0)*x.qty,0)}function openDrawer(mode){closeModal();drawerMode=mode;renderDrawer();if(!$('drawer').open)$('drawer').showModal()}
function renderDrawer(){let fav=drawerMode==='favorites';$('drawerTitle').textContent=fav?'Tus favoritos':'Tu bolsa de compras';if(fav){let list=favorites.map(find).filter(Boolean);$('drawerBody').innerHTML=list.length?list.map(p=>`<div class="drawer-item"><img src="${asset(p.model+'.webp')}" alt=""><div><h3><button class="product-name" data-product="${p.id}">${esc(p.name)}</button></h3><p>${money(p.price)}</p><button class="text-button" data-product="${p.id}">Ver pieza</button></div><button class="icon-button" data-fav="${p.id}" aria-label="Quitar favorito">${icon('close')}</button></div>`).join(''):`<p>Aún no tienes favoritos.</p><button class="button dark" data-close-drawer>Descubrir colección</button>`;return}bag=bag.filter(x=>find(x.id)&&x.qty>0);counts();if(!bag.length){$('drawerBody').innerHTML='<p>Tu bolsa está vacía.</p><button class="button dark" data-close-drawer>Explorar colección</button>';return}$('drawerBody').innerHTML=bag.map((x,i)=>{let p=find(x.id);return `<div class="drawer-item"><img src="${asset(p.model+'.webp')}" alt=""><div><h3>${esc(p.name)}</h3><p>Talla: ${esc(x.size)} · ${money(p.price*x.qty)}</p><div class="quantity"><button data-qty="${i}" data-delta="-1" aria-label="Restar unidad">−</button><span>${x.qty}</span><button data-qty="${i}" data-delta="1" aria-label="Sumar unidad" ${available(x.id)<=0?'disabled':''}>+</button></div></div><button class="remove" data-remove="${i}">Quitar</button></div>`}).join('')+`<div class="total"><span>Subtotal</span><span>${money(total())}</span></div><div class="pickup-note"><b>Retiro en tienda</b><span>Selecciona esta opción al finalizar el pedido de prueba. No se confirma una fecha real.</span></div><p class="muted">Los gastos de envío no están incluidos. Precios de ejemplo.</p><button id="checkout" class="button dark">Continuar compra demo →</button><button class="button outline" data-close-drawer>Seguir explorando</button>`;$('checkout').onclick=checkout}
function checkout(){if(!bag.length)return;const sum=total();showModal('Compra de demostración',`<div class="message-content"><span class="eyebrow">PASO 01 / FINALIZAR</span><h2>Completa tu pedido de prueba</h2><p class="notice">No se realizará ningún cargo. No ingreses datos personales ni bancarios reales. El pedido solo se guarda en este navegador.</p><form id="checkoutForm"><label for="delivery">Modalidad</label><select id="delivery" class="form-control"><option>Retiro en tienda (demo)</option><option>Envío a domicilio (demo)</option></select><div id="pickupInfo" class="pickup-note"><b>Retiro en tienda · sin costo simulado</b><span>Se coordinaría una vez confirmado el pedido por la joyería. Esta demostración no reserva ni envía datos.</span></div><label for="payment">Método de pago</label><select id="payment" class="form-control"><option>Simular pago online</option><option>Simular coordinación en tienda</option></select><div class="total"><span>Total simulado</span><span>${money(sum)}</span></div><div class="form-actions"><button type="submit" class="button dark">Confirmar pedido simulado</button></div></form></div>`);$('delivery').onchange=()=>{$('pickupInfo').hidden=!$('delivery').value.startsWith('Retiro')};$('checkoutForm').onsubmit=e=>{e.preventDefault();if(bag.some(x=>bag.filter(y=>y.id===x.id).reduce((s,y)=>s+y.qty,0)>find(x.id).stock)){notify('El stock de muestra cambió; revisa tu bolsa');openDrawer('bag');return}const order={id:'DEMO-'+Date.now().toString(36).toUpperCase(),date:new Date().toISOString(),sum,delivery:$('delivery').value,payment:$('payment').value,lines:bag.map(x=>({...x,name:find(x.id).name,price:find(x.id).price})),status:'Recibido'};orders.unshift(order);save('orders',orders);for(const x of bag){find(x.id).stock-=x.qty}persistInventory();bag=[];render();showModal('Pedido de prueba confirmado',`<div class="message-content"><span class="eyebrow">PEDIDO SIMULADO</span><h2>¡Gracias por tu visita!</h2><p>Tu pedido de ejemplo fue registrado localmente.</p><p class="order-id">${esc(order.id)}</p><p>Total: ${money(sum)} · ${esc(order.delivery)}</p><p class="notice">No se ha realizado una compra real ni se han enviado datos.</p><button class="button dark" data-modal-close>Volver a la colección</button></div>`)}}
function search(){showModal('Buscar en la colección',`<div class="message-content"><h2>Encuentra tu próxima joya</h2><form id="searchForm"><div class="search-box">${icon('search')}<input id="searchInput" placeholder="Anillos, plata, colgantes…" aria-label="Buscar joyas" autocomplete="off"></div><div id="liveResults" class="live-results" aria-live="polite"></div><button class="button dark" type="submit">Ver todos los resultados →</button></form></div>`);$('searchInput').value=query;function update(){let q=$('searchInput').value.trim(),matches=items.filter(p=>matchesQuery(p,q));$('liveResults').innerHTML=`<p class="muted">${q?matches.length+' coincidencias':'Piezas destacadas'}</p>`+(matches.length?matches.slice(0,5).map(p=>miniCard(p)).join(''):'<p>No hay coincidencias. Prueba con oro, plata o anillos.</p>')};$('searchInput').oninput=update;update();$('searchForm').onsubmit=e=>{e.preventDefault();let q=$('searchInput').value.trim();closeModal();goCatalog('Todas',q)};$('searchInput').focus()}
function contact(){showModal('Atención personalizada',`<div class="message-content"><h2>Conversemos sobre tu próxima joya</h2><p>En la versión final, este espacio podrá conectarse al WhatsApp autorizado de la tienda.</p><p class="notice">No se ha configurado un número de contacto en esta demostración para evitar enviar mensajes reales por error.</p><a href="https://joyeriaramces.cl/" target="_blank" rel="noopener" class="button dark">Visitar el sitio oficial ↗</a></div>`)}
function persistInventory(){save('inventory',Object.fromEntries(items.map(p=>[p.id,{price:p.price,stock:p.stock}])))}
function admin(){showModal('Administración / modo demostración',`<div class="message-content" style="max-width:850px"><span class="eyebrow">GESTIÓN LOCAL DE EJEMPLO</span><h2>Panel de la joyería</h2><p class="notice">No es un panel seguro ni conectado a una base de datos. Sus cambios se guardan exclusivamente en este navegador.</p><h3>Inventario</h3><form id="inventoryForm"><div class="admin-scroll"><table class="admin-table"><thead><tr><th>Pieza</th><th>Precio CLP</th><th>Stock</th></tr></thead><tbody>${items.map(p=>`<tr><td>${esc(p.name)}</td><td><input type="number" min="0" max="100000000" required name="price-${p.id}" value="${p.price}" aria-label="Precio de ${esc(p.name)}"></td><td><input type="number" min="0" max="9999" required name="stock-${p.id}" value="${p.stock}" aria-label="Stock de ${esc(p.name)}"></td></tr>`).join('')}</tbody></table></div><button class="button dark" type="submit">Guardar cambios demo</button></form><div class="orders"><h3>Pedidos registrados (${orders.length})</h3>${orders.length?orders.map(o=>`<div class="notice"><b>${esc(o.id)}</b><p>${money(o.sum)} · ${esc(o.delivery)}<br>${o.lines.map(x=>`${esc(x.name)} × ${x.qty}`).join(', ')}</p><label>Estado<select class="form-control" data-order="${esc(o.id)}">${['Recibido','Preparando','Listo para retiro','Enviado','Entregado','Cancelado'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></label></div>`).join(''):'<p>No hay pedidos de demostración.</p>'}</div>${reservationAdminMarkup()}<button id="resetDemo" class="button outline">Restablecer datos de muestra</button></div>`);$('inventoryForm').onsubmit=e=>{e.preventDefault();let data=new FormData(e.target);for(let p of items){p.price=Number(data.get('price-'+p.id));p.stock=Number(data.get('stock-'+p.id))}persistInventory();render();notify('Inventario de ejemplo actualizado')};$('resetDemo').onclick=()=>{if(!confirm('¿Restablecer inventario, bolsa, favoritos y pedidos de prueba?'))return;items=original.map(p=>({...p}));bag=[];favorites=[];orders=[];reservations=[];save('reservations',reservations);persistInventory();save('orders',orders);render();admin();notify('Datos de ejemplo restablecidos')}}

// V2.3: motion, editorial navigation and local commercial demonstrations.
const motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const normal=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
function matchesQuery(p,q){let words=normal(q).trim().split(/\s+/).filter(Boolean);let hay=normal([p.name,p.category,p.metal,p.finish,p.description,p.id].join(' '));return words.every(w=>hay.includes(w))}
function miniCard(p){return `<button type="button" class="mini-card" data-product="${p.id}"><img src="${asset(p.model+'.webp')}" alt="" loading="lazy" width="82" height="82"><span><b>${esc(p.name)}</b><small>${esc(p.finish)} · ${money(p.price)}</small></span><span aria-hidden="true">→</span></button>`}
function relatedMarkup(p){let related=items.filter(x=>x.id!==p.id).sort((a,b)=>(Number(b.category===p.category)*2+Number(b.metal===p.metal))-(Number(a.category===p.category)*2+Number(a.metal===p.metal))).slice(0,3);return `<section class="related"><span class="eyebrow">COMPLETA TU ELECCIÓN</span><h3>También te podría gustar</h3><div class="related-grid">${related.map(miniCard).join('')}</div></section>`}
function sizeGuide(backId){showModal('Guía interactiva de tallas',`<div class="message-content"><span class="eyebrow">ENCUENTRA TU MEDIDA</span><h2>El ajuste perfecto</h2><p>Mide con una regla el diámetro interior de un anillo que ya te quede cómodo. No incluyas el grosor del metal.</p><div class="size-diagram" aria-hidden="true"><div class="size-circle" id="sizeCircle"><span>↔</span></div><small>Diámetro interior · dibujo no a escala</small></div><label for="diameter">Diámetro interior (mm)</label><input class="form-control" id="diameter" type="number" min="14" max="23" step="0.1" value="17.2"><p class="size-result" id="sizeResult" aria-live="polite"></p><p class="notice">Orientación para tallas de ejemplo, no una tabla oficial de Ramce’s. Confirma la talla y el sistema de medición con la joyería.</p>${backId?'<button class="button dark" id="sizeBack">Volver a la joya →</button>':'<button class="button dark" data-modal-close>Cerrar guía</button>'}</div>`);const table=[[10,15.9],[12,16.6],[14,17.2],[16,17.8],[18,18.5],[20,19.1]];let choice=14;function update(){let el=$('diameter'),d=Number(el.value);if(!el.value||!Number.isFinite(d)||d<14||d>23){$('sizeResult').textContent='Introduce una medida entre 14 y 23 mm.';choice=null;return}let nearest=table.reduce((a,b)=>Math.abs(b[1]-d)<Math.abs(a[1]-d)?b:a);choice=Math.abs(nearest[1]-d)<=.4?nearest[0]:null;$('sizeCircle').style.setProperty('--ring-size',`${Math.round(d*5)}px`);$('sizeResult').textContent=`Circunferencia aproximada: ${(Math.PI*d).toFixed(1)} mm. ${choice?'Talla demo cercana: '+choice+'.':'Sin coincidencia cercana en esta colección de muestra.'}`};$('diameter').oninput=update;update();if(backId)$('sizeBack').onclick=()=>{showProduct(backId);if(choice&&$('size'))$('size').value=String(choice)}}
function giftFinder(){showModal('Asistente de regalos',`<div class="message-content"><span class="eyebrow">UN DETALLE CON SENTIDO</span><h2>¿Qué quieres celebrar?</h2><form id="giftForm"><label for="occasion">Ocasión</label><select class="form-control" id="occasion"><option value="any">Cualquier ocasión</option><option value="love">Aniversario o amor</option><option value="birthday">Cumpleaños</option><option value="daily">Un detalle cotidiano</option></select><label for="giftBudget">Presupuesto máximo</label><select id="giftBudget" class="form-control"><option value="50000">Hasta $50.000</option><option value="100000" selected>Hasta $100.000</option><option value="150000">Hasta $150.000</option><option value="100000000">Sin límite</option></select><label for="giftCategory">Tipo de joya</label><select class="form-control" id="giftCategory">${categories.slice(0,5).map(c=>`<option>${c}</option>`).join('')}</select><button class="button dark" type="submit">Descubrir recomendaciones →</button></form><div id="giftResults" aria-live="polite"></div><p class="muted">Recomendaciones según el catálogo de muestra.</p></div>`);$('giftForm').onsubmit=e=>{e.preventDefault();let max=Number($('giftBudget').value),cat=$('giftCategory').value,occ=$('occasion').value;let preference=occ==='love'?['heart','solitaire','trilogy']:occ==='birthday'?['hoops','bracelet','pendant']:occ==='daily'?['band','chain','hoops']:[];let results=items.filter(p=>p.price<=max&&p.stock>0&&(cat==='Todas'||p.category===cat)).sort((a,b)=>Number(preference.includes(b.model))-Number(preference.includes(a.model))||a.price-b.price);$('giftResults').innerHTML=`<h3>${results.length?'Nuestras sugerencias':'Sin coincidencias'}</h3>`+(results.length?results.slice(0,4).map(miniCard).join(''):'<p>Prueba otra categoría o un presupuesto mayor.</p>')}}
function reserve(p,size){if(p.category==='Anillos'&&!size){$('size').focus();notify('Selecciona una talla de ejemplo');return}if(available(p.id)<1){notify('No hay unidades de ejemplo');return}showModal('Reserva para retiro',`<div class="message-content"><span class="eyebrow">ATENCIÓN EN TIENDA</span><h2>Reserva de demostración</h2>${miniCard(p)}<p>Talla: ${esc(size)} · ${money(p.price)}</p><p class="notice">No bloquea stock real, no envía mensajes y no solicita datos personales. La joyería deberá aprobar cualquier reserva real.</p><form id="reserveForm"><label for="pickupWindow">Preferencia de retiro (simulada)</label><select class="form-control" id="pickupWindow"><option>Próximo día de atención</option><option>Durante la semana</option><option>A coordinar con la joyería</option></select><button class="button dark" type="submit">Registrar reserva de prueba</button></form><button class="text-button" data-product="${p.id}">Volver a la joya</button></div>`);$('reserveForm').onsubmit=e=>{e.preventDefault();let r={id:'RES-'+Date.now().toString(36).toUpperCase(),product:p.id,name:p.name,size,window:$('pickupWindow').value,status:'Solicitada',date:new Date().toISOString()};reservations.unshift(r);save('reservations',reservations);showModal('Solicitud de prueba registrada',`<div class="message-content"><span class="eyebrow">RESERVA DEMO</span><h2>Tu solicitud está registrada</h2><p class="order-id">${esc(r.id)}</p><p>${esc(p.name)} · ${esc(r.window)}</p><p class="notice">Guardada solo en este navegador; no es una reserva real ni asegura disponibilidad.</p><button class="button dark" data-modal-close>Continuar explorando</button></div>`)}}
function reservationAdminMarkup(){return `<div class="orders"><h3>Reservas de prueba (${reservations.length})</h3>${reservations.length?reservations.map(r=>`<div class="notice"><b>${esc(r.id)}</b><p>${esc(r.name)} · Talla ${esc(r.size)}<br>${esc(r.window)}</p><label>Estado<select class="form-control" data-reservation="${esc(r.id)}">${['Solicitada','Confirmada demo','Lista para retiro','Retirada','Cancelada'].map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`).join('')}</select></label></div>`).join(''):'<p>No hay reservas de prueba.</p>'}</div>`}
const mega=$('megaPanel'), megaToggle=$('megaToggle');let megaTimer;
function closeMega(){clearTimeout(megaTimer);mega.hidden=true;megaToggle.setAttribute('aria-expanded','false')}
function openMega(){clearTimeout(megaTimer);mega.hidden=false;megaToggle.setAttribute('aria-expanded','true')}
megaToggle.onclick=()=>mega.hidden?openMega():closeMega();$('megaClose').onclick=()=>{closeMega();megaToggle.focus()};megaToggle.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&innerWidth>760)openMega()});$('header')?.addEventListener('mouseleave',closeMega);document.querySelector('.header').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&innerWidth>760)megaTimer=setTimeout(closeMega,160)});mega.addEventListener('pointerenter',()=>clearTimeout(megaTimer));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mega.hidden){closeMega();megaToggle.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMega()});$('megaGift').onclick=()=>{closeMega();giftFinder()};
for(let id of ['giftOpen','footerGift'])$(id).onclick=giftFinder;for(let id of ['sizeOpen','footerSize'])$(id).onclick=()=>sizeGuide();
const heroSlides=[{image:"assets/real3d/01-preview.webp",index:'01 — ATEMPORAL',title:'Joyas que cuentan<br>tu <em>historia.</em>',alt:'Anillo solitario con amatista',copy:'Descubre una nueva forma de elegir las joyas que acompañan tu historia.',filter:'Todas'},{image:"assets/real3d/03-preview.webp",index:'02 — ESENCIA',title:'Cada detalle<br>dice <em>algo.</em>',alt:'Vista previa ilustrativa de anillo de doble corazón',copy:'Celebra las pequeñas y grandes historias con una pieza especial.',filter:'Collares'},{image:"assets/real3d/02-preview.webp",index:'03 — LUZ',title:'Belleza que<br>deja <em>huella.</em>',alt:'Anillo con zafiro ovalado',copy:'Explora formas, reflejos y texturas desde una nueva perspectiva.',filter:'Pulseras'}];
/* Hero handled by v3.js */
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const pendingReveal=new Set();
const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.remove('reveal-pending');e.target.classList.add('reveal-entered');pendingReveal.delete(e.target);observer.unobserve(e.target)}}},{threshold:0,rootMargin:'0px 0px -12% 0px'}):null;
function observeNew(nodes){if(!observer||motionQuery.matches)return;Array.from(nodes).forEach((el,i)=>{if(el.classList.contains('reveal-entered')||pendingReveal.has(el)||el.hidden)return;const r=el.getBoundingClientRect();if(r.width===0||r.height===0)return;el.style.setProperty('--reveal-delay',`${(i%3)*95}ms`);if(r.top<innerHeight*.9&&r.bottom>0){el.classList.add('reveal-entered');return}if(r.bottom<=0){el.classList.add('reveal-entered');return}el.classList.add('reveal-pending');pendingReveal.add(el);observer.observe(el)})}
const revealSelectors='.categories .section-heading,.category-grid>button,.real-catalog .section-heading,.editorial-art,.editorial-copy,.catalog .section-heading,.feature-art,.feature-content,.heritage>h2,.heritage-stories>article,.service-row>div,.store-section .section-heading,.store-copy,.store-map';
observeNew(document.querySelectorAll(revealSelectors));
motionQuery.addEventListener?.('change',()=>{if(motionQuery.matches){for(const el of pendingReveal){el.classList.remove('reveal-pending');observer?.unobserve(el)}pendingReveal.clear()}else observeNew(document.querySelectorAll(revealSelectors))});
function revealOfficial(filter,scroll=true){if(filter==='Collares')filter='Colgantes';document.querySelectorAll('.real-card').forEach(el=>{const query=(document.getElementById('realSearch')?.value||'').trim().normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();const text=(el.dataset.name+' '+el.dataset.category+' '+el.dataset.metal).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();el.hidden=(filter!=='Todas'&&el.dataset.category!==filter&&el.dataset.metal!==filter)||!text.includes(query);if(el.hidden){observer?.unobserve(el);pendingReveal.delete(el);el.classList.remove('reveal-pending')}});document.querySelectorAll('.real-filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.realFilter===filter)));const count=document.querySelectorAll('.real-card:not([hidden])').length;document.getElementById('realResults').textContent=count+' piezas';document.getElementById('realEmpty').hidden=count!==0;document.dispatchEvent(new Event('atelier:filter'));if(scroll)document.querySelector('#coleccion-real').scrollIntoView({behavior:motionQuery.matches?'instant':'smooth',block:'start'})}
document.querySelectorAll('[data-real-filter]').forEach(b=>b.addEventListener('click',()=>{closeMega();document.querySelector('#nav').classList.remove('open');document.querySelector('#menu').setAttribute('aria-expanded','false');const local=!!b.closest('.catalog-selector');if(!local)document.getElementById('realSearch').value='';revealOfficial(b.dataset.realFilter,!local)}));document.getElementById('realHeroLink').onclick=()=>{document.getElementById('realSearch').value='';revealOfficial('Todas')};document.getElementById('realSearch').addEventListener('input',()=>revealOfficial(document.querySelector('.real-filters [aria-pressed=true]')?.dataset.realFilter||'Todas',false));document.getElementById('realResults').textContent=document.querySelectorAll('.real-card').length+' piezas';

let collectionViewerPromise;
function loadCollectionViewer(){
 if(window.RamcesTiara)return Promise.resolve(window.RamcesTiara);
 if(!collectionViewerPromise){
  collectionViewerPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='assets/models/tiara-viewer.js?v=3';
   const fail=()=>{
    script.remove();
    collectionViewerPromise=null;
    reject(new Error('No se pudo cargar el visor local'));
   };
   script.onload=()=>window.RamcesTiara?resolve(window.RamcesTiara):fail();
   script.onerror=fail;
   document.head.append(script);
  });
 }
 return collectionViewerPromise;
}

function watchDetailPhoto(image,fallback,onUnavailable){
 const failed=()=>{
  if(fallback&&image.getAttribute('src')!==fallback){
   image.src=fallback;
   return;
  }
  image.hidden=true;
  onUnavailable();
 };
 image.addEventListener('error',failed);
 if(image.complete&&!image.naturalWidth)failed();
}

function showRealModel(card,animateFromCard=false,startIn3D=false){
 const origin=animateFromCard?productFlightOrigin(card.querySelector('.real-image')):null;
 const {modelId:id,name,category,modelSrc}=card.dataset;
 const image=card.querySelector('.real-image img');
 const finish=card.querySelector('.real-info small').textContent,official=card.querySelector('.real-image').href,contact=card.querySelector('.real-actions a:last-child').href;
 const photo=modelSrc?(image.dataset.detailSrc||image.currentSrc||image.src):'assets/real3d/'+id+'.png';
 const glb=modelSrc||(id==='04'?'assets/models/anillo-tiara.glb':null);
 const photoHint='Selecciona Ver en 3D para explorar la joya.';
 const photoMarkup=`<img src="${esc(photo)}" alt="Vista de ${esc(name)}" referrerpolicy="no-referrer">`;
 activeProduct=null;
 showModal('Colección / '+category,`<div class="detail real-model-detail"><div class="detail-visual"><div class="detail-image real3d-stage" id="realModelStage" data-mode="photo" data-model-id="${esc(id)}">${photoMarkup}</div><div class="real-mode-switch" role="group" aria-label="Tipo de visualización"><button id="realPhotoMode" aria-pressed="true">Fotografía</button><button id="real3DMode" aria-pressed="false">${icon('cube')} Ver en 3D</button></div><div class="visual-controls real-model-controls" id="realModelControls" hidden><button data-real-rotate="-1" aria-label="Girar izquierda">←</button><button data-real-rotate="1" aria-label="Girar derecha">→</button><button data-real-zoom="-1" aria-label="Alejar">−</button><button data-real-zoom="1" aria-label="Acercar">+</button><button id="realModelReset">Restablecer</button><button id="realModelExpand" aria-pressed="false">Ampliar</button>${glb?'<button id="realModelHighDetail" aria-pressed="false" hidden>Alta definición</button>':''}</div><p class="visual-help" id="realModelHelp" aria-live="polite">${photoHint}</p></div><div class="detail-content"><span class="eyebrow">RAMCE’S / COLECCIÓN</span><h2>${esc(name)}</h2><p>${esc(finish)}</p><p class="real-model-price">Precio y disponibilidad a consultar</p><p>Explora la fotografía o activa el estudio 3D para observar la forma de la joya desde distintos ángulos.</p><a class="button dark" href="${esc(contact)}" target="_blank" rel="noopener">Consultar por WhatsApp</a><a class="button outline" href="${esc(official)}" target="_blank" rel="noopener">Ver ficha oficial ↗</a><div class="notice">Modelo reconstruido a partir de referencias visuales. No representa medidas, materiales, color o acabado exactos confirmados por la tienda.</div></div></div>`,origin);
 const el=$('realModelStage'),help=$('realModelHelp'),controls=$('realModelControls'),photoBtn=$('realPhotoMode'),modelBtn=$('real3DMode');
 const detailBtn=$('realModelHighDetail');
 function watchPhoto(){
  watchDetailPhoto(el.querySelector('img'),modelSrc&&image.dataset.detailFallbackSrc,()=>{
   help.textContent='Fotografía no disponible. Puedes consultar la ficha oficial.';
  });
 }
 watchPhoto();
 let modeEpoch=0;
 function changeMode(next){
  el.dataset.mode=next;
  photoBtn.setAttribute('aria-pressed',String(next==='photo'));
  modelBtn.setAttribute('aria-pressed',String(next==='3d'));
  controls.hidden=next!=='3d';
 }
 function restorePhoto(message){
  changeMode('photo');
  el.removeAttribute('aria-busy');
  delete el.dataset.renderer;
  el.removeAttribute('tabindex');
  el.removeAttribute('aria-label');
  el.innerHTML=photoMarkup;
  help.textContent=message;
  watchPhoto();
 }
 async function mode(next){
  if(el.dataset.mode===next)return;
  const epoch=++modeEpoch;
  const current=()=>epoch===modeEpoch&&el.isConnected&&$('dialog').open;
  cancelProductFlight();
  dispose3D();
  if(next==='photo'){
   restorePhoto(photoHint);
   return;
  }
  changeMode('3d');
  controls.hidden=true;
  help.textContent='Preparando estudio 3D…';
  el.setAttribute('aria-busy','true');
  try{
   if(glb){
    const loader=await loadCollectionViewer();
    if(!current())return;
    const canvas=document.createElement('canvas');
    canvas.className='tiara-canvas';
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Modelo 3D de '+name+'. Usa las flechas para girar y las teclas más y menos para acercar o alejar.');
    el.replaceChildren(canvas);
    const controller=new AbortController();
    active3D={dispose:()=>controller.abort()};
    const viewer=await loader.mount(canvas,glb,{
     signal:controller.signal,highDetail:true,initialScale:id==='anillo-36'?.9:1
    });
    if(!current()||controller.signal.aborted){
     viewer.dispose();
     return;
    }
    active3D=viewer;
    const instructions='Arrastra para girar 360° y usa la rueda o dos dedos para acercar.';
    help.textContent=instructions;
    detailBtn.hidden=!viewer.setHighDetail;
    detailBtn.disabled=false;
    detailBtn.setAttribute('aria-pressed','false');
    if(viewer.setHighDetail){
     async function updateDetail(){
      const on=detailBtn.getAttribute('aria-pressed')!=='true';
      detailBtn.disabled=true;
      if(on)help.textContent='Preparando la malla de alta definición…';
      try{
       await viewer.setHighDetail(on);
       if(!current())return;
       detailBtn.setAttribute('aria-pressed',String(on));
       help.textContent=instructions;
      }catch{
       if(current())help.textContent='La malla de alta definición no está disponible. Puedes seguir explorando el modelo.';
      }finally{
       if(current())detailBtn.disabled=false;
      }
     }
     detailBtn.onclick=updateDetail;
     const desktop=matchMedia('(pointer: fine)').matches;
     const enoughMemory=(navigator.deviceMemory??8)>=6&&(navigator.hardwareConcurrency??8)>=6;
     if(desktop&&enoughMemory&&!navigator.connection?.saveData)updateDetail();
    }
   }else{
    await window.loadRamcesViewer();
    if(!current())return;
    active3D=window.RamcesRealViewer.mount(el,id,help);
   }
   controls.hidden=false;
  }catch(error){
   if(!current())return;
   dispose3D();
   restorePhoto(String(error.message).includes('WebGL 2')?
    'El modo 3D requiere WebGL 2. Puedes ver la fotografía.':
    'No se pudo cargar el modelo 3D. Puedes ver la fotografía o volver a intentarlo.');
  }finally{
   if(current())el.removeAttribute('aria-busy');
  }
  if(current()&&!motionQuery.matches&&el.animate)el.animate([{opacity:.35},{opacity:1}],{duration:420,easing:'ease-out'});
 }
 if(origin)playStandardProductFlight(origin,el);
 photoBtn.onclick=()=>mode('photo');modelBtn.onclick=()=>mode('3d');controls.querySelectorAll('[data-real-rotate]').forEach(b=>b.onclick=()=>active3D?.rotate(Number(b.dataset.realRotate)));controls.querySelectorAll('[data-real-zoom]').forEach(b=>b.onclick=()=>active3D?.zoom(Number(b.dataset.realZoom)*.15));$('realModelReset').onclick=()=>active3D?.reset();$('realModelExpand').onclick=()=>{const expanded=$('dialog').classList.toggle('studio-expanded');$('realModelExpand').setAttribute('aria-pressed',String(expanded));$('realModelExpand').textContent=expanded?'Reducir':'Ampliar'};
 if(startIn3D)mode('3d');
}
function showRealPhoto(card){
 const image=card.querySelector('.real-image img'),name=card.dataset.name,finish=card.querySelector('.real-info small').textContent,official=card.querySelector('.real-image').href,contact=card.querySelector('.real-actions a:last-child').href;
 const photo=image.dataset.detailSrc||image.currentSrc||image.src,origin=productFlightOrigin(card.querySelector('.real-image'));
 activeProduct=null;
 showModal('Colección / '+card.dataset.category,`<div class="detail atelier-photo-detail"><div class="detail-visual"><button type="button" class="detail-image atelier-zoom" id="atelierZoom" aria-label="Ampliar fotografía" aria-pressed="false"><img src="${esc(photo)}" alt="${esc(name)}" referrerpolicy="no-referrer"><span class="atelier-zoom-label">＋ Ampliar</span></button><p class="visual-help" id="atelierPhotoHelp">Pulsa la fotografía para acercarte a los detalles.</p></div><div class="detail-content"><span class="eyebrow">RAMCE’S / COLECCIÓN</span><h2>${esc(name)}</h2><p>${esc(finish)}</p><p class="real-model-price">Precio y disponibilidad a consultar</p><p>Descubre los detalles de esta pieza y consulta directamente con la joyería.</p><a class="button dark" href="${esc(contact)}" target="_blank" rel="noopener">Consultar por WhatsApp</a><a class="button outline" href="${esc(official)}" target="_blank" rel="noopener">Ver ficha oficial ↗</a>${image.classList.contains('catalog-retouched')?'<p class="notice">Fotografía retocada de referencia; los detalles deben confirmarse con la joyería.</p>':''}</div></div>`,origin);
 const zoom=$('atelierZoom'),pic=zoom.querySelector('img');zoom.onclick=()=>{const on=zoom.classList.toggle('is-zoomed');zoom.setAttribute('aria-pressed',String(on));zoom.setAttribute('aria-label',on?'Alejar fotografía':'Ampliar fotografía');zoom.querySelector('span').textContent=on?'− Alejar':'＋ Ampliar'};
 const help=$('atelierPhotoHelp');
 watchDetailPhoto(pic,image.dataset.detailFallbackSrc,()=>{
  zoom.disabled=true;
  zoom.querySelector('span').hidden=true;
  help.textContent='Fotografía no disponible. Puedes consultar la ficha oficial.';
 });
 if(origin)playStandardProductFlight(origin,zoom);
}
document.addEventListener('click',e=>{const link=e.target.closest('.real-card .real-image,.real-card .real-actions a:first-child');if(!link||link.hasAttribute('data-real-model')||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const card=link.closest('.real-card');if(card.dataset.modelId||card.hasAttribute('data-official-only'))return;e.preventDefault();showRealPhoto(card)});
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-real-model]');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const card=link.closest('.real-card');
 if(!card)return;
 e.preventDefault();
 const startIn3D=Boolean(card.dataset.modelSrc&&link.closest('.real-actions'));
 showRealModel(card,!startIn3D,startIn3D);
});

function markPhoto(el){
 if(!el.classList.contains('official-photo'))return;
 const placeholder=el.nextElementSibling;
 if(!placeholder?.classList.contains('photo-unavailable'))return;
 const failed=el.complete&&el.naturalWidth===0;
 const fallback=el.dataset.fallbackSrc;
 if(failed&&fallback&&el.getAttribute('src')!==fallback){
  el.src=fallback;
  return;
 }
 el.hidden=failed;
 placeholder.hidden=!failed;
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)markPhoto(e.target)},true);document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement)markPhoto(e.target)},true);document.querySelectorAll('.official-photo').forEach(markPhoto);
let ticking=false;function scrollEffects(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{let h=document.querySelector('.header');h.classList.toggle('compact',scrollY>125);if(motionOK&&innerWidth>760){for(let el of document.querySelectorAll('.hero-art,.feature-art,.editorial-art')){let r=el.getBoundingClientRect();if(r.bottom>=0&&r.top<=innerHeight){let offset=Math.max(-20,Math.min(20,(innerHeight/2-r.top-r.height/2)*.035));el.style.setProperty('--parallax',offset+'px')}}}ticking=false})}addEventListener('scroll',scrollEffects,{passive:true});addEventListener('resize',scrollEffects,{passive:true});scrollEffects();
if($('sort'))$('sort').onchange=e=>{sort=e.target.value;render()};$('menu').onclick=()=>{let state=$('nav').classList.toggle('open');if(!state)closeMega();$('menu').setAttribute('aria-expanded',String(state))};if($('demoSearch'))$('demoSearch').onclick=search;$('searchOpen').onclick=()=>{document.getElementById('realSearch').value='';revealOfficial('Todas',false);document.getElementById('realSearch').scrollIntoView({block:'center',behavior:motionQuery.matches?'instant':'smooth'});document.getElementById('realSearch').focus({preventScroll:true})};if($('bagOpen'))$('bagOpen').onclick=()=>openDrawer('bag');$('closeDialog').onclick=closeModal;$('closeDrawer').onclick=()=>$('drawer').close();$('dialog').addEventListener('close',()=>{if(!$('dialog').open){cancelProductFlight();dispose3D()}});$('studioOpen').onclick=()=>{const card=document.querySelector('.real-card[data-model-id="01"]');if(card){showRealModel(card);$('real3DMode')?.click()}else showProduct('R005',true)};if($('adminOpen'))$('adminOpen').onclick=admin;$('demoInfo').onclick=()=>showModal('Acerca de esta demostración','<div class="message-content"><h2>Ramce’s V3 · Atelier</h2><p>Prototipo independiente para evaluación privada. Los productos, precios, tallas, stock y modelos son ilustrativos. No es la tienda oficial ni admite compras reales.</p><p>El diseño y las geometrías son originales. Antes de publicar una tienda comercial, se deben confirmar los derechos sobre marca, fotografías y catálogo, e integrar sistemas de pago, seguridad, gestión y despacho.</p></div>');
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.filter!==undefined){goCatalog(d.filter);return}if(d.product){showProduct(d.product,false,b.closest('.product')?.querySelector('.product-visual'));return}if(d.fav){toggleFavorite(d.fav);return}if(d.view){setView(d.view);return}if(d.rotate){active3D?.rotate(Number(d.rotate));return}if(d.zoom){active3D?.zoom(Number(d.zoom)*.15);return}if(b.id==='resetModel'){active3D?.reset();return}if(d.closeDrawer!==undefined){$('drawer').close();goCatalog('Todas');return}if(d.modalClose!==undefined){closeModal();return}if(d.remove!==undefined){bag.splice(Number(d.remove),1);renderDrawer();return}if(d.qty!==undefined){let x=bag[Number(d.qty)],delta=Number(d.delta);if(!x)return;if(delta>0&&available(x.id)<=0){notify('Sin más unidades disponibles');return}x.qty+=delta;if(x.qty<=0)bag.splice(Number(d.qty),1);renderDrawer();return}});document.addEventListener('change',e=>{if(e.target.dataset.reservation){let r=reservations.find(x=>x.id===e.target.dataset.reservation);if(r){r.status=e.target.value;save('reservations',reservations);notify('Reserva de ejemplo actualizada')}}if(e.target.dataset.order){let o=orders.find(x=>x.id===e.target.dataset.order);if(o){o.status=e.target.value;save('orders',orders);notify('Estado de ejemplo actualizado')}}});for(let d of [$('dialog'),$('drawer')])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});document.querySelectorAll('#nav a').forEach(a=>a.onclick=()=>{closeMega();$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')});render();})();
