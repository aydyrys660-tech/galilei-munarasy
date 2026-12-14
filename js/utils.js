/* Көмекші функциялар: сан форматы, localStorage, Canvas, денелерді салу, графиктер */
'use strict';

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=(x,d=2)=>(isFinite(x)?x:0).toFixed(d).replace('.',',').replace('-','−');
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- canvas helpers ---------- */
function fitCanvas(cv){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  const w=Math.max(10,Math.round(r.width*d)),h=Math.max(10,Math.round(r.height*d));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c,w:r.width,h:r.height}}
function niceStep(range,n){const raw=range/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;return(m<1.5?1:m<3?2:m<7?5:10)*p}
function drawBall(c,x,y,r,col,alpha=1){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,shade(col,-.45));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()}
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=p<0?0:255,a=Math.abs(p);r=Math.round((t-r)*a+r);g=Math.round((t-g)*a+g);b=Math.round((t-b)*a+b);return`rgb(${r},${g},${b})`}
function drawBody(c,kind,x,y,col,alpha=1,s=1){
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(s,s);
  if(kind==='ball'){c.restore();drawBall(c,x,y,9*s,col,alpha);return}
  if(kind==='tennis'){c.restore();drawBall(c,x,y,10*s,'#C9DB2E',alpha);c.save();c.globalAlpha=alpha;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.4;c.beginPath();c.arc(x-12*s,y,10*s,-.7,.7);c.stroke();c.beginPath();c.arc(x+12*s,y,10*s,Math.PI-.7,Math.PI+.7);c.stroke();c.restore();return}
  if(kind==='paper'){c.fillStyle='#E9EEF2';c.strokeStyle='#9AA9B6';c.lineWidth=1;c.beginPath();const pts=[[-9,-3],[-5,-9],[2,-8],[8,-5],[10,2],[5,8],[-2,9],[-8,6]];pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(-5,-4);c.lineTo(3,1);c.lineTo(-1,6);c.moveTo(4,-6);c.lineTo(2,2);c.stroke();c.restore();return}
  if(kind==='feather'){c.rotate(-.5);c.scale(.85,.85);c.fillStyle='#F4EEDF';c.strokeStyle='#C9B98F';c.lineWidth=1;c.beginPath();c.moveTo(0,-16);c.quadraticCurveTo(9,-6,3,14);c.lineTo(0,16);c.lineTo(-3,14);c.quadraticCurveTo(-8,-6,0,-16);c.fill();c.stroke();c.strokeStyle='#A8956A';c.beginPath();c.moveTo(0,-14);c.lineTo(0,20);c.stroke();c.restore();return}
  if(kind==='para'){c.fillStyle=col;c.beginPath();c.moveTo(-22,-14);c.quadraticCurveTo(0,-38,22,-14);c.quadraticCurveTo(11,-18,0,-14);c.quadraticCurveTo(-11,-18,-22,-14);c.fill();c.strokeStyle='rgba(230,238,245,.7)';c.lineWidth=.8;c.beginPath();c.moveTo(-21,-14);c.lineTo(-2,4);c.moveTo(21,-14);c.lineTo(2,4);c.moveTo(0,-14);c.lineTo(0,4);c.stroke();c.fillStyle='#E6EDF4';c.beginPath();c.arc(0,4,3.2,0,7);c.fill();c.fillRect(-2.5,6,5,8);c.restore();return}
  c.restore();
}

/* ---------- chart ---------- */
function chart(cv,o){
  const {c,w,h}=fitCanvas(cv);c.clearRect(0,0,w,h);
  const L=46,R=10,T=10,B=34,pw=w-L-R,ph=h-T-B;
  const xs=niceStep(o.xmax,5),ys=niceStep(o.ymax,4);
  const xmax=Math.ceil(o.xmax/xs-1e-9)*xs||xs,ymax=Math.ceil(o.ymax/ys-1e-9)*ys||ys;
  const X=x=>L+x/xmax*pw,Y=y=>T+ph-y/ymax*ph;
  c.font='11px Onest,system-ui';c.fillStyle='#9BA5CC';c.strokeStyle='rgba(160,180,255,.10)';c.lineWidth=1;
  c.textAlign='center';c.textBaseline='top';
  for(let x=0;x<=xmax+1e-9;x+=xs){c.beginPath();c.moveTo(X(x),T);c.lineTo(X(x),T+ph);c.stroke();c.fillText(fmt(x,xs<1?(xs<.1?2:1):0),X(x),T+ph+5)}
  c.textAlign='right';c.textBaseline='middle';
  for(let y=0;y<=ymax+1e-9;y+=ys){c.beginPath();c.moveTo(L,Y(y));c.lineTo(L+pw,Y(y));c.stroke();c.fillText(fmt(y,ys<1?1:0),L-6,Y(y))}
  c.strokeStyle='rgba(200,210,255,.45)';c.lineWidth=1.3;c.beginPath();c.moveTo(L,T);c.lineTo(L,T+ph);c.lineTo(L+pw,T+ph);c.stroke();
  c.fillStyle='#C9D0F2';c.font='600 11px Onest,system-ui';c.textAlign='right';c.textBaseline='bottom';c.fillText(o.xlabel,L+pw,T+ph+30);
  c.save();c.translate(11,T);c.rotate(-Math.PI/2);c.textAlign='right';c.textBaseline='middle';c.fillText(o.ylabel,0,0);c.restore();
  c.save();c.beginPath();c.rect(L,T-2,pw+2,ph+4);c.clip();
  for(const s of o.series){if(!s.pts.length)continue;c.strokeStyle=s.color;c.lineWidth=s.width||2.2;c.setLineDash(s.dash?[6,5]:[]);
    if(s.dots){c.fillStyle=s.color;for(const p of s.pts){c.beginPath();c.arc(X(p[0]),Y(p[1]),4.2,0,7);c.fill()}continue}
    c.beginPath();s.pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke()}
  c.restore();c.setLineDash([]);
}
