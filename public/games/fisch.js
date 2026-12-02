(function(){
'use strict';
if(typeof THREE==='undefined'||!window.FD){document.body.innerHTML='<p style="padding:20px">필요한 파일을 불러오지 못했어요. 새로고침해 보세요.</p>';return}
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,'');
const {RAR,ZONES,ISLN,ISLE,BAITS,REGBAIT,FISH,RODS,ENCH,EXA,MUT,TOT,BOATS,GEAR,POTS,ITEMS,SPEARS,BOBS,TITLES}=window.FD;
const BAG_CAP=60;
const bagCap=()=>BAG_CAP+((typeof S!=='undefined'&&S&&S.bagPlus)|0);
let RB=0,RBADMIN=false;
const xpNeed=l=>Math.round(40*Math.pow(l,1.45));
const MUT_ORD=MUT.slice().sort((a,b)=>b.m-a.m);

/* ================= 저장 ================= */
const OLDRODP=[0,400,2200,9000,36000,140000,260000,550000,1100000,2000000,4000000,8000000,16000000,40000000];
const OLDBAITP=[0,160,1400,7000,45000,150000,600000,2500000,12000000];
const defaultSave=()=>({rv:3,coins:0,xp:0,lv:1,rod:0,rods:[0],bait:-1,bi:{},bag:[],dex:{},mdex:{},q:null,ench:{},rel:0,relX:0,boats:[],boat:-1,gear:{},items:{},spears:[],spear:-1,bobs:[0],bob:0,titles:['t0'],title:'t0',cnt:{perfect:0,dives:0,glides:0,spear:0,myth:0,sec:0,zeus:0,boss:0,daily:0,vis:{0:1}},cages:[],nq:{},daily:null,bagPlus:0,perk:{},supUntil:0,st:{caught:0,earned:0,big:0,rare:0}});
let S=defaultSave(), user=null, ready=false, lastSave=0, inFrame=window.parent!==window;
function mergeSave(sv){
  const d=defaultSave();
  if(!sv||typeof sv!=='object')return d;
  for(const k of Object.keys(d)){if(sv[k]!==undefined)d[k]=sv[k]}
  d.st=Object.assign({caught:0,earned:0,big:0,rare:0},sv.st||{});
  d.cnt=Object.assign(defaultSave().cnt,sv.cnt||{});if(!d.cnt.vis||typeof d.cnt.vis!=='object')d.cnt.vis={0:1};
  for(const k of ['bi','dex','mdex','ench','gear','items','perk'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};
  for(const k of ['rods','boats','spears','bobs','titles','cages','bag'])if(!Array.isArray(d[k]))d[k]=defaultSave()[k];
  d.bag=d.bag.slice(0,BAG_CAP*3);
  const v0=sv.rv|0;
  if(v0<2){let ref=0;(Array.isArray(sv.rods)?sv.rods:[]).forEach(i=>{ref+=OLDRODP[i]||0});d.coins=(d.coins||0)+ref;d.rods=[0];d.rod=0}
  if(v0<3){let ref=0;(Array.isArray(sv.baits)?sv.baits:[]).forEach(i=>{ref+=OLDBAITP[i]||0});d.coins=(d.coins||0)+ref;d.bait=-1;d.bi={}}
  d.rv=3;
  if(!d.rods.length)d.rods=[0];
  d.rod=clamp(d.rod|0,0,RODS.length-1);
  if(d.bait>=BAITS.length)d.bait=-1;
  d.bag=d.bag.filter(it=>it&&FISH[it.id]);
  if(!d.titles.includes('t0'))d.titles.unshift('t0');
  if(!TITLES.find(t=>t.id===d.title)||!d.titles.includes(d.title))d.title='t0';
  return d;
}
function saveNow(){
  lastSave=performance.now();
  try{
    if(inFrame)parent.postMessage({type:'sablox-save',game:'fisch',data:S},'*');
    else localStorage.setItem('fisch_save',JSON.stringify(S));
  }catch(e){}
  submitRank();
}
let lastRank=0;
function rankStats(){return {earned:S.st.earned,caught:S.st.caught,big:S.st.big}}
function submitRank(){
  if(!inFrame||performance.now()-lastRank<20000)return;lastRank=performance.now();
  try{parent.postMessage({type:'sablox-rank-submit',game:'fisch',name:user&&user.name,stats:rankStats()},'*')}catch(e){}
}
function award(amount){
  if(!inFrame)return;
  try{parent.postMessage({type:'sablox-award',game:'fisch',amount:amount},'*')}catch(e){}
}

/* ================= 장면 ================= */
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(60,16/9,.1,900);
const hemi=new THREE.HemisphereLight(0xcfe8ff,0x3b5a3a,.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff3d6,1.0);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
{const c=sun.shadow.camera;c.left=-30;c.right=30;c.top=30;c.bottom=-30;c.near=1;c.far=140}
scene.add(sun);scene.add(sun.target);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,16),CON=new THREE.ConeGeometry(1,1,12),SPH=new THREE.SphereGeometry(1,16,12);
const matC={};
function mat(c,o){const k=c+JSON.stringify(o||{});return matC[k]||(matC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o||{})))}
function mesh(g,m,sx,sy,sz,x,y,z,par,shadow){const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);if(shadow!==false){o.castShadow=true;o.receiveShadow=true}(par||scene).add(o);return o}

// 바다
const WN=64,WS=420;
const wg=new THREE.PlaneBufferGeometry(WS,WS,WN,WN);wg.rotateX(-Math.PI/2);
const wm=new THREE.MeshStandardMaterial({color:0x2a8fc7,roughness:.25,metalness:.1,flatShading:true,transparent:true,opacity:.93});
const water=new THREE.Mesh(wg,wm);water.receiveShadow=true;scene.add(water);
let wAmp=1;
const waterY=(x,z,t)=>(Math.sin(x*.3+t*1.15)*.13+Math.sin(z*.27+t*.9)*.1+Math.sin((x+z)*.11+t*.5)*.2)*wAmp;
const wpos=wg.attributes.position;
const seabed=mesh(BOX,mat('#0b2a44'),WS*2,1,WS*2,0,-6,0,scene,false);

// 섬들 (실제 피쉬처럼 여러 섬 + 부두)
let lampMat=null;
const ISL=[
 {n:'무스우드 섬',x:0,z:0,r:15,top:'#5fae4a',rim:'#e8d6a0'},
 {n:'스노우캡 섬',x:120,z:-30,r:16,top:'#f1f5f9',rim:'#cbd5e1'},
 {n:'머쉬그로브 늪',x:-120,z:15,r:16,top:'#3f6b3a',rim:'#5a4a2e'},
 {n:'선스톤 사막',x:65,z:115,r:16,top:'#e9c46a',rim:'#d4a85a'},
 {n:'로슬릿 화산섬',x:-85,z:-105,r:16,top:'#3a3f4a',rim:'#2b2f38'},
 {n:'고대 섬',x:130,z:-135,r:16,top:'#6b8f5a',rim:'#8a8f94'},
 {n:'버려진 해안',x:-175,z:120,r:16,top:'#8a7a5a',rim:'#4a3b28'},
 {n:'테라핀 산호섬',x:-40,z:185,r:16,top:'#f3e3b5',rim:'#f5d7a1'}];
const PIERS=ISL.map(i=>({x0:i.x-1.6,x1:i.x+1.6,z0:i.z+i.r-7,z1:i.z+i.r+26,x:i.x}));
function onIsland(x,z){for(const i of ISL)if(Math.hypot(x-i.x,z-i.z)<=i.r-1.4)return true;return false}
function onPier(x,z,m){m=m||0;for(const p of PIERS)if(x>=p.x0+.2-m&&x<=p.x1-.2+m&&z>=p.z0&&z<=p.z1-.4)return true;return false}
function nearLand(x,z){for(const i of ISL)if(Math.hypot(x-i.x,z-i.z)<i.r+1.5)return true;return onPier(x,z,1)}
function islandAt(x,z){let b=0,bd=1e9;ISL.forEach((i,k)=>{const d=Math.hypot(x-i.x,z-i.z);if(d<bd){bd=d;b=k}});return b}
function pineAt(g,x,z,h,snow){const t=mesh(CYL,mat('#6b4423'),.22*h,h*.5,.22*h,x,h*.25,z,g);for(let k=0;k<4;k++)mesh(CON,mat(snow?'#e8f1f5':(k%2?'#1f6b3a':'#2a7f45')),(1.3-k*.28)*h*.5,h*.45,(1.3-k*.28)*h*.5,x,h*.35+k*h*.2,z,g)}
function build(i,k){
  const G=new THREE.Group();G.position.set(i.x,0,i.z);scene.add(G);
  mesh(CYL,mat(i.rim),i.r,1.6,i.r,0,-.5,0,G);
  mesh(CYL,mat(i.top),i.r-2,.2,i.r-2,0,.32,0,G,false);
  const R=i.r;
  if(k===0){
    // 언덕 + 소나무 숲 + 마을
    const hill=mesh(SPH,mat('#4f9a45'),9,5,7,-1,.3,-R+4,G);hill.scale.set(9,4.5,6);
    mesh(CYL,mat('#7b8794',{flatShading:true}),2.4,3,2.2,-3,3.5,-R+3,G);
    for(let q=0;q<26;q++){const a=rnd(0,Math.PI*2),d=rnd(5,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x+7,z-2.5)<4||Math.abs(x)<2.3&&z>0||Math.hypot(x-11,z+6)<2.5)continue;pineAt(G,x,z,rnd(3.4,6.2))}
    [[-9,3,'#e9d8b4','#b4442f'],[-6,-4,'#d9b98a','#4a6fa5'],[6,-6,'#c98a4b','#8a3a2f'],[8,4,'#e2cfa3','#2f6f4a']].forEach(h=>{
      mesh(BOX,mat(h[2]),3.4,2.1,3,h[0],1.35,h[1],G);const r=mesh(CON,mat(h[3]),3.1,1.7,3.1,h[0],3.25,h[1],G);r.rotation.y=Math.PI/4;mesh(BOX,mat('#5b3a1e'),.8,1.3,.1,h[0],.95,h[1]+1.52,G)});
    // 시장 천막
    for(let q=0;q<3;q++){const x=-3+q*3,z=-2;mesh(BOX,mat('#8a5a2b'),.15,1.8,.15,x-1,1.2,z,G);mesh(BOX,mat('#8a5a2b'),.15,1.8,.15,x+1,1.2,z,G);mesh(BOX,mat(q%2?'#ef4444':'#38bdf8'),2.4,.15,1.6,x,2.15,z,G);mesh(BOX,mat('#9a6b3a'),2,.7,.9,x,.65,z,G)}
    // 모닥불
    mesh(CON,new THREE.MeshBasicMaterial({color:0xff9a2e}),.45,1,.45,4,.9,3,G,false);for(let q=0;q<6;q++){const a=q/6*6.28;mesh(SPH,mat('#6b6b6b'),.18,.12,.18,4+Math.cos(a)*.6,.4,3+Math.sin(a)*.6,G)}
    // 상점
    mesh(BOX,mat('#c98a4b'),4.2,2.4,3.4,-7-i.x,1.5,2.5,G);const roof=mesh(CON,mat('#b4442f'),3.6,1.7,3.6,-7,3.5,2.5,G);roof.rotation.y=Math.PI/4;
    mesh(BOX,mat('#5b3a1e'),.9,1.5,.12,-7,1.05,4.22,G);
    const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#fef3c7';x.fillRect(0,0,256,96);x.strokeStyle='#92400e';x.lineWidth=8;x.strokeRect(4,4,248,88);x.fillStyle='#7c2d12';x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('낚시 상점',128,50);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(-7,2.9,4.3);G.add(sg);
    // 등대
    for(let q=0;q<5;q++)mesh(CYL,mat(q%2?'#ef4444':'#f8fafc'),1.5-q*.12,1.5,1.5-q*.12,11,1.05+q*1.5,-6,G);
    lampMat=new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffd54a,emissiveIntensity:.3});
    const lamp=new THREE.Mesh(CYL,lampMat);lamp.scale.set(.95,.9,.95);lamp.position.set(11,8.3,-6);G.add(lamp);mesh(CON,mat('#334155'),1.2,1,1.2,11,9.3,-6,G);
  }else if(k===1){
    const m=mesh(CON,mat('#e8f1f5',{flatShading:true}),11,16,10,0,8,-4,G);const p=mesh(CON,mat('#ffffff'),5,6,4.6,0,16,-4,G);
    for(let q=0;q<14;q++){const a=rnd(0,6.28),d=rnd(8,R-2),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;pineAt(G,x,z,rnd(3,5),true)}
    for(let q=0;q<5;q++)mesh(BOX,mat('#bfe9ff',{transparent:true,opacity:.8}),rnd(1,2),rnd(1,3),rnd(1,2),rnd(-9,9),.8,rnd(-8,8),G).rotation.y=rnd(0,3);
    mesh(BOX,mat('#8fb5c9'),4,2.2,3,6,1.5,3,G);const r=mesh(CON,mat('#f8fafc'),3.6,1.6,3.6,6,3.4,3,G);r.rotation.y=Math.PI/4;
  }else if(k===2){
    for(let q=0;q<9;q++){const a=rnd(0,6.28),d=rnd(4,R-3),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;
      const h=rnd(3,6),t=mesh(CYL,mat('#4a3b28'),.3,h,.3,x,h/2,z,G);t.rotation.z=rnd(-.2,.2);mesh(SPH,mat('#2f5a2f'),1.8,.9,1.8,x,h+.2,z,G)}
    for(let q=0;q<12;q++){const a=rnd(0,6.28),d=rnd(3,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const s=rnd(.5,1.4);mesh(CYL,mat('#e9e2c9'),.18*s,s,.18*s,x,s/2,z,G);mesh(SPH,mat(q%2?'#e11d48':'#a855f7',{emissive:q%2?'#5a0a1e':'#2e1065',emissiveIntensity:.5}),s*.9,s*.5,s*.9,x,s,z,G)}
    for(let q=0;q<5;q++)mesh(CYL,mat('#3a7d44'),1,.05,1,rnd(-7,7),.38,rnd(-6,4),G,false);
    mesh(BOX,mat('#7a5a38'),3.6,2,3,-6,1.3,-2,G);const r=mesh(CON,mat('#4a5d23'),3.3,1.5,3.3,-6,3.1,-2,G);r.rotation.y=Math.PI/4;
  }else if(k===3){
    for(let q=0;q<9;q++){const a=rnd(0,6.28),d=rnd(4,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const h=rnd(1.6,3);mesh(CYL,mat('#3f8f4a'),.35,h,.35,x,h/2,z,G);mesh(CYL,mat('#3f8f4a'),.2,.9,.2,x+.5,h*.6,z,G);mesh(CYL,mat('#3f8f4a'),.2,.8,.2,x-.5,h*.5,z,G)}
    const py=mesh(CON,mat('#d9b25e',{flatShading:true}),7,6.5,7,-1,3.4,-6,G);py.rotation.y=Math.PI/4;
    mesh(BOX,mat('#c28f4a'),1.6,3.5,1.6,6,2,-1,G);mesh(BOX,mat('#c28f4a'),1.6,3.5,1.6,9.2,2,-1,G);mesh(BOX,mat('#c28f4a'),4.8,1.2,1.7,7.6,4,-1,G);
    mesh(CYL,mat('#38bdf8',{emissive:'#0c4a6e',emissiveIntensity:.3}),2,.06,2,-5,.4,4,G,false);mesh(CYL,mat('#2f8f4a'),.3,3,.3,-5.8,1.8,4,G);
  }else if(k===4){
    const v=mesh(CON,mat('#2b2f38',{flatShading:true}),11,15,10,0,7.5,-5,G);
    mesh(CYL,new THREE.MeshBasicMaterial({color:0xff5a1a}),3.2,.5,3.2,0,15,-5,G,false);mesh(CON,new THREE.MeshBasicMaterial({color:0xffb347}),.8,2,.8,0,16.5,-5,G,false);
    for(let q=0;q<10;q++){const a=rnd(-1.2,1.2)+Math.PI,d=rnd(3,R-2),x=Math.cos(a)*d,z=Math.sin(a)*d-2;mesh(BOX,new THREE.MeshBasicMaterial({color:q%3?0xff4a12:0xff9a2e}),.35,.1,rnd(2,4),x*.6,.4+.4,z-3,G,false)}
    for(let q=0;q<9;q++){const a=rnd(0,6.28),d=rnd(4,R-2),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const s=rnd(.6,1.4);mesh(SPH,mat('#4b5160',{flatShading:true}),s,s*.8,s,x,s*.4,z,G)}
    mesh(BOX,mat('#6b4a3a'),3.4,2,3,6,1.3,3,G);const r=mesh(CON,mat('#7f1d1d'),3.1,1.4,3.1,6,3,3,G);r.rotation.y=Math.PI/4;
  }
  else if(k===5){
    for(let q=0;q<4;q++)mesh(BOX,mat(q%2?'#7d8590':'#8b949e'),10-q*2.2,1.1,10-q*2.2,0,1+q*1.1,-5,G);
    mesh(BOX,mat('#6b7280'),1.6,5,1.6,0,6,-5,G);mesh(SPH,mat('#6b7280'),1.1,1,1.1,0,8.9,-5,G);
    mesh(BOX,new THREE.MeshBasicMaterial({color:0x5eead4}),.5,.5,.1,0,8.9,-4.1,G,false);
    for(let q=0;q<8;q++){const a=q/8*6.28,x=Math.cos(a)*9,z=Math.sin(a)*9-1;if(Math.abs(x)<2.3&&z>0)continue;const h=rnd(2,4.5);mesh(BOX,mat('#8b949e'),1,h,1,x,h/2,z,G);mesh(BOX,mat('#3f7d3a'),1.1,.3,1.1,x,h,z,G)}
    for(let q=0;q<10;q++){const a=rnd(0,6.28),d=rnd(4,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;mesh(SPH,mat('#3f7d3a'),rnd(.6,1.3),.6,rnd(.6,1.3),x,.4,z,G)}
  }else if(k===6){
    const hull=mesh(BOX,mat('#4a3320'),4,2.2,11,-3,1.6,-5,G);hull.rotation.z=.25;hull.rotation.y=.4;
    const m1=mesh(CYL,mat('#3b2a1a'),.25,7,.25,-2,5,-5,G);m1.rotation.z=-.35;mesh(BOX,mat('#d6d3d1'),.05,2.5,2.4,-3.6,6,-5,G).rotation.z=-.35;
    for(let q=0;q<6;q++){const a=rnd(0,6.28),d=rnd(5,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0||Math.hypot(x+3,z+5)<5)continue;mesh(CYL,mat('#6b4423'),.6,.9,.6,x,.8,z,G)}
    for(let q=0;q<6;q++){const a=rnd(0,6.28),d=rnd(4,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const h=rnd(2,3.5);const t=mesh(CYL,mat('#3b2f25'),.18,h,.18,x,h/2,z,G);t.rotation.z=rnd(-.4,.4)}
    mesh(BOX,mat('#111827'),1.6,1,.1,6,3.4,4,G,false);mesh(CYL,mat('#6b4423'),.12,3,.12,6,1.7,4,G);
  }else{
    for(let q=0;q<13;q++){const a=rnd(0,6.28),d=rnd(3,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const c=['#fb7185','#fb923c','#f472b6','#facc15','#a78bfa'][q%5];if(q%3===0){mesh(SPH,mat(c),rnd(.7,1.4),rnd(.5,1),rnd(.7,1.4),x,.5,z,G)}else{const h=rnd(.8,2);mesh(CYL,mat(c),.28,h,.28,x,h/2,z,G);mesh(CYL,mat(c),.2,h*.7,.2,x+.35,h*.6,z,G)}}
    for(let q=0;q<6;q++){const a=rnd(0,6.28),d=rnd(5,R-3),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.3&&z>0)continue;const h=rnd(3.5,5.5);const t=mesh(CYL,mat('#8a6a3a'),.25,h,.25,x,h/2,z,G);t.rotation.z=rnd(-.3,.3);for(let l=0;l<5;l++){const aa=l/5*6.28;const lf=mesh(BOX,mat('#2f9e5a'),.2,.08,2,x+Math.cos(aa)*.9,h,z+Math.sin(aa)*.9,G);lf.rotation.y=-aa+Math.PI/2}}
    mesh(BOX,mat('#e0f2fe'),3.4,2,3,6,1.3,3,G);const r=mesh(CON,mat('#0ea5e9'),3.1,1.4,3.1,6,3,3,G);r.rotation.y=Math.PI/4;
  }
  // NPC
  {const n=new THREE.Group();n.position.set(k===0?5.5:4.5,.35,k===0?1:2.5);G.add(n);
   const col=['#16a34a','#0ea5e9','#7c3aed','#d97706','#dc2626','#0d9488','#1f2937','#db2777'][k];
   mesh(BOX,mat(col),.9,1.3,.55,0,.95,0,n);mesh(BOX,mat('#f1c27d'),.6,.6,.6,0,1.95,0,n);mesh(BOX,mat('#3b2f25'),.66,.2,.66,0,2.3,0,n);
   const c3=document.createElement('canvas');c3.width=256;c3.height=64;const x3=c3.getContext('2d');x3.fillStyle='#0b1830dd';x3.fillRect(0,0,256,64);x3.fillStyle='#fde68a';x3.font='bold 34px sans-serif';x3.textAlign='center';x3.textBaseline='middle';x3.fillText('NPC '+['마리','한','모나','라시드','불카','이안','블랙','코랄'][k],128,34);
   const tg=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c3),transparent:true}));tg.position.set(0,3,0);tg.rotation.y=Math.PI;n.add(tg)}
  // 부두
  for(let z=i.r-7;z<i.r+26;z+=1.25)mesh(BOX,mat(z%2.5<1.25?'#9a6b3a':'#a8763f'),3.4,.18,1.15,0,.25,z+.6,G);
  for(let z=i.r-5;z<i.r+26;z+=6){mesh(BOX,mat('#6b4423'),.28,2,.28,-1.75,-.4,z,G);mesh(BOX,mat('#6b4423'),.28,2,.28,1.75,-.4,z,G);mesh(SPH,mat('#fff2b0',{emissive:'#ffd54a',emissiveIntensity:.5}),.22,.22,.22,-1.75,.75,z,G,false)}
  // 보트
  const b=new THREE.Group();b.position.set(3.2,.15,i.r+4);G.add(b);mesh(BOX,mat('#8a5a2b'),1.6,.5,3.4,0,0,0,b);mesh(BOX,mat('#f8fafc'),.12,2.2,.12,0,1.2,0,b);mesh(BOX,mat('#ef4444'),.04,1.2,1,.1,1.5,.55,b,false);
  // 이름표
  const c2=document.createElement('canvas');c2.width=512;c2.height=96;const x2=c2.getContext('2d');x2.fillStyle='#0b1830dd';x2.fillRect(0,0,512,96);x2.fillStyle='#fff';x2.font='bold 52px sans-serif';x2.textAlign='center';x2.textBaseline='middle';x2.fillText(i.n,256,50);
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(6,1.12),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c2),transparent:true}));tag.position.set(0,5.2,i.r+1.5);G.add(tag);
}
ISL.forEach(build);
const DOCK=PIERS[0];
// 구름
const clouds=[];
for(let i=0;i<9;i++){const g=new THREE.Group();g.position.set(rnd(-160,160),rnd(35,60),rnd(-160,160));scene.add(g);
  for(let j=0;j<4;j++)mesh(SPH,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}),rnd(5,9),rnd(2.2,3.5),rnd(4,7),j*5-8,rnd(-1,1),rnd(-2,2),g,false);
  clouds.push(g)}
// 해/달
const sunMesh=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xfff2a8}));sunMesh.scale.setScalar(7);scene.add(sunMesh);
const moonMesh=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xe5eaff}));moonMesh.scale.setScalar(5);scene.add(moonMesh);
const stars=new THREE.Points((()=>{const g=new THREE.BufferGeometry(),a=new Float32Array(300*3);for(let i=0;i<300;i++){const t=Math.random()*Math.PI*2,p=Math.acos(Math.random()*.9+.1),r=300;a[i*3]=Math.sin(p)*Math.cos(t)*r;a[i*3+1]=Math.cos(p)*r;a[i*3+2]=Math.sin(p)*Math.sin(t)*r}g.setAttribute('position',new THREE.BufferAttribute(a,3));return g})(),new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0}));scene.add(stars);

/* ================= 아바타 ================= */
const LIMB=new THREE.BoxGeometry(1,1,1);LIMB.translate(0,-.5,0);
function mkAvatar(){const g=new THREE.Group();
  const part=(c,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(BOX,mat(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const parts={legL:part('#1e3a8a',.34,.8,.36,-.19,.8,0),legR:part('#1e3a8a',.34,.8,.36,.19,.8,0),torso:part('#ef4444',.78,.8,.42,0,1.2,0),armL:part('#fcd34d',.24,.75,.26,-.52,1.58,0),armR:part('#fcd34d',.24,.75,.26,.52,1.58,0),head:part('#fcd34d',.5,.5,.5,0,1.86,0)};
  const face=new THREE.Mesh(BOX,mat('#111'));face.scale.set(.3,.08,.02);face.position.set(0,1.8,-.26);g.add(face);
  for(const k of ['legL','legR','armL','armR'])parts[k].geometry=LIMB;
  g.userData=parts;scene.add(g);return g}
const avatar=mkAvatar();
window.SBX_POS=()=>({x:avatar.position.x,y:avatar.position.y,z:avatar.position.z,ry:avatar.rotation.y});
function rig(){const p=avatar.userData;return{front:-1,pants:'#1e3a8a',head:{parent:p.head,pos:[0,0,0],size:1},body:{parent:avatar,pos:[0,1.2,0],u:.78,hh:.4/.78,dd:.21/.78},hand:{parent:avatar,pos:[.52,1.12,-.05],u:.78},meshes:{skin:[p.head,p.armL,p.armR],torso:[p.torso],frontIdx:5,armsFull:[p.armL,p.armR],legs:[p.legL,p.legR]}}}
let sbxRig=null;
function applyAvatar(a){if(!window.SABLOX_AV||!a)return;try{sbxRig=sbxRig||rig();SABLOX_AV.apply(THREE,sbxRig,a)}catch(e){}}
// 낚싯대
const rodG=new THREE.Group();rodG.position.set(.52,1.2,-.3);avatar.add(rodG);
const rodStick=mesh(CYL,mat('#a16207'),.04,2.8,.04,0,0,0,rodG,false);rodStick.rotation.x=-.97;rodStick.position.set(0,.79,-1.16);
const rodTip=new THREE.Object3D();rodTip.position.set(0,1.58,-2.31);rodG.add(rodTip);
function setRodColor(c){rodStick.material=mat(c)}
/* ===== 낚시찌 · 줄 · 물결 ===== */
const bobber=new THREE.Group();scene.add(bobber);bobber.visible=false;
function setBobber(id){
  while(bobber.children.length)bobber.remove(bobber.children[0]);
  const b=BOBS.find(x=>x.id===id)||BOBS[0],c=b.c;
  const M=(col,o)=>new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.5},o||{}));
  const add=(g,m,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);bobber.add(o);return o};
  bobber.userData.col=c;
  if(id==='duck'){add(SPH,M(0xfacc15),.28,.22,.3,0,.08,0);add(SPH,M(0xfacc15),.16,.16,.16,0,.28,-.1);add(BOX,M(0xf97316),.1,.04,.12,0,.28,-.26)}
  else if(id==='ball'){add(SPH,M(0xffffff),.26,.26,.26,0,.1,0);add(SPH,M(0xef4444),.265,.1,.265,0,.1,0);add(SPH,M(0x38bdf8),.1,.265,.265,0,.1,0)}
  else if(id==='lantern'){add(BOX,M(0xfde68a,{emissive:0xffb020,emissiveIntensity:1.2}),.2,.26,.2,0,.14,0);add(BOX,M(0x44403c),.26,.05,.26,0,.3,0);add(BOX,M(0x44403c),.26,.05,.26,0,-.0,0)}
  else if(id==='sakura'){for(let i=0;i<6;i++){const a=i/6*6.28;add(SPH,M(0xfbcfe8),.12,.04,.12,Math.cos(a)*.12,.08,Math.sin(a)*.12)}add(SPH,M(0xfde047),.07,.05,.07,0,.1,0)}
  else if(id==='skull'){add(SPH,M(0xf5f5f4),.2,.18,.2,0,.12,0);add(BOX,M(0x111111),.05,.05,.02,-.07,.13,-.17);add(BOX,M(0x111111),.05,.05,.02,.07,.13,-.17)}
  else if(id==='star'){add(new THREE.OctahedronGeometry(1),M(0xfde047,{emissive:0xf59e0b,emissiveIntensity:.8}),.22,.22,.22,0,.14,0)}
  else if(id==='crystal'){add(new THREE.OctahedronGeometry(1),M(0x67e8f9,{emissive:0x0891b2,emissiveIntensity:.7,transparent:true,opacity:.85}),.15,.28,.15,0,.16,0)}
  else if(id==='rainbow'){['#ef4444','#f59e0b','#facc15','#22c55e','#38bdf8','#8b5cf6'].forEach((col,i)=>add(SPH,M(col),.26-i*.02,.12,.26-i*.02,0,.02+i*.04,0))}
  else if(id==='flame'){add(CON,M(0xff6a00,{emissive:0xff3d00,emissiveIntensity:1}),.2,.5,.2,0,.25,0);add(CON,M(0xffd24a,{emissive:0xffb020,emissiveIntensity:1}),.11,.32,.11,0,.2,0)}
  else if(id==='galaxy'){add(SPH,M(0x312e81,{emissive:0x6d28d9,emissiveIntensity:.8}),.24,.24,.24,0,.12,0);add(new THREE.TorusGeometry(1,.12,6,20),M(0xc4b5fd,{emissive:0xa78bfa,emissiveIntensity:.8}),.34,.34,.34,0,.12,0).rotation.x=1.2}
  else if(id==='dragon'){add(SPH,M(0x22c55e,{emissive:0x14532d,emissiveIntensity:.5}),.24,.2,.3,0,.1,0);add(CON,M(0xfacc15),.06,.16,.06,-.09,.3,-.1);add(CON,M(0xfacc15),.06,.16,.06,.09,.3,-.1);add(BOX,M(0xef4444),.08,.05,.18,0,.1,-.32)}
  else{add(SPH,M(0xff4d4d),.2,.2,.2,0,.06,0);add(SPH,M(0xffffff),.2,.12,.2,0,-.06,0)}
}
const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
const line=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xffffff}));line.frustumCulled=false;line.visible=false;scene.add(line);
const rings=[];
function ring(x,z,col){const m=new THREE.Mesh(new THREE.RingGeometry(.2,.3,24),new THREE.MeshBasicMaterial({color:col||0xffffff,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);scene.add(m);rings.push({m,t:0})}

/* ================= 플레이어 상태 ================= */
const P={x:0,y:.3,z:12,face:0,moving:false,t:0};
const SPAWN={x:0,z:12};let curIsl=0;
function allowed(x,z){return onIsland(x,z)||onPier(x,z)}
function dist2land(x,z){let m=1e9;for(const i of ISL)m=Math.min(m,Math.hypot(x-i.x,z-i.z)-i.r);return m}
function zoneAt(x,z){const d=dist2land(x,z);return d<30?0:(d<62?1:2)}
const F={st:'idle',power:0,dir:1,t:0,target:null,zone:0,isl:0,fish:null,pre:null,s:null,biteT:0,wait:0,from:null,reel:null,keyDown:false,dist:10};
const W={gold:0,rain:0,wind:0,fog:0,aurora:0,eclipse:0,meteor:0,blizz:0,storm:0,poseidon:0,dawn:0,rainbow:0,blue:0,lightning:0};
const POT={luck:0,lure:0,xp:0,big:0,ctl:0,sell:0};
let clock=300*(Math.PI/2+.6)/(Math.PI*2);
const DAY=300;
function dayPhase(){return Math.sin((clock/DAY)*Math.PI*2-.6)}
function isNight(){return dayPhase()<0}
function toast(t,ms){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>{e.style.opacity=0},ms||1800)}
const anyPanel=()=>document.querySelector('.ov.on')!==null;

/* ===== 능력치 집계 (낚싯대 + 미끼 + 인챈트 + 포션 + 날씨) ===== */
const bm=l=>Math.max(.2,Math.min(2.5,1/(1+l/100)));
function curEnch(){const id=S.ench[S.rod];if(id==null)return null;return id>=100?EXA[id-100]:ENCH[id]}
function curBait(){return S.bait>=0&&(S.bi[S.bait]||0)>0?BAITS[S.bait]:null}
function stats(){
  const r=RODS[S.rod],e=curEnch()||{},b=curBait();
  let L=r.luck+(b?b.ul/100:0)+S.lv*.02+(e.luck||0);
  if(e.rainLuck&&(W.rain>0||W.storm>0))L+=e.rainLuck;
  if(r.pk==='isl1'&&curIsl===1)L+=1;
  if(r.pk==='aurL'&&W.aurora>0)L+=2;
  if(r.pk==='sea'&&F.zone>0)L+=r.pv;
  if(S.perk.luck)L+=.25;if(S.supUntil>Date.now())L+=3;
  if(POT.luck>0)L+=1;if(W.fog>0)L+=.2;if(W.dawn>0)L+=.5;if(W.rainbow>0)L+=.3;
  if(W.aurora>0)L=L*3+6;
  L=Math.max(-.95,L);
  let str=r.str*(1+(b?b.res/200:0))*(1+(e.res||0));str=clamp(str,.6,5);
  return {r,e,b,L,
    lure:r.lure*(b?bm(b.lure):1)*(e.lure?bm(e.lure):1)*(POT.lure>0?.62:1)*(S.supUntil>Date.now()?.5:1),
    ctl:Math.min(.72,r.ctl+(e.ctl||0)+(POT.ctl>0?.12:0)),str,
    wt:(r.pk==='wt'?r.pv:1)*(e.wt||1)*(POT.big>0?1.3:1)*(W.lightning>0?1.4:1),
    val:(r.pk==='val'?r.pv:1)*(e.val||1),
    mut:(r.pk==='mut'?r.pv:1)*(e.mutMul||1),
    xp:(e.xp||1)*(POT.xp>0?2:1)*(S.supUntil>Date.now()?2:1),
    unb:e.unbreak||0,swift:e.swift||0,insight:e.insight||0,perfect:!!e.perfect,maxkg:r.maxkg==null?Infinity:r.maxkg};
}
/* ===== 물고기 선택 (구역·섬·날씨·미끼 선호) ===== */
function candidates(zone,isl,maxRar){
  const night=isNight();
  return FISH.filter(f=>!f.cr&&!f.boss&&f.zone===zone&&(!f.night||night)&&(f.reg<0||f.reg===isl)&&(!f.wx||W[f.wx]>0)&&(!maxRar&&maxRar!==0||f.rar<=maxRar));
}
function pickFish(zone,isl,s,maxRar){
  s=s||stats();
  if(!(maxRar>=0)&&s.e.worm&&Math.random()<s.e.worm)zone=[0,1,2].filter(z=>z!==zone)[Math.floor(Math.random()*2)];
  let pool=candidates(zone,isl,maxRar);
  if(!pool.length)pool=candidates(zone,-1,maxRar);
  if(!pool.length)pool=FISH.filter(f=>!f.cr&&!f.boss&&f.zone===zone&&f.rar===0&&f.reg<0);
  const cnt={};pool.forEach(f=>cnt[f.rar]=(cnt[f.rar]||0)+1);
  const b=s.b;let tot=0;
  const ws=pool.map(f=>{
    let L=s.L;if(b&&f.pb.indexOf(S.bait)>=0)L+=b.pl/100;
    let w=RAR[f.rar].w*Math.max(.03,1+L*f.rar*.4)/cnt[f.rar];
    if(f.wx)w*=4;if(W.poseidon>0&&f.zone===2&&f.rar>=3)w*=3;if(W.lightning>0&&f.rar>=2)w*=1.5;
    tot+=w;return w});
  let x=Math.random()*tot;for(let i=0;i<pool.length;i++){x-=ws[i];if(x<=0)return pool[i]}
  return pool[pool.length-1];
}
function mutP(m,s,isl){
  let p=m.p;
  switch(m.k){
    case 'any':p*=.4;break;
    case 'rainbow':if(W.rainbow>0)p=.25;break;
    case 'night':if(!isNight())return 0;break;
    case 'aurora':if(W.aurora<=0)return 0;break;
    case 'frozen':if(W.blizz>0)p=isl===1?.4:.25;else if(isl!==1)return 0;if(s.r.pk==='frz')p*=3;break;
    case 'fog':if(W.fog<=0)return 0;break;
    case 'rain':if(W.storm>0)p=.3;else if(W.rain>0)p=.07;else return 0;break;
    case 'abyss':return s.e.abyss||0;
    case 'quantum':return s.e.quantum||0;
    case 'isl2':case 'isl3':case 'isl4':if(isl!==+m.k[3])return 0;break;
    case 'gold':case 'blue':case 'eclipse':case 'meteor':case 'lightning':if(!(W[m.k]>0))return 0;break;
  }
  p*=s.mut*(1+Math.max(0,s.L)*.06);
  if(m.n==='찬란한')p+=s.e.blessed||0;
  return Math.min(.9,p);
}
function rollCatch(f,s,isl,opt){
  opt=opt||{};
  let weight=f.wmin+(f.wmax-f.wmin)*Math.pow(Math.random(),1.7);
  let mut=null;
  for(const m of MUT_ORD){const p=mutP(m,s,isl);if(p>0&&Math.random()<p){mut=m;break}}
  let wm=s.wt;if(s.e.wtA)wm*=(Math.random()<.8?s.e.wtA:.8);
  if(mut)wm*=mut.w;
  weight*=wm;if(opt.maxkg)weight=Math.min(weight,opt.maxkg);
  weight=Math.round(weight*100)/100;
  const v=Math.round(f.base*(.7+.6*clamp(weight/f.wmax,0,1.6))*(mut?mut.m:1)*s.val*(opt.val||1)*(W.gold>0?1.5:1));
  return {w:weight,m:mut?MUT.indexOf(mut):-1,v:Math.max(1,v)};
}

/* ================= 입력 ================= */
const keys={};
const cam={yaw:Math.PI,pitch:.38,dist:9};
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;
  if(e.code==='Space'){e.preventDefault();actDown()}
  if(anyPanel()){if(e.code==='Escape')closeAll();return}
  if(e.code==='KeyE')openPanel('Shop');if(e.code==='KeyB')openPanel('Bag');if(e.code==='KeyJ')openPanel('Dex');if(e.code==='KeyT')openPanel('Travel');
  if(e.code==='KeyM')toggleBoat();if(e.code==='KeyR')toggleSpear();if(e.code==='KeyX')toggleDive();if(e.code==='KeyQ')launchGlide();if(e.code==='KeyC')placeCage();
});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='Space')actUp()});
let joy={id:-1,sx:0,sy:0,dx:0,dy:0},look={id:-1,x:0,y:0,x0:0,y0:0,t0:0};
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&joy.id<0){joy.id=e.pointerId;joy.sx=e.clientX;joy.sy=e.clientY;joy.dx=joy.dy=0;const j=$('joy');j.style.display='block';j.style.left=(e.clientX-65)+'px';j.style.top=(e.clientY-65)+'px';j.firstElementChild.style.transform='translate(0,0)'}
  else if(look.id<0){look.id=e.pointerId;look.x=look.x0=e.clientX;look.y=look.y0=e.clientY;look.t0=performance.now()}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){const dx=e.clientX-joy.sx,dy=e.clientY-joy.sy,l=Math.hypot(dx,dy),m=Math.min(l,55),k=l>0?m/l:0;joy.dx=dx*k/55;joy.dy=dy*k/55;$('joy').firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}
  else if(e.pointerId===look.id){cam.yaw-=(e.clientX-look.x)*.006;cam.pitch=clamp(cam.pitch+(e.clientY-look.y)*.005,.08,1.2);look.x=e.clientX;look.y=e.clientY}
});
const endPtr=e=>{
  if(e.pointerId===joy.id){joy.id=-1;joy.dx=joy.dy=0;$('joy').style.display='none'}
  if(e.pointerId===look.id){look.id=-1;if(e.type==='pointerup'&&SP.on&&Math.hypot(e.clientX-look.x0,e.clientY-look.y0)<12&&performance.now()-look.t0<400)shoot(e.clientX,e.clientY)}
};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',e=>{cam.dist=clamp(cam.dist+e.deltaY*.01,4,16)},{passive:true});

/* ================= 낚시 상태머신 ================= */
// idle → charge → cast → wait → bite → reel
const B={on:false,x:0,z:0,h:0,v:0,id:-1,mesh:null};
const DV={on:false,o2:0,max:0,chests:[],back:null,got:0};
const GL={on:false,y:0,h:0,cd:0,from:0};
const SP={on:false,cd:0,sh:[],shots:[]};
function canFish(){
  if(anyPanel()||DV.on||GL.on||SP.on)return false;
  if(B.on)return Math.abs(B.v)<2.5;
  for(const p of PIERS)if(Math.abs(P.x-p.x)<2&&P.z>=p.z0+3&&P.z<=p.z1)return true;
  return false;
}
function actDown(){
  if(anyPanel()||!ready)return;
  if(DV.on){endDive(true);return}
  $('act').classList.add('down');F.keyDown=true;
  if(F.st==='idle'){
    if(SP.on){toast('🔱 작살 모드예요. 화면을 눌러 물고기를 찔러요 (다시 누르면 낚시)');return}
    if(GL.on)return;
    if(!canFish()){toast(B.on?'⛵ 배를 멈추고 낚시해요!':'🌊 부두 끝쪽으로 걸어가거나 배를 타세요!');return}
    if(S.bag.length>=bagCap()){toast('🎒 가방이 가득 찼어요! 상점에서 팔아 주세요');return}
    F.st='charge';F.power=0;F.dir=1;sfx(440,.05);
  }else if(F.st==='bite'){hook()}
  else if(F.st==='wait'){reelIn();toast('너무 일찍 당겼어요')}
}
function actUp(){
  $('act').classList.remove('down');F.keyDown=false;
  if(F.st==='charge')doCast();
}
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.ov,#bar,#ctx'))return;if(F.st==='reel')F.keyDown=true;else if(F.st==='bite'&&e.target.id!=='act')hook()},true);
addEventListener('pointerup',()=>{if(F.st==='reel')F.keyDown=false},true);addEventListener('pointercancel',()=>{if(F.st==='reel')F.keyDown=false},true);
const actBtn=$('act');
actBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();actDown();try{actBtn.setPointerCapture(e.pointerId)}catch(_){}});
actBtn.addEventListener('pointerup',e=>{e.preventDefault();actUp()});
actBtn.addEventListener('pointercancel',()=>actUp());

const tmpV=new THREE.Vector3();
function tipPos(v){rodTip.getWorldPosition(v);return v}
function doCast(){
  const r=RODS[S.rod],pw=clamp(F.power,.12,1),dist=4+(r.rng-4)*pw;
  const tx=P.x+Math.sin(P.face)*dist,tz=P.z+Math.cos(P.face)*dist;
  if(nearLand(tx,tz)||dist<5){F.st='idle';toast('물 위로 더 멀리 던져 보세요!');setUi();return}
  F.isl=islandAt(P.x,P.z);F.target={x:tx,z:tz};F.dist=dist;
  F.zone=B.on?zoneAt(tx,tz):(dist<14?0:(dist<26?1:2));
  F.s=stats();
  // 미끼 1개 소모
  if(curBait()&&!(S.perk.bait&&Math.random()<.3)){S.bi[S.bait]--;if(S.bi[S.bait]<=0){delete S.bi[S.bait];S.bait=-1;toast('🪱 미끼를 다 썼어요! 가방에서 다른 미끼를 골라요',2200)}}
  F.from=tipPos(new THREE.Vector3()).clone();F.t=0;F.st='cast';sfx(300,.12,'sawtooth');setUi();
}
function startWait(){F.st='wait';F.wait=Math.max(.9,rnd(2.6,7.5)*F.s.lure);F.t=0;setUi()}
function reelIn(){F.st='idle';bobber.visible=false;line.visible=false;F.fish=null;F.pre=null;$('bite').classList.remove('on');$('reel').style.display='none';setUi()}
const CRATE={name:'보물 상자',em:'🧰',rar:2,diff:.3,wmin:0,wmax:0,crate:true,zone:0,id:-1,pb:[]};
function onBite(){
  const s=F.s,T=F.target;
  const cp=.03*(s.r.pk==='crate'?s.r.pv:1);
  F.fish=Math.random()<cp?CRATE:((BOSS.active&&F.zone>=1&&Math.random()<.3)?BOSS.active:pickFish(F.zone,F.isl,s));
  F.st='bite';F.biteT=1.6*(1+s.insight);
  $('bite').style.color=F.fish.crate?'#fde68a':RAR[F.fish.rar].c;$('bite').classList.add('on');
  sfx(1320,.12);ring(T.x,T.z,F.fish.crate?0xfde68a:0xffe14d);setUi();
}
function hook(){
  const f=F.fish,s=F.s;$('bite').classList.remove('on');
  F.pre=f.crate?{w:0,m:-1,v:0}:rollCatch(f,s,F.isl);
  const heavy=F.pre.w>s.maxkg;
  F.reel={fp:.5,ft:.5,fv:0,bp:.5,bv:0,w:s.ctl*(heavy?.65:1),prog:.32,tt:0,spd:.12+f.diff*.28,jit:.05+f.diff*.18,perfect:true,heavy,
    gain:.3*s.str*(1+s.swift),drain:.2/s.str*(1-s.unb)*(heavy?1.6:1)};
  if(f.boss){F.reel.w*=.78;F.reel.spd*=1.15;F.reel.drain*=1.25;F.reel.prog=.22;F.reel.heavy=true}
  F.st='reel';$('reel').style.display='block';$('reel').querySelector('.fishi').textContent=f.em;
  $('reel').querySelector('small').textContent=heavy?'⚠️ 너무 무거워요! 낚싯대 한계를 넘었어요':'화면 아무 곳이나 누르고 있으면 초록 칸이 오른쪽으로, 떼면 왼쪽으로!';
  setUi();sfx(660,.08);
}
function updateReel(dt){
  const R=F.reel,f=F.fish;
  R.tt-=dt;if(R.tt<=0){R.tt=rnd(.9,2.1)*(1.2-f.diff*.4);R.ft=Math.random()*.9+.05}
  const dir=Math.sign(R.ft-R.fp);R.fv+=(dir*R.spd-R.fv)*Math.min(1,dt*2);R.fp=clamp(R.fp+R.fv*dt+(Math.random()-.5)*R.jit*dt,.03,.97);
  const acc=F.keyDown?2.8:-2.8;R.bv=clamp(R.bv+acc*dt,-1.15,1.15);R.bp+=R.bv*dt;
  const lo=R.w/2,hi=1-R.w/2;if(R.bp<lo){R.bp=lo;R.bv=Math.abs(R.bv)*.25}if(R.bp>hi){R.bp=hi;R.bv=-Math.abs(R.bv)*.25}
  const inz=Math.abs(R.fp-R.bp)<R.w/2;if(!inz&&!F.s.perfect)R.perfect=false;
  R.prog+=(inz?R.gain:-R.drain)*dt*(1-f.diff*.18);R.prog=clamp(R.prog,0,1.01);
  const tr=$('reel');tr.querySelector('.prog i').style.width=(R.prog*100)+'%';
  const z=tr.querySelector('.zone');z.style.left=((R.bp-R.w/2)*100)+'%';z.style.width=(R.w*100)+'%';
  tr.querySelector('.fishi').style.left=(R.fp*100)+'%';
  z.style.background=inz?'#22c55eaa':'#ef444477';
  if(R.prog>=1)catchFish();else if(R.prog<=0)loseFish();
}
function loseFish(){reelIn();toast('💨 놓쳤어요… 다시 도전!',2200);sfx(160,.3,'sawtooth')}
function addFish(f,roll,extra){
  const item={id:f.id,w:roll.w,m:roll.m,v:roll.v};if(extra)Object.assign(item,extra);
  S.bag.push(item);S.st.caught++;S.st.rare+=f.rar>=2?1:0;if(roll.w>S.st.big)S.st.big=roll.w;
  const d=S.dex[f.id]||(S.dex[f.id]={n:0,best:0});d.n++;if(roll.w>d.best)d.best=roll.w;
  if(roll.m>=0)S.mdex[roll.m]=(S.mdex[roll.m]||0)+1;
  npcProgress(f,roll);
  if(f.rar>=4)S.cnt.myth=(S.cnt.myth||0)+1;if(f.rar>=6)S.cnt.sec=(S.cnt.sec||0)+1;
  return item;
}
function gainXp(xp){S.xp+=xp;let up=false;while(S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;up=true}return up}
function catchFish(){
  const f=F.fish,s=F.s;$('reel').style.display='none';
  if(f.crate){S.items.chest=(S.items.chest||0)+1;const up=gainXp(20);showInfo(`<div class="big">🧰</div><h2>보물 상자 발견!</h2><p style="font-size:13px;opacity:.85">가방 › 아이템에서 열어 보세요${up?' · ⬆️ 레벨 '+S.lv+'!':''}</p>`);reelIn();sfx(880,.15);saveNow();setUi();return}
  const perfect=!!F.reel.perfect||s.perfect;
  const item=addFish(f,F.pre);
  let xp=Math.round((6+f.rar*22+Math.sqrt(F.pre.v))*s.xp);if(perfect){xp=Math.round(xp*1.5);const bn=Math.max(10,Math.round(F.pre.v*.1));S.coins+=bn;S.st.earned+=bn;item.bonus=bn;S.cnt.perfect++}
  const qmsg=questProgress(f);const up=gainXp(xp);
  const drops=rollDrops(f);
  if(f.rar>=3)award(f.rar>=5?40:f.rar===4?20:6);
  const gt=checkTitles();
  showCatch(item,xp,up,perfect,qmsg,drops,F.reel.heavy,gt);reelIn();sfx(880,.15);setTimeout(()=>sfx(1175,.2),130);
  if(f.rar>=2)setTimeout(()=>sfx(1568,.25),260);
  saveNow();setUi();
}
function rollDrops(f){
  const out=[],night=isNight(),isl=F.isl;
  if(f.boss){BOSS.active=null;BOSS.next=rnd(240,420);S.cnt.boss++;const bc=Math.round(rnd(80000,200000));S.coins+=bc;S.st.earned+=bc;S.rel+=2;out.push('🪙 보스 보상 '+fmt(bc),'🔮 인챈트 유물 ×2');if(Math.random()<.3){S.relX++;out.push('💎 엑살티드 유물 ×1')}S.items.chest=(S.items.chest||0)+2;out.push('🧰 보물 상자 ×2');award(50);toast('🏆 보스를 잡았어요!',3000)}
  if(isl>0&&Math.random()<.05){const id=REGBAIT[isl];S.bi[id]=(S.bi[id]||0)+3;out.push(BAITS[id].em+' '+BAITS[id].n+' ×3')}
  if(night&&Math.random()<.08){S.bi[18]=(S.bi[18]||0)+2;out.push('🦐 밤 새우 ×2')}
  if(night&&Math.random()<.03){S.bi[15]=(S.bi[15]||0)+1;out.push('🌙 달빛 헤이즈 ×1')}
  if(W.aurora>0&&Math.random()<.15){S.bi[16]=(S.bi[16]||0)+2;out.push('🌌 오로라 미끼 ×2')}
  if(Math.random()<.0025*(1+Math.max(0,F.s.L)*.05)){S.rel++;out.push('🔮 인챈트 유물 ×1')}
  if(S.lv>=30&&Math.random()<.0004){S.relX++;out.push('💎 엑살티드 유물 ×1')}
  const cr=.05*(F.s.r.pk==='crate'?F.s.r.pv*.6:1);
  if(Math.random()<cr){if(isl===4&&Math.random()<.5){S.items.geode=(S.items.geode||0)+1;out.push('🪨 화산 지오드')}else if(Math.random()<.7){S.items.crate1=(S.items.crate1||0)+1;out.push('📦 미끼 상자')}else{S.items.crate2=(S.items.crate2||0)+1;out.push('🎁 고급 미끼 상자')}}
  return out;
}
function showInfo(html){$('catchCard').innerHTML=html+'<button class="btn g" id="catchOk">확인</button>';$('ovCatch').classList.add('on');$('catchOk').onclick=()=>$('ovCatch').classList.remove('on')}
function showCatch(it,xp,up,perfect,qmsg,drops,heavy,gt){
  const f=FISH[it.id],r=RAR[f.rar],m=it.m>=0?MUT[it.m]:null;
  const first=S.dex[f.id].n===1;
  showInfo(`<div class="big">${f.em}</div><h2 style="margin:6px 0">${m?`<span style="color:${m.c}">${m.n}</span> `:''}${f.name}</h2>
  <span class="rar" style="background:${r.c}">${r.n}</span> <span class="rar" style="background:#334155;color:#fff">${ZONES[f.zone]}${f.night?' · 밤':''}${f.wx?' · 날씨':''}</span>
  <p style="margin:10px 0 2px;font-size:15px">⚖️ ${fmtKg(it.w)} · 🪙 ${fmt(it.v)}</p>
  <p style="margin:2px 0;font-size:13px;opacity:.85">경험치 +${xp}${perfect?' · 🎯 완벽한 포획! +'+fmt(it.bonus)+'🪙':''}${first?' · 🆕 도감 등록!':''}${qmsg?' · '+qmsg:''}${up?` · ⬆️ 레벨 ${S.lv}!`:''}</p>
  ${heavy?'<p style="margin:2px 0;font-size:12px;color:#fca5a5">⚠️ 낚싯대 무게 한계를 넘는 대어였어요</p>':''}
  ${drops&&drops.length?`<p style="margin:6px 0 0;font-size:13px;color:#a7f3d0">획득: ${drops.join(' · ')}</p>`:''}
  ${gt&&gt.length?`<p style="margin:6px 0 0;font-size:13px;color:#fde68a">🏷️ 새 칭호: ${gt.join(', ')}</p>`:''}`);
}
const fmtKg=w=>w>=1000?(w/1000).toFixed(1)+' t':w+' kg';

/* ================= 퀘스트 · 칭호 ================= */
const QT=[60,160,500,1800];
function newQuest(){const r=Math.min(3,Math.floor(Math.random()*(1+S.lv/12))),need=r<=1?4+Math.floor(Math.random()*3):2+Math.floor(Math.random()*3);S.q={r,need,got:0,reward:need*QT[r]*(1+S.lv*.03)|0}}
function questProgress(f){if(!S.q)return'';if(f.rar>=S.q.r){S.q.got++;if(S.q.got>=S.q.need){const rw=S.q.reward;S.coins+=rw;S.st.earned+=rw;gainXp(Math.round(rw/10));
  let extra='';if(Math.random()<.5){S.bi[13]=(S.bi[13]||0)+2;extra=' · 🪝 행맨 훅 ×2'}
  toast('🎣 낚시꾼 퀘스트 완료! +'+fmt(rw)+'🪙'+extra,2600);newQuest();return'📜 퀘스트 완료 +'+fmt(rw)+'🪙'+extra}}return''}
const TCOND={
 t1:()=>S.st.caught>=1,t2:()=>S.st.caught>=100,t3:()=>S.st.caught>=1000,t4:()=>S.lv>=10,t5:()=>S.lv>=30,t6:()=>S.lv>=60,
 t7:()=>S.cnt.perfect>=50,t8:()=>Object.keys(S.dex).length>=40,t9:()=>Object.keys(S.dex).length>=90,
 t10:()=>S.cnt.myth>=1,t11:()=>S.cnt.sec>=1,t12:()=>Object.keys(S.mdex).length>=8,t13:()=>S.cnt.zeus>=1,
 t14:()=>S.st.earned>=1e6,t15:()=>S.st.earned>=1e8,t16:()=>Object.keys(S.cnt.vis).length>=5,
 t21:()=>S.cnt.boss>=1,t22:()=>S.cnt.boss>=5,t23:()=>S.cnt.daily>=10,t24:()=>Object.keys(S.cnt.vis).length>=8,t25:()=>(S.nq[0]||{}).s>=3,t26:()=>(S.nq[1]||{}).s>=3,t27:()=>(S.nq[2]||{}).s>=3,t28:()=>(S.nq[3]||{}).s>=3,t29:()=>(S.nq[4]||{}).s>=3,t30:()=>(S.nq[5]||{}).s>=3,t31:()=>(S.nq[6]||{}).s>=3,t32:()=>(S.nq[7]||{}).s>=3,
 t17:()=>S.cnt.dives>=10,t18:()=>S.cnt.glides>=10,t19:()=>S.cnt.spear>=50,t20:()=>S.boats.length>=3
};
function checkTitles(){
  const got=[];
  for(const t of TITLES){if(S.titles.includes(t.id))continue;const c=TCOND[t.id];if(c&&c()){S.titles.push(t.id);got.push(t.n)}}
  if(got.length){toast('🏷️ 칭호 획득: '+got.join(', '),2800);sfx(1568,.3)}
  return got;
}

/* ================= 배 ================= */
function buildBoat(id){
  if(B.mesh){scene.remove(B.mesh)}
  const d=BOATS[id],g=new THREE.Group();
  const add=(geo,col,sx,sy,sz,x,y,z,o)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.6},o||{})));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const big=d.sp>=100?1.25:1;
  add(BOX,d.col,1.9*big,.55,4.2*big,0,.2,0);
  const bow=add(BOX,d.col,1.9*big*.7,.55,1.4,0,.2,2.6*big);bow.rotation.y=Math.PI/4;bow.scale.x=1.35*big;bow.scale.z=1.35;
  add(BOX,'#f8fafc',1.7*big,.12,3.9*big,0,.5,0);
  add(BOX,'#475569',1.2,.5,.8,0,.75,-.4*big);
  if(d.ut){add(BOX,d.col,1.7,1.4,1.6,0,1.1,-1.2*big);add(BOX,'#0ea5e9',1.5,.5,.1,0,1.4,-.38*big,{emissive:0x0c4a6e,emissiveIntensity:.4});for(let i=0;i<Math.min(d.cg,4);i++)add(BOX,'#a16207',.5,.4,.5,i%2?-.6:.6,.8,1.3+(i>>1)*.6)}
  else if(d.sp>=100){add(BOX,'#111827',1.4,.35,.9,0,.9,-.8);add(BOX,'#ef4444',.1,.5,.1,.5,.95,-1.6)}
  else{add(BOX,'#f8fafc',.1,2.2,.1,0,1.5,1.0);add(BOX,d.col,.04,1.3,1.1,.06,1.8,1.55)}
  g.visible=false;scene.add(g);B.mesh=g;return g;
}
function toggleBoat(){
  if(anyPanel()||!ready||DV.on||GL.on||F.st!=='idle')return;
  if(B.on){
    let best=null,bd=1e9;PIERS.forEach((p,k)=>{const d=Math.hypot(B.x-p.x,B.z-(p.z1+1));if(d<bd){bd=d;best=p}});
    if(bd>10){toast('⛵ 부두 끝에 가까이 와서 내려요');return}
    B.on=false;B.v=0;P.x=best.x;P.z=best.z1-2;P.face=Math.PI;toast('부두에 내렸어요');setCtx();return;
  }
  if(S.boat<0){toast('⛵ 상점 › 배 탭에서 배를 사고 장착해요');return}
  const p=PIERS.find(p=>Math.abs(P.x-p.x)<2.5&&P.z>=p.z1-12&&P.z<=p.z1);
  if(!p){toast('⛵ 부두 끝(바다 쪽)에서 배를 타요');return}
  if(S.lv<BOATS[S.boat].lv){toast('이 배는 레벨 '+BOATS[S.boat].lv+' 부터 탈 수 있어요');return}
  buildBoat(S.boat);B.id=S.boat;B.on=true;B.x=p.x;B.z=p.z1+3.5;B.h=0;B.v=0;P.x=B.x;P.z=B.z;
  B.mesh.visible=true;toast('⛵ 출항! W/S 가속, A/D 방향 (조이스틱) · 배를 멈추고 낚시해요');setCtx();
}
function updateBoat(dt,mx,mz){
  const d=BOATS[B.id],vmax=d.sp*.33;
  const thr=clamp(-mz,-.5,1);
  const target=thr*vmax,rate=.5+d.ac*4;
  B.v+=(target-B.v)*Math.min(1,dt*rate);
  if(!thr)B.v*=Math.max(0,1-dt*.5);
  B.h-=mx*dt*(d.st/38)*(.35+.65*Math.min(1,Math.abs(B.v)/Math.max(3,vmax*.35)))*Math.sign(B.v||1);
  const nx=B.x+Math.sin(B.h)*B.v*dt,nz=B.z+Math.cos(B.h)*B.v*dt;
  if(nearLand(nx,nz)||Math.hypot(nx,nz)>330){B.v*=-.25;if(Math.abs(B.v)>2)sfx(120,.15,'square')}else{B.x=nx;B.z=nz}
  P.x=B.x;P.z=B.z;P.moving=false;
}

/* ================= 다이빙 ================= */
function toggleDive(){
  if(DV.on){endDive(true);return}
  if(anyPanel()||!ready||GL.on||F.st!=='idle'||SP.on)return;
  if(!B.on){const p=PIERS.find(p=>Math.abs(P.x-p.x)<2&&P.z>=p.z0+3&&P.z<=p.z1);if(!p){toast('🤿 부두 끝이나 배 위에서 다이빙해요');return}}
  else if(Math.abs(B.v)>2.5){toast('배를 멈추고 다이빙해요');return}
  DV.back={x:P.x,z:P.z,boat:B.on};
  let sx=P.x,sz=P.z;
  if(!B.on){const p=PIERS.find(p=>Math.abs(P.x-p.x)<2&&P.z>=p.z0&&P.z<=p.z1);sx=p.x;sz=p.z1+3.5}
  else{sx=B.x+Math.sin(B.h)*3;sz=B.z+Math.cos(B.h)*3}
  P.x=sx;P.z=sz;
  DV.max=S.gear.tank?75:20;DV.o2=DV.max;DV.got=0;DV.on=true;P.y=-3.2;
  DV.chests.forEach(c=>scene.remove(c.m));DV.chests=[];
  const n=6;for(let i=0;i<n;i++){const a=rnd(0,6.28),r=rnd(7,26),x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(nearLand(x,z)){i--;continue}
    const g=new THREE.Group();g.position.set(x,-5.0,z);
    [[BOX,'#b45309',.9,.5,.65,0,.25,0],[BOX,'#facc15',.95,.12,.7,0,.55,0],[BOX,'#fde047',.18,.2,.72,0,.4,0]].forEach(q=>{const m=new THREE.Mesh(q[0],new THREE.MeshStandardMaterial({color:q[1],emissive:q[1]==='#facc15'?0x7a5a00:0x000000,emissiveIntensity:.5}));m.scale.set(q[2],q[3],q[4]);m.position.set(q[5],q[6],q[7]);g.add(m)});
    scene.add(g);DV.chests.push({m:g,x,z,open:false})}
  wm.opacity=.4;$('o2').style.display='block';setCtx();toast('🤿 입수! 금색 보물 상자를 찾아요 · 산소가 다 떨어지기 전에 (스페이스로 떠오르기)',2800);
}
function endDive(manual){
  if(!DV.on)return;DV.on=false;P.y=.3;wm.opacity=.93;$('o2').style.display='none';
  DV.chests.forEach(c=>scene.remove(c.m));DV.chests=[];
  const bk=DV.back;P.x=bk.x;P.z=bk.z;
  if(B.on){P.x=B.x;P.z=B.z}
  S.cnt.dives++;checkTitles();saveNow();setCtx();
  toast(manual?`🫧 수면으로! 상자 ${DV.got}개 획득`:`😮‍💨 산소 부족! 상자 ${DV.got}개 획득`,2200);
}
function diveChest(){
  const r=Math.random(),rw=[];
  const c=Math.round(rnd(150,900)*(1+S.lv/15));S.coins+=c;S.st.earned+=c;rw.push('🪙 '+fmt(c));
  if(r<.6){const id=pick([3,4,5,6,7,8,14]);const n=ri(2,5);S.bi[id]=(S.bi[id]||0)+n;rw.push(BAITS[id].em+' '+BAITS[id].n+' ×'+n)}
  if(r<.25){S.items.thread=(S.items.thread||0)+1;rw.push('🧵 마법 실')}
  if(r<.1){S.items.chest=(S.items.chest||0)+1;rw.push('🧰 보물 상자')}
  if(r<.03){S.rel++;rw.push('🔮 인챈트 유물')}
  sfx(1200,.15);setTimeout(()=>sfx(1600,.2),110);toast('🧰 '+rw.join(' · '),2600);
}
function updateDive(dt,mx,mz){
  DV.o2-=dt;
  const sp=4.8*(S.gear.flip?1.6:1);
  if(mx||mz){const l=Math.hypot(mx,mz),nx=mx/Math.max(1,l),nz=mz/Math.max(1,l);const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);
    const wx=nx*cy+nz*sy,wz=-nx*sy+nz*cy;const tx=P.x+wx*sp*dt,tz=P.z+wz*sp*dt;
    if(!nearLand(tx,tz)){P.x=tx;P.z=tz}P.face=Math.atan2(wx,wz);P.moving=true}else P.moving=false;
  P.y=-3.2+Math.sin(P.t*2)*.1;
  for(const c of DV.chests){if(c.open)continue;if(Math.hypot(c.x-P.x,c.z-P.z)<2.2){c.open=true;c.m.visible=false;DV.got++;diveChest()}}
  $('o2').firstElementChild.style.width=(clamp(DV.o2/DV.max,0,1)*100)+'%';
  if(DV.o2<=0)endDive(false);
}

/* ================= 글라이더 ================= */
function launchGlide(){
  if(anyPanel()||!ready||DV.on||GL.on||F.st!=='idle'||SP.on||B.on)return;
  if(!S.gear.glider){toast('🪂 상점 › 장비에서 글라이더를 사요');return}
  if(GL.cd>0){toast('글라이더 재충전 중… '+Math.ceil(GL.cd)+'초');return}
  if(!onIsland(P.x,P.z)){toast('🪂 섬 안쪽 언덕에서 뛰어내려요');return}
  GL.on=true;GL.y=16;GL.h=cam.yaw+Math.PI;GL.from=curIsl;P.face=GL.h;sfx(500,.3);toast('🪂 활공! A/D(조이스틱)로 방향을 바꿔요 · 다른 섬에 착지해 보세요',2600);setCtx();
}
function updateGlide(dt,mx){
  GL.h-=mx*dt*1.0;GL.y-=dt*1.55;
  P.x+=Math.sin(GL.h)*17*dt;P.z+=Math.cos(GL.h)*17*dt;P.face=GL.h;P.y=GL.y;P.moving=false;
  if(GL.y<=.3){
    GL.on=false;GL.cd=15;P.y=.3;
    if(allowed(P.x,P.z)){const k=islandAt(P.x,P.z);toast('🪂 착지 성공!'+(k!==GL.from?' ('+ISLN[k]+')':''));if(k!==GL.from){S.cnt.glides++;checkTitles()}}
    else{const k=islandAt(P.x,P.z),i=ISL[k];P.x=i.x;P.z=i.z+i.r-2;toast('💦 물에 빠졌어요! 가까운 섬으로 돌아왔어요')}
    saveNow();setCtx();
  }
}

/* ================= 작살 ================= */
function toggleSpear(){
  if(anyPanel()||!ready||DV.on||GL.on||F.st!=='idle')return;
  if(SP.on){SP.on=false;clearShadows();setCtx();toast('🎣 낚시 모드');return}
  if(S.spear<0){toast('🔱 상점 › 작살 탭에서 창이나 작살총을 사요');return}
  SP.on=true;fillShadows();setCtx();toast('🔱 작살 모드! 물속 그림자를 화면에서 눌러 찔러요',2400);
}
const shGeo=new THREE.CircleGeometry(1,16);
function clearShadows(){SP.sh.forEach(s=>scene.remove(s.m));SP.sh=[]}
function spawnShadow(){
  const sp=SPEARS[S.spear];const a=rnd(0,6.28),r=rnd(5,sp.range+4),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;
  if(nearLand(x,z))return;
  const zone=zoneAt(x,z),isl=islandAt(x,z);
  const f=pickFish(zone,isl,stats(),Math.min(sp.maxRar,6));
  const size=clamp(.5+Math.log10(1+f.wmax)*.35,.45,2.2);
  const m=new THREE.Mesh(shGeo,new THREE.MeshBasicMaterial({color:0x04121f,transparent:true,opacity:.55,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.scale.set(size*1.5,size*.7,1);m.position.set(x,.5,z);scene.add(m);
  const dir=rnd(0,6.28);SP.sh.push({m,f,x,z,dir,size,v:rnd(.8,2)});
}
function fillShadows(){for(let k=0;k<60&&SP.sh.length<8;k++)spawnShadow()}
function updateShadows(dt){
  const sp=SPEARS[S.spear];
  for(let i=SP.sh.length-1;i>=0;i--){const s=SP.sh[i];
    s.dir+=Math.sin(P.t*.7+i)*dt*.6;const nx=s.x+Math.cos(s.dir)*s.v*dt,nz=s.z+Math.sin(s.dir)*s.v*dt;
    if(nearLand(nx,nz)){s.dir+=Math.PI/2}else{s.x=nx;s.z=nz}
    s.m.position.set(s.x,.46,s.z);s.m.rotation.z=-s.dir;
    if(Math.hypot(s.x-P.x,s.z-P.z)>sp.range+10){scene.remove(s.m);SP.sh.splice(i,1)}}
  if(SP.sh.length<8&&Math.random()<dt*2)spawnShadow();
  for(let i=SP.shots.length-1;i>=0;i--){const q=SP.shots[i];q.t+=dt;const k=Math.min(1,q.t/.18);q.m.position.lerpVectors(q.a,q.b,k);if(q.t>.3){scene.remove(q.m);SP.shots.splice(i,1)}}
  SP.cd=Math.max(0,SP.cd-dt);
}
const rc=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.4),hitP=new THREE.Vector3();
function shoot(cx,cy){
  if(!SP.on||!ready||anyPanel())return;
  const sp=SPEARS[S.spear];if(SP.cd>0)return;
  rc.setFromCamera({x:cx/innerWidth*2-1,y:-(cy/innerHeight)*2+1},camera);
  if(!rc.ray.intersectPlane(plane,hitP))return;
  SP.cd=sp.cd;sfx(700,.08,'square');
  const m=new THREE.Mesh(CYL,new THREE.MeshBasicMaterial({color:0xe5e7eb}));m.scale.set(.04,.5,.04);m.position.set(P.x,P.y+1.4,P.z);scene.add(m);
  const q={m,t:0,a:new THREE.Vector3(P.x,P.y+1.4,P.z),b:hitP.clone()};SP.shots.push(q);
  if(Math.hypot(hitP.x-P.x,hitP.z-P.z)>sp.range){toast('너무 멀어요 (사거리 '+sp.range+'m)',1000);return}
  let best=-1,bd=1e9;SP.sh.forEach((s,i)=>{const d=Math.hypot(s.x-hitP.x,s.z-hitP.z);if(d<sp.hit*(.7+s.size*.35)&&d<bd){bd=d;best=i}});
  if(best<0){ring(hitP.x,hitP.z,0xffffff);return}
  if(S.bag.length>=bagCap()){toast('🎒 가방이 가득 찼어요');return}
  const s=SP.sh[best];SP.sh.splice(best,1);scene.remove(s.m);ring(s.x,s.z,0xfacc15);
  const st=stats();const roll=rollCatch(s.f,st,islandAt(s.x,s.z),{maxkg:sp.maxkg,val:sp.val});
  addFish(s.f,roll);S.cnt.spear++;
  const xp=Math.round((4+s.f.rar*14+Math.sqrt(roll.v))*.8*st.xp);const up=gainXp(xp);questProgress(s.f);const gt=checkTitles();
  if(s.f.rar>=3)award(s.f.rar>=5?20:s.f.rar===4?10:3);
  const m2=roll.m>=0?MUT[roll.m]:null;sfx(1000,.12);setTimeout(()=>sfx(1400,.15),90);
  toast(`🔱 ${m2?m2.n+' ':''}${s.f.name} ${s.f.em} ${fmtKg(roll.w)} · 🪙 ${fmt(roll.v)}${up?' · ⬆️ 레벨 '+S.lv:''}${gt.length?' · 🏷️ '+gt[0]:''}`,2200);
  setUi();if(S.cnt.spear%5===0)saveNow();
}

/* ================= 통발 ================= */
const cageMarks=[];
function cageLimit(){let n=1;S.boats.forEach(i=>{n=Math.max(n,BOATS[i].cg)});return n}
function syncCageMarks(){
  while(cageMarks.length)scene.remove(cageMarks.pop());
  S.cages.forEach(c=>{const g=new THREE.Group();g.position.set(c.x,0,c.z);
    const b=new THREE.Mesh(SPH,new THREE.MeshStandardMaterial({color:0xfacc15,emissive:0x7a5a00,emissiveIntensity:.5}));b.scale.set(.35,.35,.35);b.position.y=.2;g.add(b);
    const p=new THREE.Mesh(CYL,new THREE.MeshStandardMaterial({color:0xef4444}));p.scale.set(.05,1,.05);p.position.y=.8;g.add(p);scene.add(g);g.userData.c=c;cageMarks.push(g)});
}
function placeCage(){
  if(anyPanel()||!ready||DV.on||GL.on||F.st!=='idle'||SP.on)return;
  if((S.items.cage||0)<1){toast('🪤 상점 › 소모품에서 게 통발을 사요');return}
  if(!(B.on||canFishSpot())){toast('🪤 부두 끝이나 배 위에서 설치해요');return}
  if(S.cages.length>=cageLimit()){toast('통발은 최대 '+cageLimit()+'개까지 (더 큰 배를 사면 늘어요)');return}
  const x=P.x+Math.sin(P.face)*6,z=P.z+Math.cos(P.face)*6;
  if(nearLand(x,z)){toast('물 위쪽으로 향하고 설치해요');return}
  S.items.cage--;S.cages.push({x,z,t:Date.now()});syncCageMarks();ring(x,z,0xfacc15);toast('🪤 통발 설치! 90초 뒤에 회수할 수 있어요 (가까이 가서 회수)');saveNow();setCtx();
}
function canFishSpot(){for(const p of PIERS)if(Math.abs(P.x-p.x)<2&&P.z>=p.z0+3&&P.z<=p.z1)return true;return false}
function nearCage(){for(const c of S.cages)if(Math.hypot(c.x-P.x,c.z-P.z)<9)return c;return null}
function collectCage(){
  const c=nearCage();if(!c)return;
  if(Date.now()-c.t<90000){toast('아직 잡히는 중이에요 ('+Math.ceil((90000-(Date.now()-c.t))/1000)+'초)');return}
  const z=zoneAt(c.x,c.z),n=ri(2,4),out=[];
  const pool=FISH.filter(f=>f.cr&&f.zone<=z+1);
  for(let i=0;i<n;i++){
    const w=pool.map(f=>RAR[f.rar].w*(1+stats().L*f.rar*.3));let tot=w.reduce((a,b)=>a+b,0),x=Math.random()*tot,f=pool[pool.length-1];
    for(let k=0;k<pool.length;k++){x-=w[k];if(x<=0){f=pool[k];break}}
    if(S.bag.length>=bagCap())break;
    const roll=rollCatch(f,stats(),islandAt(c.x,c.z),{});addFish(f,roll);out.push(f.em+' '+f.name)}
  if(Math.random()<.8){const k=ri(1,3);S.items.thread=(S.items.thread||0)+k;out.push('🧵 마법 실 ×'+k)}
  if(Math.random()<.3){const id=pick([2,3,4,5]);S.bi[id]=(S.bi[id]||0)+3;out.push(BAITS[id].em+' '+BAITS[id].n+' ×3')}
  S.cages.splice(S.cages.indexOf(c),1);syncCageMarks();checkTitles();saveNow();setUi();setCtx();
  showInfo(`<div class="big">🪤</div><h2>통발 회수!</h2><p style="font-size:14px">${out.join('<br>')}</p>`);
}

/* ================= 토템 · 날씨 ================= */
function setDawn(){clock=DAY*(.6+.3)/(Math.PI*2)}
function useTotem(id){
  const t=TOT.find(x=>x.id===id);if(!t)return;
  if(S.coins<t.p)return toast('코인이 부족해요');
  if(['aur','blue'].includes(id)&&!isNight())return toast('밤에만 쓸 수 있어요 (선다이알로 밤을 만들 수 있어요)');
  if(id==='ecl'&&isNight())return toast('일식은 낮에만 쓸 수 있어요');
  if(id==='aval'&&curIsl!==1)return toast('스노우캡 섬에서만 쓸 수 있어요');
  S.coins-=t.p;sfx(700,.3);
  if(id==='sun'){clock=isNight()?DAY*(Math.PI/2+.6)/(Math.PI*2):DAY*(Math.PI*1.5+.6)/(Math.PI*2);toast(t.em+' 시간이 바뀌었어요')}
  else if(id==='dawn'){setDawn();W.dawn=t.d;toast(t.em+' 새벽! 행운 +50%')}
  else if(id==='aval'){S.items.crate2=(S.items.crate2||0)+3;toast('🏔️ 눈사태! 얼음 속에서 고급 미끼 상자 ×3')}
  else if(id==='zeus'){
    const r=Math.random();
    if(r<.1){W.lightning=t.d;W.storm=t.d;toast('⚡ 번개 이벤트! 대어와 번개 맞은 변이가 나와요',3000)}
    else if(r<.6){S.cnt.zeus=(S.cnt.zeus||0)+1;lightningFlash();const i=ISL[curIsl];P.x=i.x;P.z=i.z+i.r-2;B.on=false;if(B.mesh)B.mesh.visible=false;reelIn();checkTitles();toast('⚡ 벼락에 맞아 기절했어요! 섬 입구에서 깨어났어요',3000)}
    else{W.storm=60;toast('⛈️ 폭풍만 몰아쳤어요…')}
  }else if(id==='met'){W[t.k]=t.d;spawnMeteors();toast('☄️ 유성이 떨어져요! 보물 상자가 생겼어요')}
  else{W[t.k]=t.d;toast(t.em+' '+t.n+' 발동!')}
  setUi();afterEco();
}
const meteors=[];
function spawnMeteors(){
  for(let i=0;i<3;i++){const x=P.x+rnd(-45,45),z=P.z+rnd(-45,45);const m=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xff8a1c}));m.scale.setScalar(1.4);m.position.set(x-30,90,z-30);scene.add(m);meteors.push({m,x,z,t:0,d:i*.7+.2})}
}
function updateMeteors(dt){
  for(let i=meteors.length-1;i>=0;i--){const q=meteors[i];q.t+=dt;if(q.t<q.d)continue;const k=Math.min(1,(q.t-q.d)/2);q.m.position.set(q.x-30*(1-k),90*(1-k)+.5,q.z-30*(1-k));
    if(k>=1){ring(q.x,q.z,0xff8a1c);sfx(120,.4,'sawtooth');scene.remove(q.m);meteors.splice(i,1);if(!nearLand(q.x,q.z)){S.items.chest=(S.items.chest||0)+1}else S.items.crate1=(S.items.crate1||0)+1;toast('☄️ 유성 낙하! 보물 상자를 얻었어요')}}
}
let flash=0;
function lightningFlash(){flash=.25;sfx(90,.5,'sawtooth')}
/* ===== 날씨 시각효과 ===== */
const PN=360,pgeo=new THREE.BufferGeometry(),parr=new Float32Array(PN*3);
for(let i=0;i<PN;i++){parr[i*3]=rnd(-30,30);parr[i*3+1]=rnd(0,25);parr[i*3+2]=rnd(-30,30)}
pgeo.setAttribute('position',new THREE.BufferAttribute(parr,3));
const pmat=new THREE.PointsMaterial({color:0xbcd8ff,size:.18,transparent:true,opacity:.8,sizeAttenuation:true});
const precip=new THREE.Points(pgeo,pmat);precip.frustumCulled=false;precip.visible=false;scene.add(precip);
const auroraG=new THREE.Group();scene.add(auroraG);auroraG.visible=false;
const auroraM=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(240,46,12,1),new THREE.MeshBasicMaterial({color:[0x34d399,0x60a5fa,0xc084fc][i],transparent:true,opacity:.3,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(0,70+i*10,150+i*25);auroraG.add(m);auroraM.push(m)}
const rainbowG=new THREE.Group();scene.add(rainbowG);rainbowG.visible=false;
['#ef4444','#f59e0b','#facc15','#22c55e','#38bdf8','#6366f1','#a855f7'].forEach((c,i)=>{const m=new THREE.Mesh(new THREE.RingGeometry(70+i*2.2,72+i*2.2,48,1,0,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));rainbowG.add(m)});
function updateWeather(dt){
  const snow=W.blizz>0,rain=W.rain>0||W.storm>0;
  precip.visible=snow||rain;
  if(precip.visible){
    pmat.color.setHex(snow?0xffffff:0xbcd8ff);pmat.size=snow?.28:.14;
    const sp=snow?5:(W.storm>0?34:26);
    for(let i=0;i<PN;i++){let y=parr[i*3+1]-sp*dt;if(y<0){y+=25;parr[i*3]=rnd(-30,30);parr[i*3+2]=rnd(-30,30)}parr[i*3+1]=y;if(snow)parr[i*3]+=Math.sin(P.t+i)*dt*.8}
    pgeo.attributes.position.needsUpdate=true;precip.position.set(camera.position.x,camera.position.y-6,camera.position.z);
  }
  auroraG.visible=W.aurora>0;
  if(auroraG.visible){auroraG.position.set(P.x,0,P.z);auroraM.forEach((m,i)=>{m.material.opacity=.22+.12*Math.sin(P.t*.8+i*2);m.scale.y=1+.3*Math.sin(P.t*.5+i);m.position.x=Math.sin(P.t*.2+i)*15})}
  rainbowG.visible=W.rainbow>0;if(rainbowG.visible)rainbowG.position.set(P.x,-8,P.z+150);
  if(W.storm>0&&Math.random()<dt*.2)lightningFlash();
  if(flash>0)flash=Math.max(0,flash-dt);
  wAmp=W.wind>0?2.4:(W.storm>0?2:1);
  for(const k in W)if(W[k]>0)W[k]=Math.max(0,W[k]-dt);
  for(const k in POT)if(POT[k]>0)POT[k]=Math.max(0,POT[k]-dt);
}

/* ================= 소리 ================= */
let ac=null;
function sfx(f,d,type){
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(d||.1));o.stop(ac.currentTime+(d||.1)+.02)}catch(e){}
}
/* ================= 하루 주기 ================= */
const SKY_DAY=new THREE.Color(0x7ec8f5),SKY_DUSK=new THREE.Color(0xf59e6a),SKY_NIGHT=new THREE.Color(0x0b1430),SKY_ECL=new THREE.Color(0x1a1030),SKY_STORM=new THREE.Color(0x4a5568);
const skyTmp=new THREE.Color();
function updateSky(){
  const ph=dayPhase(),col=skyTmp;
  if(ph>.25)col.copy(SKY_DAY);else if(ph>-.1)col.copy(SKY_DUSK).lerp(SKY_DAY,clamp((ph+.1)/.35,0,1));else col.copy(SKY_NIGHT).lerp(SKY_DUSK,clamp((ph+.45)/.35,0,1));
  let dark=1;
  if(W.eclipse>0){col.lerp(SKY_ECL,.8);dark=.35}
  if(W.storm>0||W.rain>0)col.lerp(SKY_STORM,W.storm>0?.7:.45);
  scene.background=col;scene.fog=scene.fog||new THREE.Fog(col,80,380);scene.fog.color.copy(col);
  let near=80,far=380;if(W.fog>0){near=6;far=95}else if(W.rain>0||W.storm>0||W.blizz>0){near=30;far=200}
  if(DV.on){near=2;far=50;scene.fog.color.setHex(0x0a4a7a);scene.background=scene.fog.color}
  scene.fog.near=near;scene.fog.far=far;
  const a=(clock/DAY)*Math.PI*2-.6;
  sun.position.set(P.x+Math.cos(a)*80,Math.sin(a)*70+10,P.z+30);sun.target.position.set(P.x,0,P.z);
  sun.intensity=clamp(ph*1.4+.2,.08,1.1)*dark*(W.storm>0?.6:1);sun.color.setHex(ph>.1?0xfff3d6:0xffb98a);
  hemi.intensity=(.25+clamp(ph,-.3,1)*.55+.2)*(W.eclipse>0?.5:1)+(flash>0?2.2:0);
  sunMesh.position.set(Math.cos(a)*220,Math.sin(a)*200,-120);moonMesh.position.set(-Math.cos(a)*220,-Math.sin(a)*200,-120);
  sunMesh.visible=Math.sin(a)>-.05;moonMesh.visible=Math.sin(a)<.05;
  sunMesh.material.color.setHex(W.eclipse>0?0x1a1a1a:0xfff2a8);
  moonMesh.material.color.setHex(W.blue>0?0x6aa7ff:0xe5eaff);moonMesh.scale.setScalar(W.blue>0?9:5);
  stars.material.opacity=clamp(-ph*2.2,0,1)+(W.eclipse>0?.5:0);
  if(lampMat)lampMat.emissiveIntensity=ph<0?1.8:.25;
  wm.color.setHex(DV.on?0x0e6fa8:(ph>0?(W.storm>0?0x3a6d8f:0x2a8fc7):0x123a66));
}

/* ================= 보스 · 이벤트 ================= */
const BOSS={active:null,t:0,next:150};
const BOSSES=FISH.filter(f=>f.boss);
function startEvent(){
  if(Math.random()<.65){
    const f=pick(BOSSES);BOSS.active=f;BOSS.t=240;
    toast(`${f.em} 보스 출현! ${f.name} — 먼바다·심해에서 낚시해 보세요 (4분)`,4000);sfx(110,.6,'sawtooth');
  }else{W.gold=150;toast('🌅 황금 조수! 2분 동안 가격 ×1.5 · 황금 조수 변이가 나와요',3500);sfx(1500,.4)}
  setUi();
}
function updateEvents(dt){
  if(BOSS.active){BOSS.t-=dt;if(BOSS.t<=0){toast(BOSS.active.em+' '+BOSS.active.name+'가 사라졌어요…',2500);BOSS.active=null;BOSS.next=rnd(240,420);setUi()}}
  else if(W.gold<=0&&S.lv>=5){BOSS.next-=dt;if(BOSS.next<=0){BOSS.next=rnd(300,480);startEvent()}}
  const el=$('evt'),b=BOSS.active;
  if(b){el.style.display='block';el.textContent=`${b.em} 보스 ${b.name} · ${Math.ceil(BOSS.t)}초 · 바다에서 낚시!`}
  else if(W.gold>0){el.style.display='block';el.textContent=`🌅 황금 조수 · ${Math.ceil(W.gold)}초 · 가격 ×1.5`}
  else el.style.display='none';
}

/* ================= NPC 퀘스트 ================= */
const NPC=[
 {n:'낚시꾼 마리',em:'👩‍🌾',say:'무스우드에 온 걸 환영해! 낚시의 기본부터 시작해 볼까?',st:[['any',0,8,'물고기 8마리 잡기',500],['rar',2,6,'희귀 이상 6마리',2000],['zone',1,5,'바다 구역 물고기 5마리',6000]]},
 {n:'눈의 노인 한',em:'🧓',say:'이 추위 속에서도 얼음 물고기는 살아 있지. 좀 잡아 오겠나?',st:[['isl',1,6,'스노우캡 물고기 6마리',2500],['mut',0,3,'변이 물고기 3마리',8000],['kg',50,2,'50kg 이상 대어 2마리',20000]]},
 {n:'늪의 마녀 모나',em:'🧙‍♀️',say:'밤의 늪에는 재료가 많단다… 낚아 와 보렴.',st:[['isl',2,6,'머쉬그로브 물고기 6마리',3500],['night',0,4,'밤에 물고기 4마리',12000],['rar',3,3,'전설 이상 3마리',30000]]},
 {n:'상인 라시드',em:'🧔',say:'사막의 물고기는 비싸게 팔리지! 값어치 있는 걸 가져와.',st:[['isl',3,6,'선스톤 물고기 6마리',5000],['rar',2,8,'희귀 이상 8마리',18000],['kg',100,2,'100kg 이상 2마리',45000]]},
 {n:'대장장이 불카',em:'🧑‍🏭',say:'용암 속에서 자란 놈들이 최고의 재료야.',st:[['isl',4,6,'로슬릿 물고기 6마리',8000],['mut',0,4,'변이 물고기 4마리',30000],['rar',4,2,'신화 이상 2마리',80000]]},
 {n:'고고학자 이안',em:'🧑‍🔬',say:'고대 유적 곁의 물고기가 오래된 비밀을 알고 있을지도 몰라.',st:[['isl',5,6,'고대 섬 물고기 6마리',15000],['zone',2,4,'심해 물고기 4마리',50000],['rar',4,3,'신화 이상 3마리',140000]]},
 {n:'선장 블랙',em:'🏴‍☠️',say:'어이, 신입! 저주받은 바다에서 살아남아 보겠나?',st:[['isl',6,6,'버려진 해안 물고기 6마리',22000],['night',0,5,'밤에 물고기 5마리',70000],['rar',4,3,'신화 이상 3마리',200000]]},
 {n:'해양학자 코랄',em:'🧜‍♀️',say:'산호초 보호를 위해 희귀한 기록이 필요해요!',st:[['isl',7,6,'테라핀 물고기 6마리',30000],['wx',0,3,'날씨 전용 물고기 3마리',100000],['rar',5,1,'비밀 등급 1마리',400000]]}
];
function nqState(k){return S.nq[k]||null}
function npcOk(q,f,roll){
  const [kd,v]=q;
  switch(kd){case 'any':return true;case 'rar':return f.rar>=v;case 'zone':return f.zone===v;case 'mut':return roll.m>=0;case 'night':return isNight();case 'isl':return f.reg===v;case 'wx':return !!f.wx;case 'kg':return roll.w>=v}
  return false;
}
function npcProgress(f,roll){
  for(let k=0;k<NPC.length;k++){const st=S.nq[k];if(!st||st.s>=3)continue;const q=NPC[k].st[st.s];if(st.g<q[2]&&npcOk(q,f,roll)){st.g++;if(st.g>=q[2])toast('🧑 '+NPC[k].n+' 퀘스트 목표 달성! NPC에게 돌아가요 ('+ISLN[k]+')',2800)}}
}
function npcHtml(){
  const k=curIsl,n=NPC[k];if(!S.nq[k])S.nq[k]={s:0,g:0};const st=S.nq[k];
  let h=`<div class="row"><div class="em">${n.em}</div><div class="tx"><b>${n.n} (${ISLN[k]})</b><small>${n.say}</small></div></div>`;
  if(st.s>=3)return h+'<p style="text-align:center;margin:10px 0">✅ 이 섬의 퀘스트를 모두 완료했어요!</p>';
  const q=n.st[st.s],done=st.g>=q[2],rw=Math.round(q[4]*(1+S.lv*.02));
  h+=`<div class="row"><div class="em">📜</div><div class="tx"><b>퀘스트 ${st.s+1}/3 · ${q[3]}</b><small>진행 ${Math.min(st.g,q[2])}/${q[2]} · 보상 🪙 ${fmt(rw)}${st.s===2?' + 인챈트 유물 + 칭호':''}</small></div><button data-npc="1" class="${done&&allowed(P.x,P.z)?'':'dis'}">보상</button></div>`;
  return h+'<p style="text-align:center;font-size:12px;opacity:.8">NPC가 있는 섬에서 보상을 받을 수 있어요 · 퀘스트는 어디서든 진행돼요</p>';
}
function npcClaim(){
  const k=curIsl,st=S.nq[k];if(!st||st.s>=3||!allowed(P.x,P.z))return;
  const q=NPC[k].st[st.s];if(st.g<q[2])return toast('아직 목표를 못 채웠어요');
  const rw=Math.round(q[4]*(1+S.lv*.02));S.coins+=rw;S.st.earned+=rw;gainXp(Math.round(rw/8));
  if(st.s===2){S.rel+=1+(k>=5?1:0);if(k===7)S.relX++}
  st.s++;st.g=0;sfx(1400,.3);toast('🎁 보상 🪙 '+fmt(rw)+(st.s===3?' + 인챈트 유물!':''),2600);checkTitles();afterEco();
}

/* ================= 일일 미션 ================= */
const DQ=[
 {id:'caught',t:n=>`물고기 ${n}마리 잡기`,get:()=>S.st.caught,n:[8,15,25]},
 {id:'rare',t:n=>`희귀 이상 ${n}마리 잡기`,get:()=>S.st.rare,n:[2,4,7]},
 {id:'perfect',t:n=>`완벽한 포획 ${n}번`,get:()=>S.cnt.perfect,n:[2,4,7]},
 {id:'spear',t:n=>`작살로 ${n}마리`,get:()=>S.cnt.spear,n:[3,6,10]},
 {id:'dives',t:n=>`다이빙 ${n}번`,get:()=>S.cnt.dives,n:[1,2,3]},
 {id:'earned',t:n=>`코인 ${fmt(n)} 벌기`,get:()=>S.st.earned,n:[3000,15000,60000]}
];
function dayKey(){return new Date().toISOString().slice(0,10)}
function ensureDaily(){
  if(S.daily&&S.daily.d===dayKey())return;
  const pool=DQ.slice().sort(()=>Math.random()-.5).slice(0,3);
  S.daily={d:dayKey(),m:pool.map(q=>{const i=ri(0,2);return {id:q.id,i,base:q.get(),done:0}})};
}
function dailyHtml(){
  ensureDaily();
  let h='<p style="text-align:center;margin:0 0 6px;font-size:12px;opacity:.85">매일 새로 바뀌어요 · 완료하면 상자와 코인!</p>';
  h+=S.daily.m.map((m,idx)=>{const q=DQ.find(x=>x.id===m.id),need=q.n[m.i],cur=clamp(q.get()-m.base,0,need),ok=cur>=need,rw=Math.round((m.i+1)*400*(1+S.lv*.08));
    return `<div class="row"><div class="em">📅</div><div class="tx"><b>${q.t(need)}</b><small>${fmt(cur)}/${fmt(need)} · 🪙 ${fmt(rw)} + 📦 상자</small></div>${m.done?'<button class="dis">완료</button>':`<button data-dq="${idx}" class="${ok?'':'dis'}">받기</button>`}</div>`}).join('');
  return h;
}
function dailyClaim(idx){
  ensureDaily();const m=S.daily.m[idx];if(!m||m.done)return;const q=DQ.find(x=>x.id===m.id),need=q.n[m.i];
  if(q.get()-m.base<need)return toast('아직 달성하지 못했어요');
  const rw=Math.round((m.i+1)*400*(1+S.lv*.08));S.coins+=rw;S.st.earned+=rw;m.done=1;S.items.crate2=(S.items.crate2||0)+1;S.cnt.daily++;sfx(1300,.25);toast('🎁 일일 미션 완료! 🪙 '+fmt(rw)+' + 고급 미끼 상자',2500);checkTitles();afterEco();
}

/* ================= 로벅스(R$) 전용 상점 ================= */
const rbPend={};let rbSeq=0;
function rbSpend(item,price,ok){
  if(!inFrame)return toast('💎 로벅스 상품은 사블록스에서 접속해야 살 수 있어요');
  if(!RBADMIN&&RB<price)return toast('로벅스가 부족해요 (R$ '+fmt(price)+' 필요)');
  const id=++rbSeq;rbPend[id]={ok,t:setTimeout(()=>{if(rbPend[id]){delete rbPend[id];toast('응답이 없어요. 다시 시도해 주세요')}},8000)};
  try{parent.postMessage({type:'sablox-spend',game:'fisch',item,amount:price,reqId:id},'*')}catch(e){toast('결제 실패')}
}
function rbDone(m){
  const p=rbPend[m.reqId];if(!p)return;clearTimeout(p.t);delete rbPend[m.reqId];
  if(!m.ok){toast(m.error==='not enough'?'로벅스가 부족해요':'결제 실패: '+m.error);return}
  RB=m.balance|0;if(m.admin)RBADMIN=true;p.ok();sfx(1600,.3);setTimeout(()=>sfx(2000,.3),100);saveNow();setUi();setCtx();if($('ovShop').classList.contains('on'))renderShop();
}
const RB_ITEMS=()=>{
  const L=[];
  RODS.forEach((r,i)=>{if(r.rb)L.push({k:'rod'+i,g:'🎣 전용 낚싯대',n:r.n,t:`행운 ${Math.round(r.luck*100)}% · 사거리 ${r.rng}m · ${r.pas}`,pr:r.rb,own:S.rods.includes(i),ap:()=>{S.rods.push(i);S.rod=i}})});
  BOATS.forEach((r,i)=>{if(r.rb)L.push({k:'boat'+i,g:'⛵ 전용 배',n:r.n,t:`속도 ${r.sp} · 조향 ${r.st} · 통발 ${r.cg}개`,pr:r.rb,own:S.boats.includes(i),ap:()=>{S.boats.push(i);S.boat=i}})});
  SPEARS.forEach((r,i)=>{if(r.rb)L.push({k:'sp'+i,g:'🔱 전용 작살',n:r.n,t:`비밀 등급까지 · 사거리 ${r.range}m · 쿨 ${r.cd}s · 가치 ×${r.val}`,pr:r.rb,own:S.spears.includes(i),ap:()=>{S.spears.push(i);S.spear=i}})});
  BOBS.forEach((r,i)=>{if(r.rb)L.push({k:'bob'+i,g:'🔴 전용 찌',n:r.n,t:'빛나는 꾸미기 찌',pr:r.rb,own:S.bobs.includes(i),ap:()=>{S.bobs.push(i);S.bob=i}})});
  TITLES.forEach(t=>{if(t.rb)L.push({k:'ttl'+t.id,g:'🏷️ 전용 칭호',n:t.n,t:'로벅스 전용 칭호',pr:t.rb,own:S.titles.includes(t.id),ap:()=>{S.titles.push(t.id);S.title=t.id}})});
  const perk=(k,n,t,pr)=>L.push({k:'perk'+k,g:'♾️ 영구 혜택',n,t,pr,own:!!S.perk[k],ap:()=>{S.perk[k]=1}});
  perk('sell','💰 판매 +20% 영구','모든 물고기 판매가 영구 +20%',500);
  perk('luck','🍀 행운 +25% 영구','낚시 행운이 영구 +25%',800);
  perk('bait','🪱 미끼 절약 영구','낚시할 때 30% 확률로 미끼가 안 줄어요',400);
  perk('travel','🚤 빠른 이동 무료','빠른 이동 요금이 영구 무료',100);
  L.push({k:'bag',g:'🎒 편의',n:'🎒 가방 +40칸 ('+(S.bagPlus/40|0)+'/2)',t:'가방 용량 확장 (최대 2번)',pr:100,own:S.bagPlus>=80,ap:()=>{S.bagPlus+=40}});
  L.push({k:'sup',g:'⚡ 부스트·소모품',n:'⚡ 슈퍼 부스트 30분',t:'행운 +300% · 입질 2배 빠름 · 경험치 ×2 (저장돼요)',pr:40,ap:()=>{S.supUntil=Math.max(Date.now(),S.supUntil||0)+1800000}});
  L.push({k:'rel3',g:'⚡ 부스트·소모품',n:'🔮 인챈트 유물 ×3',t:'제단에서 랜덤 인챈트',pr:60,ap:()=>{S.rel+=3}});
  L.push({k:'relx',g:'⚡ 부스트·소모품',n:'💎 엑살티드 유물 ×1',t:'엑살티드 인챈트 7종 중 하나',pr:200,ap:()=>{S.relX++}});
  L.push({k:'bait1',g:'⚡ 부스트·소모품',n:'🧪 희귀 미끼 팩',t:'위어드 알지 ×15 + 트러플 웜 ×30',pr:50,ap:()=>{S.bi[17]=(S.bi[17]||0)+15;S.bi[10]=(S.bi[10]||0)+30;if(S.bait<0)S.bait=17}});
  L.push({k:'bait2',g:'⚡ 부스트·소모품',n:'🌙 밤·오로라 미끼 팩',t:'밤 새우 ×30 + 오로라 미끼 ×20 + 달빛 헤이즈 ×10',pr:40,ap:()=>{S.bi[18]=(S.bi[18]||0)+30;S.bi[16]=(S.bi[16]||0)+20;S.bi[15]=(S.bi[15]||0)+10}});
  L.push({k:'chest5',g:'⚡ 부스트·소모품',n:'🧰 보물 상자 ×5',t:'코인·미끼·유물이 들어있어요',pr:70,ap:()=>{S.items.chest=(S.items.chest||0)+5}});
  L.push({k:'boss',g:'🎪 이벤트',n:'🦑 보스 즉시 소환',t:'4분 동안 보스가 바다에 나타나요',pr:80,ap:()=>{BOSS.active=pick(BOSSES);BOSS.t=240}});
  L.push({k:'tide',g:'🎪 이벤트',n:'🌅 황금 조수 즉시 발동',t:'2분 동안 가격 ×1.5 · 황금 조수 변이',pr:60,ap:()=>{W.gold=150}});
  return L;
};
function rbHtml(){
  let h=`<div class="row" style="background:#1e1b4b"><div class="em">💎</div><div class="tx"><b>내 로벅스: ${RBADMIN?'∞':'R$ '+fmt(RB)}</b><small>${inFrame?'로벅스는 게임에서 잡거나 출석·관리자 지급으로 받아요':'사블록스에서 접속하면 살 수 있어요'}</small></div></div>`;
  let g='';
  for(const it of RB_ITEMS()){
    if(it.g!==g){g=it.g;h+=`<p style="margin:10px 0 2px;font-weight:900;color:#c4b5fd">${g}</p>`}
    h+=`<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}</small></div>${it.own?'<button class="dis">보유</button>':`<button data-rbk="${it.k}" class="${RBADMIN||RB>=it.pr?'':'dis'}" style="background:#8b5cf6;color:#fff">R$ ${fmt(it.pr)}</button>`}</div>`;
  }
  return h;
}
function rbBuyKey(k){
  const it=RB_ITEMS().find(x=>x.k===k);if(!it||it.own)return;
  rbSpend(k,it.pr,()=>{it.ap();toast('💎 구매 완료! '+it.n,2600);checkTitles()});
}

/* ================= UI ================= */
let shopTab='sell',bagTab='fish';
const effMul=()=>(POT.sell>0?1.25:1)*(S.perk.sell?1.2:1);
function setUi(){
  $('coin').textContent='🪙 '+fmt(S.coins)+(inFrame?'  ·  💎 '+(RBADMIN?'∞':fmt(RB)):'');
  $('lvl').textContent='Lv.'+S.lv;
  $('xpbar').firstElementChild.style.width=(clamp(S.xp/xpNeed(S.lv),0,1)*100)+'%';
  const b=curBait(),tt=TITLES.find(t=>t.id===S.title);
  let g=`${RODS[S.rod].n}`+(curEnch()?` ✨${curEnch().n}`:'')+` · ${b?b.em+b.n+'×'+S.bi[S.bait]:'🚫 미끼 없음'} · 🎒${S.bag.length}/${bagCap()}`;
  const ws=[];if(W.rain>0)ws.push('🌧️비');if(W.storm>0)ws.push('⛈️폭풍');if(W.fog>0)ws.push('🌫️안개');if(W.wind>0)ws.push('💨강풍');if(W.aurora>0)ws.push('🌌오로라');if(W.eclipse>0)ws.push('🌑일식');if(W.blizz>0)ws.push('❄️눈보라');if(W.blue>0)ws.push('🔵블루문');if(W.rainbow>0)ws.push('🌈');if(W.dawn>0)ws.push('🌅새벽');if(W.meteor>0)ws.push('☄️유성');if(W.poseidon>0)ws.push('🔱포세이돈');if(W.lightning>0)ws.push('⚡번개');
  $('gear').textContent=g+(ws.length?' · '+ws.join(' '):'');
  $('ttl').textContent='🏷️ '+(tt?tt.n:'');
  setRodColor(RODS[S.rod].col);
  const bobId=(BOBS[S.bob]||BOBS[0]).id;if(bobber.userData.bid!==bobId){setBobber(bobId);bobber.userData.bid=bobId}
  const a=$('act');
  if(DV.on){a.textContent='🫧 떠오르기'}
  else if(GL.on){a.textContent='🪂 활공 중…'}
  else if(SP.on){a.textContent='🔱 화면을 눌러 찔러요'}
  else if(F.st==='idle'){a.textContent='🎣 낚시 (누르고 있다 떼기)'}
  else if(F.st==='charge'){a.textContent='🎣 던지기! (손을 떼요)'}
  else if(F.st==='cast'||F.st==='wait'){a.textContent='🌊 기다리는 중…'}
  else if(F.st==='bite'){a.textContent='❗ 지금 당겨요!'}
  else if(F.st==='reel'){a.textContent='🪝 누르고 있기'}
  $('power').style.display=F.st==='charge'?'block':'none';
  $('gps').style.display=S.gear.gps?'block':'none';
}
let ctxKey='';
function setCtx(){
  const items=[];
  if(!ready){return}
  if(DV.on)items.push(['🫧 떠오르기',()=>endDive(true)]);
  else if(GL.on){}
  else{
    if(S.boat>=0)items.push([B.on?'⚓ 배 내리기':'⛵ 배 타기',toggleBoat]);
    if(S.spear>=0&&F.st==='idle')items.push([SP.on?'🎣 낚시 모드':'🔱 작살 모드',toggleSpear]);
    if(F.st==='idle'&&!SP.on&&(B.on||canFishSpot()))items.push(['🤿 다이빙',toggleDive]);
    if(S.gear.glider&&F.st==='idle'&&!B.on&&!SP.on&&onIsland(P.x,P.z))items.push([GL.cd>0?'🪂 충전 '+Math.ceil(GL.cd)+'s':'🪂 활공',launchGlide]);
    if((S.items.cage||0)>0&&F.st==='idle'&&!SP.on&&(B.on||canFishSpot()))items.push(['🪤 통발 설치 ('+S.items.cage+')',placeCage]);
    if(nearCage()&&F.st==='idle'){const c=nearCage(),rem=Math.ceil((90000-(Date.now()-c.t))/1000);items.push([rem>0?'🪤 통발 '+rem+'초':'🪤 통발 회수!',collectCage])}
  }
  const key=items.map(i=>i[0]).join('|');if(key===ctxKey)return;ctxKey=key;setUi();
  const el=$('ctx');el.innerHTML='';
  items.forEach(([t,fn])=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();fn();setCtx()};el.appendChild(b)});
}
function closeAll(){document.querySelectorAll('.ov.on').forEach(o=>o.classList.remove('on'))}
function openPanel(n){
  if(!ready||DV.on||GL.on||(F.st!=='idle'&&F.st!=='charge'))return;
  if(F.st==='charge'){F.st='idle';setUi()}
  closeAll();$('ov'+n).classList.add('on');
  if(n==='Shop')renderShop();if(n==='Bag')renderBag();if(n==='Dex')renderDex();if(n==='Rank')renderRank();if(n==='Travel')renderTravel();
}
['Shop','Bag','Dex','Rank','Travel'].forEach(n=>{const b=$('b'+n);if(b)b.onclick=()=>openPanel(n)});
['shopClose','bagClose','dexClose','rankClose','travelClose'].forEach(id=>$(id).onclick=closeAll);

const sellMul=()=>effMul();
function fishRow(it,i,sellBtn){
  const f=FISH[it.id],m=it.m>=0?MUT[it.m]:null,v=Math.round(it.v*(sellBtn?sellMul():1));
  return `<div class="row"><div class="em">${f.em}</div><div class="tx"><b style="color:${RAR[f.rar].c}">${m?`<span style="color:${m.c}">${m.n}</span> `:''}${f.name}</b><small>${fmtKg(it.w)} · ${RAR[f.rar].n}</small></div><div style="font-weight:900">🪙 ${fmt(v)}</div>${sellBtn?`<button data-i="${i}">판매</button>`:''}</div>`;
}
const rodLine=r=>`행운 ${Math.round(r.luck*100)}% · 조작 ${Math.round(r.ctl*100)} · 입질 ${Math.round((1/r.lure-1)*100)}% · 사거리 ${r.rng}m · 한계 ${r.maxkg==null?'∞':fmtKg(r.maxkg)}`;
function buyBtn(price,attrs,ok){return `<button ${attrs} class="${(ok===undefined?S.coins>=price:ok)?'':'dis'}">🪙 ${fmt(price)}</button>`}
function renderShop(){
  const tabs=[['sell','판매'],['rod','🎣 낚싯대'],['bait','🪱 미끼'],['totem','🗿 토템'],['boat','⛵ 배'],['gear','🎒 장비'],['pot','🧪 포션'],['spear','🔱 작살'],['bob','🔴 찌'],['altar','🔮 제단'],['rb','💎 R$ 상점'],['npc','🧑 NPC'],['daily','📅 일일'],['quest','📜 낚시꾼']];
  $('shopTabs').innerHTML=tabs.map(([k,n])=>`<button data-t="${k}" class="${k===shopTab?'on':''}">${n}</button>`).join('');
  $('shopTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{shopTab=b.dataset.t;renderShop()});
  const body=$('shopBody');let h='';
  if(shopTab==='sell'){
    const m=sellMul(),tot=S.bag.reduce((a,b)=>a+b.v,0)*m;
    h+=POT.sell>0?'<p style="text-align:center;margin:0 0 6px;color:#fde68a">💰 판매 포션 효과 ×1.25</p>':'';
    h+=S.bag.length?S.bag.map((it,i)=>fishRow(it,i,true)).join(''):'<p style="text-align:center;opacity:.8">가방이 비어 있어요. 낚시를 해 보세요! 🎣</p>';
    if(S.bag.length)h+=`<button class="btn y" id="sellAll">전부 판매 (🪙 ${fmt(tot)})</button>`;
    if(S.items.thread)h+=`<button class="btn" id="sellThread">🧵 마법 실 ${S.items.thread}개 판매 (🪙 ${fmt(S.items.thread*150)})</button>`;
  }else if(shopTab==='rod'){
    h=RODS.map((r,i)=>{const own=S.rods.includes(i),eq=S.rod===i;if(r.rb&&!own)return '';const en=S.ench[i]!=null?(S.ench[i]>=100?EXA[S.ench[i]-100]:ENCH[S.ench[i]]):null;
      return `<div class="row"><div class="em" style="color:${r.col}">🎣</div><div class="tx"><b>${r.n}</b><small>${rodLine(r)}${r.pas?'<br>✨ '+r.pas:''}${en?'<br>🔮 '+en.n+' · '+en.d:''}</small></div>${eq?'<button class="dis">장착 중</button>':own?`<button class="eq" data-eq="${i}">장착</button>`:buyBtn(r.p,`data-buy="${i}"`)}</div>`}).join('');
  }else if(shopTab==='bait'){
    h='<p style="text-align:center;margin:0 0 6px;font-size:12px;opacity:.85">낚시할 때마다 미끼 1개를 써요. 선호 물고기엔 특별 행운이 더 붙어요</p>';
    h+=BAITS.map((r,i)=>{const n=S.bi[i]||0,eq=S.bait===i;
      return `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n} <span style="opacity:.7">(보유 ${n})</span></b><small>선호 행운 +${r.pl}% · 전체 +${r.ul}% · 입질 ${r.lure>0?r.lure+'%↑':'-'} · 강도 +${r.res}%${r.price==null?'<br>🔒 '+(r.src||'상자·이벤트에서 획득'):''}</small></div>
      <div style="display:flex;flex-direction:column;gap:4px">${r.price!=null?buyBtn(r.price*10,`data-bb="${i}"`,S.coins>=r.price*10).replace('🪙','×10 🪙'):''}${n>0?(eq?'<button class="dis">사용 중</button>':`<button class="eq" data-eqb="${i}">사용</button>`):''}</div></div>`}).join('');
  }else if(shopTab==='totem'){
    h='<p style="text-align:center;margin:0 0 6px;font-size:12px;opacity:.85">토템은 날씨·시간을 바꿔서 날씨 전용 물고기와 변이를 만들어요</p>';
    h+=TOT.map(t=>`<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n}</b><small>${t.t}${t.d?' · '+Math.round(t.d/60*10)/10+'분':''}</small></div>${buyBtn(t.p,`data-tot="${t.id}"`)}</div>`).join('');
  }else if(shopTab==='boat'){
    h=BOATS.map((r,i)=>{const own=S.boats.includes(i),eq=S.boat===i;if(r.rb&&!own)return '';
      return `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n}</b><small>속도 ${r.sp} · 조향 ${r.st} · 가속 ${Math.round(r.ac*100)} · 통발 ${r.cg}개${r.lv?' · 레벨 '+r.lv+'+':''}${r.ut?'<br>🛠️ 실용 보트':''}</small></div>${eq?'<button class="dis">선택됨</button>':own?`<button class="eq" data-eqboat="${i}">선택</button>`:buyBtn(r.p,`data-buyboat="${i}"`)}</div>`}).join('');
    h+='<p style="text-align:center;font-size:12px;opacity:.8;margin:6px 0 0">부두 끝에서 ⛵ 배 타기 버튼(M키)</p>';
  }else if(shopTab==='gear'){
    h=GEAR.map(g=>{const own=!!S.gear[g.id];return `<div class="row"><div class="em">${g.em}</div><div class="tx"><b>${g.n}</b><small>${g.t}</small></div>${own?'<button class="dis">보유</button>':buyBtn(g.p,`data-gear="${g.id}"`)}</div>`}).join('');
    for(const id of ['crate1','crate2','cage']){const it=ITEMS[id];h+=`<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n} <span style="opacity:.7">(보유 ${S.items[id]||0})</span></b><small>${it.t}</small></div>${buyBtn(it.p,`data-item="${id}"`)}</div>`}
  }else if(shopTab==='pot'){
    h=POTS.map(p=>{const n=S.items['p_'+p.id]||0,on=POT[p.id]>0;return `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n} <span style="opacity:.7">(보유 ${n})</span></b><small>${p.t}${on?' · ✅ '+Math.ceil(POT[p.id])+'초':''}</small></div><div style="display:flex;flex-direction:column;gap:4px">${buyBtn(p.p,`data-pot="${p.id}"`)}${n>0?`<button class="eq" data-drink="${p.id}">마시기</button>`:''}</div></div>`}).join('');
  }else if(shopTab==='spear'){
    h='<p style="text-align:center;font-size:12px;opacity:.85;margin:0 0 6px">작살 모드: 물속 그림자를 화면에서 눌러 찔러요. 미끼가 필요 없어요</p>';
    h+=SPEARS.map((r,i)=>{const own=S.spears.includes(i),eq=S.spear===i;if(r.rb&&!own)return '';return `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n}</b><small>최대 ${RAR[r.maxRar].n} · 사거리 ${r.range}m · 쿨 ${r.cd}s · 가치 ×${r.val} · 한계 ${fmtKg(r.maxkg)}</small></div>${eq?'<button class="dis">장착 중</button>':own?`<button class="eq" data-eqsp="${i}">장착</button>`:buyBtn(r.p,`data-buysp="${i}"`)}</div>`}).join('');
  }else if(shopTab==='bob'){
    h=BOBS.map((r,i)=>{const own=S.bobs.includes(i),eq=S.bob===i;if(r.rb&&!own)return '';return `<div class="row"><div class="em" style="color:#${(r.c).toString(16).padStart(6,'0')}">●</div><div class="tx"><b>${r.n}</b><small>겉모습만 바뀌는 꾸미기 찌예요</small></div>${eq?'<button class="dis">사용 중</button>':own?`<button class="eq" data-eqbob="${i}">사용</button>`:buyBtn(r.p,`data-buybob="${i}"`)}</div>`}).join('');
  }else if(shopTab==='altar'){
    const here=curIsl===0,en=curEnch();
    h=`<div class="row"><div class="em">🔮</div><div class="tx"><b>인챈트 제단</b><small>무스우드 섬에서만 이용할 수 있어요${here?'':' (현재 다른 섬)'}</small></div></div>
    <div class="row"><div class="em">🎣</div><div class="tx"><b>${RODS[S.rod].n}</b><small>${en?'🔮 '+en.n+' · '+en.d:'인챈트 없음'}</small></div></div>
    <div class="row"><div class="em">🔮</div><div class="tx"><b>인챈트 유물 ×${S.rel}</b><small>랜덤 인챈트를 부여해요 (덮어씀)</small></div><button data-alt="1" class="${S.rel>0&&here?'':'dis'}">부여</button></div>
    <div class="row"><div class="em">💎</div><div class="tx"><b>엑살티드 유물 ×${S.relX}</b><small>7종 엑살티드 인챈트 중 하나 (레벨 30+에서 낚시 중 아주 드물게 발견)</small></div><button data-alt="2" class="${S.relX>0&&here?'':'dis'}">부여</button></div>
    <div class="row"><div class="em">🪙</div><div class="tx"><b>유물 구매</b><small>레벨 20 이상 · 인챈트 유물 1개</small></div>${buyBtn(11000,'data-relbuy="1"',S.coins>=11000&&S.lv>=20)}</div>
    <p style="font-size:12px;opacity:.8;margin:8px 0 2px">인챈트 목록</p><p style="font-size:12px;opacity:.85;margin:0;line-height:1.6">${ENCH.map(e=>e.n+': '+e.d).join('<br>')}<br><b>엑살티드</b><br>${EXA.map(e=>e.n+': '+e.d).join('<br>')}</p>`;
  }else if(shopTab==='rb'){h=rbHtml()}
  else if(shopTab==='npc'){h=npcHtml()}
  else if(shopTab==='daily'){h=dailyHtml()}
  else if(shopTab==='quest'){
    if(!S.q)newQuest();const q=S.q;
    h=`<div class="row"><div class="em">🧑‍🌾</div><div class="tx"><b>낚시꾼 퀘스트</b><small>${RAR[q.r].n} 이상 물고기 ${q.need}마리 (${q.got}/${q.need})<br>보상 🪙 ${fmt(q.reward)} + 가끔 행맨 훅</small></div></div><button class="btn" id="qNew">퀘스트 바꾸기</button>`;
  }
  if(user&&user.isAdmin&&shopTab==='sell')h+='<button class="btn" id="admCoin">👑 관리자: 🪙 +100,000</button>';
  body.innerHTML=h;
  const q=s=>body.querySelectorAll(s);
  q('[data-i]').forEach(b=>b.onclick=()=>{const it=S.bag[+b.dataset.i];if(!it)return;const v=Math.round(it.v*sellMul());S.coins+=v;S.st.earned+=v;S.bag.splice(+b.dataset.i,1);sfx(1000,.1);checkTitles();afterEco()});
  const sa=$('sellAll');if(sa)sa.onclick=()=>{const t=Math.round(S.bag.reduce((a,b)=>a+b.v,0)*sellMul());S.coins+=t;S.st.earned+=t;S.bag=[];sfx(1000,.1);setTimeout(()=>sfx(1400,.15),90);toast('🪙 +'+fmt(t));checkTitles();afterEco()};
  const st=$('sellThread');if(st)st.onclick=()=>{const t=S.items.thread*150;S.coins+=t;S.st.earned+=t;S.items.thread=0;toast('🪙 +'+fmt(t));afterEco()};
  const spend=(p)=>{if(S.coins<p){toast('코인이 부족해요');return false}S.coins-=p;sfx(900,.12);return true};
  q('[data-buy]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buy;if(spend(RODS[i].p)){S.rods.push(i);S.rod=i;afterEco()}});
  q('[data-eq]').forEach(b=>b.onclick=()=>{S.rod=+b.dataset.eq;afterEco()});
  q('[data-bb]').forEach(b=>b.onclick=()=>{const i=+b.dataset.bb;if(spend(BAITS[i].price*10)){S.bi[i]=(S.bi[i]||0)+10;if(S.bait<0)S.bait=i;afterEco()}});
  q('[data-eqb]').forEach(b=>b.onclick=()=>{S.bait=+b.dataset.eqb;afterEco()});
  q('[data-tot]').forEach(b=>b.onclick=()=>useTotem(b.dataset.tot));
  q('[data-buyboat]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buyboat;if(spend(BOATS[i].p)){S.boats.push(i);if(S.boat<0||BOATS[i].p>BOATS[S.boat].p)S.boat=i;checkTitles();afterEco()}});
  q('[data-eqboat]').forEach(b=>b.onclick=()=>{S.boat=+b.dataset.eqboat;if(B.on){buildBoat(S.boat);B.id=S.boat;B.mesh.visible=true}afterEco()});
  q('[data-gear]').forEach(b=>b.onclick=()=>{const id=b.dataset.gear,g=GEAR.find(x=>x.id===id);if(spend(g.p)){S.gear[id]=1;afterEco()}});
  q('[data-item]').forEach(b=>b.onclick=()=>{const id=b.dataset.item;if(spend(ITEMS[id].p)){S.items[id]=(S.items[id]||0)+1;afterEco()}});
  q('[data-pot]').forEach(b=>b.onclick=()=>{const id=b.dataset.pot,p=POTS.find(x=>x.id===id);if(spend(p.p)){S.items['p_'+id]=(S.items['p_'+id]||0)+1;afterEco()}});
  q('[data-drink]').forEach(b=>b.onclick=()=>drinkPot(b.dataset.drink));
  q('[data-buysp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buysp;if(spend(SPEARS[i].p)){S.spears.push(i);S.spear=i;afterEco()}});
  q('[data-eqsp]').forEach(b=>b.onclick=()=>{S.spear=+b.dataset.eqsp;afterEco()});
  q('[data-buybob]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buybob;if(spend(BOBS[i].p)){S.bobs.push(i);S.bob=i;afterEco()}});
  q('[data-eqbob]').forEach(b=>b.onclick=()=>{S.bob=+b.dataset.eqbob;afterEco()});
  q('[data-alt]').forEach(b=>b.onclick=()=>{
    if(curIsl!==0)return toast('무스우드 섬의 제단에서만 가능해요');
    if(b.dataset.alt==='1'){if(S.rel<1)return toast('인챈트 유물이 없어요');S.rel--;const i=ri(0,ENCH.length-1);S.ench[S.rod]=i;toast('🔮 '+ENCH[i].n+' 인챈트! '+ENCH[i].d,3000)}
    else{if(S.relX<1)return toast('엑살티드 유물이 없어요');S.relX--;const i=ri(0,EXA.length-1);S.ench[S.rod]=100+i;toast('💎 엑살티드 '+EXA[i].n+'! '+EXA[i].d,3500)}
    sfx(1500,.3);afterEco()});
  q('[data-relbuy]').forEach(b=>b.onclick=()=>{if(S.lv<20)return toast('레벨 20부터 살 수 있어요');if(spend(11000)){S.rel++;afterEco()}});
  q('[data-rbk]').forEach(b=>b.onclick=()=>rbBuyKey(b.dataset.rbk));
  q('[data-npc]').forEach(b=>b.onclick=npcClaim);q('[data-dq]').forEach(b=>b.onclick=()=>dailyClaim(+b.dataset.dq));
  const qn=$('qNew');if(qn)qn.onclick=()=>{newQuest();renderShop()};
  const ac=$('admCoin');if(ac)ac.onclick=()=>{S.coins+=100000;afterEco()};
}
function afterEco(){setUi();setCtx();if($('ovShop').classList.contains('on'))renderShop();if($('ovBag').classList.contains('on'))renderBag();saveNow()}
function drinkPot(id){
  const k='p_'+id;if(!(S.items[k]>0))return;S.items[k]--;POT[id]=300;sfx(800,.2);toast('🧪 '+POTS.find(p=>p.id===id).n+' 효과 5분!');afterEco();
}
function openItem(id){
  if(!(S.items[id]>0))return;S.items[id]--;const out=[];
  const addB=(i,n)=>{S.bi[i]=(S.bi[i]||0)+n;out.push(BAITS[i].em+' '+BAITS[i].n+' ×'+n)};
  const addC=n=>{S.coins+=n;S.st.earned+=n;out.push('🪙 '+fmt(n))};
  if(id==='crate1'){for(let k=0;k<3;k++)addB(pick([0,1,2,3,4,5]),ri(3,6))}
  else if(id==='crate2'){for(let k=0;k<3;k++)addB(pick([3,4,5,6,7,8,14]),ri(2,4));if(Math.random()<.35)addC(ri(300,1500));if(Math.random()<.04){S.items.thread=(S.items.thread||0)+1;out.push('🧵 마법 실')}}
  else if(id==='chest'){addC(Math.round(rnd(400,2500)*(1+S.lv/15)));addB(pick([5,6,7,8,14,10]),ri(3,8));if(Math.random()<.18){S.rel++;out.push('🔮 인챈트 유물')}if(Math.random()<.5){S.items.crate2=(S.items.crate2||0)+1;out.push('🎁 고급 미끼 상자')}}
  else if(id==='geode'){addC(ri(500,3000));addB(pick([21,12,10,8,7]),ri(2,5));if(Math.random()<.1){S.rel++;out.push('🔮 인챈트 유물')}}
  sfx(1200,.15);setTimeout(()=>sfx(1700,.2),120);showInfo(`<div class="big">${ITEMS[id].em}</div><h2>${ITEMS[id].n} 열기!</h2><p style="font-size:14px;line-height:1.7">${out.join('<br>')}</p>`);
  afterEco();
}
function renderBag(){
  const tabs=[['fish','🐟 물고기'],['bait','🪱 미끼'],['item','📦 아이템'],['title','🏷️ 칭호']];
  let h=`<div class="tabs">${tabs.map(([k,n])=>`<button data-bt="${k}" class="${k===bagTab?'on':''}">${n}</button>`).join('')}</div>`;
  if(bagTab==='fish'){const tot=S.bag.reduce((a,b)=>a+b.v,0);h+=`<p style="text-align:center;margin:0 0 6px">${S.bag.length}/${bagCap()}마리 · 합계 🪙 ${fmt(tot)}</p>`+(S.bag.length?S.bag.map((it,i)=>fishRow(it,i,false)).join(''):'<p style="text-align:center;opacity:.8">비어 있어요</p>')}
  else if(bagTab==='bait'){
    const own=BAITS.map((b,i)=>[b,i]).filter(([b,i])=>(S.bi[i]||0)>0);
    h+=own.length?own.map(([b,i])=>`<div class="row"><div class="em">${b.em}</div><div class="tx"><b>${b.n} ×${S.bi[i]}</b><small>선호 +${b.pl}% · 전체 +${b.ul}% · 입질 ${b.lure}%</small></div>${S.bait===i?'<button class="dis">사용 중</button>':`<button class="eq" data-eqb="${i}">사용</button>`}</div>`).join(''):'<p style="text-align:center;opacity:.8">미끼가 없어요. 상점에서 사 보세요</p>';
  }else if(bagTab==='item'){
    const ids=Object.keys(ITEMS).filter(k=>(S.items[k]||0)>0);
    h+=ids.map(k=>{const it=ITEMS[k],open=['crate1','crate2','chest','geode'].includes(k);return `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n} ×${S.items[k]}</b><small>${it.t}</small></div>${open?`<button data-open="${k}">열기</button>`:k==='cage'?'<button class="dis">설치는 낚시터에서</button>':''}</div>`}).join('');
    h+=POTS.filter(p=>(S.items['p_'+p.id]||0)>0).map(p=>`<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n} ×${S.items['p_'+p.id]}</b><small>${p.t}</small></div><button class="eq" data-drink="${p.id}">마시기</button></div>`).join('');
    if(!ids.length&&!POTS.some(p=>S.items['p_'+p.id]>0))h+='<p style="text-align:center;opacity:.8">아이템이 없어요</p>';
    h+=`<p style="text-align:center;font-size:12px;opacity:.8">🔮 인챈트 유물 ${S.rel} · 💎 엑살티드 유물 ${S.relX}</p>`;
  }else{
    h+=TITLES.map(t=>{const own=S.titles.includes(t.id);if(t.rb&&!own)return '';return `<div class="row" style="${own?'':'opacity:.5'}"><div class="em">🏷️</div><div class="tx"><b>${own?t.n:'???'}</b><small>${t.d}</small></div>${own?(S.title===t.id?'<button class="dis">착용 중</button>':`<button class="eq" data-ttl="${t.id}">착용</button>`):''}</div>`}).join('');
  }
  const bb=$('bagBody');bb.innerHTML=h;
  bb.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{bagTab=b.dataset.bt;renderBag()});
  bb.querySelectorAll('[data-eqb]').forEach(b=>b.onclick=()=>{S.bait=+b.dataset.eqb;setUi();renderBag()});
  bb.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openItem(b.dataset.open));
  bb.querySelectorAll('[data-drink]').forEach(b=>b.onclick=()=>drinkPot(b.dataset.drink));
  bb.querySelectorAll('[data-ttl]').forEach(b=>b.onclick=()=>{S.title=b.dataset.ttl;setUi();renderBag();saveNow()});
}
function renderDex(){
  const got=Object.keys(S.dex).length;
  let h=`<p style="text-align:center;margin:0 0 6px">${got}/${FISH.length}종 · 잡은 수 ${fmt(S.st.caught)}마리 · 최대 ${fmtKg(S.st.big)}</p>`;
  h+=`<p style="margin:8px 0 2px;font-weight:900">🧬 변이 도감 (${Object.keys(S.mdex).length}/${MUT.length})</p>`+MUT.map((m,i)=>{const n=S.mdex[i];return `<div class="row" style="${n?'':'opacity:.5'}"><div class="em" style="color:${m.c}">●</div><div class="tx"><b style="color:${n?m.c:'#94a3b8'}">${n?m.n:'???'}</b><small>${n?`가격 ×${m.m} · 무게 ×${m.w} · ${n}번`:'조건을 찾아 보세요'}</small></div></div>`}).join('');
  h+='<p style="margin:10px 0 2px;font-weight:900">🐟 물고기</p>'+FISH.map(f=>{const d=S.dex[f.id];
    return `<div class="row" style="${d?'':'opacity:.55'}"><div class="em">${d?f.em:'❔'}</div><div class="tx"><b style="color:${d?RAR[f.rar].c:'#94a3b8'}">${d?f.name:'???'}</b><small>${ZONES[f.zone]}${f.night?' · 밤':''}${f.wx?' · 날씨':''}${f.cr?' · 통발':''} · ${RAR[f.rar].n}${d?` · ${d.n}마리 · 최대 ${fmtKg(d.best)}`:''}</small></div></div>`}).join('');
  $('dexBody').innerHTML=h;
}
const TRAVEL_FEE=150;
function renderTravel(){
  $('travelBody').innerHTML=`<p style="text-align:center;margin:0 0 6px;font-size:12px;opacity:.85">이동 요금 🪙 ${S.perk.travel?'무료':TRAVEL_FEE} · 배·글라이더로 직접 가면 무료예요</p>`+ISL.map((i,k)=>`<div class="row"><div class="em">${ISLE[k]}</div><div class="tx"><b>${ISLN[k]}</b><small>${k===0?'시작 섬 · 상점 · 제단':'새로운 물고기가 있어요'}${k===curIsl?' · 현재 위치':''}</small></div><button data-go="${k}" class="${k===curIsl?'dis':''}">이동</button></div>`).join('');
  $('travelBody').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const k=+b.dataset.go,i=ISL[k];if(k===curIsl)return;const fee=S.perk.travel?0:TRAVEL_FEE;if(S.coins<fee)return toast('이동 요금이 부족해요');S.coins-=fee;B.on=false;if(B.mesh)B.mesh.visible=false;P.x=i.x;P.z=i.z+i.r-2;cam.yaw=Math.PI;S.cnt.vis[k]=1;checkTitles();closeAll();sfx(500,.2);toast('🚤 '+ISLN[k]+' 도착!');setUi();setCtx();saveNow()});
}
function renderRank(){
  $('rankBody').innerHTML='<p style="text-align:center;opacity:.8">불러오는 중…</p>';
  if(!inFrame){$('rankBody').innerHTML='<p style="text-align:center;opacity:.8">사블록스에서 접속하면 순위를 볼 수 있어요.</p>';return}
  try{parent.postMessage({type:'sablox-rank-request',game:'fisch',name:user&&user.name,stats:rankStats()},'*')}catch(e){}
}
window.addEventListener('message',e=>{
  const d=e.data||{};if(e.source!==parent&&inFrame)return;
  if(d.type==='sablox-rank'&&d.game==='fisch'){
    const rows=d.rows||[];
    $('rankBody').innerHTML=rows.length?rows.map((r,i)=>`<div class="row"><div class="em">${['🥇','🥈','🥉'][i]||(i+1)}</div><div class="tx"><b>${esc(r.name)}</b><small>잡은 수 ${fmt(r.caught)} · 최대 ${r.big}kg</small></div><div style="font-weight:900">🪙 ${fmt(r.earned)}</div></div>`).join(''):'<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
  else if(d.type==='sablox-spend-result'){rbDone(d)}
  else if(d.type==='sablox-robux'){RB=d.balance|0;RBADMIN=!!d.admin||RBADMIN;setUi();if($('ovShop').classList.contains('on')&&shopTab==='rb')renderShop()}
  else if(d.type==='sablox-init'){user=d.user||null;RB=d.robux|0;RBADMIN=!!(user&&user.isAdmin);S=mergeSave(d.save);if(d.avatar)applyAvatar(d.avatar);begin()}
  else if(d.type==='sablox-avatar'){applyAvatar(d.avatar)}
  else if(d.type==='sablox-flush'){saveNow()}
  else if(d.type==='sablox-respawn'){hardRespawn()}
});
function hardRespawn(){
  if(DV.on){DV.on=false;wm.opacity=.93;$('o2').style.display='none';DV.chests.forEach(c=>scene.remove(c.m));DV.chests=[]}
  GL.on=false;B.on=false;if(B.mesh)B.mesh.visible=false;SP.on=false;clearShadows();P.y=.3;
  P.x=SPAWN.x;P.z=SPAWN.z;if(F.st!=='idle')reelIn();F.st='idle';setUi();setCtx();
}

/* ================= 추위 · GPS · 자연 날씨 ================= */
let cold=100,natT=90,ctxT=0,vis=-1;
function updateCold(dt){
  const on=curIsl===1&&onIsland(P.x,P.z)&&!B.on&&!DV.on&&!GL.on;
  if(on){const rate=(S.gear.cloak?.25:3.2)*(W.blizz>0?2:1);cold=Math.max(0,cold-rate*dt)}else cold=Math.min(100,cold+dt*12);
  const el=$('temp');el.style.display=(cold<99.5)?'block':'none';
  el.firstElementChild.style.width=cold+'%';el.firstElementChild.style.background=cold>50?'#38bdf8':cold>25?'#a5b4fc':'#ef4444';
  if(cold<=0){cold=100;const i=ISL[0];P.x=i.x;P.z=i.z+i.r-2;if(F.st!=='idle')reelIn();const lose=Math.min(S.coins,Math.round(S.coins*.03));S.coins-=lose;toast('🥶 얼어붙어서 무스우드 섬으로 옮겨졌어요'+(lose?' (🪙 -'+fmt(lose)+')':'')+(S.gear.cloak?'':' · 겨울 망토를 사요'),3000);setUi()}
}
const ARR=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'];
function updateGps(){
  if(!S.gear.gps)return;
  const fwd=cam.yaw+Math.PI;
  $('gps').innerHTML=ISL.map((i,k)=>{if(k===curIsl&&onIsland(P.x,P.z))return'';const dx=i.x-P.x,dz=i.z-P.z,d=Math.hypot(dx,dz)-i.r;let rel=Math.atan2(dx,dz)-fwd;rel=Math.atan2(Math.sin(rel),Math.cos(rel));const idx=((Math.round(-rel/(Math.PI/4))%8)+8)%8;return`<div>${ISLE[k]} ${ARR[idx]} ${Math.max(0,Math.round(d))}m</div>`}).join('');
}
function naturalWeather(dt){
  natT-=dt;if(natT>0)return;natT=rnd(150,330);
  const r=Math.random();
  if(r<.35){W.rain=rnd(90,150);toast('🌧️ 비가 내리기 시작해요 — 비 전용 물고기!',2400)}
  else if(r<.55){W.fog=rnd(70,110);toast('🌫️ 안개가 껴요')}
  else if(r<.75){W.wind=rnd(80,120);toast('💨 바람이 강해져요 — 파도가 높아요')}
  else if(r<.85&&W.rain<=0){W.rainbow=rnd(60,90);toast('🌈 무지개가 떴어요!')}
  setUi();
}

/* ================= 루프 ================= */
function begin(){
  if(ready)return;ready=true;
  if(!S.q)newQuest();ensureDaily();
  cold=100;syncCageMarks();setUi();setCtx();checkTitles();
  toast('🎣 부두 끝으로 걸어가서 낚시해요! 상점에서 배·작살·글라이더도 살 수 있어요',3600);
}
function update(dt){
  clock+=dt;P.t+=dt;GL.cd=Math.max(0,GL.cd-dt);
  updateWeather(dt);if(ready){naturalWeather(dt);updateEvents(dt)}
  let mx=0,mz=0;
  if(keys.KeyW||keys.ArrowUp)mz-=1;if(keys.KeyS||keys.ArrowDown)mz+=1;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;
  mx+=joy.dx;mz+=joy.dy;
  const busy=F.st!=='idle'||anyPanel();
  if(ready){
    if(DV.on){if(!anyPanel())updateDive(dt,mx,mz)}
    else if(GL.on)updateGlide(dt,mx);
    else if(B.on){if(!busy)updateBoat(dt,mx,mz);else B.v*=Math.max(0,1-dt*2.5)}
    else if((mx||mz)&&!busy){
      const l=Math.hypot(mx,mz),nx=mx/Math.max(1,l),nz=mz/Math.max(1,l);
      const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);
      const wx=nx*cy+nz*sy,wz=-nx*sy+nz*cy;
      const sp=(onIsland(P.x,P.z)?6.5:5.5)*dt,tx=P.x+wx*sp,tz=P.z+wz*sp;
      if(allowed(tx,tz)){P.x=tx;P.z=tz}else if(allowed(tx,P.z))P.x=tx;else if(allowed(P.x,tz))P.z=tz;
      P.face=Math.atan2(wx,wz);P.moving=true;
    }else P.moving=false;
  }
  if(F.st==='charge')P.face=cam.yaw+Math.PI;
  if(B.on&&!DV.on&&F.st==='idle'&&!SP.on)P.face=B.h;
  // 아바타
  const swim=DV.on;
  avatar.position.set(P.x,B.on&&!DV.on?.55+waterY(B.x,B.z,clock)*.6:(GL.on||DV.on?P.y:.3),P.z);avatar.rotation.y=P.face+Math.PI;
  avatar.rotation.x=swim?1.2:(GL.on?.9:0);
  const u=avatar.userData,sw=P.moving||swim?Math.sin(P.t*(swim?5:10))*(swim?.9:.7):0;
  u.legL.rotation.x=sw;u.legR.rotation.x=-sw;u.armL.rotation.x=GL.on?-2.6:-sw*.8;
  const fishing=F.st!=='idle';u.armR.rotation.x=GL.on?-2.6:(fishing?1.1:sw*.8);
  rodG.visible=!DV.on&&!GL.on;rodG.rotation.x=fishing?.1:-.45;
  if(B.mesh&&B.on){B.mesh.visible=!DV.on||true;const wy=waterY(B.x,B.z,clock);B.mesh.position.set(B.x,wy*.6+.05,B.z);B.mesh.rotation.y=B.h;B.mesh.rotation.z=Math.sin(P.t*1.6)*.03*wAmp;B.mesh.rotation.x=Math.sin(P.t*1.2)*.02*wAmp}
  // 파워 게이지
  if(F.st==='charge'){F.power+=F.dir*dt*1.1;if(F.power>=1){F.power=1;F.dir=-1}if(F.power<=0){F.power=0;F.dir=1}$('power').firstElementChild.style.width=(F.power*100)+'%'}
  // 캐스팅 · 대기 · 입질 · 릴링
  if(F.st==='cast'){
    F.t+=dt/.85;const k=clamp(F.t,0,1),T=F.target;
    bobber.visible=true;line.visible=true;
    const x=F.from.x+(T.x-F.from.x)*k,z=F.from.z+(T.z-F.from.z)*k,y=F.from.y*(1-k)+.1*k+Math.sin(k*Math.PI)*(3+F.dist*.1);
    bobber.position.set(x,y,z);
    if(k>=1){ring(T.x,T.z);sfx(220,.15);startWait()}
  }
  if(F.st==='wait'||F.st==='bite'||F.st==='reel'){
    const T=F.target;bobber.visible=true;line.visible=true;
    let by=waterY(T.x,T.z,clock)+.08;
    if(F.st==='wait'){F.t+=dt;by+=Math.sin(clock*3)*.03;if(F.t>F.wait)onBite()}
    else if(F.st==='bite'){F.biteT-=dt;by-=.18+Math.abs(Math.sin(clock*22))*.12;bobber.position.x=T.x+Math.sin(clock*40)*.05;if(F.biteT<=0){$('bite').classList.remove('on');toast('🐟 도망갔어요…');reelIn()}}
    else if(F.st==='reel'){by-=.1+Math.sin(clock*18)*.08;updateReel(dt);if(Math.random()<dt*2)ring(T.x+rnd(-.4,.4),T.z+rnd(-.4,.4))}
    if(F.st!=='idle')bobber.position.set(T.x,by,T.z);
  }
  if(line.visible){tipPos(tmpV);const a=lineGeo.attributes.position;a.setXYZ(0,tmpV.x,tmpV.y,tmpV.z);a.setXYZ(1,bobber.position.x,bobber.position.y,bobber.position.z);a.needsUpdate=true}
  if(F.st==='idle'){line.visible=false;bobber.visible=false}
  if(SP.on)updateShadows(dt);
  updateMeteors(dt);
  // 링
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;const k=r.t/1.1;r.m.scale.setScalar(1+k*5);r.m.material.opacity=.8*(1-k);if(k>=1){scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();rings.splice(i,1)}}
  // 파도
  const a=wpos.array,h=WS/WN;water.position.x=Math.round(P.x/h)*h;water.position.z=Math.round(P.z/h)*h;seabed.position.x=P.x;seabed.position.z=P.z;
  for(let i=0;i<wpos.count;i++){const x=wpos.getX(i)+water.position.x,z=wpos.getZ(i)+water.position.z;a[i*3+1]=waterY(x,z,clock)}
  wpos.needsUpdate=true;
  clouds.forEach((c,i)=>{c.position.x+=dt*(1+i*.1);if(c.position.x>190)c.position.x=-190});
  // 구역 · 섬
  curIsl=islandAt(P.x,P.z);
  if(allowed(P.x,P.z)&&!S.cnt.vis[curIsl]&&ready){S.cnt.vis[curIsl]=1;checkTitles()}
  const zn=B.on||DV.on?(['연안','먼바다','심해'][zoneAt(P.x,P.z)]+' · '+ISLN[curIsl]+' 근처'):ISLN[curIsl];
  $('zoneName').textContent=zn+(isNight()?' 🌙':' ☀️');
  if(ready){updateCold(dt);ctxT-=dt;if(ctxT<=0){ctxT=.4;setCtx();updateGps()}}
  updateSky();
  // 카메라
  const baseY=2+(DV.on?-2.5:GL.on?P.y-.3:0);
  const cx=P.x+Math.sin(cam.yaw)*Math.cos(cam.pitch)*cam.dist,cz=P.z+Math.cos(cam.yaw)*Math.cos(cam.pitch)*cam.dist,cyy=baseY+Math.sin(cam.pitch)*cam.dist;
  camera.position.set(cx,DV.on?Math.min(cyy,-1.2):Math.max(cyy,1),cz);camera.lookAt(P.x,baseY,P.z);
  if(performance.now()-lastSave>15000&&ready)saveNow();
}
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  try{update(dt)}catch(e){console.error('UPDATE',e&&e.stack||e)}
  renderer.render(scene,camera);
  requestAnimationFrame(loop);
}
cam.yaw=Math.PI;P.face=0;
setUi();
if(inFrame){parent.postMessage({type:'sablox-ready'},'*');setTimeout(()=>{if(!ready){S=mergeSave(null);begin()}},4000)}
else{try{S=mergeSave(JSON.parse(localStorage.getItem('fisch_save')||'null'))}catch(e){}begin()}
requestAnimationFrame(loop);
window.__fisch={rbBuyKey,rbHtml,step:dt=>update(dt),S:()=>S,F,P,B,DV,GL,SP,W,POT,FISH,pickFish,hook,doCast,catchFish,stats,rollCatch,renderShop,setTab:t=>{shopTab=t},openPanel,toggleBoat,toggleDive,toggleSpear,launchGlide,placeCage,collectCage,useTotem,BOSS,startEvent,npcClaim,S2:()=>S,cam,setClock:c=>{clock=c},shoot,endDive,diveChest,openItem,checkTitles,sSet:o=>{S=Object.assign(S,o)}};
})();
