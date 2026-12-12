/* intersection-aware cinematic motion; no extra controls or layout shifts. */
(()=>{
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const one=(q)=>document.querySelector(q);
  const cases=one('#case-studies .market-cases-gallery');
  const cards=[...document.querySelectorAll('#case-studies .project-project-card')];
  const watched=['#case-studies .market-cases-gallery','#markets .legacy-market-grid','#company .contact-grid','#insights .insights-grid','#buyer-programs .editorial-pathways'].map(one).filter(Boolean);
  watched.forEach(el=>el.classList.add('cinematic-section-in'));
  document.documentElement.classList.add('cinematic-ready');
  const showObserver=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      target.classList.add('cinematic-visible');showObserver.unobserve(target);
    });
  },{threshold:.06,rootMargin:'0px 0px -2% 0px'});
  watched.forEach(n=>showObserver.observe(n));
  const products=[...document.querySelectorAll('#products .soft-product-card')];
  const productObserver=new IntersectionObserver((entries)=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      target.classList.add('cinematic-shimmer');productObserver.unobserve(target);
    });
  },{threshold:.32});
  products.forEach(p=>productObserver.observe(p));
  const journey=one('.motion-journey');
  if(journey){const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('cinematic-journey-active');observer.unobserve(target)}});
  },{threshold:.45});observer.observe(journey)}
  // Highlight whichever case passes through the visual center. All cards stay on one baseline.
  if(!cases||!cards.length)return;
  let active=false, raf=0,last=0;
  const visibility=new IntersectionObserver(entries=>{
    active=entries.some(e=>e.target===cases && e.isIntersecting);
    if(active) {if(!raf)raf=requestAnimationFrame(update)}
    else {cards.forEach(c=>c.classList.remove('cinematic-featured'));cancelAnimationFrame(raf);raf=0}
  },{rootMargin:'120px 0px',threshold:.01});
  visibility.observe(cases);
  function update(t){
    if(!active||document.hidden){raf=0;return}
    if(t-last>130){
      last=t;
      const rect=cases.getBoundingClientRect(),center=rect.left+rect.width/2;
      let focused=null,dist=Infinity;
      for(const c of cards){const r=c.getBoundingClientRect(); const d=Math.abs((r.left+r.width/2)-center);if(d<dist){dist=d;focused=c}}
      cards.forEach(c=>c.classList.toggle('cinematic-featured',c===focused));
    }
    raf=requestAnimationFrame(update);
  }
  document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&!raf)raf=requestAnimationFrame(update)});
})();
