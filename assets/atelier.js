/* Horizontal carousel for the real catalog. Native touch scrolling + mouse drag + explicit controls. */
(()=>{'use strict';
 const track=document.getElementById('atelierTrack'),root=track?.closest('.atelier-carousel');if(!root)return;
 const prev=document.getElementById('atelierPrev'),next=document.getElementById('atelierNext'),range=document.getElementById('atelierRange'),progress=document.getElementById('atelierProgress'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const cards=()=>Array.from(track.querySelectorAll('.real-card:not([hidden])'));
 let raf=0,target=null,settle=0,drag=null,suppressClick=false,visibleBefore=new Set(),animateEntries=false;
 const max=()=>Math.max(0,track.scrollWidth-track.clientWidth);
 const perPage=()=>Number(getComputedStyle(root).getPropertyValue('--atelier-visible'))||4;
 const offset=(c)=>c.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft;
 function update(){raf=0;const list=cards(),left=track.scrollLeft,right=left+track.clientWidth,end=max();let current=[];
 list.forEach((c,i)=>{const x=offset(c),w=c.getBoundingClientRect().width;if(x+w*.5>=left-2&&x+w*.5<=right+2)current.push(i)});
 const first=current[0],last=current.at(-1);const caption=list.length?(first===undefined?`${list.length} piezas`:`${first+1}–${last+1} de ${list.length}`):'Sin resultados';if(range.textContent!==caption)range.textContent=caption;
 prev.disabled=left<=2;next.disabled=left>=end-2;root.classList.toggle('is-static',end<=2);root.classList.toggle('is-empty',!list.length);
 progress.style.width=(end<=2?100:Math.min(100,((left+track.clientWidth)/(end+track.clientWidth))*100))+'%';
 const seen=new Set(current.map(i=>list[i]));if(animateEntries&&!motion.matches&&!drag){let n=0;for(const card of seen){if(!visibleBefore.has(card)){const visual=card.querySelector('.real-image'),info=card.querySelector('.real-info');[visual,info].forEach((el,i)=>el?.animate([{opacity:.7,translate:`0 ${i?8:5}px`},{opacity:1,translate:'0 0'}],{duration:430,delay:Math.min(n*45,120)+i*35,easing:'cubic-bezier(.22,1,.36,1)'}));n++}}}visibleBefore=seen;
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 function move(direction){const list=cards();if(!list.length)return;const limit=max(),base=target??track.scrollLeft,positions=[0];
 for(let i=perPage();i<list.length;i+=perPage()){const x=Math.min(limit,offset(list[i]));if(x>positions.at(-1)+2)positions.push(x)}if(limit>positions.at(-1)+2)positions.push(limit);
 const dest=direction>0?(positions.find(x=>x>base+3)??limit):([ ...positions ].reverse().find(x=>x<base-3)??0);
 target=dest;animateEntries=true;track.scrollTo({left:dest,behavior:motion.matches?'instant':'smooth'});clearTimeout(settle);settle=setTimeout(()=>{target=null;animateEntries=false;schedule()},850);schedule();}
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',()=>{schedule();clearTimeout(settle);settle=setTimeout(()=>{target=null;animateEntries=false;schedule()},180)},{passive:true});
 track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:max(),behavior:motion.matches?'instant':'smooth'})}});
 track.addEventListener('pointerdown',e=>{target=null;animateEntries=false;if(e.pointerType!=='mouse'||e.button!==0||max()<=2)return;drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft,active:false};});
 track.addEventListener('dragstart',e=>e.preventDefault());
 window.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(!drag.active&&Math.abs(dx)>7){drag.active=true;track.classList.add('dragging');track.setPointerCapture(e.pointerId)}if(drag.active){track.scrollLeft=drag.left-dx;e.preventDefault()}},{passive:false});
 function stop(e){if(!drag||drag.id!==e.pointerId)return;const was=drag.active;drag=null;track.classList.remove('dragging');if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);if(was){suppressClick=true;setTimeout(()=>suppressClick=false,100);const list=cards(),left=track.scrollLeft;let nearest=list.reduce((a,c)=>Math.abs(Math.min(max(),offset(c))-left)<Math.abs(Math.min(max(),offset(a))-left)?c:a,list[0]);if(nearest)track.scrollTo({left:Math.min(max(),offset(nearest)),behavior:motion.matches?'instant':'smooth'})}schedule()}
 window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);track.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('atelier:filter',()=>{clearTimeout(settle);target=null;animateEntries=false;track.scrollTo({left:0,behavior:'instant'});visibleBefore.clear();update();if(!motion.matches){cards().slice(0,perPage()).forEach((c,i)=>c.animate([{opacity:.3,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:400,delay:i*40,easing:'cubic-bezier(.22,1,.36,1)'}))}});
 if('ResizeObserver'in window)new ResizeObserver(schedule).observe(track);else window.addEventListener('resize',schedule);update();
})();
