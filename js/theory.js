/* Теория бөлімі: планеталар диаграммасы және есеп шығарғыш */
'use strict';

/* ---------- THEORY widgets ---------- */
(function(){
  const max=Math.max(...Object.values(PLANETS).map(p=>p.g));
  const ORB={earth:'radial-gradient(circle at 35% 35%,#BFE3FF,#2F6FC0 55%,#12306A)',moon:'radial-gradient(circle at 35% 35%,#fff,#9EA3B8 60%,#55586A)',mars:'radial-gradient(circle at 35% 35%,#FFC9A0,#C8572E 55%,#6A2410)',venus:'radial-gradient(circle at 35% 35%,#FFF1C6,#E0A84A 55%,#8A5A16)',jupiter:'repeating-linear-gradient(0deg,#E7CFA8 0 3px,#B4804F 3px 5px)'};
  $('#planetBars').innerHTML=Object.entries(PLANETS).map(([k,p],i)=>`<div class="pl"><span class="orb" style="background:${ORB[k]}"></span><span>${p.n}</span><span class="bar"><i style="width:${p.g/max*100}%;background:${k==='earth'?'linear-gradient(90deg,#F08C1E,#FFB547)':'linear-gradient(90deg,#5B47D6,#3DD6F5)'};animation-delay:${i*.08}s"></i></span><b class="num">${fmt(p.g)}</b></div>`).join('')+'<div class="hint">м/с². Дереккөз: NASA Planetary Fact Sheet.</div>';
  fillSelect($('#cPlanet'),PLANETS,'earth');
  function calc(){const k=$('#cKind').value,x=parseFloat($('#cVal').value),g=PLANETS[$('#cPlanet').value].g;const o=$('#cOut');
    if(!(x>0)){o.innerHTML='<div>0-ден үлкен сан енгіз.</div>';return}
    let r=[];
    if(k==='h'){const t=Math.sqrt(2*x/g),v=g*t;r=[`Берілгені: h = ${fmt(x)} м, g = ${fmt(g)} м/с²`,`t = √(2h/g) = √(2·${fmt(x)} / ${fmt(g)}) = <b>${fmt(t)} с</b>`,`v = g·t = ${fmt(g)}·${fmt(t)} = <b>${fmt(v)} м/с</b>`]}
    if(k==='t'){const h=g*x*x/2,v=g*x;r=[`Берілгені: t = ${fmt(x)} с, g = ${fmt(g)} м/с²`,`h = g·t²/2 = ${fmt(g)}·${fmt(x)}² / 2 = <b>${fmt(h)} м</b>`,`v = g·t = ${fmt(g)}·${fmt(x)} = <b>${fmt(v)} м/с</b>`]}
    if(k==='v'){const t=x/g,h=x*x/(2*g);r=[`Берілгені: v = ${fmt(x)} м/с, g = ${fmt(g)} м/с²`,`t = v/g = ${fmt(x)} / ${fmt(g)} = <b>${fmt(t)} с</b>`,`h = v²/(2g) = ${fmt(x)}² / (2·${fmt(g)}) = <b>${fmt(h)} м</b>`]}
    o.innerHTML=r.map(s=>`<div>${s}</div>`).join('')}
  ['#cKind','#cVal','#cPlanet'].forEach(s=>$(s).addEventListener('input',calc));calc();
})();
