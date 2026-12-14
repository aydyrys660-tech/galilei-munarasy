/* Өлшеу журналы: кесте, g, Δg, ε, ең кіші квадраттар әдісі, CSV экспорт */
'use strict';

/* ---------- JOURNAL ---------- */
const journal=(()=>{
  let rows=store.get('gl_rows',[]);
  fillSelect($('#jPlanet'),PLANETS,'earth');fillSelect($('#jBody'),BODIES,'steel');
  function randn(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
  function measure(h){const p=PLANETS[$('#jPlanet').value];const e={g:p.g,rho:p.rho,air:$('#jAir').checked&&p.rho>0};
    const r=dropTime(BODIES[$('#jBody').value],e,h);const timer=$('#jTimer').value;
    let t=r.t;if(timer==='hand')t=Math.max(.05,t+randn()*0.045);t=+t.toFixed(timer==='hand'?2:3);
    add({body:$('#jBody').value,planet:$('#jPlanet').value,air:e.air,h,t,timer})}
  function add(r){rows.push(r);store.set('gl_rows',rows);render(true)}
  function stats(){
    const gs=rows.map(r=>2*r.h/(r.t*r.t));const n=gs.length;const mean=gs.reduce((a,b)=>a+b,0)/n;
    const dev=gs.reduce((a,b)=>a+Math.abs(b-mean),0)/n;
    let sxy=0,sxx=0;rows.forEach(r=>{const x=r.t*r.t;sxy+=x*r.h;sxx+=x*x});const k=sxy/sxx;
    const planets=[...new Set(rows.map(r=>r.planet))];const gref=planets.length===1?PLANETS[planets[0]].g:null;
    return{gs,n,mean,dev,k,gfit:2*k,gref,planets}}
  function render(flashNew){
    const has=rows.length>0;$('#jEmpty').hidden=has;$('#jFull').hidden=!has;if(!has)return;
    const s=stats();
    $('#jBodyT').innerHTML=rows.map((r,i)=>`<tr class="${flashNew&&i===rows.length-1?'new':''}"><td>${i+1}</td><td class="l">${BODIES[r.body].n}</td><td>${PLANETS[r.planet].n}</td><td>${r.air?'бар':'жоқ'}</td><td>${fmt(r.h,1)}</td><td>${fmt(r.t,r.timer==='hand'?2:3)}</td><td>${fmt(r.t*r.t,3)}</td><td><b>${fmt(s.gs[i])}</b></td><td><button class="del" data-i="${i}" aria-label="${i+1}-жолды өшіру">×</button></td></tr>`).join('');
    const eps=s.gref?Math.abs(s.mean-s.gref)/s.gref*100:null;
    $('#jSum').innerHTML=`<div><small>Өлшеу саны</small><b>${s.n}</b></div><div><small>Орташа g, м/с²</small><b>${fmt(s.mean)}</b></div><div><small>Орташа абсолют қате Δg</small><b>${fmt(s.dev)}</b></div><div><small>Салыстырмалы қате ε</small><b>${eps===null?'—':fmt(eps,1)+'<span style="font-family:var(--body)"> %</span>'}</b></div>`;
    const tmax=Math.max(...rows.map(r=>r.t*r.t)),hmax=Math.max(...rows.map(r=>r.h));
    chart($('#fitChart'),{xmax:tmax*1.08,ymax:hmax*1.1,xlabel:'t², с²',ylabel:'h, м',series:[{pts:[[0,0],[tmax*1.08,s.k*tmax*1.08]],color:'#3DD6F5',width:2},{pts:rows.map(r=>[r.t*r.t,r.h]),color:'#FFB547',dots:1}]});
    $('#fitText').innerHTML=`Ең кіші квадраттар әдісімен тұрғызылған түзу: h = ${fmt(s.k,3)}·t². Еңісі g/2-ге тең, демек g = ${fmt(s.gfit)} м/с²`+(s.gref?` (кестелік мәні ${fmt(s.gref)} м/с²).`:'.')+(s.planets.length>1?' Назар аудар: кестеде әр түрлі аспан денелерінің өлшеулері араласып кеткен.':'')+(rows.some(r=>r.air)?' Ауа кедергісімен жасалған өлшеулер g-ны кемітеді — дәл нәтиже үшін вакуумдағы өлшеулерді қолдан.':'');
  }
  function toRows(sep){const s=stats();const head=['№','Дене','Аспан денесі','Ауа','h, м','t, с','t², с²','g = 2h/t², м/с²'];
    const lines=[head.join(sep)];rows.forEach((r,i)=>lines.push([i+1,BODIES[r.body].n,PLANETS[r.planet].n,r.air?'бар':'жоқ',fmt(r.h,2),fmt(r.t,3),fmt(r.t*r.t,4),fmt(s.gs[i],3)].join(sep)));
    lines.push('');lines.push(['','','','','','','Орташа g',fmt(s.mean,3)].join(sep));return lines.join('\r\n')}
  $('#jAdd').onclick=()=>{const h=parseFloat($('#jH').value);if(!(h>0)){msg('Биіктікті 0-ден үлкен сан етіп енгіз.');return}measure(h);msg('')};
  $('#jSeries').onclick=()=>{[2,5,10,20,40].forEach(measure);msg('5 өлшеу қосылды: 2, 5, 10, 20 және 40 м.')};
  $('#jClear').onclick=()=>{if(!rows.length)return;rows=[];store.set('gl_rows',rows);render();msg('Журнал тазаланды.')};
  $('#jBodyT').onclick=e=>{const b=e.target.closest('.del');if(!b)return;rows.splice(+b.dataset.i,1);store.set('gl_rows',rows);render()};
  let dl=null;try{if(window.claude&&typeof claude.use==='function')claude.use('downloads').then(d=>{dl=d}).catch(()=>{})}catch(e){}
  $('#jCsv').onclick=()=>{if(!rows.length){msg('Алдымен кемінде бір өлшеу жаса.');return}
    if(dl){dl.save({filename:'erkin_tusu_olsheuler.csv',data:'\ufeff'+toRows(';')}).then(()=>msg('CSV файл сақталды. Excel-де ашуға болады.')).catch(e=>msg(e&&e.code==='declined'?'Жүктеу тоқтатылды.':'Жүктеу мүмкін болмады. «Кестені көшіру» батырмасын қолдан.'));return}
    try{const blob=new Blob(['﻿'+toRows(';')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='erkin_tusu_olsheuler.csv';document.body.appendChild(a);a.click();a.remove();msg('CSV файл жүктелді. Excel-де ашуға болады.')}catch(e){msg('Жүктеу мүмкін болмады. «Кестені көшіру» батырмасын қолдан.')}};
  $('#jCopy').onclick=async()=>{if(!rows.length){msg('Алдымен кемінде бір өлшеу жаса.');return}
    try{await navigator.clipboard.writeText(toRows('\t'));msg('Кесте көшірілді. Excel-дегі A1 ұяшығына қой (Ctrl+V).')}catch(e){msg('Көшіру мүмкін болмады: браузер рұқсат бермеді.')}};
  function msg(t){$('#jMsg').textContent=t}
  return{add,render};
})();
