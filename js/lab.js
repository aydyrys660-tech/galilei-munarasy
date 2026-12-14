/* Виртуалды зертхана: симуляция, камера, көрсеткіштер, h(t) және v(t) графиктері */
'use strict';

/* ---------- LAB ---------- */
const lab=(()=>{
  const cv=$('#labCv');
  const st={H:20,planet:'earth',two:false,A:'steel',B:'feather',air:true,strobe:.1,speed:1,running:false,lanes:[],t:0,done:false};
  fillSelect($('#lPlanet'),PLANETS,'earth');fillSelect($('#lA'),BODIES,'steel');fillSelect($('#lB'),BODIES,'feather');
  function env(){const p=PLANETS[st.planet];return{g:p.g,rho:p.rho,air:st.air&&p.rho>0}}
  function reset(){
    st.running=false;st.t=0;st.done=false;
    const keys=st.two?[st.A,st.B]:[st.A];
    st.lanes=keys.map((k,i)=>({k,b:BODIES[k],col:COLORS[i],y:st.H,v:0,a:0,landed:false,tL:0,vL:0,hist:[[0,st.H,0]],strobe:[st.H],nextS:st.strobe}));
    $('#lRun').textContent='Түсіру';$('#result').classList.remove('on');
    drawAll();
  }
  function step(dtTotal){
    const e=env();const dt=0.0005;let n=Math.ceil(dtTotal/dt);const h=dtTotal/n;
    for(let i=0;i<n;i++){
      st.t+=h;
      for(const L of st.lanes){if(L.landed)continue;
        const a=accel(L.b,e,L.v),v2=L.v+a*h,y2=L.y-(L.v+v2)/2*h;
        if(y2<=0){const f=L.y/(L.y-y2);L.tL=st.t-h+f*h;L.vL=L.v+(v2-L.v)*f;L.y=0;L.v=L.vL;L.a=accel(L.b,e,L.v);L.landed=true;L.hist.push([L.tL,0,L.vL]);continue}
        L.y=y2;L.v=v2;L.a=a;
        if(st.strobe>0&&st.t>=L.nextS-1e-9){L.strobe.push(L.y);L.nextS+=st.strobe}
        const last=L.hist[L.hist.length-1];if(st.t-last[0]>=0.01)L.hist.push([st.t,L.y,L.v]);
      }
    }
    if(st.lanes.every(L=>L.landed)){st.running=false;st.done=true;finish()}
  }
  function drawChamber(){
    const {c,w,h}=fitCanvas(cv);
    const top=70,bot=h-56,rx=50,span=bot-top;
    drawSky(c,w,h,st.planet,bot+8);
    const Y=y=>bot-y/st.H*span;
    // ruler strip
    c.fillStyle='rgba(4,7,24,.55)';c.fillRect(0,0,rx+22,bot+8);
    const major=niceStep(st.H,8),minor=major/5;
    c.strokeStyle='rgba(230,236,255,.7)';c.lineWidth=1;c.beginPath();c.moveTo(rx,top);c.lineTo(rx,bot);c.stroke();
    c.font='600 11px Onest,system-ui';c.fillStyle='#E9EDFF';c.textAlign='right';c.textBaseline='middle';
    for(let v=0;v<=st.H+1e-9;v+=minor){const y=Y(v);const isM=Math.abs(v/major-Math.round(v/major))<1e-6;c.beginPath();c.moveTo(rx,y);c.lineTo(rx+(isM?16:7),y);c.stroke();if(isM)c.fillText(fmt(v,major<1?1:0),rx-7,y)}
    c.textAlign='left';c.fillStyle='#9BA5CC';c.fillText('h, м',8,top-30);
    const vac=!env().air;
    const lanesX=st.lanes.length===2?[rx+22+(w-rx-22)*.3,rx+22+(w-rx-22)*.72]:[rx+22+(w-rx-22)*.52];
    // release clamps
    lanesX.forEach(x=>{c.fillStyle='rgba(10,14,40,.85)';c.fillRect(x-26,top-16,52,7);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x-26,top-16,52,1.5)});
    // Newton tube in vacuum
    if(vac&&PLANETS[st.planet].rho>0){lanesX.forEach(x=>{const tw=48;c.fillStyle='rgba(200,230,255,.08)';c.strokeStyle='rgba(220,240,255,.55)';c.lineWidth=1.5;c.beginPath();c.roundRect(x-tw/2,top-24,tw,bot-top+30,12);c.fill();c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.beginPath();c.moveTo(x-tw/2+7,top-10);c.lineTo(x-tw/2+7,bot-10);c.stroke();c.lineWidth=1})}
    // lanes
    st.lanes.forEach((L,i)=>{const x=lanesX[i];
      c.strokeStyle='rgba(255,255,255,.14)';c.setLineDash([3,7]);c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke();c.setLineDash([]);
      let lastY=-99;for(const sy of L.strobe){const py=Y(sy);if(py-lastY<(env().air?({feather:28,para:42,tennis:18,paper:18}[L.b.kind]||15):15))continue;lastY=py;drawBody(c,L.b.kind,x,py,L.col,.5)}
      // motion streak
      if(!L.landed&&L.v>0.5){const len=Math.min(90,L.v*span/st.H*0.06);const sg=c.createLinearGradient(0,Y(L.y)-len,0,Y(L.y));sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(1,L.col);c.globalAlpha=.55;c.strokeStyle=sg;c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(x,Y(L.y)-len);c.lineTo(x,Y(L.y));c.stroke();c.globalAlpha=1;c.lineWidth=1}
      c.save();c.shadowColor=L.col;c.shadowBlur=24;drawBody(c,L.b.kind,x,Y(L.y),L.col,1);c.restore();
      if(L.landed){const a=Math.max(0,1-(st.t-L.tL)*1.5);if(a>0){c.strokeStyle=`rgba(255,255,255,${a*.8})`;c.lineWidth=2;c.beginPath();c.ellipse(x,bot+8,40*(1.2-a)+8,6*(1.2-a)+2,0,0,7);c.stroke();c.lineWidth=1}}
      c.strokeStyle=L.col;c.lineWidth=3;c.beginPath();c.moveTo(rx+1,Y(L.y));c.lineTo(rx+22,Y(L.y));c.stroke();c.lineWidth=1;
      c.font='600 12px Onest,system-ui';const lw=c.measureText(L.b.n).width+18;c.fillStyle='rgba(6,10,28,.7)';c.beginPath();c.roundRect(x-lw/2,top-52,lw,22,11);c.fill();c.fillStyle='#fff';c.textAlign='center';c.fillText(L.b.n,x,top-41);
    });
    // bottom HUD
    c.fillStyle='rgba(6,10,28,.72)';c.fillRect(0,h-40,w,40);
    c.fillStyle='#fff';c.font='700 17px Tektur,system-ui';c.textAlign='left';c.textBaseline='middle';c.fillText('t = '+fmt(st.t,2)+' с',14,h-20);
    c.fillStyle='#C9D0F2';c.font='600 12px Onest,system-ui';c.textAlign='right';c.fillText(PLANETS[st.planet].n+(env().air?', ауа бар':', вакуум'),w-14,h-20);
  }
  function drawCharts(){
    const e=env();const tmax=Math.max(.5,...st.lanes.map(L=>L.landed?L.tL:Math.max(st.t,Math.sqrt(2*st.H/e.g))));
    const vt=Math.sqrt(2*e.g*st.H);const vmax=Math.max(1,vt,...st.lanes.map(L=>Math.abs(L.v)));
    const t0=Math.sqrt(2*st.H/e.g);const th=[],tv=[];for(let i=0;i<=60;i++){const t=t0*i/60;th.push([t,st.H-e.g*t*t/2]);tv.push([t,e.g*t])}
    chart($('#chH'),{xmax:tmax,ymax:st.H,xlabel:'t, с',ylabel:'h, м',series:[{pts:th,color:'#8892B8',dash:1,width:1.6},...st.lanes.map(L=>({pts:L.hist.map(p=>[p[0],p[1]]).concat(L.landed?[]:[[st.t,L.y]]),color:L.col}))]});
    chart($('#chV'),{xmax:tmax,ymax:vmax*1.05,xlabel:'t, с',ylabel:'v, м/с',series:[{pts:tv,color:'#8892B8',dash:1,width:1.6},...st.lanes.map(L=>({pts:L.hist.map(p=>[p[0],p[2]]).concat(L.landed?[]:[[st.t,L.v]]),color:L.col}))]});
    $('#legend').innerHTML=st.lanes.map(L=>`<span style="--c:${L.col}">${L.b.n}</span>`).join('')+'<span class="dash" style="--c:#8892B8">Вакуумдағы теория</span>';
  }
  function readouts(){
    $('#rBody').innerHTML=st.lanes.map(L=>`<tr><td><span class="dot" style="background:${L.col};color:${L.col}"></span>${L.b.n}</td><td>${fmt(L.landed?L.tL:st.t)}</td><td>${fmt(L.y)}</td><td>${fmt(L.v)}</td><td>${fmt(L.landed?0:L.a)}</td></tr>`).join('');
  }
  function drawAll(){drawChamber();drawCharts();readouts()}
  function finish(){
    const e=env();const t0=Math.sqrt(2*st.H/e.g),v0=Math.sqrt(2*e.g*st.H);
    let html=`<h4>Нәтиже: H = ${fmt(st.H,0)} м, ${PLANETS[st.planet].n}, ${e.air?'ауада':'вакуумда'}</h4>`;
    html+=`<p>Вакуумдағы теория: t₀ = √(2H/g) = <b>${fmt(t0)} с</b>, v₀ = √(2gH) = <b>${fmt(v0)} м/с</b></p>`;
    for(const L of st.lanes){const d=(L.tL-t0)/t0*100;const gExp=2*st.H/(L.tL*L.tL);
      html+=`<p><span class="dot" style="background:${L.col};color:${L.col}"></span><b>${L.b.n}:</b> t = ${fmt(L.tL,3)} с, v = ${fmt(L.vL)} м/с, g = 2H/t² = ${fmt(gExp)} м/с² ${Math.abs(d)<0.5?'— теориямен сәйкес':'— теориядан '+fmt(d,1)+' % ұзақ'}</p>`}
    if(st.lanes.length===2){const dt=Math.abs(st.lanes[0].tL-st.lanes[1].tL);html+=`<p class="muted">${dt<0.005?'Екі дене бір мезгілде түсті: вакуумда үдеу массаға тәуелсіз.':'Түсу уақыттарының айырмасы '+fmt(dt)+' с. Ауаның кедергісі жеңіл әрі жалпақ денеге көбірек әсер етеді.'}</p>`}
    html+=`<div class="btns" style="margin-top:10px"><button class="btn sm" id="toJournal">Журналға қосу</button></div>`;
    $('#result').innerHTML=html;$('#result').classList.add('on');
    $('#toJournal').onclick=()=>{for(const L of st.lanes)journal.add({body:L.k,planet:st.planet,air:e.air,h:st.H,t:+L.tL.toFixed(3),timer:'sim'});$('#toJournal').textContent='Журналға қосылды';$('#toJournal').disabled=true};
    $('#lRun').textContent='Қайта түсіру';
  }
  let raf=0,last=0;
  function loop(now){if(!st.running)return;const dt=Math.min(.05,(now-last)/1000)*st.speed;last=now;step(dt);drawAll();if(st.running)raf=requestAnimationFrame(loop)}
  function run(){if(st.done)reset();if(st.running){st.running=false;$('#lRun').textContent='Жалғастыру';return}
    st.running=true;$('#lRun').textContent='Кідірту';last=performance.now();raf=requestAnimationFrame(loop)}
  // bindings
  const H=$('#lH');const pf=()=>H.style.setProperty('--p',((H.value-H.min)/(H.max-H.min)*100)+'%');pf();H.oninput=()=>{pf();st.H=+H.value;$('#lHo').textContent=st.H+' м';reset()};
  $('#lPlanet').onchange=e=>{st.planet=e.target.value;airState();reset()};
  $('#lA').onchange=e=>{st.A=e.target.value;reset()};
  $('#lB').onchange=e=>{st.B=e.target.value;reset()};
  $('#lAir').onchange=e=>{st.air=e.target.checked;reset()};
  $('#lStrobe').onchange=e=>{st.strobe=+e.target.value;reset()};
  function setMode(two){st.two=two;$('#mOne').setAttribute('aria-pressed',!two);$('#mTwo').setAttribute('aria-pressed',two);$('#fieldB').hidden=!two;reset()}
  $('#mOne').onclick=()=>setMode(false);$('#mTwo').onclick=()=>setMode(true);
  $$('#speedSeg button').forEach(b=>b.onclick=()=>{st.speed=+b.dataset.s;$$('#speedSeg button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#lRun').onclick=run;$('#lReset').onclick=reset;
  function airState(){const p=PLANETS[st.planet];const a=$('#lAir');a.disabled=p.rho===0;$('#airHint').textContent=p.rho===0?'Айда атмосфера жоқ — қозғалыс әрқашан вакуумда.':p.rho>10?'Шолпанның атмосферасы Жердікінен 50 есе тығыз.':'Өшірсең — вакуум (Ньютон түтігі).'}
  addEventListener('resize',()=>{if($('#view-lab').classList.contains('on'))drawAll()});
  reset();
  return{resize:drawAll,preset(o){Object.assign(st,o);reset()}};
})();
