/* Бөлімдер арасындағы навигация және іске қосу */
'use strict';

/* ---------- router ---------- */
const views=['home','theory','lab','journal','work','quiz','about'];
function go(v,push=true){if(!views.includes(v))v='home';
  $$('.view').forEach(s=>s.classList.toggle('on',s.id==='view-'+v));
  $$('nav.tabs button').forEach(b=>{if(b.dataset.go===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  if(push)try{history.replaceState(null,'','#'+v)}catch(e){}
  window.scrollTo(0,0);
  if(v==='lab')lab.resize();
  if(v==='journal')journal.render();
  if(v==='home')hero.start();else hero.stop();document.body.classList.toggle('home',v==='home');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();go(b.dataset.go)}});

/* ---------- init ---------- */
go((location.hash||'#home').slice(1),false);
addEventListener('hashchange',()=>go(location.hash.slice(1),false));
