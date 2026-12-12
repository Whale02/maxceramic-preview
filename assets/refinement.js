/* motion — progressive enhancement, never hides interactive content without observers */
(()=>{const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce || !('IntersectionObserver' in window))return;
const headings=[...document.querySelectorAll('#products h2,#buyer-programs h2,#manufacturing h2,#markets h2,#case-studies h2,#company h2,#insights h2,#rfq h2')];
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('refine-entered');observer.unobserve(e.target)}}},{threshold:0.15,rootMargin:'0px 0px -7% 0px'});
for(const n of headings){n.classList.add('refine-heading');observer.observe(n)}
document.documentElement.classList.add('refine-motion-on');
const globe=document.querySelector('#markets .legacy-map-fallback');const imgs=[...document.querySelectorAll('#case-studies .market-case img')];
let pending=false;function render(){pending=false;const height=window.innerHeight;for(const img of imgs){const r=img.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>height)continue;const shift=((r.top+r.height*.5-height*.5)/(height+r.height))*18;img.style.setProperty('--refine-case-shift',Math.max(-13,Math.min(13,shift)).toFixed(2)+'px')}
if(globe){const r=globe.parentElement.getBoundingClientRect();if(r.top<height&&r.bottom>0){const rel=(r.top+r.height*.5-height*.5)/(height+r.height);globe.style.setProperty('--refine-globe-scroll',Math.max(-11,Math.min(11,-rel*30)).toFixed(2)+'px')}}}
function schedule(){if(!pending){pending=true;requestAnimationFrame(render)}}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});schedule();
})();