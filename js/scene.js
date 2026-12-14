/* Фондағы жұлдыздар, басты беттегі Пиза мұнарасы анимациясы, планеталар аспаны */
'use strict';

/* ---------- background stars ---------- */
(function(){const cv=$('#stars');function draw(){const {c,w,h}=fitCanvas(cv);c.clearRect(0,0,w,h);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const n=Math.round(w*h/5200);for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,r=rnd()*1.1+.2;c.globalAlpha=.15+rnd()*.55;c.fillStyle=rnd()<.1?'#FFD9A0':rnd()<.2?'#A9E8FF':'#fff';c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1}draw();addEventListener('resize',draw)})();

/* ---------- HERO scene: Pisa tower drop ---------- */
const hero=(()=>{
  const cv=$('#heroCv');let raf=0,on=false,t0=0,stars=null,dust=[],impacted=false,cycleId=-1;
  const PRE=.9,T=2.2,HOLD=2.2,NF=6,Hm=56,g=9.81,tF=Math.sqrt(2*Hm/g);
  const hudT=$('#hudT'),hudH=$('#hudH'),hudV=$('#hudV');
  function initStars(w,h){stars=[];let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;const n=Math.round(w*h/2300);for(let i=0;i<n;i++)stars.push({x:r()*w,y:r()*h*.82,r:r()*1.3+.2,p:r()*6.28,s:.4+r()*1.8,c:r()<.12?'#FFD9A0':r()<.25?'#B5EBFF':'#fff'});stars.w=w;stars.h=h}
  function neb(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  function arch(c,x,y,w,h){c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w/2);c.arc(x,y-h+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,y);c.closePath();c.fill()}
  function tower(c,x,y,H,W,tilt){
    c.save();c.translate(x,y);c.rotate(tilt);
    const body=H*.88,lv=[.2,.13,.13,.13,.13,.14,.14];
    const gr=c.createLinearGradient(-W/2,0,W/2,0);gr.addColorStop(0,'#2B2747');gr.addColorStop(.3,'#BDB3CF');gr.addColorStop(.52,'#F7EEE8');gr.addColorStop(.78,'#A79BBE');gr.addColorStop(1,'#35304F');
    // glow behind
    c.save();c.shadowColor='rgba(255,170,90,.45)';c.shadowBlur=60;c.fillStyle=gr;c.fillRect(-W/2,-body,W,body);c.restore();
    let yy=0;
    lv.forEach((f,i)=>{const hh=f*body;c.fillStyle=gr;c.fillRect(-W/2,-yy-hh,W,hh);
      const cols=i===0?5:9;
      for(let k=0;k<cols;k++){const th=-1.25+k*2.5/(cols-1);const ax=Math.sin(th)*W/2*.9;const aw=Math.max(1.5,Math.cos(th)*W/(i===0?7:12));
        c.fillStyle=i===0?'rgba(60,50,90,.35)':`rgba(18,14,40,${.55+.3*(1-Math.cos(th))})`;arch(c,ax,-yy-hh*.12,aw,hh*.7)}
      c.fillStyle='rgba(255,245,235,.75)';c.fillRect(-W/2-W*.04,-yy-hh-2,W*1.08,3.5);
      yy+=hh});
    // bell chamber
    const bw=W*.66,bh=H*.12;const gb=c.createLinearGradient(-bw/2,0,bw/2,0);gb.addColorStop(0,'#2B2747');gb.addColorStop(.5,'#F2E8E4');gb.addColorStop(1,'#35304F');
    c.fillStyle=gb;c.fillRect(-bw/2,-body-bh,bw,bh);for(let k=0;k<6;k++){const th=-1.1+k*2.2/5;c.fillStyle='rgba(18,14,40,.8)';arch(c,Math.sin(th)*bw/2*.85,-body-bh*.15,Math.max(1.5,Math.cos(th)*bw/9),bh*.65)}
    c.fillStyle='rgba(255,245,235,.8)';c.fillRect(-bw/2-3,-body-bh-3,bw+6,4);
    // warm floodlight from below
    const fl=c.createLinearGradient(0,0,0,-body);fl.addColorStop(0,'rgba(255,150,60,.42)');fl.addColorStop(.5,'rgba(255,150,60,.08)');fl.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=fl;c.fillRect(-W/2,-body,W,body);
    c.restore();
  }
  function draw(now,el){
    const {c,w,h}=fitCanvas(cv);if(!stars||stars.w!==w||stars.h!==h)initStars(w,h);
    const time=now/1000;
    let gsky=c.createLinearGradient(0,0,0,h);gsky.addColorStop(0,'#04071A');gsky.addColorStop(.5,'#0C1342');gsky.addColorStop(.8,'#2A1D5C');gsky.addColorStop(1,'#4A2650');c.fillStyle=gsky;c.fillRect(0,0,w,h);
    neb(c,w*.8,h*.12,w*.38,'rgba(123,92,255,.32)');neb(c,w*.15,h*.25,w*.3,'rgba(61,214,245,.10)');neb(c,w*.62,h*.95,w*.55,'rgba(255,130,70,.22)');
    for(const s of stars){c.globalAlpha=.3+.7*Math.abs(Math.sin(time*s.s*.5+s.p));c.fillStyle=s.c;c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill()}c.globalAlpha=1;
    // moon
    const mr=Math.min(w,h)*.055,mx=w*.93,my=h*.16;neb(c,mx,my,mr*4,'rgba(220,230,255,.18)');
    let mg=c.createRadialGradient(mx-mr*.3,my-mr*.3,mr*.1,mx,my,mr);mg.addColorStop(0,'#FFFFFF');mg.addColorStop(1,'#B9C0DA');c.fillStyle=mg;c.beginPath();c.arc(mx,my,mr,0,7);c.fill();
    c.fillStyle='rgba(120,130,170,.35)';[[.3,-.2,.22],[-.35,.25,.16],[.1,.4,.12]].forEach(([a,b,r])=>{c.beginPath();c.arc(mx+a*mr,my+b*mr,r*mr,0,7);c.fill()});
    // ground
    const gy=h*.87;
    c.fillStyle='#120E2E';c.beginPath();c.moveTo(0,gy+6);for(let x=0;x<=w;x+=40)c.lineTo(x,gy-18-14*Math.sin(x*.004)-8*Math.sin(x*.013));c.lineTo(w,h);c.lineTo(0,h);c.fill();
    const hz=c.createLinearGradient(0,gy-40,0,gy+10);hz.addColorStop(0,'rgba(255,140,80,0)');hz.addColorStop(1,'rgba(255,140,80,.18)');c.fillStyle=hz;c.fillRect(0,gy-40,w,50);
    c.fillStyle='#0A0820';c.fillRect(0,gy,w,h-gy);
    const gl=c.createLinearGradient(0,gy,0,gy+3);gl.addColorStop(0,'rgba(255,190,120,.7)');gl.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=gl;c.fillRect(0,gy,w,3);
    // tower
    const small=w<900;const tw=Math.min(w*.07,h*.09),th=h*(small?.42:.62),tx=small?w*.8:w*.66,tilt=.07;
    tower(c,tx,gy,th,tw,tilt);
    const topX=tx+Math.sin(tilt)*th*.88+Math.cos(tilt)*tw*.5+34,topY=gy-Math.cos(tilt)*th*.88+12,D=gy-10-topY;
    // phase
    const tau=Math.max(0,Math.min(1,(el-PRE)/T));const yb=topY+D*tau*tau;const k=Math.min(NF,Math.floor(tau*NF+1e-6));
    // laser lines + ghosts + brackets
    for(let i=0;i<=k;i++){const y=topY+D*(i/NF)**2;c.strokeStyle='rgba(61,214,245,.28)';c.setLineDash([2,6]);c.beginPath();c.moveTo(topX+18,y);c.lineTo(Math.min(w-20,topX+190),y);c.stroke();c.setLineDash([]);
      if(i<k||tau>=1){c.save();c.shadowColor='rgba(255,170,60,.7)';c.shadowBlur=14;drawBall(c,topX,y,9,'#FFB547',.6);c.restore()}}
    c.font='700 15px Tektur,system-ui';c.textAlign='left';
    for(let i=1;i<=k;i++){const y1=topY+D*((i-1)/NF)**2,y2=topY+D*(i/NF)**2,bx=topX+36;c.strokeStyle='#3DD6F5';c.lineWidth=1.6;c.beginPath();c.moveTo(bx,y1+3);c.lineTo(bx+8,y1+3);c.lineTo(bx+8,y2-3);c.lineTo(bx,y2-3);c.stroke();c.lineWidth=1;
      c.fillStyle='#3DD6F5';c.shadowColor='#3DD6F5';c.shadowBlur=10;c.fillText(String(2*i-1),bx+16,(y1+y2)/2+5);c.shadowBlur=0}
    // streak
    if(tau>0&&tau<1){const ys=topY+D*Math.max(0,tau-.12)**2;const sg=c.createLinearGradient(0,ys,0,yb);sg.addColorStop(0,'rgba(255,181,71,0)');sg.addColorStop(1,'rgba(255,181,71,.7)');c.strokeStyle=sg;c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(topX,ys);c.lineTo(topX,yb);c.stroke();c.lineWidth=1}
    // ball with glow
    c.save();c.shadowColor='rgba(255,170,60,.95)';c.shadowBlur=34;drawBall(c,topX,yb,10,'#FFB547',1);c.restore();
    // flash on strobe
    const ph=tau*NF-Math.floor(tau*NF);if(tau>0&&tau<1&&ph<.12&&!reduced){c.fillStyle=`rgba(200,230,255,${.07*(1-ph/.12)})`;c.fillRect(0,0,w,h)}
    // impact
    if(tau>=1){if(!impacted){impacted=true;for(let i=0;i<46;i++){const a=Math.PI+Math.random()*Math.PI,s=60+Math.random()*220;dust.push({x:topX,y:gy-2,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,l:1})}}
      const ta=el-PRE-T;const rr=ta*260;c.strokeStyle=`rgba(255,200,120,${Math.max(0,.8-ta*.6)})`;c.lineWidth=2;c.beginPath();c.ellipse(topX,gy,rr,rr*.16,0,0,7);c.stroke();c.lineWidth=1;
      if(ta<.15){neb(c,topX,gy,160,`rgba(255,190,110,${.5*(1-ta/.15)})`)}}
    for(const p of dust){c.globalAlpha=Math.max(0,p.l)*.8;c.fillStyle='#FFD7A3';c.fillRect(p.x,p.y,2,2)}c.globalAlpha=1;
    // HUD
    const tt=tau*tF;hudT.textContent=fmt(tt,2)+' с';hudH.textContent=fmt(Math.max(0,Hm-g*tt*tt/2),1)+' м';hudV.textContent=fmt(g*tt,1)+' м/с';
  }
  let last=0;
  function loop(now){if(!on)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    for(const p of dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt*.8}dust=dust.filter(p=>p.l>0);
    const cyc=PRE+T+HOLD;const el=((now-t0)/1000)%cyc;const id=Math.floor((now-t0)/1000/cyc);if(id!==cycleId){cycleId=id;impacted=false}
    draw(now,el);raf=requestAnimationFrame(loop)}
  return{start(){if(reduced){draw(0,PRE+T+.6);return}if(on)return;on=true;t0=last=performance.now();cycleId=-1;raf=requestAnimationFrame(loop)},stop(){on=false;cancelAnimationFrame(raf)},draw}
})();
addEventListener('resize',()=>{if(reduced&&$('#view-home').classList.contains('on'))hero.start()});

/* ---------- planet skies for the lab chamber ---------- */
const SKY={earth:['#0E2A6B','#3B78C9','#9BCBF0'],moon:['#010208','#04060F','#090C19'],mars:['#26110D','#7E3D24','#D88C58'],venus:['#3A260A','#A06E1C','#E9BC6A'],jupiter:['#3E2618','#A9784C','#E7CFA8']};
const GROUND={earth:['#2E6B3A','#173A20'],moon:['#9A9AA3','#55555F'],mars:['#A8482A','#5E2412'],venus:['#7A5426','#3E2A12'],jupiter:['#6B4329','#2F1D12']};
function drawSky(c,w,h,planet,bot){
  const s=SKY[planet];const g=c.createLinearGradient(0,0,0,bot);g.addColorStop(0,s[0]);g.addColorStop(.6,s[1]);g.addColorStop(1,s[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
  let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  if(planet==='moon'){for(let i=0;i<120;i++){c.globalAlpha=.3+r()*.7;c.fillStyle='#fff';c.beginPath();c.arc(r()*w,r()*bot,r()*1.2+.2,0,7);c.fill()}c.globalAlpha=1;
    const ex=w*.78,ey=bot*.2,er=Math.min(26,w*.06);const eg=c.createRadialGradient(ex-er*.3,ey-er*.3,2,ex,ey,er);eg.addColorStop(0,'#BFE3FF');eg.addColorStop(.6,'#2F6FC0');eg.addColorStop(1,'#12306A');c.fillStyle=eg;c.beginPath();c.arc(ex,ey,er,0,7);c.fill()}
  if(planet==='earth'){c.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<6;i++){const x=r()*w,y=r()*bot*.8,rw=30+r()*60;c.beginPath();c.ellipse(x,y,rw,rw*.28,0,0,7);c.ellipse(x+rw*.4,y-6,rw*.5,rw*.25,0,0,7);c.fill()}}
  if(planet==='jupiter'){for(let i=0;i<14;i++){c.fillStyle=i%2?'rgba(120,70,40,.18)':'rgba(255,240,215,.12)';c.fillRect(0,bot*i/14,w,bot/14*(0.6+r()*.8))}}
  if(planet==='venus'){c.fillStyle='rgba(255,215,140,.16)';c.fillRect(0,0,w,bot)}
  if(planet==='mars'){c.fillStyle='rgba(240,160,110,.10)';c.fillRect(0,bot*.5,w,bot*.5)}
  const gg=GROUND[planet];const gr=c.createLinearGradient(0,bot,0,h);gr.addColorStop(0,gg[0]);gr.addColorStop(1,gg[1]);c.fillStyle=gr;c.fillRect(0,bot,w,h-bot);
  if(planet==='moon'||planet==='mars'){c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<7;i++){c.beginPath();c.ellipse(r()*w,bot+6+r()*(h-bot-10),6+r()*14,2+r()*3,0,0,7);c.fill()}}
  c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,bot,w,1.5);
}
