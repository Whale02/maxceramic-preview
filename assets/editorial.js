(function(){'use strict';
const by=(q,r=document)=>r.querySelector(q);const all=(q,r=document)=>[...r.querySelectorAll(q)];
function processViewer(){const buttons=all('.editorial-stage'),im=by('#editorial-process-image'),title=by('#editorial-process-title'),num=by('#editorial-process-number'),note=by('#editorial-stage-note');if(!im||!buttons.length)return;
buttons.forEach((b,i)=>b.addEventListener('click',()=>{
 if(b.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(x=>{x.classList.remove('is-selected');x.setAttribute('aria-pressed','false')});b.classList.add('is-selected');b.setAttribute('aria-pressed','true');
 const swap=()=>{im.src=b.dataset.src;im.alt=b.dataset.alt;title.textContent=b.dataset.title;num.textContent=String(i+1).padStart(2,'0')+' / 06';note.textContent=b.dataset.detail;im.style.opacity='1'};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){swap();return;}im.style.opacity='.25';setTimeout(swap,170);
}));}
function mobileMenu(){if(by('#buyerMenuToggle')&&by('#buyerMobileNav'))return;const b=by('.site-head .menu'),nav=by('.site-head .navlinks');if(!b||!nav)return;
b.removeAttribute('onclick');b.setAttribute('aria-label','Open navigation');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','editorial-mobile-nav');
const menu=document.createElement('nav');menu.className='editorial-mobile-menu';menu.id='editorial-mobile-nav';menu.setAttribute('aria-label','Mobile navigation');menu.innerHTML=nav.innerHTML+'<a href="#rfq">Chat with us</a>';
document.body.appendChild(menu);
function close(){menu.classList.remove('is-open');document.body.classList.remove('editorial-menu-open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open navigation');b.textContent='☰';}
b.addEventListener('click',()=>{const open=!menu.classList.contains('is-open');if(open){menu.classList.add('is-open');document.body.classList.add('editorial-menu-open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Close navigation');b.textContent='✕';}else close();});
all('a',menu).forEach(a=>a.addEventListener('click',close));addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('is-open')){close();b.focus()}});addEventListener('resize',()=>{if(innerWidth>850)close()});}
function reveal(){const els=all('.editorial-reveal');if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('editorial-shown'));return;}
const ob=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('editorial-shown');ob.unobserve(e.target)}})},{threshold:.1});els.forEach(el=>ob.observe(el));}
function progress(){const bar=by('#progress');if(!bar)return;let pending=false;addEventListener('scroll',()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{const d=document.documentElement;bar.style.transform='scaleX('+Math.min(1,d.scrollTop/Math.max(1,d.scrollHeight-d.clientHeight))+')';pending=false})},{passive:true});}
function lazy3d(){const details=by('.editorial-3d-disclosure');if(!details)return;details.addEventListener('toggle',()=>{if(details.open){const target=by('#modelStage');if(target)target.style.transform='none'}})}

function buyerExperience(){
 if(!document.body||!document.body.classList.contains('mc-home'))return;
 // The new product-led hero has a static picture. Avoid keeping eight hidden
 // slides in the DOM or requesting large factory imagery for a hidden element.
 const oldSlides=by('.hero.base-cinematic .base-hero-media');
 if(oldSlides)oldSlides.remove();
 const products={
  't3036-one-piece-toilet':'T3036',
  't821-wall-hung-toilet':'T-821',
  'b006-above-counter-basin':'B006',
  't2894-one-piece-toilet':'T2894',
  'pvc-vanity-series':'PVC Vanity Series',
  't2160a-bidet':'T-2160A'
 };
 all('.premium-product-grid > .soft-product-card').forEach(function(card){
  const filename=(card.getAttribute('href')||'').split('/').pop();
  const model=products[filename];
  if(!model||!card.parentNode)return;
  const tile=document.createElement('article');tile.className='mc-product-tile';
  const action=document.createElement('a');action.className='mc-tile-add';
  action.href='wholesale/mixed-container?model='+encodeURIComponent(model);
  action.setAttribute('data-cart-add',model);action.setAttribute('data-mc-label','');
  action.textContent='+ Add to list';
  card.parentNode.insertBefore(tile,card);tile.appendChild(card);tile.appendChild(action);
 });
 // The single shared cart script also powers the catalogue and SKU details.
 if(!document.getElementById('mc-buyer-cart-script')){
  const link=document.createElement('link');link.rel='stylesheet';link.href='assets/buyer-list.css';
  document.head.appendChild(link);
  const script=document.createElement('script');script.id='mc-buyer-cart-script';
  script.src='assets/buyer-list.js';script.defer=true;
  script.setAttribute('data-quote-url','wholesale/mixed-container');
  document.body.appendChild(script);
 }
}

function init(){processViewer();mobileMenu();reveal();progress();lazy3d();buyerExperience()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
