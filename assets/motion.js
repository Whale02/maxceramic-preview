/* layered reveal, mask and scroll-depth effects, deliberately independent of existing animations */
(()=>{const rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const targets=[...document.querySelectorAll('#products .sec-head,#products .soft-product-card,#buyer-programs h2,#buyer-programs .editorial-pathway,#manufacturing h2,#markets .legacy-market-head,#markets .market-market-numbers,#case-studies .market-cases-top,#company h2,#company .person,#insights .insights-head,#insights .insight-card,#rfq h2,.motion-journey')];
 const masks=[...document.querySelectorAll('#case-studies .market-cases-gallery,#manufacturing .soft-film-viewport')];
 if(rm || !('IntersectionObserver' in window)) return;
 document.documentElement.classList.add('motion-motion-ready');
 targets.forEach((n,i)=>{n.classList.add('motion-reveal');if(n.matches('#products .soft-product-card,#buyer-programs .editorial-pathway,#insights .insight-card'))n.style.setProperty('--motion-delay',((i%3)*80)+'ms')});
 masks.forEach(n=>n.classList.add('motion-mask'));
 const all=[...targets,...masks];const observer=new IntersectionObserver((entries)=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('motion-in');observer.unobserve(target)}}),{threshold:.1,rootMargin:'0px 0px -6% 0px'});
 all.forEach(n=>observer.observe(n));
 const imgs=[...document.querySelectorAll('#case-studies .market-case img')];let running=false;
 function tick(){running=false;const mid=window.innerHeight/2;for(const im of imgs){const r=im.getBoundingClientRect();if(r.top>window.innerHeight+300||r.bottom< -300)continue;const p=Math.max(-1,Math.min(1,(r.top+r.height/2-mid)/(window.innerHeight+r.height)*2));im.style.setProperty('--motion-img-y',(p*14).toFixed(1)+'px')}}
 addEventListener('scroll',()=>{if(!running){running=true;requestAnimationFrame(tick)}},{passive:true});tick();
})();