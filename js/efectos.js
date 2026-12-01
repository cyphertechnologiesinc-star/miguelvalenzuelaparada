/* Efectos compartidos de los tres sitios (admin 2026-12-01).
 * 1. Títulos letra por letra y 2. fila continua: portados del home de burg.cl (texto_efecto.js, logos_movimiento.js).
 * 3. Profundidad en las fotos: img-auto-parallax 0.2.1 (MIT, antfu) con mapas precalculados (data-profundidad);
 *    solo con WebGPU y conexión normal; el runtime (≈280 KB) se pide cuando la foto se acerca a la pantalla.
 * Sin JS, con movimiento reducido o sin WebGPU todo queda como está: texto normal, lista normal, foto normal. */
(()=>{
if(!matchMedia('(prefers-reduced-motion: no-preference)').matches||!('IntersectionObserver' in window))return;

/* 1. letra por letra */
function partir(el){
 let i=0;const nodos=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 while(w.nextNode())nodos.push(w.currentNode);
 const lector=document.createElement('span');lector.className='te-lector';lector.textContent=el.textContent.replace(/\s+/g,' ').trim();
 nodos.forEach(n=>{const f=document.createDocumentFragment();
  n.nodeValue.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}
   const p=document.createElement('span');p.className='te-palabra';p.setAttribute('aria-hidden','true');
   for(const c of t){const s=document.createElement('span');s.className='te-letra';s.style.setProperty('--i',i++);s.textContent=c;p.appendChild(s)}
   f.appendChild(p)});
  n.parentNode.replaceChild(f,n)});
 el.appendChild(lector)}
const ioT=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('te-on');ioT.unobserve(e.target)}}),{threshold:.2});
document.querySelectorAll('main h1,main h2').forEach(el=>{partir(el);ioT.observe(el)});

/* 2. fila continua: se duplica el contenido para que el bucle no tenga costura */
document.querySelectorAll('[data-riel]').forEach(r=>{const pista=r.firstElementChild;if(!pista)return;
 const copia=pista.cloneNode(true);copia.setAttribute('aria-hidden','true');copia.querySelectorAll('a').forEach(a=>a.tabIndex=-1);r.appendChild(copia);r.classList.add('riel-on')});

/* 3. profundidad en fotos */
const fotos=[...document.querySelectorAll('img[data-profundidad]')];
if(!fotos.length||!navigator.gpu||(navigator.connection&&navigator.connection.saveData))return;
let mod=null;
const ioF=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;ioF.unobserve(e.target);
 (mod??=import('https://cdn.jsdelivr.net/npm/img-auto-parallax-cdn@0.2.1/dist/define.mjs')).then(()=>{
  const img=e.target,p=document.createElement('img-auto-parallax');
  for(const a of ['src','alt','width','height'])p.setAttribute(a,img.getAttribute(a));
  p.setAttribute('src-depth',img.dataset.profundidad);p.setAttribute('trigger','page-hover gyro');p.setAttribute('idle','sway');p.setAttribute('strength','0.06');
  (img.closest('picture')||img).replaceWith(p)}).catch(()=>{})}),{rootMargin:'300px 0px'});
fotos.forEach(f=>ioF.observe(f));
})();
