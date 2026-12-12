(() => {
  'use strict';
  // Keep the ambient film moving unless motion reduction is requested.
  const ribbon = document.querySelector('.soft-film-track');
  if (!ribbon) return;
  // A hover stops travel so detailed imagery can be inspected without click targets.
  const wrapper = ribbon.closest('.soft-film-viewport');
  if(wrapper){
    wrapper.addEventListener('mouseenter', () => ribbon.style.animationPlayState = 'paused');
    wrapper.addEventListener('mouseleave', () => ribbon.style.animationPlayState = 'running');
  }
})();
