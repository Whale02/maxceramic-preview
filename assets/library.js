(function(){'use strict';
const box=document.querySelector('.editorial-library');if(!box)return;
const filters=[...box.querySelectorAll('[data-topic]')].filter(x=>x.tagName==='BUTTON');
const cards=[...box.querySelectorAll('.editorial-library-row')];
const search=box.querySelector('#editorial-library-search');
const more=box.querySelector('#editorial-library-more');
const count=box.querySelector('#editorial-library-count');
let active='All',limit=9;
function update(){const query=search.value.trim().toLowerCase();const subset=cards.filter(c=>(active==='All'||c.dataset.topic===active)&&c.dataset.search.includes(query));
 cards.forEach(c=>c.hidden=!subset.includes(c)||subset.indexOf(c)>=limit);
 count.textContent=subset.length?Math.min(limit,subset.length)+' of '+subset.length+' articles shown': 'No articles found';
 more.hidden=subset.length<=limit;
}
filters.forEach(b=>b.addEventListener('click',()=>{active=b.dataset.topic;limit=9;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()}));
search.addEventListener('input',()=>{limit=9;update()});more.addEventListener('click',()=>{limit+=9;update()});update();
})();
