(function(){
 'use strict';
 var root=document.documentElement, themes=['obsidian','noir','porcelain'];
 var stored='obsidian';try{var t=localStorage.getItem('maxceramic-base-theme');if(themes.includes(t))stored=t}catch(e){}
 root.setAttribute('data-base-theme',stored);
 function addThemeControl(){
  var panel=document.createElement('div'); panel.className='base-theme-panel';
  panel.innerHTML='<button type="button" class="base-theme-launch" aria-controls="base-theme-menu" aria-expanded="false">◐ &nbsp;Preview palettes</button><div class="base-theme-options" id="base-theme-menu" hidden><strong>Explore three directions</strong><button type="button" data-theme="obsidian"><span class="base-theme-swatch" style="background:linear-gradient(90deg,#111 55%,#eadcb8 55%)"></span> Obsidian · Gold</button><button type="button" data-theme="noir"><span class="base-theme-swatch" style="background:linear-gradient(90deg,#030303 55%,#c9a254 55%)"></span> Noir · Brass</button><button type="button" data-theme="porcelain"><span class="base-theme-swatch" style="background:linear-gradient(90deg,#f8f6f0 55%,#ad8d52 55%)"></span> Porcelain · Bronze</button><small>Preview only. Your selection is saved in this browser.</small></div>';
  document.body.appendChild(panel);
  var launch=panel.querySelector('.base-theme-launch'),menu=panel.querySelector('.base-theme-options');
  launch.addEventListener('click',function(){var open=menu.hidden;menu.hidden=!open;launch.setAttribute('aria-expanded',String(open))});
  menu.querySelectorAll('[data-theme]').forEach(function(b){b.addEventListener('click',function(){var theme=b.getAttribute('data-theme');root.setAttribute('data-base-theme',theme);try{localStorage.setItem('maxceramic-base-theme',theme)}catch(e){}sync()})});
  function sync(){menu.querySelectorAll('[data-theme]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-theme')===root.getAttribute('data-base-theme')))})}sync();
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){menu.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus()}});
 }
 function hero(){
  var hero=document.querySelector('.hero.base-cinematic');if(!hero)return;
  var slides=[].slice.call(hero.querySelectorAll('.base-hero-slide')),
   dots=[].slice.call(hero.querySelectorAll('.base-dot')),
   counter=hero.querySelector('.base-hero-count'),annotation=hero.querySelector('.base-hero-annotation'),
   prev=hero.querySelector('[data-dir="-1"]'),next=hero.querySelector('[data-dir="1"]'),play=hero.querySelector('.base-play');
  if(!slides.length)return;
  var index=0, paused=false,hover=false,focus=false,timer=null,reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),mobile=window.matchMedia('(max-width:850px)');
  function show(i){index=(i+slides.length)%slides.length;slides.forEach(function(s,n){var active=n===index;s.classList.toggle('is-active',active);s.setAttribute('aria-hidden',String(!active))});
    dots.forEach(function(d,n){d.setAttribute('aria-current',String(n===index))});
    if(counter)counter.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    if(annotation)annotation.textContent=slides[index].getAttribute('data-label')||'Illustrative imagery';
  }
  function canAuto(){return !paused&&!reduce.matches&&!document.hidden}
  function stop(){if(timer){clearInterval(timer);timer=null}}
  function schedule(){stop();if(canAuto())timer=setInterval(function(){show(index+1)},5100)}
  function pauseManual(){paused=true;if(play){play.textContent='▶';play.setAttribute('aria-label','Resume slideshow')}schedule()}
  if(prev)prev.addEventListener('click',function(){show(index-1);pauseManual()});if(next)next.addEventListener('click',function(){show(index+1);pauseManual()});
  dots.forEach(function(d,n){d.addEventListener('click',function(){show(n);pauseManual()})});
  if(play)play.addEventListener('click',function(){paused=!paused;play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',paused?'Resume slideshow':'Pause slideshow');schedule()});
  hero.addEventListener('mouseenter',function(){hover=true;schedule()});hero.addEventListener('mouseleave',function(){hover=false;schedule()});
  hero.addEventListener('focusin',function(){focus=true;schedule()});hero.addEventListener('focusout',function(e){if(!hero.contains(e.relatedTarget)){focus=false;schedule()}});
  hero.addEventListener('keydown',function(e){if(document.activeElement.closest('.base-hero-controls')){if(e.key==='ArrowRight'){e.preventDefault();show(index+1);pauseManual()}if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);pauseManual()}}});
  document.addEventListener('visibilitychange',schedule);
  if(reduce.addEventListener)reduce.addEventListener('change',schedule);
  if(mobile.addEventListener)mobile.addEventListener('change',schedule);
  show(0);schedule();
 }
 function revealSections(){
  if(!('IntersectionObserver' in window))return;
  var seen=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('base-inview');seen.unobserve(e.target)}})},{threshold:.10});
  document.querySelectorAll('.reveal').forEach(function(el){seen.observe(el)});
 }
 function init(){if(document.body&&document.body.classList.contains('mc-home')){root.setAttribute('data-base-theme','porcelain');revealSections();return}addThemeControl();hero();revealSections()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();
