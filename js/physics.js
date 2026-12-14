/* Физикалық модель: планеталар, денелер, үдеу, түсу уақытын сандық есептеу */
'use strict';

/* ---------- data ---------- */
const PLANETS={
  earth:{n:'Жер',g:9.81,rho:1.225},
  moon:{n:'Ай',g:1.62,rho:0},
  mars:{n:'Марс',g:3.71,rho:0.020},
  venus:{n:'Шолпан',g:8.87,rho:65},
  jupiter:{n:'Юпитер',g:24.79,rho:0.16}
};
const BODIES={
  steel:{n:'Болат шар',m:0.5,A:0.00196,Cd:0.47,kind:'ball'},
  tennis:{n:'Теннис добы',m:0.058,A:0.00353,Cd:0.55,kind:'tennis'},
  paper:{n:'Мыжылған қағаз',m:0.005,A:0.00283,Cd:0.5,kind:'paper'},
  feather:{n:'Қауырсын',m:0.0005,A:0.004,Cd:1.2,kind:'feather'},
  para:{n:'Парашютші',m:80,A:25,Cd:1.5,kind:'para'}
};
const COLORS=['#FFB547','#3DD6F5'];
function fillSelect(sel,obj,val){sel.innerHTML=Object.entries(obj).map(([k,o])=>`<option value="${k}">${o.n}${o.g?` (g = ${fmt(o.g)} м/с²)`:''}</option>`).join('');if(val)sel.value=val}

/* ---------- physics ---------- */
function accel(b,env,v){const k=env.air?0.5*env.rho*b.Cd*b.A:0;return env.g-k*v*Math.abs(v)/b.m}
function dropTime(b,env,H){ // fast numeric solution
  let y=H,v=0,t=0;const dt=0.0005;
  while(y>0&&t<600){const a=accel(b,env,v);const v2=v+a*dt;const y2=y-(v+v2)/2*dt;
    if(y2<=0){const f=y/(y-y2);return{t:t+f*dt,v:v+(v2-v)*f}}y=y2;v=v2;t+=dt}
  return{t,v};
}
