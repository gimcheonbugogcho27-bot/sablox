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
const defaultSave=()=>({rv:3,coins:0,xp:0,lv:1,rod:0,rods:[0],bait:-1,bi:{},bag:[],dex:{},mdex:{},q:null,ench:{},rel:0,relX:0,boats:[],boat:-1,gear:{},items:{},spears:[],spear:-1,bobs:[0],bob:0,titles:['t0'],title:'t0',cnt:{perfect:0,dives:0,glides:0,spear:0,myth:0,sec:0,zeus:0,boss:0,daily:0,vis:{0:1}},cages:[],nq:{},daily:null,bagPlus:0,perk:{},supUntil:0,st:{caught:0,earned:0,big:0,rare:0},x:{}});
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
  if(!d.x||typeof d.x!=='object'||Array.isArray(d.x))d.x={};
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
const occluders=[];
function pineAt(par,x,z,h,snow){const g=new THREE.Group();par.add(g);occluders.push({g,x:par.position.x+x,z:par.position.z+z,r:h*.65+1.3});const t=mesh(CYL,mat('#6b4423'),.22*h,h*.5,.22*h,x,h*.25,z,g);for(let k=0;k<4;k++)mesh(CON,mat(snow?'#e8f1f5':(k%2?'#1f6b3a':'#2a7f45')),(1.3-k*.28)*h*.5,h*.45,(1.3-k*.28)*h*.5,x,h*.35+k*h*.2,z,g)}
function build(i,k){
  const G=new THREE.Group();G.position.set(i.x,0,i.z);scene.add(G);
  mesh(CYL,mat(i.rim),i.r,1.6,i.r,0,-.5,0,G);
  mesh(CYL,mat(i.top),i.r-2,.2,i.r-2,0,.32,0,G,false);
  const R=i.r;
  if(k===0){
    // 언덕 + 소나무 숲 + 마을
    const hill=mesh(SPH,mat('#4f9a45'),9,5,7,-1,.3,-R+4,G);hill.scale.set(9,4.5,6);
    mesh(CYL,mat('#7b8794',{flatShading:true}),2.4,3,2.2,-3,3.5,-R+3,G);
    for(let q=0;q<26;q++){const a=rnd(0,Math.PI*2),d=rnd(5,R-2.5),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x+7,z-2.5)<4||Math.abs(x)<5.5&&z>-3||Math.hypot(x-11,z+6)<2.5)continue;pineAt(G,x,z,rnd(3.4,6.2))}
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
function ring(x,z,col){const m=new THREE.Mesh(new THREE.RingGeometry(.2,.3,24),new THREE.MeshBasicMaterial({color:col||0xffffff,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=1;m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);scene.add(m);rings.push({m,t:0})}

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
  if(e.pointerType==='touch'&&(window.FL_LEFT?innerWidth-e.clientX:e.clientX)<innerWidth*.5&&joy.id<0){joy.id=e.pointerId;joy.sx=e.clientX;joy.sy=e.clientY;joy.dx=joy.dy=0;const j=$('joy');j.style.display='block';j.style.left=(e.clientX-65)+'px';j.style.top=(e.clientY-65)+'px';j.firstElementChild.style.transform='translate(0,0)'}
  else if(look.id<0){look.id=e.pointerId;look.x=look.x0=e.clientX;look.y=look.y0=e.clientY;look.t0=performance.now()}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){const dx=e.clientX-joy.sx,dy=e.clientY-joy.sy,l=Math.hypot(dx,dy),m=Math.min(l,55),k=l>0?m/l:0;joy.dx=dx*k/55;joy.dy=dy*k/55;if(window.FL_JOY)FL_JOY(joy,'dx','dy');$('joy').firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}
  else if(e.pointerId===look.id){cam.yaw-=(e.clientX-look.x)*.006*(window.FL_SENS||1);cam.pitch=clamp(cam.pitch+(e.clientY-look.y)*.005,.08,1.2);look.x=e.clientX;look.y=e.clientY}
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
const holdPtr=new Set();
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.ov,#bar,#ctx,#skills,#goal'))return;holdPtr.add(e.pointerId);if(F.st==='reel')F.keyDown=true;else if(F.st==='bite'&&e.target.id!=='act')hook()},true);
const holdEnd=e=>{if(!holdPtr.delete(e.pointerId))return;if(F.st==='reel'&&!holdPtr.size)F.keyDown=false};
addEventListener('pointerup',holdEnd,true);addEventListener('pointercancel',holdEnd,true);
const actBtn=$('act');
actBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();actDown();try{actBtn.setPointerCapture(e.pointerId)}catch(_){}});
actBtn.addEventListener('pointerup',e=>{e.preventDefault();if(F.st!=='reel'||!holdPtr.size)actUp()});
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
  sun.intensity=clamp(ph*1.1+.2,.08,.82)*dark*(W.storm>0?.6:1);sun.color.setHex(ph>.1?0xfff3d6:0xffb98a);
  hemi.intensity=Math.max(.55,.43+clamp(ph,-.3,1)*.36)*(W.eclipse>0?.5:1)+(flash>0?2.2:0);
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

/* ================= 루비(♦) 전용 상점 ================= */
const rbPend={};let rbSeq=0;
function rbSpend(item,price,ok){
  if(!inFrame)return toast('💎 루비 상품은 플록스랜드에서 접속해야 살 수 있어요');
  if(!RBADMIN&&!window.__sbxGrant&&RB<price)return toast('루비가 부족해요 (♦ '+fmt(price)+' 필요)');
  const id=++rbSeq;rbPend[id]={ok,t:setTimeout(()=>{if(rbPend[id]){delete rbPend[id];toast('응답이 없어요. 다시 시도해 주세요')}},8000)};
  try{parent.postMessage({type:'sablox-spend',game:'fisch',item,amount:price,reqId:id},'*')}catch(e){toast('결제 실패')}
}
function rbDone(m){
  const p=rbPend[m.reqId];if(!p)return;clearTimeout(p.t);delete rbPend[m.reqId];
  if(!m.ok){toast(m.error==='not enough'?'루비가 부족해요':'결제 실패: '+m.error);return}
  RB=m.balance|0;if(m.admin)RBADMIN=true;p.ok();sfx(1600,.3);setTimeout(()=>sfx(2000,.3),100);saveNow();setUi();setCtx();if($('ovShop').classList.contains('on'))renderShop();
}
const RB_ITEMS=()=>{
  const L=[];
  RODS.forEach((r,i)=>{if(r.rb)L.push({k:'rod'+i,g:'🎣 전용 낚싯대',n:r.n,t:`행운 ${Math.round(r.luck*100)}% · 사거리 ${r.rng}m · ${r.pas}`,pr:r.rb,own:S.rods.includes(i),ap:()=>{S.rods.push(i);S.rod=i}})});
  BOATS.forEach((r,i)=>{if(r.rb)L.push({k:'boat'+i,g:'⛵ 전용 배',n:r.n,t:`속도 ${r.sp} · 조향 ${r.st} · 통발 ${r.cg}개`,pr:r.rb,own:S.boats.includes(i),ap:()=>{S.boats.push(i);S.boat=i}})});
  SPEARS.forEach((r,i)=>{if(r.rb)L.push({k:'sp'+i,g:'🔱 전용 작살',n:r.n,t:`비밀 등급까지 · 사거리 ${r.range}m · 쿨 ${r.cd}s · 가치 ×${r.val}`,pr:r.rb,own:S.spears.includes(i),ap:()=>{S.spears.push(i);S.spear=i}})});
  BOBS.forEach((r,i)=>{if(r.rb)L.push({k:'bob'+i,g:'🔴 전용 찌',n:r.n,t:'빛나는 꾸미기 찌',pr:r.rb,own:S.bobs.includes(i),ap:()=>{S.bobs.push(i);S.bob=i}})});
  TITLES.forEach(t=>{if(t.rb)L.push({k:'ttl'+t.id,g:'🏷️ 전용 칭호',n:t.n,t:'루비 전용 칭호',pr:t.rb,own:S.titles.includes(t.id),ap:()=>{S.titles.push(t.id);S.title=t.id}})});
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
  let h=`<div class="row" style="background:#1e1b4b"><div class="em">💎</div><div class="tx"><b>내 루비: ${RBADMIN?'∞':'♦ '+fmt(RB)}</b><small>${inFrame?'루비는 게임에서 잡거나 출석·관리자 지급으로 받아요':'플록스랜드에서 접속하면 살 수 있어요'}</small></div></div>`;
  let g='';
  for(const it of RB_ITEMS()){
    if(it.g!==g){g=it.g;h+=`<p style="margin:10px 0 2px;font-weight:900;color:#c4b5fd">${g}</p>`}
    h+=`<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}</small></div>${it.own?'<button class="dis">보유</button>':`<button data-rbk="${it.k}" class="${RBADMIN||RB>=it.pr?'':'dis'}" style="background:#8b5cf6;color:#fff">♦ ${fmt(it.pr)}</button>`}</div>`;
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
const XCTX=[]; // 확장 기능이 상황 버튼을 더할 때 써요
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
  XCTX.forEach(f=>{try{f(items)}catch(e){console.error('FIctx',e)}});
  const key=items.map(i=>i[0]).join('|');if(key===ctxKey)return;ctxKey=key;setUi();
  const el=$('ctx');el.innerHTML='';el.classList.toggle('many',items.length>5);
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
  const tabs=[['sell','판매'],['rod','🎣 낚싯대'],['bait','🪱 미끼'],['totem','🗿 토템'],['boat','⛵ 배'],['gear','🎒 장비'],['pot','🧪 포션'],['spear','🔱 작살'],['bob','🔴 찌'],['altar','🔮 제단'],['rb','💎 루비 상점'],['npc','🧑 NPC'],['daily','📅 일일'],['quest','📜 낚시꾼']];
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
  if(!inFrame){$('rankBody').innerHTML='<p style="text-align:center;opacity:.8">플록스랜드에서 접속하면 순위를 볼 수 있어요.</p>';return}
  try{parent.postMessage({type:'sablox-rank-request',game:'fisch',name:user&&user.name,stats:rankStats()},'*')}catch(e){}
}
window.addEventListener('message',e=>{
  const d=e.data||{};if(e.source!==parent&&inFrame)return;
  if(d.type==='sablox-rank'&&d.game==='fisch'){
    const rows=d.rows||[];
    $('rankBody').innerHTML=rows.length?rows.map((r,i)=>`<div class="row"><div class="em">${['🥇','🥈','🥉'][i]||(i+1)}</div><div class="tx"><b>${esc(r.name)}</b><small>잡은 수 ${fmt(r.caught)} · 최대 ${r.big}kg</small></div><div style="font-weight:900">🪙 ${fmt(r.earned)}</div></div>`).join(''):'<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
  else if(d.type==='sablox-grant'){window.__sbxGrant=true;try{rbBuyKey(d.item)}finally{window.__sbxGrant=false}}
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
  const AD=window.SBXA;
  if(AD&&AD.on&&AD.fly&&AD.vy){P.y=Math.max(0,Math.min(60,P.y+AD.vy*dt*10))}
  else if(AD&&!GL.on&&!DV.on&&!B.on&&P.y>.3){P.y=Math.max(.3,P.y-dt*12)}
  if(ready){
    if(DV.on){if(!anyPanel())updateDive(dt,mx,mz)}
    else if(GL.on)updateGlide(dt,mx);
    else if(B.on){if(!busy)updateBoat(dt,mx,mz);else B.v*=Math.max(0,1-dt*2.5)}
    else if((mx||mz)&&!busy){
      const l=Math.hypot(mx,mz),nx=mx/Math.max(1,l),nz=mz/Math.max(1,l);
      const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);
      const wx=nx*cy+nz*sy,wz=-nx*sy+nz*cy;
      const sp=(onIsland(P.x,P.z)?6.5:5.5)*dt*(AD&&AD.on?AD.mult():1),tx=P.x+wx*sp,tz=P.z+wz*sp;
      if((AD&&AD.on&&AD.noclip)||allowed(tx,tz)){P.x=tx;P.z=tz}else if(allowed(tx,P.z))P.x=tx;else if(allowed(P.x,tz))P.z=tz;
      P.face=Math.atan2(wx,wz);P.moving=true;
    }else P.moving=false;
  }
  if(F.st==='charge')P.face=cam.yaw+Math.PI;
  if(B.on&&!DV.on&&F.st==='idle'&&!SP.on)P.face=B.h;
  // 아바타
  const swim=DV.on;
  avatar.position.set(P.x,B.on&&!DV.on?.55+waterY(B.x,B.z,clock)*.6:(GL.on||DV.on||(AD&&AD.on&&AD.fly)?P.y:.3),P.z);avatar.rotation.y=P.face+Math.PI;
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
/* =====================================================================
   확장 모듈 공통: 저장 공간(S.x) · 순간 알림(hook) · '📚 더보기' 창
   - 새 기능은 S.x.<이름> 아래에 저장해서 예전 저장 파일도 안전해요
   ===================================================================== */
const XH = { catch: [], lose: [], lvl: [], tick: [], isl: [] };
function xfire(name, a, b) {
  (XH[name] || []).forEach(f => { try { f(a, b); } catch (e) { console.error('FIx', name, e); } });
}
function xs(key, def) {
  if (!S.x || typeof S.x !== 'object') S.x = {};
  if (!S.x[key] || typeof S.x[key] !== 'object' || Array.isArray(S.x[key])) S.x[key] = {};
  const o = S.x[key];
  for (const k in def) {
    const d = def[k];
    // 기본값이 null 이면 '비어 있을 수 있는 값'이라 종류를 따지지 않아요
    const bad = d === null ? o[k] === undefined : (o[k] === undefined || o[k] === null || typeof o[k] !== typeof d || Array.isArray(o[k]) !== Array.isArray(d));
    if (bad) o[k] = d && typeof d === 'object' ? JSON.parse(JSON.stringify(d)) : d;
  }
  return o;
}
const xDay = () => new Date().toISOString().slice(0, 10);
function xHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function xRand(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function xWeek() {
  const d = new Date(), t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.floor((t / 864e5 + 3) / 7);
}
function xWeekDaysLeft() { return 7 - (new Date().getUTCDay() + 6) % 7; }
// 보상: { c: 코인, x: 경험치, it: { chest: 1 }, bi: { 4: 3 }, rel: 1 } — 레벨이 높을수록 코인이 늘어요
function xScale(c) { return Math.round(c * (1 + Math.min(80, S.lv) * .08)); }
function xRw(r) {
  const out = [];
  if (r.c) out.push('🪙 ' + fmt(xScale(r.c)));
  if (r.x) out.push('⭐ ' + fmt(r.x));
  if (r.it) for (const k in r.it) out.push((ITEMS[k] ? ITEMS[k].em : '🎁') + r.it[k]);
  if (r.bi) for (const k in r.bi) out.push((BAITS[k] ? BAITS[k].em : '🪱') + r.bi[k]);
  if (r.rel) out.push('🔮' + r.rel);
  return out.join(' · ');
}
function xGive(r) {
  const out = xRw(r);
  if (r.c) { const v = xScale(r.c); S.coins += v; S.st.earned += v; }
  if (r.x) gainXp(r.x);
  if (r.it) for (const k in r.it) S.items[k] = (S.items[k] || 0) + r.it[k];
  if (r.bi) for (const k in r.bi) S.bi[k] = (S.bi[k] || 0) + r.bi[k];
  if (r.rel) S.rel += r.rel;
  sfx(1000, .12);
  setTimeout(() => sfx(1400, .15), 90);
  saveNow();
  return out;
}

// ----- 순간 알림 연결 -----
const _xAddFish = addFish;
addFish = function (f, roll, extra) {
  const it = _xAddFish(f, roll, extra);
  xfire('catch', it, f);
  return it;
};
const _xLose = loseFish;
loseFish = function () {
  _xLose();
  xfire('lose');
};
const _xGainXp = gainXp;
gainXp = function (xp) {
  const lv0 = S.lv, up = _xGainXp(xp);
  if (S.lv > lv0) xfire('lvl', S.lv);
  return up;
};
const _xUpdate = update;
let xTickT = 0, xIsl = -1;
update = function (dt) {
  _xUpdate(dt);
  xTickT += dt;
  if (xTickT >= 1) {
    const s = xTickT;
    xTickT = 0;
    if (curIsl !== xIsl) { xIsl = curIsl; xfire('isl', curIsl); }
    xfire('tick', s);
  }
};

// ----- 스타일 + '📚 더보기' 창 -----
(function xStyle() {
  const st = document.createElement('style');
  st.textContent = '.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px}' +
    '.pc{background:#0b1226;border:2px solid #ffffff1a;border-radius:12px;padding:7px 4px;text-align:center;cursor:pointer;font-size:11px;position:relative}' +
    '.pc.on{border-color:#38bdf8;background:#0c2a4d}.pc.sel{border-color:#22d3ee}' +
    '.pc .e{font-size:28px;line-height:1.2}.pc b{display:block;font-size:12px}.pc .tag{position:absolute;top:3px;right:4px;font-size:12px}' +
    '.xp2{height:7px;background:#ffffff26;border-radius:4px;margin-top:4px;overflow:hidden}.xp2 i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#a78bfa)}' +
    '.card h3{margin:12px 0 4px;font-size:15px;color:#7dd3fc}.row button.red{background:#ef4444;color:#fff}.btn.p{background:linear-gradient(180deg,#38bdf8,#0369a1)}';
  document.head.appendChild(st);
})();
const MORE = [];
let moreSub = '';
(function buildMoreUi() {
  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.id = 'ovMore';
  ov.innerHTML = '<div class="card"><h2>📚 더보기</h2><div id="moreBody"></div><button class="btn" id="moreClose">닫기</button></div>';
  document.getElementById('box').parentNode.appendChild(ov);
  $('moreClose').onclick = closeAll;
  const bar = $('bar'), btn = document.createElement('button');
  btn.id = 'bMore';
  btn.textContent = '📚 더보기';
  btn.onclick = openMore;
  if (bar) bar.appendChild(btn);
})();
function openMore() {
  if (!ready || DV.on || GL.on || (F.st !== 'idle' && F.st !== 'charge')) return;
  if (F.st === 'charge') { F.st = 'idle'; setUi(); }
  closeAll();
  $('ovMore').classList.add('on');
  moreRender();
}
function safeBadge(m) { try { return !!m.badge(); } catch (e) { return false; } }
function moreRender() {
  const body = $('moreBody');
  if (!body || !$('ovMore').classList.contains('on')) return;
  let h;
  const m = MORE.find(x => x.id === moreSub);
  if (!m) {
    moreSub = '';
    const dots = typeof optOn !== 'function' || optOn('dots');
    h = '<div class="pgrid">' + MORE.slice().sort((a, b) => (safeBadge(b) ? 1 : 0) - (safeBadge(a) ? 1 : 0)).map(x => `<div class="pc" data-ms="${x.id}"><span class="tag">${x.badge && dots && safeBadge(x) ? '🔴' : ''}</span><div class="e">${x.em}</div><b>${x.n}</b>${x.d}</div>`).join('') + '</div>';
  } else {
    h = `<button class="btn" data-ms="" style="margin:0 0 6px">◀ 더보기 목록</button><h3 style="margin:6px 0">${m.em} ${m.n}</h3>` + m.html();
  }
  const top = body.parentNode.scrollTop;
  body.innerHTML = h;
  body.parentNode.scrollTop = top;
  const q = s => body.querySelectorAll(s);
  q('[data-ms]').forEach(b => { b.onclick = () => { moreSub = b.dataset.ms; moreRender(); body.parentNode.scrollTop = 0; }; });
  if (m && m.bind) m.bind(q);
}
function moreBadgeCount() { return MORE.filter(m => m.badge && safeBadge(m)).length; }
XH.tick.push(() => {
  const b = $('bMore');
  if (!b) return;
  const n = typeof optOn !== 'function' || optOn('dots') ? moreBadgeCount() : 0;
  const t = '📚 더보기' + (n ? ' 🔴' + n : '');
  if (b.textContent !== t) b.textContent = t;
});
// 늘어난 만큼만 알려 주는 추적기 (처음 부를 때는 0)
function xTrack(name, cur) {
  const b = xs('base', {});
  if (typeof b[name] !== 'number') { b[name] = cur; return 0; }
  const diff = cur - b[name];
  b[name] = cur;
  return diff > 0 ? diff : 0;
}
function xBagFree() { return bagCap() - S.bag.length; }

/* =====================================================================
   🏅 도감 보상: 등급별 · 바다 구역별로 모든 물고기를 모으거나 전체 수를 채우면 보상
   ===================================================================== */
const DX_FISH = FISH.filter(f => !f.boss);
function dxOwned(f) { return !!S.dex[f.id]; }
function dxCount() { return DX_FISH.filter(dxOwned).length; }
function dxByRar(r) { return DX_FISH.filter(f => f.rar === r); }
function dxByZone(z) { return DX_FISH.filter(f => f.zone === z); }
function dxData() { return xs('dx', { claim: {} }); }
const DX_RAR_RW = [{ c: 300 }, { c: 900, x: 60 }, { c: 2500, x: 150 }, { c: 8000, x: 300, it: { crate2: 2 } }, { c: 25000, x: 600, it: { chest: 1 } }, { c: 60000, x: 1000, it: { chest: 2 }, rel: 1 }, { c: 150000, x: 2000, it: { chest: 3 }, rel: 2 }];
const DX_ZONE_RW = [{ c: 3000, x: 200, it: { crate1: 3 } }, { c: 12000, x: 600, it: { crate2: 3 } }, { c: 40000, x: 1500, it: { chest: 2 } }];
const DX_TOTAL = [
  { n: 15, r: { c: 800, bi: { 4: 5 } } },
  { n: 30, r: { c: 3000, x: 200, it: { crate1: 2 } } },
  { n: 50, r: { c: 9000, x: 400, it: { crate2: 2 } } },
  { n: 75, r: { c: 25000, x: 900, it: { chest: 1 } } },
  { n: 100, r: { c: 80000, x: 2000, it: { chest: 2 }, rel: 1 } },
  { n: 0, r: { c: 250000, x: 5000, it: { chest: 4 }, rel: 2 } }
];
function dxGoal(i) { return DX_TOTAL[i].n || DX_FISH.length; }
function dxDone(list) { return list.length > 0 && list.every(dxOwned); }
function dxReady(key, ok) { return ok && !dxData().claim[key]; }
function dxRarReady(r) { return dxReady('r' + r, dxDone(dxByRar(r))); }
function dxZoneReady(z) { return dxReady('z' + z, dxDone(dxByZone(z))); }
function dxTotReady(i) { return dxReady('t' + i, dxCount() >= dxGoal(i)); }
function dxAnyReady() {
  return RAR.some((x, r) => dxRarReady(r)) || ZONES.some((x, z) => dxZoneReady(z)) || DX_TOTAL.some((x, i) => dxTotReady(i));
}
function dxClaim(key, rw, label) {
  dxData().claim[key] = 1;
  toast('🏅 ' + label + ' 도감 완성! ' + xGive(rw), 3200);
  return true;
}
function dxClaimRar(r) { return dxRarReady(r) ? dxClaim('r' + r, DX_RAR_RW[r], RAR[r].n + ' 등급') : false; }
function dxClaimZone(z) { return dxZoneReady(z) ? dxClaim('z' + z, DX_ZONE_RW[z], ZONES[z] + ' 구역') : false; }
function dxClaimTot(i) { return dxTotReady(i) ? dxClaim('t' + i, DX_TOTAL[i].r, dxGoal(i) + '종') : false; }
function dxRow(label, got, all, rw, ready, claimed, attr) {
  return `<div class="row"><div class="tx"><b>${label} ${got}/${all}</b><small>보상 ${xRw(rw)}</small></div>${ready ? `<button ${attr}>받기</button>` : `<button class="dis">${claimed ? '받음' : '진행 중'}</button>`}</div>`;
}
MORE.push({
  id: 'dx', em: '🏅', n: '도감 보상', d: '등급 · 구역 · 전체',
  badge: dxAnyReady,
  html() {
    const c = dxData().claim;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">모은 물고기 ${dxCount()} / ${DX_FISH.length}종 (보스 제외)</p><h3>등급별 완성</h3>`;
    RAR.forEach((r, i) => {
      const l = dxByRar(i);
      h += dxRow(`<span style="color:${r.c}">${r.n}</span>`, l.filter(dxOwned).length, l.length, DX_RAR_RW[i], dxRarReady(i), c['r' + i], `data-dxr="${i}"`);
    });
    h += '<h3>바다 구역별</h3>';
    ZONES.forEach((z, i) => {
      const l = dxByZone(i);
      h += dxRow(z, l.filter(dxOwned).length, l.length, DX_ZONE_RW[i], dxZoneReady(i), c['z' + i], `data-dxz="${i}"`);
    });
    h += '<h3>전체 수집</h3>';
    DX_TOTAL.forEach((t, i) => {
      h += dxRow(dxGoal(i) + '종', Math.min(dxGoal(i), dxCount()), dxGoal(i), t.r, dxTotReady(i), c['t' + i], `data-dxt="${i}"`);
    });
    const miss = DX_FISH.filter(f => !dxOwned(f)).slice(0, 12);
    if (miss.length) h += '<h3>아직 못 잡은 물고기</h3><div class="pgrid">' + miss.map(f => `<div class="pc" style="opacity:.65"><div class="e">❔</div><b>${f.name.length > 6 ? f.name.slice(0, 6) + '…' : f.name}</b>${RAR[f.rar].n} · ${ZONES[f.zone]}</div>`).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-dxr]').forEach(b => { b.onclick = () => { dxClaimRar(+b.dataset.dxr); moreRender(); }; });
    q('[data-dxz]').forEach(b => { b.onclick = () => { dxClaimZone(+b.dataset.dxz); moreRender(); }; });
    q('[data-dxt]').forEach(b => { b.onclick = () => { dxClaimTot(+b.dataset.dxt); moreRender(); }; });
  }
});

/* =====================================================================
   🏆 업적: 서른여 가지 목표를 이루면 코인 · 상자 · 미끼를 받아요
   ===================================================================== */
const FI_ACH = [
  { id: 'c10', em: '🎣', n: '낚시 입문', d: '물고기 10마리', v: () => S.st.caught, g: 10, r: { c: 200 } },
  { id: 'c100', em: '🎣', n: '낚시 중독', d: '물고기 100마리', v: () => S.st.caught, g: 100, r: { c: 1500, x: 100 } },
  { id: 'c500', em: '🎣', n: '바다의 단골', d: '물고기 500마리', v: () => S.st.caught, g: 500, r: { c: 8000, x: 400, it: { crate2: 2 } } },
  { id: 'c2k', em: '🎣', n: '낚시 장인', d: '물고기 2,000마리', v: () => S.st.caught, g: 2000, r: { c: 40000, x: 1200, it: { chest: 2 } } },
  { id: 'r10', em: '💎', n: '귀한 손님', d: '희귀 이상 10마리', v: () => S.st.rare, g: 10, r: { c: 600 } },
  { id: 'r100', em: '💎', n: '보석 같은 손맛', d: '희귀 이상 100마리', v: () => S.st.rare, g: 100, r: { c: 7000, x: 300, it: { crate2: 1 } } },
  { id: 'r500', em: '💎', n: '행운의 낚시꾼', d: '희귀 이상 500마리', v: () => S.st.rare, g: 500, r: { c: 40000, x: 1000, it: { chest: 2 } } },
  { id: 'b50', em: '⚖️', n: '월척', d: '50kg 넘는 물고기', v: () => S.st.big, g: 50, r: { c: 1500 } },
  { id: 'b500', em: '⚖️', n: '대어', d: '500kg 넘는 물고기', v: () => S.st.big, g: 500, r: { c: 12000, it: { crate2: 1 } } },
  { id: 'b5k', em: '⚖️', n: '전설의 크기', d: '5t 넘는 물고기', v: () => S.st.big, g: 5000, r: { c: 60000, it: { chest: 2 } } },
  { id: 'e1', em: '🪙', n: '첫 만 코인', d: '누적 1만 코인', v: () => S.st.earned, g: 1e4, r: { c: 500 } },
  { id: 'e2', em: '🪙', n: '코인 부자', d: '누적 100만 코인', v: () => S.st.earned, g: 1e6, r: { c: 20000, it: { crate2: 2 } } },
  { id: 'e3', em: '🪙', n: '코인 갑부', d: '누적 1억 코인', v: () => S.st.earned, g: 1e8, r: { c: 400000, it: { chest: 3 }, rel: 2 } },
  { id: 'lv10', em: '⭐', n: '레벨 10', d: '레벨 10 달성', v: () => S.lv, g: 10, r: { c: 1000 } },
  { id: 'lv30', em: '⭐', n: '레벨 30', d: '레벨 30 달성', v: () => S.lv, g: 30, r: { c: 12000, it: { crate2: 2 } } },
  { id: 'lv60', em: '🌟', n: '레벨 60', d: '레벨 60 달성', v: () => S.lv, g: 60, r: { c: 90000, it: { chest: 3 }, rel: 1 } },
  { id: 'pf20', em: '🎯', n: '정확한 손', d: '완벽한 포획 20번', v: () => S.cnt.perfect, g: 20, r: { c: 2500 } },
  { id: 'pf200', em: '🎯', n: '신의 손', d: '완벽한 포획 200번', v: () => S.cnt.perfect, g: 200, r: { c: 30000, it: { chest: 1 } } },
  { id: 'dv5', em: '🤿', n: '잠수 초보', d: '다이빙 5번', v: () => S.cnt.dives, g: 5, r: { c: 1500 } },
  { id: 'dv30', em: '🤿', n: '심해 탐사대', d: '다이빙 30번', v: () => S.cnt.dives, g: 30, r: { c: 20000, it: { crate2: 2 } } },
  { id: 'gl5', em: '🪂', n: '활공 초보', d: '활공 착지 5번', v: () => S.cnt.glides, g: 5, r: { c: 1500 } },
  { id: 'gl30', em: '🪂', n: '바람을 탄 자', d: '활공 착지 30번', v: () => S.cnt.glides, g: 30, r: { c: 20000 } },
  { id: 'sp20', em: '🔱', n: '작살 사냥꾼', d: '작살로 20마리', v: () => S.cnt.spear, g: 20, r: { c: 3000 } },
  { id: 'sp150', em: '🔱', n: '작살 명인', d: '작살로 150마리', v: () => S.cnt.spear, g: 150, r: { c: 40000, it: { crate2: 2 } } },
  { id: 'my5', em: '🔥', n: '신화 사냥꾼', d: '신화 이상 5마리', v: () => S.cnt.myth, g: 5, r: { c: 15000, it: { chest: 1 } } },
  { id: 'my30', em: '🔥', n: '신화 수집가', d: '신화 이상 30마리', v: () => S.cnt.myth, g: 30, r: { c: 120000, it: { chest: 3 }, rel: 1 } },
  { id: 'bs1', em: '🐙', n: '보스 슬레이어', d: '보스 1마리 처치', v: () => S.cnt.boss, g: 1, r: { c: 20000, it: { chest: 1 } } },
  { id: 'bs8', em: '🐙', n: '바다의 영웅', d: '보스 8마리 처치', v: () => S.cnt.boss, g: 8, r: { c: 200000, it: { chest: 4 }, rel: 2 } },
  { id: 'dq10', em: '📅', n: '성실한 낚시꾼', d: '일일 미션 10개', v: () => S.cnt.daily, g: 10, r: { c: 5000 } },
  { id: 'dq60', em: '📅', n: '개근 낚시꾼', d: '일일 미션 60개', v: () => S.cnt.daily, g: 60, r: { c: 50000, it: { chest: 2 } } },
  { id: 'rod8', em: '🎣', n: '낚싯대 수집가', d: '낚싯대 8종 보유', v: () => S.rods.length, g: 8, r: { c: 8000 } },
  { id: 'bt3', em: '🚤', n: '선장', d: '배 3척 보유', v: () => S.boats.length, g: 3, r: { c: 10000 } },
  { id: 'mu8', em: '🧬', n: '변이 연구가', d: '변이 8종 발견', v: () => Object.keys(S.mdex).length, g: 8, r: { c: 15000, it: { crate2: 2 } } },
  { id: 'mu20', em: '🧬', n: '변이 박사', d: '변이 20종 발견', v: () => Object.keys(S.mdex).length, g: 20, r: { c: 120000, it: { chest: 3 } } }
];
function achData() { return xs('ach', { claim: {} }); }
function achReady(a) { return a.v() >= a.g && !achData().claim[a.id]; }
function achAnyReady() { return FI_ACH.some(achReady); }
function achCount() { return FI_ACH.filter(a => achData().claim[a.id]).length; }
function achClaim(id) {
  const a = FI_ACH.find(x => x.id === id);
  if (!a || !achReady(a)) return false;
  achData().claim[id] = 1;
  toast(a.em + ' 업적 [' + a.n + ']! ' + xGive(a.r), 3200);
  return true;
}
function achClaimAll() { let n = 0; FI_ACH.forEach(a => { if (achClaim(a.id)) n++; }); return n; }
MORE.push({
  id: 'ach', em: '🏆', n: '업적', d: '목표 달성 보상',
  badge: achAnyReady,
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">보상 받은 업적 ${achCount()} / ${FI_ACH.length}</p>`;
    if (achAnyReady()) h += '<button class="btn p" data-ach-all="1" style="margin-top:0">🎁 받을 보상 모두 받기</button>';
    FI_ACH.slice().sort((a, b) => (achReady(b) ? 1 : 0) - (achReady(a) ? 1 : 0) || (achData().claim[a.id] ? 1 : 0) - (achData().claim[b.id] ? 1 : 0)).forEach(a => {
      const got = achData().claim[a.id];
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : a.em}</div><div class="tx"><b>${a.n}</b><small>${a.d} · ${fmt(Math.min(a.g, a.v()))}/${fmt(a.g)}<br>보상 ${xRw(a.r)}</small></div>${achReady(a) ? `<button data-ach="${a.id}">받기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-ach]').forEach(b => { b.onclick = () => { achClaim(b.dataset.ach); moreRender(); }; });
    q('[data-ach-all]').forEach(b => { b.onclick = () => { achClaimAll(); moreRender(); }; });
  }
});

/* =====================================================================
   📅 주간 도전: 매주 월요일에 바뀌는 5가지 목표 (주 번호로 정해서 모두가 같아요)
   ===================================================================== */
const WK_POOL = [
  { k: 'catch', n: '물고기 잡기', em: '🐟', goal: [40, 80, 150], rw: { c: 1800, x: 150 } },
  { k: 'rare', n: '희귀 이상 잡기', em: '💎', goal: [8, 16, 30], rw: { c: 3000, x: 250 } },
  { k: 'epic', n: '에픽 이상 잡기', em: '🔮', goal: [3, 6, 12], rw: { c: 5000, x: 400, it: { crate2: 1 } } },
  { k: 'perfect', n: '완벽한 포획', em: '🎯', goal: [8, 15, 25], rw: { c: 3200, x: 250 } },
  { k: 'night', n: '밤에 물고기 잡기', em: '🌙', goal: [10, 20, 35], rw: { c: 2600, x: 200 } },
  { k: 'deep', n: '심해에서 잡기', em: '🌊', goal: [8, 15, 25], rw: { c: 3600, x: 280 } },
  { k: 'big', n: '10kg 넘는 물고기', em: '⚖️', goal: [4, 8, 14], rw: { c: 3400, x: 260 } },
  { k: 'coin', n: '코인 벌기', em: '🪙', goal: [8000, 20000, 50000], rw: { c: 2400, x: 200 } },
  { k: 'dive', n: '다이빙하기', em: '🤿', goal: [3, 6, 10], rw: { c: 3000, x: 250 } },
  { k: 'spear', n: '작살로 잡기', em: '🔱', goal: [6, 12, 20], rw: { c: 3000, x: 250 } },
  { k: 'level', n: '레벨 올리기', em: '⬆️', goal: [1, 2, 3], rw: { c: 4000, x: 300, it: { crate1: 2 } } }
];
function wkData() {
  const d = xs('wk', { id: 0, list: [], bonus: 0, all: 0 });
  const id = xWeek();
  if (d.id !== id) {
    const rnd = xRand(id * 7919 + 31);
    const pool = WK_POOL.slice(), list = [];
    while (list.length < 5 && pool.length) {
      const q = pool.splice(Math.floor(rnd() * pool.length), 1)[0], t = Math.floor(rnd() * 3);
      list.push({ k: q.k, need: q.goal[t], got: 0, done: 0, mul: 1 + t * .5 });
    }
    d.id = id;
    d.list = list;
    d.bonus = 0;
  }
  return d;
}
function wkDef(k) { return WK_POOL.find(q => q.k === k); }
function wkAdd(k, n) {
  if (!(n > 0)) return;
  wkData().list.forEach(q => {
    if (q.k !== k || q.done) return;
    const was = q.got;
    q.got = Math.min(q.need, q.got + n);
    if (was < q.need && q.got >= q.need) toast('📅 주간 도전 달성: ' + wkDef(k).em + ' ' + wkDef(k).n + '!', 2600);
  });
}
function wkReward(q) {
  const r = wkDef(q.k).rw, m = q.mul, o = {};
  if (r.c) o.c = Math.round(r.c * m);
  if (r.x) o.x = Math.round(r.x * m);
  if (r.it) o.it = r.it;
  return o;
}
function wkReady(q) { return !q.done && q.got >= q.need; }
function wkClaim(i) {
  const q = wkData().list[i];
  if (!q || !wkReady(q)) return false;
  q.done = 1;
  toast('📅 ' + wkDef(q.k).em + ' 주간 보상! ' + xGive(wkReward(q)), 3000);
  return true;
}
const WK_BONUS = { c: 30000, x: 1200, it: { chest: 1, crate2: 2 } };
function wkBonusReady() { const d = wkData(); return !d.bonus && d.list.length > 0 && d.list.every(q => q.done); }
function wkBonusClaim() {
  if (!wkBonusReady()) return false;
  const d = wkData();
  d.bonus = 1;
  d.all++;
  banner('📅 주간 도전 완료!');
  toast('🎉 이번 주 모두 완료! ' + xGive(WK_BONUS), 3600);
  award(5);
  return true;
}
function wkAnyReady() { const d = wkData(); return d.list.some(wkReady) || wkBonusReady(); }
function banner(t) { toast(t, 2200); }
XH.catch.push((it, f) => {
  wkAdd('catch', 1);
  if (f.rar >= 2) wkAdd('rare', 1);
  if (f.rar >= 3) wkAdd('epic', 1);
  if (it.bonus) wkAdd('perfect', 1);
  if (isNight()) wkAdd('night', 1);
  if (f.zone === 2) wkAdd('deep', 1);
  if (it.w >= 10) wkAdd('big', 1);
});
XH.lvl.push(() => wkAdd('level', 1));
XH.tick.push(() => {
  wkAdd('coin', xTrack('wkcoin', S.st.earned));
  wkAdd('dive', xTrack('wkdive', S.cnt.dives || 0));
  wkAdd('spear', xTrack('wkspear', S.cnt.spear || 0));
});
MORE.push({
  id: 'wk', em: '📅', n: '주간 도전', d: '매주 월요일 새 목표',
  badge: wkAnyReady,
  html() {
    const d = wkData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">새 목표까지 ${xWeekDaysLeft()}일 남음 · 모두 끝내면 큰 보너스!</p>`;
    d.list.forEach((q, i) => {
      const def = wkDef(q.k), lv = ['쉬움', '보통', '어려움'][Math.round((q.mul - 1) / .5)];
      h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} <small>(${lv})</small></b><small>${fmt(q.got)}/${fmt(q.need)} · 보상 ${xRw(wkReward(q))}</small><div class="xp2"><i style="width:${Math.min(100, q.got / q.need * 100)}%"></i></div></div>${q.done ? '<button class="dis">완료</button>' : `<button data-wk="${i}" class="${wkReady(q) ? '' : 'dis'}">받기</button>`}</div>`;
    });
    h += `<button class="btn ${wkBonusReady() ? 'p' : ''}" data-wkb="1">${d.bonus ? '✅ 주간 보너스 받음' : '🎁 주간 보너스 · ' + xRw(WK_BONUS)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-wk]').forEach(b => { b.onclick = () => { wkClaim(+b.dataset.wk); moreRender(); }; });
    q('[data-wkb]').forEach(b => { b.onclick = () => { wkBonusClaim(); moreRender(); }; });
  }
});

/* =====================================================================
   🐠 수족관: 가방의 물고기를 수조에 넣어 두면 시간이 지날수록 코인이 쌓여요
   - 게임을 꺼도 계속 쌓여요 (최대 12시간치) · 비싼 물고기일수록 많이 벌어요
   ===================================================================== */
const AQ_BASE = 3, AQ_MAX = 9, AQ_CAP_H = 12;
const AQ_UP_COST = [30000, 120000, 400000, 1200000, 4000000, 12000000];
function aqData() {
  return xs('aq', { tanks: [], slots: AQ_BASE, last: 0, bank: 0, total: 0 });
}
function aqRate(it) {
  const f = FISH[it.id], mut = it.m >= 0 ? MUT[it.m].m : 1;
  return it.v * (.0012 + f.rar * .0004) * Math.min(3, mut);        // 코인/분
}
function aqPerMin() {
  return aqData().tanks.reduce((a, it) => a + aqRate(it), 0);
}
function aqTick() {
  const d = aqData(), now = Date.now();
  if (!d.last) d.last = now;
  const min = Math.min(AQ_CAP_H * 60, (now - d.last) / 60000);
  if (min > 0) {
    const rate = aqPerMin();
    const cap = Math.max(rate * AQ_CAP_H * 60, 0);
    d.bank = Math.min(cap, d.bank + rate * min);
  }
  d.last = now;
}
function aqPut(bagIdx) {
  const d = aqData(), it = S.bag[bagIdx];
  if (!it) return false;
  if (d.tanks.length >= d.slots) { toast('수조가 가득 찼어요 (' + d.slots + '칸)'); return false; }
  aqTick();
  S.bag.splice(bagIdx, 1);
  d.tanks.push(it);
  sfx(700, .1);
  saveNow();
  return true;
}
function aqTake(i) {
  const d = aqData(), it = d.tanks[i];
  if (!it) return false;
  if (xBagFree() <= 0) { toast('가방이 가득 찼어요'); return false; }
  aqTick();
  d.tanks.splice(i, 1);
  S.bag.push(it);
  saveNow();
  return true;
}
function aqCollect() {
  aqTick();
  const d = aqData(), v = Math.floor(d.bank);
  if (v <= 0) return 0;
  d.bank -= v;
  d.total += v;
  S.coins += v;
  S.st.earned += v;
  toast('🐠 수족관 수입 🪙 ' + fmt(v), 2400);
  sfx(1200, .1);
  saveNow();
  return v;
}
function aqUpCost() { return AQ_UP_COST[aqData().slots - AQ_BASE]; }
function aqUpgrade() {
  const d = aqData(), c = aqUpCost();
  if (d.slots >= AQ_MAX || !c) return false;
  if (S.coins < c) { toast('🪙 ' + fmt(c) + ' 코인이 필요해요'); return false; }
  S.coins -= c;
  d.slots++;
  toast('🐠 수조 칸이 ' + d.slots + '개가 됐어요', 2200);
  saveNow();
  return true;
}
function aqName(it) {
  const f = FISH[it.id], m = it.m >= 0 ? MUT[it.m].n + ' ' : '';
  return m + f.name;
}
let aqPick = false;
MORE.push({
  id: 'aq', em: '🐠', n: '수족관', d: '물고기를 넣어 두면 코인이 쌓여요',
  badge: () => { aqTick(); return aqData().bank >= 200; },
  html() {
    aqTick();
    const d = aqData();
    let h = `<div class="row" style="outline:2px solid #38bdf8"><div class="em">🪙</div><div class="tx"><b>쌓인 코인 ${fmt(d.bank)}</b><small>1분에 약 ${aqPerMin().toFixed(1)} · 최대 ${AQ_CAP_H}시간치 · 지금까지 ${fmt(d.total)}</small></div><button data-aqc="1" class="${d.bank >= 1 ? '' : 'dis'}">받기</button></div>`;
    h += `<h3>수조 ${d.tanks.length}/${d.slots}</h3>`;
    d.tanks.forEach((it, i) => {
      h += `<div class="row"><div class="em">${FISH[it.id].em}</div><div class="tx"><b style="color:${RAR[FISH[it.id].rar].c}">${esc(aqName(it))}</b><small>${fmtKg(it.w)} · 🪙 ${fmt(it.v)} · 분당 ${aqRate(it).toFixed(1)}</small></div><button data-aqt="${i}" class="eq">꺼내기</button></div>`;
    });
    if (d.slots < AQ_MAX) h += `<button class="btn" data-aqu="1">＋ 수조 칸 늘리기 (🪙 ${fmt(aqUpCost())})</button>`;
    h += `<button class="btn ${aqPick ? '' : 'g'}" data-aqp="1">${aqPick ? '▲ 닫기' : '🐟 가방에서 넣기'}</button>`;
    if (aqPick) {
      const best = S.bag.map((it, i) => ({ it, i })).sort((a, b) => b.it.v - a.it.v).slice(0, 12);
      h += best.length ? '<div class="pgrid" style="margin-top:6px">' + best.map(o => `<div class="pc" data-aqi="${o.i}"><div class="e">${FISH[o.it.id].em}</div><b>${esc(aqName(o.it)).slice(0, 8)}</b>🪙 ${fmt(o.it.v)}</div>`).join('') + '</div>' : '<p style="text-align:center;opacity:.8">가방이 비어 있어요</p>';
    }
    return h;
  },
  bind(q) {
    q('[data-aqc]').forEach(b => { b.onclick = () => { aqCollect(); moreRender(); }; });
    q('[data-aqt]').forEach(b => { b.onclick = () => { aqTake(+b.dataset.aqt); moreRender(); }; });
    q('[data-aqu]').forEach(b => { b.onclick = () => { aqUpgrade(); moreRender(); }; });
    q('[data-aqp]').forEach(b => { b.onclick = () => { aqPick = !aqPick; moreRender(); }; });
    q('[data-aqi]').forEach(b => { b.onclick = () => { aqPut(+b.dataset.aqi); moreRender(); }; });
  }
});

/* =====================================================================
   🏟️ 낚시 대회: 하루 동안 잡은 물고기 값을 모아 마을 낚시꾼들과 순위를 겨뤄요
   - 어제의 결과는 오늘 보상으로 받아요 (순위가 높을수록 큰 보상)
   ===================================================================== */
const TN_NPC = ['바다 곰돌이', '파도 소녀', '낚시왕 대호', '갈매기 선장', '느긋한 할아버지', '초보 하준', '고래 박사', '민물 새봄'];
function tnData() {
  return xs('tn', { d: '', score: 0, n: 0, best: 0, past: null, wins: 0, played: 0 });
}
function tnNpcScore(day, i) {
  const rnd = xRand(xHash(day + 'tn' + i));
  const base = 900 + Math.pow(S.lv, 1.5) * 650;
  return Math.round(base * (.25 + rnd() * 1.4));
}
function tnBoard(day, score) {
  const rows = TN_NPC.slice(0, 7).map((n, i) => ({ n, s: tnNpcScore(day, i), me: 0 }));
  rows.push({ n: '나', s: score, me: 1 });
  rows.sort((a, b) => b.s - a.s);
  return rows;
}
function tnRankOf(rows) { return rows.findIndex(r => r.me) + 1; }
const TN_RW = [
  { c: 20000, x: 800, it: { chest: 2 } },
  { c: 9000, x: 450, it: { chest: 1 } },
  { c: 5000, x: 300, it: { crate2: 2 } },
  { c: 2500, x: 150, it: { crate1: 2 } }
];
function tnRewardFor(rank) {
  if (rank <= 0) return null;
  if (rank <= 4) return TN_RW[rank - 1];
  if (rank <= 6) return { c: 1000, x: 80 };
  return { c: 300, x: 30 };
}
function tnRoll() {
  const d = tnData(), day = xDay();
  if (d.d === day) return;
  if (d.d && d.score > 0) {
    const rows = tnBoard(d.d, d.score), rank = tnRankOf(rows);
    d.past = { day: d.d, score: d.score, rank, got: 0 };
    d.played++;
    if (rank === 1) d.wins++;
  } else if (d.d && !d.past) {
    d.past = null;
  }
  d.d = day;
  d.score = 0;
  d.n = 0;
}
function tnClaim() {
  tnRoll();
  const d = tnData(), p = d.past;
  if (!p || p.got) return false;
  p.got = 1;
  toast('🏟️ ' + p.rank + '위 보상! ' + xGive(tnRewardFor(p.rank)), 3200);
  return true;
}
XH.catch.push((it, f) => {
  tnRoll();
  const d = tnData();
  d.score += it.v;
  d.n++;
  if (it.v > d.best) d.best = it.v;
});
XH.tick.push(() => tnRoll());
MORE.push({
  id: 'tn', em: '🏟️', n: '낚시 대회', d: '하루 점수로 순위 겨루기',
  badge: () => { tnRoll(); const p = tnData().past; return !!p && !p.got; },
  html() {
    tnRoll();
    const d = tnData(), rows = tnBoard(d.d, d.score), rank = tnRankOf(rows);
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">오늘의 점수 = 잡은 물고기 값의 합 · 지금 <b>${rank}위</b> · 참가 ${d.played}번 · 우승 ${d.wins}번</p>`;
    if (d.past) {
      const p = d.past;
      h += `<div class="row" style="outline:2px solid #fde047"><div class="em">${p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : '🏅'}</div><div class="tx"><b>어제 결과 ${p.rank}위</b><small>점수 ${fmt(p.score)} · 보상 ${xRw(tnRewardFor(p.rank))}</small></div>${p.got ? '<button class="dis">받음</button>' : '<button data-tnc="1">받기</button>'}</div>`;
    }
    h += '<h3>오늘의 순위표</h3>';
    rows.forEach((r, i) => {
      h += `<div class="row" style="padding:6px 10px;${r.me ? 'outline:2px solid #38bdf8' : ''}"><div class="em" style="font-size:18px;flex-basis:30px">${i + 1}</div><div class="tx"><b>${r.me ? '🎣 나' : r.n}</b></div><b>${fmt(r.s)}</b></div>`;
    });
    h += `<p style="text-align:center;font-size:12px;opacity:.75">오늘 ${d.n}마리 · 최고 한 마리 🪙 ${fmt(d.best)}<br>자정이 지나면 결과가 확정돼요. 1~4위에게는 상자 보상!</p>`;
    return h;
  },
  bind(q) { q('[data-tnc]').forEach(b => { b.onclick = () => { tnClaim(); moreRender(); }; }); }
});

/* =====================================================================
   📮 납품 의뢰: 마을 상인들이 원하는 물고기를 가방에서 내주면 두둑한 사례를 받아요
   - 날마다 의뢰 3건이 바뀌어요 · 납품하면 가방에서 가장 값이 낮은 물고기부터 사용해요
   ===================================================================== */
const OD_NPC = [
  { n: '시장 상인 보리', em: '🧑‍🌾' }, { n: '요리사 다온', em: '🧑‍🍳' }, { n: '수집가 이든', em: '🧙' },
  { n: '박물관 나래', em: '🧑‍🔬' }, { n: '어부 바다', em: '🎣' }, { n: '여행자 새봄', em: '🧳' }
];
const OD_KINDS = [
  { id: 'rar', t: o => `${RAR[o.r].n} 이상 물고기 ${o.n}마리`, pick: r => ({ r: 1 + Math.floor(r() * 3), n: 2 + Math.floor(r() * 3) }), ok: (it, o) => FISH[it.id].rar >= o.r, mul: 1.5 },
  { id: 'zone', t: o => `${ZONES[o.z]}에서 잡은 물고기 ${o.n}마리`, pick: r => ({ z: Math.floor(r() * 3), n: 3 + Math.floor(r() * 4) }), ok: (it, o) => FISH[it.id].zone === o.z, mul: 1.35 },
  { id: 'big', t: o => `${o.w}kg 이상 물고기 ${o.n}마리`, pick: r => ({ w: [1, 5, 20, 80][Math.floor(r() * 4)], n: 1 + Math.floor(r() * 2) }), ok: (it, o) => it.w >= o.w, mul: 1.6 },
  { id: 'mut', t: o => `변이가 붙은 물고기 ${o.n}마리`, pick: r => ({ n: 1 + Math.floor(r() * 2) }), ok: it => it.m >= 0, mul: 2.2 },
  { id: 'any', t: o => `아무 물고기 ${o.n}마리`, pick: r => ({ n: 5 + Math.floor(r() * 6) }), ok: () => true, mul: 1.25 },
  { id: 'val', t: o => `값이 ${fmt(o.v)}코인 이상인 물고기 ${o.n}마리`, pick: r => ({ v: [100, 500, 2000][Math.floor(r() * 3)], n: 2 + Math.floor(r() * 2) }), ok: (it, o) => it.v >= o.v, mul: 1.4 }
];
function odKind(id) { return OD_KINDS.find(k => k.id === id); }
function odData() {
  const d = xs('od', { d: '', list: [], done: 0 });
  const day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'od')), pool = OD_KINDS.slice(), list = [];
    for (let i = 0; i < 3; i++) {
      const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0], npc = OD_NPC[Math.floor(rnd() * OD_NPC.length)];
      list.push({ k: k.id, a: k.pick(rnd), npc: npc.n, em: npc.em, got: 0 });
    }
    d.d = day;
    d.list = list;
  }
  return d;
}
function odMatches(o) {
  const k = odKind(o.k);
  return S.bag.map((it, i) => ({ it, i })).filter(x => k.ok(x.it, o.a)).sort((a, b) => a.it.v - b.it.v);
}
function odReward(o) {
  const m = odMatches(o).slice(0, o.a.n), sum = m.reduce((a, x) => a + x.it.v, 0);
  return { c: 0, raw: Math.round(sum * odKind(o.k).mul) + 200 * o.a.n, x: 40 * o.a.n };
}
function odReady(o) { return !o.got && odMatches(o).length >= o.a.n; }
function odAnyReady() { return odData().list.some(odReady); }
function odDeliver(i) {
  const d = odData(), o = d.list[i];
  if (!o || !odReady(o)) return false;
  const m = odMatches(o).slice(0, o.a.n), rw = odReward(o);
  m.map(x => x.i).sort((a, b) => b - a).forEach(idx => S.bag.splice(idx, 1));
  S.coins += rw.raw;
  S.st.earned += rw.raw;
  gainXp(rw.x);
  o.got = 1;
  d.done++;
  toast('📮 ' + o.npc + '이(가) 기뻐해요! 🪙 ' + fmt(rw.raw) + ' · ⭐ ' + rw.x, 3200);
  sfx(1200, .15);
  saveNow();
  setUi();
  return true;
}
MORE.push({
  id: 'od', em: '📮', n: '납품 의뢰', d: '물고기를 내주고 사례 받기',
  badge: odAnyReady,
  html() {
    const d = odData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">오늘의 의뢰 3건 · 지금까지 ${d.done}건 완료 · 가방 ${S.bag.length}/${bagCap()}</p>`;
    d.list.forEach((o, i) => {
      const k = odKind(o.k), have = odMatches(o).length, rw = odReward(o);
      h += `<div class="row"><div class="em">${o.em}</div><div class="tx"><b>${o.npc}</b><small>${k.t(o.a)}<br>가진 수 ${Math.min(have, 99)}/${o.a.n}${have >= o.a.n ? ' · 사례 🪙 ' + fmt(rw.raw) + ' · ⭐ ' + rw.x : ''}</small></div>`;
      h += o.got ? '<button class="dis">완료</button>' : `<button data-od="${i}" class="${odReady(o) ? '' : 'dis'}">${odReady(o) ? '납품' : '부족'}</button>`;
      h += '</div>';
    });
    h += '<p style="text-align:center;font-size:12px;opacity:.75">값이 낮은 물고기부터 사용돼요. 사례는 보통 판매가보다 높아요!</p>';
    return h;
  },
  bind(q) { q('[data-od]').forEach(b => { b.onclick = () => { odDeliver(+b.dataset.od); moreRender(); }; }); }
});

/* =====================================================================
   🌟 낚시 재능: 레벨을 올리면 재능 점수를 받아서 여섯 가지 능력을 키워요
   - 점수는 (레벨 - 1) + 보상 받은 업적 4개마다 1점 · 벅스로 다시 나눌 수 있어요
   ===================================================================== */
const TAL = [
  { id: 'luck', em: '🍀', n: '행운의 손', d: '행운 +0.04', per: .04, max: 10 },
  { id: 'xp', em: '🧠', n: '배움의 바다', d: '경험치 +4%', per: .04, max: 10 },
  { id: 'lure', em: '🪝', n: '끈질긴 미끼', d: '입질까지 걸리는 시간 -2.5%', per: .025, max: 8 },
  { id: 'wt', em: '⚖️', n: '큰 손', d: '물고기 무게 +3%', per: .03, max: 8 },
  { id: 'val', em: '💰', n: '장사 수완', d: '물고기 값 +3%', per: .03, max: 10 },
  { id: 'ctl', em: '🎯', n: '섬세한 손끝', d: '릴 감기 조작 +1%p', per: .01, max: 6 }
];
function talData() { return xs('tal', { lv: {}, resets: 0 }); }
function talLv(id) { return talData().lv[id] || 0; }
function talMul(id) { const t = TAL.find(x => x.id === id); return t ? talLv(id) * t.per : 0; }
function talTotal() { return Math.max(0, S.lv - 1) + Math.floor(achCount() / 4); }
function talUsed() { return TAL.reduce((a, t) => a + talLv(t.id), 0); }
function talFree() { return Math.max(0, talTotal() - talUsed()); }
function talUp(id) {
  const t = TAL.find(x => x.id === id);
  if (!t || talLv(id) >= t.max) return false;
  if (talFree() <= 0) { toast('재능 점수가 없어요 · 레벨을 올려요'); return false; }
  talData().lv[id] = talLv(id) + 1;
  sfx(900, .1);
  saveNow();
  return true;
}
const talResetCost = () => 3000 + S.lv * 400;
function talReset() {
  if (!talUsed()) return false;
  const c = talResetCost();
  if (S.coins < c) { toast('🪙 초기화에는 ' + fmt(c) + ' 코인이 필요해요'); return false; }
  S.coins -= c;
  const d = talData();
  d.lv = {};
  d.resets++;
  toast('🔄 재능을 모두 되돌렸어요', 2200);
  saveNow();
  return true;
}
// 능력 적용: 낚시 능력치를 계산하는 stats() 에 더해요
const _talStats = stats;
stats = function () {
  const s = _talStats();
  s.L += talLv('luck') * .04;
  s.xp *= 1 + talMul('xp');
  s.lure *= 1 - talMul('lure');
  s.wt *= 1 + talMul('wt');
  s.val *= 1 + talMul('val');
  s.ctl = Math.min(.72, s.ctl + talMul('ctl'));
  return s;
};
MORE.push({
  id: 'tal', em: '🌟', n: '낚시 재능', d: '점수를 나눠 능력 키우기',
  badge: () => talFree() > 0,
  html() {
    let h = `<p style="text-align:center;font-size:14px"><b>남은 점수 ${talFree()}</b> <small style="opacity:.8">(전체 ${talTotal()} · 레벨 + 업적)</small></p>`;
    TAL.forEach(t => {
      const lv = talLv(t.id);
      h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n} <small>${lv}/${t.max}</small></b><small>${t.d}${lv ? ' · 지금 ' + (t.id === 'luck' ? '+' + (lv * .04).toFixed(2) : '+' + Math.round(talMul(t.id) * 1000) / 10 + '%') : ''}</small><div class="xp2"><i style="width:${lv / t.max * 100}%"></i></div></div><button data-tu="${t.id}" class="${lv >= t.max || talFree() <= 0 ? 'dis' : ''}">＋</button></div>`;
    });
    h += `<button class="btn" data-tr="1" style="${talUsed() ? '' : 'opacity:.5'}">🔄 다시 나누기 (🪙 ${fmt(talResetCost())})</button>`;
    return h;
  },
  bind(q) {
    q('[data-tu]').forEach(b => { b.onclick = () => { talUp(b.dataset.tu); moreRender(); }; });
    q('[data-tr]').forEach(b => { b.onclick = () => { talReset(); moreRender(); }; });
  }
});

/* =====================================================================
   🍳 요리: 가방의 물고기를 요리하면 일정 시간 낚시 능력이 올라요
   - 요리는 재료가 되는 물고기를 가방에서 가져가요 (값이 낮은 것부터)
   - 같은 종류의 요리는 다시 먹으면 시간이 새로 시작돼요
   ===================================================================== */
const DISHES = [
  { id: 'grill', em: '🍢', n: '생선 꼬치구이', min: 0, cnt: 2, sec: 600, fx: { L: .3 }, t: '행운 +0.3' },
  { id: 'soup', em: '🍲', n: '맑은 생선탕', min: 0, cnt: 3, sec: 600, fx: { xp: .25 }, t: '경험치 +25%' },
  { id: 'sashimi', em: '🍣', n: '신선한 회', min: 1, cnt: 2, sec: 480, fx: { lure: .15 }, t: '입질 시간 -15%' },
  { id: 'fry', em: '🍤', n: '바삭한 튀김', min: 1, cnt: 2, sec: 480, fx: { ctl: .06 }, t: '릴 조작 +6%p' },
  { id: 'stew', em: '🥘', n: '해물 전골', min: 1, cnt: 4, sec: 720, fx: { L: .5, xp: .15 }, t: '행운 +0.5 · 경험치 +15%' },
  { id: 'sushi', em: '🍱', n: '특선 초밥', min: 2, cnt: 2, sec: 600, fx: { wt: .15, val: .1 }, t: '무게 +15% · 값 +10%' },
  { id: 'feast', em: '🦞', n: '바다의 만찬', min: 2, cnt: 4, sec: 900, fx: { L: .8, xp: .3, lure: .1 }, t: '행운 +0.8 · 경험치 +30% · 입질 -10%' },
  { id: 'royal', em: '👑', n: '용궁 정식', min: 3, cnt: 3, sec: 1200, fx: { L: 1.2, xp: .5, val: .25, wt: .2 }, t: '행운 +1.2 · 경험치 +50% · 값 +25% · 무게 +20%' }
];
function ckData() { return xs('ck', { buff: {}, made: 0 }); }
function ckLeft(id) {
  const t = ckData().buff[id];
  return t ? Math.max(0, (t - Date.now()) / 1000) : 0;
}
function ckActive() { return DISHES.filter(d => ckLeft(d.id) > 0); }
function ckMaterials(d) {
  return S.bag.map((it, i) => ({ it, i })).filter(x => FISH[x.it.id].rar >= d.min).sort((a, b) => a.it.v - b.it.v);
}
function ckCan(d) { return ckMaterials(d).length >= d.cnt; }
function ckCook(id) {
  const d = DISHES.find(x => x.id === id);
  if (!d) return false;
  const m = ckMaterials(d);
  if (m.length < d.cnt) { toast('재료가 부족해요 (' + RAR[d.min].n + ' 이상 ' + d.cnt + '마리)'); return false; }
  m.slice(0, d.cnt).map(x => x.i).sort((a, b) => b - a).forEach(i => S.bag.splice(i, 1));
  ckData().buff[id] = Date.now() + d.sec * 1000;
  ckData().made++;
  gainXp(10 + d.cnt * 6);
  toast(d.em + ' ' + d.n + ' 완성! ' + d.t, 3000);
  sfx(900, .15);
  saveNow();
  setUi();
  return true;
}
const _ckStats = stats;
stats = function () {
  const s = _ckStats();
  DISHES.forEach(d => {
    if (ckLeft(d.id) <= 0) return;
    const f = d.fx;
    if (f.L) s.L += f.L;
    if (f.xp) s.xp *= 1 + f.xp;
    if (f.lure) s.lure *= 1 - f.lure;
    if (f.ctl) s.ctl = Math.min(.72, s.ctl + f.ctl);
    if (f.wt) s.wt *= 1 + f.wt;
    if (f.val) s.val *= 1 + f.val;
  });
  return s;
};
MORE.push({
  id: 'ck', em: '🍳', n: '요리', d: '물고기로 능력 올리기',
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">요리한 횟수 ${ckData().made} · 가방 ${S.bag.length}/${bagCap()}</p>`;
    const act = ckActive();
    if (act.length) h += '<h3>지금 효과</h3>' + act.map(d => `<div class="row" style="padding:6px 10px;outline:1px solid #22c55e"><div class="em" style="font-size:22px">${d.em}</div><div class="tx"><b>${d.n}</b><small>${d.t} · ${Math.ceil(ckLeft(d.id) / 60)}분 남음</small></div></div>`).join('');
    h += '<h3>요리하기</h3>';
    DISHES.forEach(d => {
      const have = ckMaterials(d).length;
      h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>${d.t} · ${Math.round(d.sec / 60)}분<br>재료: ${RAR[d.min].n} 이상 ${d.cnt}마리 (${Math.min(have, 99)}개 있음)</small></div><button data-ck="${d.id}" class="${ckCan(d) ? '' : 'dis'}">요리</button></div>`;
    });
    return h;
  },
  bind(q) { q('[data-ck]').forEach(b => { b.onclick = () => { ckCook(b.dataset.ck); moreRender(); }; }); }
});

/* =====================================================================
   🧪 미끼 연구소: 가진 미끼를 합쳐서 더 좋은 미끼로 만들어요
   - 합성에는 코인이 조금 들고, 같은 재료를 정해진 개수만큼 내야 해요
   ===================================================================== */
const BL_RECIPES = [
  { from: 0, n: 5, to: 1, k: 1, fee: 20 },
  { from: 1, n: 5, to: 2, k: 1, fee: 40 },
  { from: 2, n: 5, to: 3, k: 1, fee: 80 },
  { from: 3, n: 4, to: 4, k: 1, fee: 150 },
  { from: 4, n: 4, to: 5, k: 1, fee: 300 },
  { from: 5, n: 4, to: 6, k: 1, fee: 600 },
  { from: 6, n: 3, to: 7, k: 1, fee: 1200 },
  { from: 7, n: 3, to: 8, k: 1, fee: 2500 },
  { from: 19, n: 10, to: 0, k: 3, fee: 0 }
];
function blData() { return xs('bl', { made: 0 }); }
function blHave(id) { return S.bi[id] || 0; }
function blCan(r) { return blHave(r.from) >= r.n && S.coins >= r.fee; }
function blCraft(i, times) {
  const r = BL_RECIPES[i];
  if (!r) return 0;
  let done = 0;
  for (let t = 0; t < (times || 1); t++) {
    if (!blCan(r)) break;
    S.bi[r.from] -= r.n;
    S.coins -= r.fee;
    S.bi[r.to] = blHave(r.to) + r.k;
    done++;
  }
  if (done) {
    blData().made += done;
    sfx(880, .1);
    toast('🧪 ' + BAITS[r.to].em + ' ' + BAITS[r.to].n + ' ×' + done * r.k + ' 완성!', 2200);
    saveNow();
  } else toast('재료나 코인이 부족해요');
  return done;
}
function blMaxTimes(r) {
  let n = Math.floor(blHave(r.from) / r.n);
  if (r.fee > 0) n = Math.min(n, Math.floor(S.coins / r.fee));
  return n;
}
MORE.push({
  id: 'bl', em: '🧪', n: '미끼 연구소', d: '미끼를 합쳐 더 좋은 미끼로',
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">지금까지 합성 ${blData().made}번 · 🪙 ${fmt(S.coins)}</p>`;
    BL_RECIPES.forEach((r, i) => {
      const a = BAITS[r.from], b = BAITS[r.to], max = blMaxTimes(r);
      h += `<div class="row"><div class="em">${b.em}</div><div class="tx"><b>${a.em} ${a.n} ×${r.n} → ${b.em} ${b.n} ×${r.k}</b><small>가진 수 ${blHave(r.from)} · 수수료 🪙 ${fmt(r.fee)}${r.to === 0 ? ' · 쓰레기를 재활용해요' : ''}</small></div><button data-bl="${i}:1" class="${blCan(r) ? '' : 'dis'}">1번</button>${max > 1 ? `<button data-bl="${i}:${max}" class="eq">${max}번</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-bl]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.bl.split(':');
        blCraft(+a[0], +a[1]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   ⛵ 원정대: 가진 배를 바다로 보내 두면 시간이 지난 뒤 물고기와 코인을 가져와요
   - 게임을 꺼도 시간은 계속 흘러요 · 더 좋은 배일수록 많이 가져와요
   ===================================================================== */
const EXP_ROUTES = [
  { id: 'coast', n: '연안 돌기', em: '🏖️', sec: 300, zone: 0, n1: 3, lv: 1, c: 400 },
  { id: 'sea', n: '먼바다 항해', em: '🌊', sec: 900, zone: 1, n1: 5, lv: 8, c: 1400 },
  { id: 'deep', n: '심해 탐사', em: '🦑', sec: 1800, zone: 2, n1: 7, lv: 20, c: 4200 },
  { id: 'isle', n: '섬 순례', em: '🏝️', sec: 3000, zone: 1, n1: 9, lv: 30, c: 9000 }
];
function exData() { return xs('ex', { list: [], done: 0, best: 0 }); }
function exSlots() { return Math.min(3, Math.max(1, S.boats.length)); }
function exBoatPower(b) {
  const d = BOATS[b];
  return d ? 1 + Math.log10(Math.max(10, d.p || 10)) * .25 + (d.sp || 20) / 100 : 1;
}
function exBoatList() {
  const used = exData().list.map(e => e.b);
  return S.boats.filter(b => used.indexOf(b) < 0);
}
function exLeft(e) { return Math.max(0, e.sec - (Date.now() - e.t) / 1000); }
function exSend(boat, rid) {
  const d = exData(), r = EXP_ROUTES.find(x => x.id === rid);
  if (!r || S.boats.indexOf(boat) < 0) return false;
  if (S.lv < r.lv) { toast('레벨 ' + r.lv + '부터 갈 수 있어요'); return false; }
  if (d.list.length >= exSlots()) { toast('원정대가 가득 찼어요 (' + exSlots() + '팀)'); return false; }
  if (d.list.some(e => e.b === boat)) { toast('이 배는 이미 나가 있어요'); return false; }
  d.list.push({ b: boat, r: rid, t: Date.now(), sec: Math.round(r.sec * (RBADMIN ? .02 : 1)), seed: Math.floor(Math.random() * 1e9) });
  toast(BOATS[boat].em ? BOATS[boat].em + ' ' + BOATS[boat].n + ' 출항!' : BOATS[boat].n + ' 출항!', 2400);
  sfx(600, .12);
  saveNow();
  return true;
}
function exCollect(i) {
  const d = exData(), e = d.list[i];
  if (!e || exLeft(e) > 0) return false;
  const r = EXP_ROUTES.find(x => x.id === e.r), pw = exBoatPower(e.b), rnd = xRand(e.seed);
  const s = stats();
  let coins = Math.round(r.c * pw * (.8 + rnd() * .5) * (1 + S.lv * .05)), got = 0, lines = [];
  const n = Math.min(xBagFree(), Math.max(1, Math.round(r.n1 * (.7 + rnd() * .6))));
  for (let k = 0; k < n; k++) {
    const f = pickFish(r.zone, 0, s);
    if (!f) continue;
    const roll = rollCatch(f, s, 0);
    _xAddFish(f, roll);
    got++;
    if (f.rar >= 2) lines.push(f.em);
  }
  S.coins += coins;
  S.st.earned += coins;
  gainXp(Math.round(r.sec / 8));
  d.list.splice(i, 1);
  d.done++;
  if (coins > d.best) d.best = coins;
  toast('⛵ 원정 성공! 🪙 ' + fmt(coins) + ' · 물고기 ' + got + '마리' + (lines.length ? ' · 귀한 손님 ' + lines.join('') : ''), 3600);
  sfx(1000, .15);
  saveNow();
  setUi();
  return true;
}
function exReady() { return exData().list.some(e => exLeft(e) <= 0); }
let exRoute = '';
MORE.push({
  id: 'ex', em: '⛵', n: '원정대', d: '배를 보내 보물 가져오기',
  badge: exReady,
  html() {
    const d = exData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">보유한 배 ${S.boats.length}척 · 원정 ${d.list.length}/${exSlots()}팀 · 성공 ${d.done}번 · 최고 🪙 ${fmt(d.best)}</p>`;
    if (!S.boats.length) return h + '<p style="text-align:center;opacity:.85">배가 있어야 원정을 보낼 수 있어요.<br>상점에서 배를 먼저 사요!</p>';
    d.list.forEach((e, i) => {
      const r = EXP_ROUTES.find(x => x.id === e.r), l = exLeft(e);
      h += `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${BOATS[e.b].n} → ${r.n}</b><small>${l > 0 ? Math.ceil(l / 60) + '분 남음' : '<b style="color:#86efac">돌아왔어요!</b>'}</small></div><button data-ec="${i}" class="${l > 0 ? 'dis' : ''}">받기</button></div>`;
    });
    h += '<h3>🗺️ 항로 고르기</h3>';
    EXP_ROUTES.forEach(r => {
      h += `<div class="row" style="${exRoute === r.id ? 'outline:2px solid #38bdf8' : ''}"><div class="em">${r.em}</div><div class="tx"><b>${r.n}</b><small>${Math.round(r.sec / 60)}분 · Lv.${r.lv}+ · 물고기 약 ${r.n1}마리</small></div><button data-er="${r.id}" class="${S.lv >= r.lv ? 'eq' : 'dis'}">${exRoute === r.id ? '선택됨' : '선택'}</button></div>`;
    });
    if (exRoute) {
      const bl = exBoatList();
      h += '<h3>보낼 배</h3>' + (bl.length ? '<div class="pgrid">' + bl.map(b => `<div class="pc" data-eb="${b}"><div class="e">${BOATS[b].em || '🚤'}</div><b>${BOATS[b].n}</b>힘 ${exBoatPower(b).toFixed(2)}</div>`).join('') + '</div>' : '<p style="text-align:center;opacity:.8">보낼 수 있는 배가 없어요</p>');
    }
    return h;
  },
  bind(q) {
    q('[data-ec]').forEach(b => { b.onclick = () => { exCollect(+b.dataset.ec); moreRender(); }; });
    q('[data-er]').forEach(b => { b.onclick = () => { exRoute = exRoute === b.dataset.er ? '' : b.dataset.er; moreRender(); }; });
    q('[data-eb]').forEach(b => { b.onclick = () => { if (exSend(+b.dataset.eb, exRoute)) exRoute = ''; moreRender(); }; });
  }
});

/* =====================================================================
   🧩 낚시 퀴즈: 하루 3문제, 맞히면 코인 · 틀리면 설명을 알려 줘요
   ===================================================================== */
const QZ = [
  { q: '완벽한 포획을 하면 무엇이 늘어날까요?', a: ['추가 코인과 경험치', '낚싯대 길이', '가방 칸', '배 속도'], c: 0, e: '릴 감기를 정확하게 하면 추가 코인과 경험치 보너스를 받아요.' },
  { q: '심해 구역은 섬에서 얼마나 멀리 나가야 할까요?', a: ['아주 멀리', '바로 앞', '부두 위', '섬 안'], c: 0, e: '섬에서 멀어질수록 연안 → 바다 → 심해 구역이에요.' },
  { q: '밤에만 잡히는 물고기가 있을까요?', a: ['있다', '없다', '새벽에만', '비 올 때만'], c: 0, e: '일부 물고기는 밤에만 나타나요. 밤 낚시도 해 보세요.' },
  { q: '날씨에 따라 나타나는 물고기가 있을까요?', a: ['있다', '없다', '겨울에만', '배 위에서만'], c: 0, e: '비 · 안개 · 오로라 같은 날씨가 있어야 만나는 물고기가 있어요.' },
  { q: '변이가 붙으면 물고기 값은?', a: ['대체로 올라간다', '내려간다', '그대로다', '사라진다'], c: 0, e: '변이는 값과 무게를 크게 올려 줘요.' },
  { q: '다이빙으로 얻을 수 있는 것은?', a: ['보물 상자와 코인', '낚싯대', '배', '레벨 초기화'], c: 0, e: '바닷속에서 보물 상자를 찾아 코인을 얻어요.' },
  { q: '글라이더로 할 수 있는 일은?', a: ['다른 섬으로 날아가기', '물고기 팔기', '밤 만들기', '미끼 합성'], c: 0, e: '높은 곳에서 활공해 다른 섬에 착지해요.' },
  { q: '작살은 어떤 때 좋을까요?', a: ['물속 그림자를 노릴 때', '밤에만', '요리할 때', '배를 살 때'], c: 0, e: '물고기 그림자를 보고 작살을 던져 잡아요.' },
  { q: '통발은 무엇을 잡을까요?', a: ['갑각류', '고래', '상어만', '새'], c: 0, e: '바다에 설치해 두면 게 같은 갑각류가 잡혀요.' },
  { q: '낚싯대의 행운 수치가 높으면?', a: ['귀한 물고기가 잘 나온다', '무게가 줄어든다', '밤이 길어진다', '배가 빨라진다'], c: 0, e: '행운은 희귀한 물고기를 만날 확률을 높여 줘요.' },
  { q: '미끼를 합치려면 어디로 가야 할까요?', a: ['더보기 › 미끼 연구소', '순위', '도감', '이동'], c: 0, e: '같은 미끼를 모아 더 좋은 미끼로 합성해요.' },
  { q: '수족관에 넣은 물고기는?', a: ['시간이 지나면 코인이 쌓인다', '사라진다', '커진다', '팔린다'], c: 0, e: '비싼 물고기일수록 분당 코인이 많이 쌓여요.' },
  { q: '요리의 효과는 언제까지 갈까요?', a: ['정해진 시간 동안', '영원히', '한 번만', '밤까지'], c: 0, e: '요리마다 몇 분 동안 낚시 능력이 올라가요.' },
  { q: '낚시 대회 점수는 어떻게 정해질까요?', a: ['잡은 물고기 값의 합', '낚싯대 이름', '레벨', '배 수'], c: 0, e: '하루 동안 잡은 물고기의 값을 모두 더해요.' },
  { q: '재능 점수는 어떻게 얻을까요?', a: ['레벨업과 업적', '미끼 합성', '요리', '대회'], c: 0, e: '레벨을 올리고 업적을 달성하면 재능 점수가 늘어나요.' },
  { q: '주간 도전은 언제 바뀔까요?', a: ['월요일', '매일', '한 달마다', '바뀌지 않는다'], c: 0, e: '월요일마다 새 목표가 나와요.' },
  { q: '원정대를 보내려면 무엇이 필요할까요?', a: ['배', '작살', '글라이더', '통발'], c: 0, e: '배를 보유하고 있어야 먼바다로 보낼 수 있어요.' },
  { q: '납품 의뢰에서 물고기는 어떤 순서로 사용될까요?', a: ['값이 낮은 것부터', '값이 높은 것부터', '무작위', '가장 큰 것부터'], c: 0, e: '비싼 물고기를 아끼도록 값이 낮은 것부터 사용해요.' },
  { q: '가방이 가득 차면?', a: ['더 담을 수 없다', '물고기가 사라진다', '레벨이 오른다', '배가 열린다'], c: 0, e: '물고기를 팔거나 수족관에 넣어 자리를 만들어요.' },
  { q: '보스는 어떻게 만날까요?', a: ['바다 위에 나타났을 때 낚는다', '상점에서 산다', '요리한다', '대회에서 이긴다'], c: 0, e: '가끔 바다에 나타나는 보스를 낚으면 큰 보상을 받아요.' },
  { q: '낚시 중 무게 한계를 넘는 대어를 만나면?', a: ['낚싯대가 부담을 받아요', '레벨이 내려가요', '배가 사라져요', '아무 일도 없다'], c: 0, e: '낚싯대가 감당할 수 있는 무게가 정해져 있어요.' },
  { q: '낮과 밤을 바꿀 수 있는 것은?', a: ['토템', '요리', '업적', '수족관'], c: 0, e: '선다이알 같은 토템으로 시간을 바꿀 수 있어요.' },
  { q: '추운 섬에서 도움이 되는 것은?', a: ['겨울 망토', '작살', '통발', '요리'], c: 0, e: '겨울 망토를 입으면 추위를 거의 안 타요.' },
  { q: '레벨이 오르면 코인 보상은?', a: ['더 많아진다', '줄어든다', '그대로다', '없다'], c: 0, e: '더보기 보상은 레벨이 높을수록 코인이 늘어나요.' },
  { q: '낚시꾼에게 가장 필요한 마음가짐은?', a: ['끈기', '서두름', '포기', '욕심'], c: 0, e: '입질이 올 때까지 기다리는 끈기가 필요해요.' }
];
function qzData() { return xs('qz', { d: '', ids: [], done: [], right: 0, total: 0, streak: 0, best: 0, all: 0 }); }
function qzToday() {
  const d = qzData(), day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'qz')), pool = QZ.map((x, i) => i), ids = [];
    while (ids.length < 3) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    d.d = day;
    d.ids = ids;
    d.done = [0, 0, 0];
    d.all = 0;
  }
  return d;
}
const QZ_RW = { c: 300, x: 40 };
function qzAnswer(i, a) {
  const d = qzToday();
  if (d.done[i]) return null;
  const q = QZ[d.ids[i]], ok = a === q.c;
  d.done[i] = ok ? 1 : 2;
  d.total++;
  if (ok) {
    d.right++;
    d.streak++;
    if (d.streak > d.best) d.best = d.streak;
    toast('🧩 정답! ' + xGive(QZ_RW), 2600);
  } else {
    d.streak = 0;
    sfx(200, .2);
    saveNow();
  }
  return { ok, e: q.e };
}
const QZ_ALL = { c: 1500, x: 120, it: { crate1: 1 } };
function qzAllReady() { const d = qzToday(); return d.done.every(x => x === 1) && !d.all; }
function qzAllClaim() { if (!qzAllReady()) return false; qzToday().all = 1; toast('🧩 세 문제 모두 정답! ' + xGive(QZ_ALL), 3200); return true; }
function qzPending() { return qzToday().done.some(x => x === 0) || qzAllReady(); }
let qzMsg = '';
MORE.push({
  id: 'qz', em: '🧩', n: '낚시 퀴즈', d: '하루 3문제',
  badge: qzPending,
  html() {
    const d = qzToday();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">누적 정답 ${d.right}/${d.total} · 연속 정답 ${d.streak} (최고 ${d.best})</p>`;
    if (qzMsg) h += `<p style="background:#0b1226;border-radius:12px;padding:8px;font-size:13px">${qzMsg}</p>`;
    d.ids.forEach((id, i) => {
      const q = QZ[id], st = d.done[i];
      h += `<div class="row" style="flex-direction:column;align-items:stretch"><b>${i + 1}. ${q.q} ${st === 1 ? '✅' : st === 2 ? '❌' : ''}</b>`;
      h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">' + q.a.map((t, k) => `<button class="${st ? (k === q.c ? '' : 'dis') : 'eq'}" data-qa="${i}:${k}" style="${st && k === q.c ? 'outline:2px solid #86efac' : ''}">${t}</button>`).join('') + '</div></div>';
    });
    h += `<button class="btn ${qzAllReady() ? 'p' : ''}" data-qall="1">${d.all ? '✅ 모두 정답 보너스 받음' : '🎁 세 문제 모두 정답 · ' + xRw(QZ_ALL)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-qa]').forEach(b => {
      b.onclick = () => {
        const [i, k] = b.dataset.qa.split(':').map(Number), r = qzAnswer(i, k);
        if (r) qzMsg = (r.ok ? '⭕ ' : '❌ ') + r.e;
        moreRender();
      };
    });
    q('[data-qall]').forEach(b => { b.onclick = () => { qzAllClaim(); moreRender(); }; });
  }
});

/* =====================================================================
   🗓️ 출석 달력: 이번 달에 접속한 날마다 도장을 찍고, 3 · 7 · 14 · 21 · 28일에 보상
   ===================================================================== */
const CAL_MILES = [
  { n: 3, r: { c: 800, bi: { 4: 3 } } },
  { n: 7, r: { c: 2500, x: 150, it: { crate1: 2 } } },
  { n: 14, r: { c: 7000, x: 350, it: { crate2: 2 } } },
  { n: 21, r: { c: 15000, x: 600, it: { chest: 1 } } },
  { n: 28, r: { c: 40000, x: 1200, it: { chest: 2 }, rel: 1 } }
];
function calMonthKey() { return xDay().slice(0, 7); }
function calData() {
  const d = xs('cal', { m: '', days: [], claim: {} });
  if (d.m !== calMonthKey()) {
    d.m = calMonthKey();
    d.days = [];
    d.claim = {};
  }
  return d;
}
function calStamp() {
  const d = calData(), today = +xDay().slice(8, 10);
  if (d.days.indexOf(today) >= 0) return false;
  d.days.push(today);
  d.days.sort((a, b) => a - b);
  saveNow();
  return true;
}
function calDaysInMonth() {
  const y = +calMonthKey().slice(0, 4), m = +calMonthKey().slice(5, 7);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function calFirstDow() {
  const y = +calMonthKey().slice(0, 4), m = +calMonthKey().slice(5, 7);
  return new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
}
function calReady(i) { return calData().days.length >= CAL_MILES[i].n && !calData().claim[i]; }
function calAnyReady() { return CAL_MILES.some((m, i) => calReady(i)); }
function calClaim(i) {
  if (!calReady(i)) return false;
  calData().claim[i] = 1;
  toast('🗓️ 출석 ' + CAL_MILES[i].n + '일 보상! ' + xGive(CAL_MILES[i].r), 3200);
  return true;
}
XH.tick.push(() => { calStamp(); });
MORE.push({
  id: 'cal', em: '🗓️', n: '출석 달력', d: '이번 달 도장 모으기',
  badge: calAnyReady,
  html() {
    const d = calData(), n = calDaysInMonth(), first = calFirstDow(), today = +xDay().slice(8, 10);
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">${calMonthKey()} · 도장 ${d.days.length}개</p>`;
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px">';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(w => { h += `<b style="opacity:.7">${w}</b>`; });
    for (let i = 0; i < first; i++) h += '<span></span>';
    for (let day = 1; day <= n; day++) {
      const on = d.days.indexOf(day) >= 0;
      h += `<span style="padding:6px 0;border-radius:8px;background:${on ? '#0369a1' : '#0b1226'};${day === today ? 'outline:2px solid #fde047;' : ''}opacity:${day > today ? .45 : 1}">${on ? '🎣' : day}</span>`;
    }
    h += '</div><h3>도장 보상</h3>';
    CAL_MILES.forEach((m, i) => {
      h += `<div class="row"><div class="tx"><b>도장 ${m.n}개</b><small>${xRw(m.r)}</small></div>`;
      h += d.claim[i] ? '<button class="dis">받음</button>' : `<button data-cc="${i}" class="${calReady(i) ? '' : 'dis'}">${Math.min(m.n, d.days.length)}/${m.n}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) { q('[data-cc]').forEach(b => { b.onclick = () => { calClaim(+b.dataset.cc); moreRender(); }; }); }
});

/* =====================================================================
   🏷️ 오늘의 특가: 날짜마다 바뀌는 5가지 상품 · 하루에 한 번씩만 살 수 있어요
   ===================================================================== */
const DEAL_POOL = [
  { id: 'bait5', em: '🦐', n: '새우 미끼 ×15', price: 1800, bi: { 4: 15 }, t: '평소보다 20% 싸요' },
  { id: 'bait6', em: '🦑', n: '오징어 미끼 ×10', price: 3000, bi: { 6: 10 }, t: '평소보다 25% 싸요' },
  { id: 'bait8', em: '🐠', n: '물고기 머리 ×6', price: 6000, bi: { 8: 6 }, t: '귀한 미끼 특가' },
  { id: 'bait7', em: '🍥', n: '슈퍼 플레이크 ×8', price: 4500, bi: { 7: 8 }, t: '행운이 오르는 미끼' },
  { id: 'crate1', em: '📦', n: '미끼 상자 ×3', price: 700, it: { crate1: 3 }, t: '기본 미끼가 가득' },
  { id: 'crate2', em: '🎁', n: '고급 미끼 상자 ×2', price: 2800, it: { crate2: 2 }, t: '좋은 미끼와 코인' },
  { id: 'cage', em: '🪤', n: '게 통발 ×3', price: 750, it: { cage: 3 }, t: '갑각류 사냥용' },
  { id: 'mix', em: '🎒', n: '낚시 세트', price: 2000, bi: { 3: 10, 4: 10 }, it: { crate1: 1 }, t: '해초 · 새우 · 상자' },
  { id: 'xp', em: '⭐', n: '경험치 주머니', price: 1800, xp: 400, t: '경험치 +400' },
  { id: 'big', em: '🧰', n: '보물 상자 ×1', price: 9000, it: { chest: 1 }, t: '열어 보면 뭐가 나올까요' }
];
function dealData() {
  const d = xs('deal', { d: '', ids: [], bought: {}, spent: 0 });
  const day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'deal')), pool = DEAL_POOL.slice(), ids = [];
    while (ids.length < 5) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
    d.d = day;
    d.ids = ids;
    d.bought = {};
  }
  return d;
}
function dealDef(id) { return DEAL_POOL.find(x => x.id === id); }
function dealPrice(def) { return Math.round(def.price * (1 + Math.min(40, S.lv) * .05)); }
function dealBuy(id) {
  const d = dealData(), def = dealDef(id);
  if (!def || d.ids.indexOf(id) < 0) return false;
  if (d.bought[id]) { toast('오늘은 이미 샀어요'); return false; }
  const p = dealPrice(def);
  if (S.coins < p) { toast('🪙 코인이 부족해요'); return false; }
  S.coins -= p;
  d.bought[id] = 1;
  d.spent += p;
  if (def.bi) for (const k in def.bi) S.bi[k] = (S.bi[k] || 0) + def.bi[k];
  if (def.it) for (const k in def.it) S.items[k] = (S.items[k] || 0) + def.it[k];
  if (def.xp) gainXp(def.xp);
  sfx(1000, .1);
  toast('🏷️ ' + def.n + ' 구매!', 2000);
  saveNow();
  setUi();
  return true;
}
function dealLeft() { const d = dealData(); return d.ids.filter(id => !d.bought[id]).length; }
MORE.push({
  id: 'deal', em: '🏷️', n: '오늘의 특가', d: '날마다 바뀌는 5가지',
  html() {
    const d = dealData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">남은 특가 ${dealLeft()}개 · 🪙 ${fmt(S.coins)}</p>`;
    d.ids.forEach(id => {
      const def = dealDef(id), got = d.bought[id], p = dealPrice(def);
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${def.em}</div><div class="tx"><b>${def.n}</b><small>${def.t}</small></div>`;
      h += got ? '<button class="dis">품절</button>' : `<button data-db="${id}" class="${S.coins >= p ? '' : 'dis'}">🪙 ${fmt(p)}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) { q('[data-db]').forEach(b => { b.onclick = () => { dealBuy(b.dataset.db); moreRender(); }; }); }
});

/* =====================================================================
   🎪 주간 이벤트: 주마다 바뀌는 특별 혜택 (행운 · 경험치 · 값 · 입질 · 무게)
   ===================================================================== */
const EVENTS = [
  { id: 'coin', em: '💰', n: '시세 폭등 주간', d: '새로 잡는 물고기 값 +20%', m: { v: .2 } },
  { id: 'study', em: '📚', n: '낚시 학교 주간', d: '경험치 +30%', m: { x: .3 } },
  { id: 'lucky', em: '🍀', n: '행운의 파도', d: '행운 +0.4', m: { L: .4 } },
  { id: 'bite', em: '🪝', n: '입질 풍년', d: '입질까지 걸리는 시간 -15%', m: { u: .15 } },
  { id: 'big', em: '⚖️', n: '대어 주간', d: '물고기 무게 +15%', m: { w: .15 } },
  { id: 'party', em: '🎉', n: '낚시 축제', d: '값 +10% · 경험치 +10% · 행운 +0.2', m: { v: .1, x: .1, L: .2 } },
  { id: 'calm', em: '🌙', n: '고요한 바다', d: '원정 · 수족관 수입 +25%', m: { e: .25 } }
];
function evOfWeek(w) {
  const rnd = xRand(xHash('ev' + w));
  return EVENTS[Math.floor(rnd() * EVENTS.length)];
}
function evNow() { return evOfWeek(xWeek()); }
function evM(key) { return evNow().m[key] || 0; }
const _evStats = stats;
stats = function () {
  const s = _evStats();
  s.L += evM('L');
  s.xp *= 1 + evM('x');
  s.lure *= 1 - evM('u');
  s.wt *= 1 + evM('w');
  s.val *= 1 + evM('v');
  return s;
};
const _evExCollect = exCollect;
exCollect = function (i) {
  const e = exData().list[i], c0 = S.coins;
  const ok = _evExCollect(i);
  if (ok && evM('e') > 0) {
    const gain = Math.round((S.coins - c0) * evM('e'));
    if (gain > 0) { S.coins += gain; S.st.earned += gain; toast('🌙 이벤트 보너스 +🪙 ' + fmt(gain), 2200); }
  }
  return ok;
};
const _evAqCollect = aqCollect;
aqCollect = function () {
  const v = _evAqCollect();
  if (v > 0 && evM('e') > 0) {
    const gain = Math.round(v * evM('e'));
    S.coins += gain;
    S.st.earned += gain;
  }
  return v;
};
let evToldWeek = 0;
XH.tick.push(() => {
  const w = xWeek();
  if (evToldWeek !== w && !anyPanel()) {
    evToldWeek = w;
    const e = evNow();
    setTimeout(() => toast(e.em + ' 이번 주 이벤트: ' + e.n + ' · ' + e.d, 4200), 3000);
  }
});
MORE.push({
  id: 'event', em: '🎪', n: '주간 이벤트', d: '이번 주 특별 혜택',
  html() {
    const w = xWeek(), e = evNow();
    let h = `<div class="row" style="outline:2px solid #fde047"><div class="em">${e.em}</div><div class="tx"><b>${e.n}</b><small>${e.d} · ${xWeekDaysLeft()}일 남음</small></div></div><h3>앞으로의 이벤트</h3>`;
    for (let i = 1; i <= 4; i++) {
      const n = evOfWeek(w + i);
      h += `<div class="row" style="padding:6px 10px;opacity:.85"><div class="em" style="font-size:22px">${n.em}</div><div class="tx"><b>${i}주 뒤: ${n.n}</b><small>${n.d}</small></div></div>`;
    }
    return h;
  }
});

/* =====================================================================
   🐷 저금통 + 🎡 행운의 룰렛
   - 저금통: 맡긴 코인에 하루 1% 이자 (이자는 저금액의 10%까지만 쌓여요)
   - 룰렛: 하루에 한 번 무료, 추가는 코인으로
   ===================================================================== */
function pgData() { return xs('pg', { amt: 0, last: '', earned: 0 }); }
function pgDays(last) {
  if (!last) return 0;
  const a = Date.parse(last + 'T00:00:00Z'), b = Date.parse(xDay() + 'T00:00:00Z');
  return Math.max(0, Math.round((b - a) / 864e5));
}
function pgCap() { return Math.round(pgData().amt * .1); }
function pgInterest() {
  const d = pgData();
  if (!d.amt || !d.last) return 0;
  return Math.min(pgCap(), Math.floor(d.amt * .01 * Math.min(30, pgDays(d.last))));
}
function pgCollect(silent) {
  const d = pgData(), i = pgInterest();
  if (i > 0) {
    S.coins += i;
    S.st.earned += i;
    d.earned += i;
    if (!silent) toast('🐷 이자 🪙 ' + fmt(i), 2400);
  }
  if (d.amt) d.last = xDay();
  saveNow();
  return i;
}
function pgDeposit(n) {
  const d = pgData();
  n = Math.min(Math.floor(n), Math.floor(S.coins));
  if (n <= 0) { toast('맡길 코인이 없어요'); return false; }
  pgCollect(true);
  S.coins -= n;
  d.amt += n;
  if (!d.last) d.last = xDay();
  sfx(900, .1);
  saveNow();
  return true;
}
function pgWithdraw(n) {
  const d = pgData();
  pgCollect(true);
  n = Math.min(Math.floor(n), d.amt);
  if (n <= 0) return false;
  d.amt -= n;
  S.coins += n;
  if (!d.amt) d.last = '';
  sfx(700, .1);
  saveNow();
  return true;
}
const WHEEL = [
  { n: '🪙 코인 500', w: 24, r: { c: 500 } },
  { n: '🪙 코인 1,500', w: 16, r: { c: 1500 } },
  { n: '🪱 벌레 20', w: 14, r: { bi: { 0: 20 } } },
  { n: '🦐 새우 8', w: 12, r: { bi: { 4: 8 } } },
  { n: '📦 미끼 상자 1', w: 10, r: { it: { crate1: 1 } } },
  { n: '⭐ 경험치 200', w: 8, r: { x: 200 } },
  { n: '🎁 고급 미끼 상자 1', w: 6, r: { it: { crate2: 1 } } },
  { n: '🪙 코인 8,000', w: 4, r: { c: 8000 } },
  { n: '🦑 오징어 6', w: 3, r: { bi: { 6: 6 } } },
  { n: '🧰 보물 상자 1', w: 2, r: { it: { chest: 1 } } },
  { n: '🔮 인챈트 유물 1', w: .6, r: { rel: 1 } }
];
function whData() {
  const d = xs('wh', { d: '', free: 0, n: 0, last: '' });
  if (d.d !== xDay()) { d.d = xDay(); d.free = 0; }
  return d;
}
function whCost() { return Math.round(500 * (1 + Math.min(40, S.lv) * .08)); }
function whRoll() {
  const sum = WHEEL.reduce((a, b) => a + b.w, 0);
  let x = Math.random() * sum;
  for (let i = 0; i < WHEEL.length; i++) {
    x -= WHEEL[i].w;
    if (x <= 0) return WHEEL[i];
  }
  return WHEEL[0];
}
function whSpin() {
  const d = whData();
  if (d.free) {
    const c = whCost();
    if (S.coins < c) { toast('🪙 ' + fmt(c) + ' 코인이 필요해요'); return null; }
    S.coins -= c;
  } else d.free = 1;
  const p = whRoll();
  d.n++;
  d.last = p.n;
  toast('🎡 ' + p.n + '! ' + xGive(p.r), 3000);
  return p;
}
MORE.push({
  id: 'pig', em: '🐷', n: '저금통 · 룰렛', d: '이자 받기 · 하루 한 번 룰렛',
  badge: () => !whData().free,
  html() {
    const d = pgData(), w = whData(), i = pgInterest();
    let h = `<h3>🐷 저금통</h3><div class="row"><div class="tx"><b>맡긴 코인 🪙 ${fmt(d.amt)}</b><small>받을 이자 🪙 ${fmt(i)} (하루 1% · 최대 ${fmt(pgCap())}) · 지금까지 이자 ${fmt(d.earned)}</small></div><button data-pc="1" class="${i > 0 ? '' : 'dis'}">이자 받기</button></div>`;
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="btn" data-pd="1000" style="margin:0;font-size:13px">＋ 1,000 맡기기</button><button class="btn" data-pd="100000" style="margin:0;font-size:13px">＋ 100,000 맡기기</button><button class="btn" data-pw="1000" style="margin:0;font-size:13px">－ 1,000 찾기</button><button class="btn" data-pw="999999999999" style="margin:0;font-size:13px">－ 전부 찾기</button></div>';
    h += `<h3>🎡 행운의 룰렛</h3><div class="row"><div class="tx"><b>${w.free ? '오늘 무료는 사용함' : '오늘 무료 1번!'}</b><small>${w.last ? '마지막 결과: ' + w.last : '당첨 후보: 코인 · 미끼 · 상자 · 유물 …'}<br>추가 돌리기 🪙 ${fmt(whCost())}</small></div><button data-ws="1">돌리기</button></div>`;
    return h;
  },
  bind(q) {
    q('[data-pc]').forEach(b => { b.onclick = () => { pgCollect(); moreRender(); }; });
    q('[data-pd]').forEach(b => { b.onclick = () => { pgDeposit(+b.dataset.pd); moreRender(); }; });
    q('[data-pw]').forEach(b => { b.onclick = () => { pgWithdraw(+b.dataset.pw); moreRender(); }; });
    q('[data-ws]').forEach(b => { b.onclick = () => { whSpin(); moreRender(); }; });
  }
});

/* =====================================================================
   🃏 물고기 짝 맞추기: 카드 8쌍을 뒤집어서 짝을 찾아요 (적게 뒤집을수록 큰 보상)
   - 하루 3번까지 보상을 받을 수 있고, 연습은 얼마든지 가능해요
   ===================================================================== */
const MM_PAIRS = 8;
function mmData() {
  const d = xs('mm', { d: '', plays: 0, best: 0, wins: 0 });
  if (d.d !== xDay()) { d.d = xDay(); d.plays = 0; }
  return d;
}
let mm = null;
function mmStart() {
  const pool = [];
  FISH.forEach(f => { if (!f.boss && pool.indexOf(f.em) < 0) pool.push(f.em); });
  const picks = [];
  while (picks.length < MM_PAIRS) picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  const cards = picks.concat(picks).map((e, i) => ({ e, open: 0, done: 0, id: i }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)), t = cards[i];
    cards[i] = cards[j];
    cards[j] = t;
  }
  mm = { cards, first: -1, lock: 0, moves: 0, found: 0 };
}
function mmRewardFor(moves) {
  if (moves <= 12) return { c: 1200, x: 80, it: { crate1: 1 } };
  if (moves <= 16) return { c: 700, x: 60 };
  if (moves <= 22) return { c: 400, x: 40 };
  return { c: 200, x: 20 };
}
function mmFlip(i) {
  if (!mm || mm.lock) return false;
  const c = mm.cards[i];
  if (!c || c.open || c.done) return false;
  c.open = 1;
  if (mm.first < 0) { mm.first = i; return true; }
  mm.moves++;
  const a = mm.cards[mm.first];
  if (a.e === c.e) {
    a.done = c.done = 1;
    a.open = c.open = 0;
    mm.found++;
    mm.first = -1;
    sfx(1100, .08);
    if (mm.found === MM_PAIRS) mmWin();
  } else {
    mm.lock = 1;
    const f = mm.first;
    mm.first = -1;
    setTimeout(() => {
      if (!mm) return;
      mm.cards[f].open = 0;
      c.open = 0;
      mm.lock = 0;
      moreRender();
    }, 700);
  }
  return true;
}
function mmWin() {
  const d = mmData();
  d.wins++;
  if (!d.best || mm.moves < d.best) d.best = mm.moves;
  if (d.plays < 3) {
    d.plays++;
    toast('🃏 성공! ' + mm.moves + '번 만에! ' + xGive(mmRewardFor(mm.moves)), 3200);
  } else {
    toast('🃏 성공! 오늘 보상은 다 받았어요 (연습)', 2600);
    saveNow();
  }
}
MORE.push({
  id: 'mm', em: '🃏', n: '짝 맞추기', d: '기억력 놀이 · 하루 보상 3번',
  badge: () => mmData().plays < 3,
  html() {
    const d = mmData();
    if (!mm) mmStart();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">뒤집기 ${mm.moves}번 · 맞춘 짝 ${mm.found}/${MM_PAIRS} · 오늘 보상 ${d.plays}/3 · 최고 ${d.best ? d.best + '번' : '-'}</p>`;
    h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
    mm.cards.forEach((c, i) => {
      const show = c.open || c.done;
      h += `<button data-mf="${i}" style="aspect-ratio:1;border:0;border-radius:12px;font-size:30px;background:${c.done ? '#14532d' : show ? '#0c4a6e' : '#1e2b4d'};color:#fff;cursor:pointer">${show ? c.e : '❓'}</button>`;
    });
    h += `</div><button class="btn ${mm.found === MM_PAIRS ? 'p' : ''}" data-mn="1">🔄 새 판 시작</button>`;
    return h;
  },
  bind(q) {
    q('[data-mf]').forEach(b => { b.onclick = () => { mmFlip(+b.dataset.mf); moreRender(); }; });
    q('[data-mn]').forEach(b => { b.onclick = () => { mmStart(); moreRender(); }; });
  }
});

/* =====================================================================
   📘 물고기 백과: 모든 물고기의 구역 · 무게 · 값 · 나타나는 조건 · 좋아하는 미끼
   ===================================================================== */
let wkFilter = -1, wkZone = -1, wkOpen = -1, wkSearch = '';
function wikiCond(f) {
  const out = [];
  if (f.night) out.push('🌙 밤에만');
  if (f.wx) out.push('☁️ 날씨: ' + f.wx);
  if (f.reg >= 0) out.push(ISLE[f.reg] + ' ' + ISLN[f.reg]);
  if (f.cr) out.push('🪤 통발/특수');
  if (f.boss) out.push('🐙 보스');
  return out.length ? out.join(' · ') : '언제든지';
}
function wikiBaits(f) {
  return (f.pb || []).slice(0, 4).map(i => BAITS[i] ? BAITS[i].em + BAITS[i].n : '').filter(Boolean).join(', ') || '-';
}
function wikiList() {
  return FISH.filter(f => (wkFilter < 0 || f.rar === wkFilter) && (wkZone < 0 || f.zone === wkZone) && (!wkSearch || f.name.indexOf(wkSearch) >= 0));
}
function wikiBest(f) {
  const d = S.dex[f.id];
  return d ? '내 최고 ' + fmtKg(d.best) + ' · ' + d.n + '마리' : '아직 못 잡았어요';
}
MORE.push({
  id: 'wiki', em: '📘', n: '물고기 백과', d: '모든 물고기의 정보',
  html() {
    let h = '<div class="tabs"><button data-wf="-1" class="' + (wkFilter === -1 ? 'on' : '') + '">전체</button>' + RAR.map((r, i) => `<button data-wf="${i}" class="${wkFilter === i ? 'on' : ''}">${r.n}</button>`).join('') + '</div>';
    h += '<div class="tabs"><button data-wz="-1" class="' + (wkZone === -1 ? 'on' : '') + '">모든 구역</button>' + ZONES.map((z, i) => `<button data-wz="${i}" class="${wkZone === i ? 'on' : ''}">${z}</button>`).join('') + '</div>';
    h += `<input id="wkIn" placeholder="이름 검색" value="${esc(wkSearch)}" style="width:100%;margin-bottom:8px;padding:9px;border-radius:10px;border:2px solid #ffffff22;background:#050812;color:#fff;font-size:14px">`;
    const list = wikiList();
    h += `<p style="text-align:center;font-size:12px;opacity:.75">${list.length}종</p><div class="pgrid">` + list.slice(0, 36).map(f => {
      const got = !!S.dex[f.id];
      return `<div class="pc ${wkOpen === f.id ? 'on' : ''}" data-wo="${f.id}" style="${got ? '' : 'opacity:.7'}"><div class="e">${got ? f.em : '❔'}</div><b style="color:${RAR[f.rar].c}">${got ? f.name : '???'}</b>${RAR[f.rar].n}</div>`;
    }).join('') + '</div>';
    if (wkOpen >= 0 && FISH[wkOpen]) {
      const f = FISH[wkOpen], got = !!S.dex[f.id];
      h += `<div class="row" style="flex-direction:column;align-items:stretch;margin-top:10px"><div style="text-align:center;font-size:44px">${got ? f.em : '❔'}</div><b style="text-align:center;font-size:16px;color:${RAR[f.rar].c}">${got ? f.name : '아직 만나지 못했어요'} · ${RAR[f.rar].n}</b>`;
      h += `<small>📍 ${ZONES[f.zone]} · ${wikiCond(f)}</small><small>⚖️ 무게 ${fmtKg(f.wmin)} ~ ${fmtKg(f.wmax)} · 🪙 기본 ${fmt(f.base)}</small>`;
      h += `<small>🎯 난이도 ${Math.round(f.diff * 100)} · 좋아하는 미끼: ${wikiBaits(f)}</small><small>📖 ${wikiBest(f)}</small></div>`;
    }
    return h;
  },
  bind(q) {
    q('[data-wf]').forEach(b => { b.onclick = () => { wkFilter = +b.dataset.wf; moreRender(); }; });
    q('[data-wz]').forEach(b => { b.onclick = () => { wkZone = +b.dataset.wz; moreRender(); }; });
    q('[data-wo]').forEach(b => { b.onclick = () => { wkOpen = wkOpen === +b.dataset.wo ? -1 : +b.dataset.wo; moreRender(); }; });
    q('#wkIn').forEach(i => { i.onchange = () => { wkSearch = i.value.trim(); moreRender(); }; });
  }
});

/* =====================================================================
   📓 낚시 일기 + 📊 내 기록: 있었던 일을 자동으로 적고, 통계를 보여 줘요
   ===================================================================== */
function jnData() { return xs('jn', { l: [], best: {} }); }
function jnAdd(em, text) {
  const d = jnData();
  d.l.push({ t: Date.now(), em, s: text });
  if (d.l.length > 60) d.l.shift();
}
function jnTime(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return '방금';
  if (m < 60) return m + '분 전';
  if (m < 1440) return Math.floor(m / 60) + '시간 전';
  return Math.floor(m / 1440) + '일 전';
}
XH.catch.push((it, f) => {
  const d = jnData();
  if (f.rar >= 3) jnAdd(f.em, (it.m >= 0 ? MUT[it.m].n + ' ' : '') + f.name + ' (' + RAR[f.rar].n + ') ' + fmtKg(it.w));
  else if (S.dex[f.id] && S.dex[f.id].n === 1) jnAdd('🆕', f.name + ' 도감 등록!');
  if (it.v > (d.best.v || 0)) d.best = { v: it.v, n: f.name, w: it.w, day: xDay() };
});
XH.lvl.push(lv => jnAdd('⬆️', '레벨 ' + lv + ' 달성'));
XH.isl.push(i => jnAdd(ISLE[i] || '🏝️', (ISLN[i] || '바다') + ' 도착'));
function jnStats() {
  const st = S.st;
  return [
    ['🎣', '잡은 물고기', st.caught],
    ['💎', '희귀 이상', st.rare],
    ['⚖️', '가장 큰 물고기(kg)', Math.round(st.big * 10) / 10],
    ['🪙', '지금까지 번 코인', st.earned],
    ['🎯', '완벽한 포획', S.cnt.perfect],
    ['🤿', '다이빙', S.cnt.dives],
    ['🪂', '활공 착지', S.cnt.glides],
    ['🔱', '작살로 잡은 수', S.cnt.spear],
    ['🔥', '신화 이상', S.cnt.myth],
    ['🐙', '보스 처치', S.cnt.boss],
    ['📅', '일일 미션', S.cnt.daily],
    ['📖', '도감 등록', dxCount() + '/' + DX_FISH.length],
    ['🏆', '받은 업적', achCount() + '/' + FI_ACH.length],
    ['🐠', '수족관 누적 수입', aqData().total],
    ['⛵', '원정 성공', exData().done],
    ['📮', '납품 완료', odData().done],
    ['🍳', '요리한 횟수', ckData().made],
    ['🧪', '미끼 합성', blData().made]
  ];
}
let jnTab = 'stat';
MORE.push({
  id: 'jn', em: '📓', n: '낚시 일기 · 내 기록', d: '통계 · 최근 있었던 일',
  html() {
    let h = '<div class="tabs"><button data-jt="stat" class="' + (jnTab === 'stat' ? 'on' : '') + '">📊 내 기록</button><button data-jt="log" class="' + (jnTab === 'log' ? 'on' : '') + '">📓 일기</button></div>';
    if (jnTab === 'stat') {
      const b = jnData().best;
      h += `<p style="text-align:center;font-size:14px"><b>Lv.${S.lv}</b>${b.v ? ' · 최고가 ' + esc(b.n) + ' 🪙 ' + fmt(b.v) : ''}</p>`;
      jnStats().forEach(r => {
        h += `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${r[0]}</div><div class="tx"><b>${r[1]}</b></div><b>${typeof r[2] === 'number' ? fmt(r[2]) : r[2]}</b></div>`;
      });
    } else {
      const l = jnData().l.slice().reverse();
      h += l.length ? l.slice(0, 30).map(x => `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${x.em}</div><div class="tx"><b>${esc(x.s)}</b><small>${jnTime(x.t)}</small></div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 적힌 일이 없어요. 낚시를 시작해요!</p>';
    }
    return h;
  },
  bind(q) { q('[data-jt]').forEach(b => { b.onclick = () => { jnTab = b.dataset.jt; moreRender(); }; }); }
});

/* =====================================================================
   🛂 섬 여권: 여덟 개 섬을 방문하면 도장이 찍히고, 섬마다 보상이 있어요
   - 이미 방문한 섬은 기존 기록(S.cnt.vis)에서 이어받아요
   ===================================================================== */
const PS_RW = [
  { c: 500 },
  { c: 2000, x: 150, it: { crate1: 1 } },
  { c: 3000, x: 200, it: { crate1: 2 } },
  { c: 5000, x: 300, it: { crate2: 1 } },
  { c: 8000, x: 400, it: { crate2: 1 } },
  { c: 12000, x: 600, it: { crate2: 2 } },
  { c: 18000, x: 800, it: { chest: 1 } },
  { c: 30000, x: 1200, it: { chest: 1 }, rel: 1 }
];
const PS_ALL = { c: 80000, x: 3000, it: { chest: 3 }, rel: 2 };
function psData() { return xs('ps', { claim: {}, all: 0, first: {} }); }
function psVisited(i) { return !!(S.cnt.vis && S.cnt.vis[i]); }
function psCount() { let n = 0; for (let i = 0; i < ISLN.length; i++) if (psVisited(i)) n++; return n; }
function psReady(i) { return psVisited(i) && !psData().claim[i]; }
function psAnyReady() { return ISLN.some((x, i) => psReady(i)) || psAllReady(); }
function psAllReady() { return psCount() >= ISLN.length && !psData().all; }
function psClaim(i) {
  if (!psReady(i)) return false;
  psData().claim[i] = 1;
  toast(ISLE[i] + ' ' + ISLN[i] + ' 도장! ' + xGive(PS_RW[i] || { c: 1000 }), 3200);
  return true;
}
function psClaimAll() {
  if (!psAllReady()) return false;
  psData().all = 1;
  banner('🛂 여권 완성!');
  toast('🛂 모든 섬 정복! ' + xGive(PS_ALL), 3600);
  award(10);
  return true;
}
XH.isl.push(i => {
  const d = psData();
  if (!psVisited(i)) return;
  if (!d.first[i]) {
    d.first[i] = Date.now();
    toast('🛂 ' + ISLE[i] + ' ' + ISLN[i] + ' 도장이 찍혔어요! 더보기 › 섬 여권에서 보상을 받아요', 3400);
  }
});
MORE.push({
  id: 'ps', em: '🛂', n: '섬 여권', d: '섬을 방문해 도장 모으기',
  badge: psAnyReady,
  html() {
    const d = psData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">방문한 섬 ${psCount()}/${ISLN.length}</p>`;
    ISLN.forEach((n, i) => {
      const v = psVisited(i);
      h += `<div class="row" style="opacity:${v ? 1 : .6}"><div class="em">${v ? ISLE[i] : '🔒'}</div><div class="tx"><b>${n}</b><small>${v ? '보상 ' + xRw(PS_RW[i] || { c: 1000 }) : '아직 가 보지 않았어요'}</small></div>${d.claim[i] ? '<button class="dis">받음</button>' : `<button data-pc="${i}" class="${psReady(i) ? '' : 'dis'}">${v ? '받기' : '잠김'}</button>`}</div>`;
    });
    h += `<button class="btn ${psAllReady() ? 'p' : ''}" data-pa="1" style="${psAllReady() || d.all ? '' : 'opacity:.55'}">${d.all ? '✅ 여권 완성 보상 받음' : '🎁 모든 섬 방문 보상 · ' + xRw(PS_ALL)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-pc]').forEach(b => { b.onclick = () => { psClaim(+b.dataset.pc); moreRender(); }; });
    q('[data-pa]').forEach(b => { b.onclick = () => { psClaimAll(); moreRender(); }; });
  }
});

/* =====================================================================
   🏷️ 낚시 배지 도감: 낚시 중 가끔 배지가 떨어져요. 모아서 쪽을 채우면 보상!
   ===================================================================== */
const BG_PAGES = [
  {
    id: 'shore', n: '연안 쪽', em: '🏖️', r: { c: 5000, x: 300, it: { crate1: 2 } },
    items: [{ k: 'sh1', em: '🐚', n: '조개' }, { k: 'sh2', em: '🦀', n: '게' }, { k: 'sh3', em: '⭐', n: '불가사리' }, { k: 'sh4', em: '🪸', n: '산호' }, { k: 'sh5', em: '🏝️', n: '모래섬' }, { k: 'sh6', em: '🐢', n: '거북이' }]
  },
  {
    id: 'deep', n: '심해 쪽', em: '🌌', r: { c: 12000, x: 600, it: { crate2: 2 } },
    items: [{ k: 'dp1', em: '🐙', n: '문어' }, { k: 'dp2', em: '🦑', n: '오징어' }, { k: 'dp3', em: '🦈', n: '상어' }, { k: 'dp4', em: '🐋', n: '고래' }, { k: 'dp5', em: '💎', n: '진주' }, { k: 'dp6', em: '⚓', n: '닻' }]
  },
  {
    id: 'sky', n: '날씨 쪽', em: '⛅', r: { c: 15000, x: 700, it: { crate2: 2 } },
    items: [{ k: 'sk1', em: '🌧️', n: '비' }, { k: 'sk2', em: '⚡', n: '번개' }, { k: 'sk3', em: '🌈', n: '무지개' }, { k: 'sk4', em: '🌙', n: '달' }, { k: 'sk5', em: '❄️', n: '눈' }, { k: 'sk6', em: '🌌', n: '오로라' }]
  },
  {
    id: 'gear', n: '장비 쪽', em: '🎣', r: { c: 20000, x: 900, it: { chest: 1 } },
    items: [{ k: 'gr1', em: '🎣', n: '낚싯대' }, { k: 'gr2', em: '🪝', n: '바늘' }, { k: 'gr3', em: '🧵', n: '낚싯줄' }, { k: 'gr4', em: '🚤', n: '보트' }, { k: 'gr5', em: '🔱', n: '작살' }, { k: 'gr6', em: '🪂', n: '글라이더' }]
  },
  {
    id: 'treasure', n: '보물 쪽', em: '👑', r: { c: 60000, x: 2000, it: { chest: 2 }, rel: 1 },
    items: [{ k: 'tr1', em: '🧰', n: '보물 상자' }, { k: 'tr2', em: '🗺️', n: '보물 지도' }, { k: 'tr3', em: '💰', n: '금화' }, { k: 'tr4', em: '👑', n: '왕관' }, { k: 'tr5', em: '🔮', n: '수정구' }, { k: 'tr6', em: '🏴‍☠️', n: '해적 깃발' }]
  }
];
function bgData() { return xs('bg', { have: {}, claim: {}, drops: 0, dup: 0 }); }
function bgAll() {
  const out = [];
  BG_PAGES.forEach(p => p.items.forEach(i => out.push(i)));
  return out;
}
function bgPageDone(p) { return p.items.every(i => bgData().have[i.k]); }
function bgReady(p) { return bgPageDone(p) && !bgData().claim[p.id]; }
function bgAnyReady() { return BG_PAGES.some(bgReady); }
function bgDrop(chance) {
  if (Math.random() >= chance) return null;
  const all = bgAll(), d = bgData(), missing = all.filter(i => !d.have[i.k]);
  const pool = missing.length && Math.random() < .75 ? missing : all;
  const it = pool[Math.floor(Math.random() * pool.length)];
  d.drops++;
  if (d.have[it.k]) { d.dup++; d.have[it.k]++; return null; }
  d.have[it.k] = 1;
  toast('🏷️ 새 배지! ' + it.em + ' ' + it.n, 2200);
  sfx(1200, .08);
  return it;
}
function bgClaim(id) {
  const p = BG_PAGES.find(x => x.id === id);
  if (!p || !bgReady(p)) return false;
  bgData().claim[id] = 1;
  toast('🏷️ ' + p.n + ' 완성! ' + xGive(p.r), 3200);
  return true;
}
XH.catch.push((it, f) => { bgDrop(.06 + f.rar * .05); });
XH.lvl.push(() => bgDrop(.5));
MORE.push({
  id: 'bg', em: '🏷️', n: '배지 도감', d: '모아서 쪽 채우기',
  badge: bgAnyReady,
  html() {
    const d = bgData(), have = bgAll().filter(i => d.have[i.k]).length;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">모은 배지 ${have}/${bgAll().length} · 받은 배지 ${d.drops}장 (중복 ${d.dup})<br>물고기를 잡을 때, 레벨이 오를 때 가끔 떨어져요</p>`;
    BG_PAGES.forEach(p => {
      const got = p.items.filter(i => d.have[i.k]).length;
      h += `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">${p.em} ${p.n} ${got}/${p.items.length}</b>${d.claim[p.id] ? '<button style="border:0;border-radius:10px;padding:7px 10px;background:#334155;color:#94a3b8;font-weight:900">받음</button>' : `<button data-bc="${p.id}" style="border:0;border-radius:10px;padding:7px 10px;font-weight:900;background:${bgReady(p) ? '#22c55e' : '#334155'};color:${bgReady(p) ? '#06260f' : '#94a3b8'}">받기</button>`}</div>`;
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;font-size:26px">' + p.items.map(i => `<span title="${i.n}" style="opacity:${d.have[i.k] ? 1 : .25};filter:${d.have[i.k] ? 'none' : 'grayscale(1)'}">${i.em}</span>`).join('') + '</div><small style="margin-top:4px">보상 ' + xRw(p.r) + '</small></div>';
    });
    return h;
  },
  bind(q) { q('[data-bc]').forEach(b => { b.onclick = () => { bgClaim(b.dataset.bc); moreRender(); }; }); }
});

/* =====================================================================
   🎖️ 추가 칭호 · 낚시 별명: 새로운 기록으로 얻는 칭호를 골라서 달아요
   ===================================================================== */
const TTL = [
  { id: 'newbie', n: '새내기', em: '🌱', d: '처음부터 가지고 있어요', ok: () => true },
  { id: 'aq', n: '수족관 주인', em: '🐠', d: '수족관 수입 10,000 누적', ok: () => aqData().total >= 1e4 },
  { id: 'exp', n: '선단장', em: '⛵', d: '원정 10번 성공', ok: () => exData().done >= 10 },
  { id: 'chef', n: '바다의 요리사', em: '🍳', d: '요리 15번', ok: () => ckData().made >= 15 },
  { id: 'lab', n: '미끼 연금술사', em: '🧪', d: '미끼 합성 30번', ok: () => blData().made >= 30 },
  { id: 'order', n: '납품 달인', em: '📮', d: '납품 20건', ok: () => odData().done >= 20 },
  { id: 'tourney', n: '대회 챔피언', em: '🏟️', d: '낚시 대회 우승 3번', ok: () => tnData().wins >= 3 },
  { id: 'passport', n: '여권 마스터', em: '🛂', d: '섬 8곳 방문', ok: () => psCount() >= ISLN.length },
  { id: 'badge', n: '배지 왕', em: '🏷️', d: '배지 쪽 3개 완성', ok: () => BG_PAGES.filter(bgPageDone).length >= 3 },
  { id: 'quiz', n: '퀴즈 박사', em: '🧩', d: '퀴즈 정답 40번', ok: () => qzData().right >= 40 },
  { id: 'cal', n: '개근 낚시꾼', em: '🗓️', d: '출석 도장 20개', ok: () => calData().days.length >= 20 },
  { id: 'talent', n: '재능 부자', em: '🌟', d: '재능 점수 25점 쓰기', ok: () => talUsed() >= 25 },
  { id: 'dex', n: '도감 달인', em: '📖', d: '도감 100종', ok: () => dxCount() >= 100 },
  { id: 'rich', n: '코인 부호', em: '💰', d: '누적 10억 코인', ok: () => S.st.earned >= 1e9 }
];
function ttlData() { return xs('ttl', { eq: 'newbie' }); }
function ttlOwned() { return TTL.filter(t => t.ok()); }
function ttlEquip(id) {
  const t = TTL.find(x => x.id === id);
  if (!t || !t.ok()) return false;
  ttlData().eq = id;
  saveNow();
  return true;
}
function ttlCurrent() {
  const t = TTL.find(x => x.id === ttlData().eq);
  return t && t.ok() ? t : TTL[0];
}
MORE.push({
  id: 'ttl', em: '🎖️', n: '낚시 별명', d: '골라서 달기',
  html() {
    const cur = ttlCurrent();
    let h = `<p style="text-align:center;font-size:15px">지금 별명: <b>${cur.em} ${cur.n}</b><br><small style="opacity:.8">얻은 별명 ${ttlOwned().length}/${TTL.length}</small></p>`;
    TTL.forEach(t => {
      const own = t.ok();
      h += `<div class="row" style="opacity:${own ? 1 : .55}"><div class="em">${own ? t.em : '🔒'}</div><div class="tx"><b>${t.n}</b><small>${t.d}</small></div><button data-te="${t.id}" class="${own ? (cur.id === t.id ? 'eq' : '') : 'dis'}">${cur.id === t.id ? '착용 중' : own ? '달기' : '잠김'}</button></div>`;
    });
    return h;
  },
  bind(q) { q('[data-te]').forEach(b => { b.onclick = () => { ttlEquip(b.dataset.te); moreRender(); }; }); }
});

/* =====================================================================
   🔥 낚시 콤보 · 🎯 오늘의 어종
   - 콤보: 놓치지 않고 연달아 잡을수록 보너스 코인 (놓치면 처음부터)
   - 오늘의 어종: 날짜로 정해진 물고기를 잡으면 큰 보상
   ===================================================================== */
const CB_STEPS = [
  { n: 3, r: { c: 150 } },
  { n: 6, r: { c: 400, x: 40 } },
  { n: 10, r: { c: 1000, x: 100, bi: { 4: 3 } } },
  { n: 15, r: { c: 2500, x: 200, it: { crate1: 1 } } },
  { n: 25, r: { c: 7000, x: 400, it: { crate2: 1 } } },
  { n: 40, r: { c: 20000, x: 900, it: { chest: 1 } } }
];
function cbData() { return xs('cb', { now: 0, best: 0, got: {}, d: '', lost: 0 }); }
function cbDay() {
  const d = cbData();
  if (d.d !== xDay()) { d.d = xDay(); d.got = {}; }
  return d;
}
XH.catch.push(() => {
  const d = cbDay();
  d.now++;
  if (d.now > d.best) d.best = d.now;
  CB_STEPS.forEach((s, i) => {
    if (d.now === s.n && !d.got[i]) {
      d.got[i] = 1;
      toast('🔥 ' + s.n + '연속 성공! ' + xGive(s.r), 3000);
    }
  });
});
XH.lose.push(() => {
  const d = cbDay();
  if (d.now >= 3) toast('💨 콤보가 끊겼어요 (' + d.now + ')', 1800);
  d.now = 0;
  d.lost++;
});
// 오늘의 어종
function tfData() { return xs('tf', { d: '', id: -1, done: 0, total: 0, streak: 0, last: '' }); }
function tfToday() {
  const d = tfData(), day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'tf'));
    const pool = DX_FISH.filter(f => !f.cr && f.rar <= Math.min(4, 1 + Math.floor(S.lv / 12)));
    const f = pool.length ? pool[Math.floor(rnd() * pool.length)] : FISH[0];
    d.d = day;
    d.id = f.id;
    d.done = 0;
  }
  return d;
}
function tfReward(f) { return { c: 1500 + f.rar * 2500 + Math.round(Math.sqrt(f.base) * 40), x: 120 + f.rar * 120, it: f.rar >= 2 ? { crate2: 1 } : { crate1: 2 } }; }
XH.catch.push((it, f) => {
  const d = tfToday();
  if (d.done || f.id !== d.id) return;
  d.done = 1;
  d.total++;
  d.streak = d.last === xDayAgo(1) ? d.streak + 1 : 1;
  d.last = xDay();
  toast('🎯 오늘의 어종 ' + f.em + ' ' + f.name + '! ' + xGive(tfReward(f)), 3400);
});
function xDayAgo(n) { return new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); }
MORE.push({
  id: 'cb', em: '🔥', n: '콤보 · 오늘의 어종', d: '연속 성공 · 오늘의 목표',
  badge: () => !tfToday().done,
  html() {
    const d = cbDay(), t = tfToday(), f = FISH[t.id];
    let h = `<div class="row" style="outline:2px solid #fb923c"><div class="em">🔥</div><div class="tx"><b>지금 ${d.now}연속</b><small>최고 ${d.best}연속 · 오늘 놓친 횟수 ${d.lost}</small></div></div><h3>콤보 보상 (하루 한 번씩)</h3>`;
    CB_STEPS.forEach((s, i) => {
      h += `<div class="row" style="padding:6px 10px;opacity:${d.got[i] ? .55 : 1}"><div class="tx"><b>${s.n}연속</b><small>${xRw(s.r)}</small></div><button class="${d.got[i] ? 'dis' : (d.now >= s.n ? '' : 'dis')}">${d.got[i] ? '받음' : d.now + '/' + s.n}</button></div>`;
    });
    h += `<h3>🎯 오늘의 어종</h3><div class="row"><div class="em">${f.em}</div><div class="tx"><b>${f.name} <small style="color:${RAR[f.rar].c}">${RAR[f.rar].n}</small></b><small>${ZONES[f.zone]} · ${wikiCond(f)}<br>보상 ${xRw(tfReward(f))}</small></div><button class="${t.done ? 'dis' : ''}">${t.done ? '완료' : '도전!'}</button></div>`;
    h += `<p style="text-align:center;font-size:12px;opacity:.75">성공 ${t.total}번 · 연속 ${t.streak}일</p>`;
    return h;
  }
});

/* =====================================================================
   ✅ 오늘의 할 일 모음 + 🔮 오늘의 운세 + 🎁 올클리어 보너스
   ===================================================================== */
function todayItems() {
  const items = [];
  const dq = S.daily && S.daily.m ? S.daily.m : [];
  items.push({ em: '📅', n: '일일 미션', done: dq.length > 0 && dq.every(m => m.done), info: dq.filter(m => m.done).length + '/' + dq.length, to: '상점 › 미션' });
  items.push({ em: '🗓️', n: '주간 도전', done: wkData().list.every(q => q.done), info: wkData().list.filter(q => q.done).length + '/' + wkData().list.length, to: 'wk' });
  items.push({ em: '🧩', n: '낚시 퀴즈', done: qzToday().done.every(x => x !== 0), info: qzToday().done.filter(x => x !== 0).length + '/3', to: 'qz' });
  items.push({ em: '📮', n: '납품 의뢰', done: odData().list.every(o => o.got), info: odData().list.filter(o => o.got).length + '/3', to: 'od' });
  items.push({ em: '🎯', n: '오늘의 어종', done: !!tfToday().done, info: tfToday().done ? '완료' : FISH[tfToday().id].name, to: 'cb' });
  items.push({ em: '🎡', n: '무료 룰렛', done: !!whData().free, info: whData().free ? '완료' : '1번 가능', to: 'pig' });
  items.push({ em: '🃏', n: '짝 맞추기', done: mmData().plays >= 3, info: mmData().plays + '/3', to: 'mm' });
  items.push({ em: '🏷️', n: '오늘의 특가', done: dealLeft() === 0, info: '남은 ' + dealLeft() + '개', to: 'deal' });
  items.push({ em: '⛵', n: '원정대', done: S.boats.length === 0 || exData().list.length >= exSlots(), info: S.boats.length ? exData().list.length + '/' + exSlots() : '배 없음', to: 'ex' });
  items.push({ em: '🐠', n: '수족관 수입', done: aqData().bank < 1, info: '쌓인 🪙 ' + fmt(aqData().bank), to: 'aq' });
  items.push({ em: '🗓️', n: '출석 도장', done: calData().days.indexOf(+xDay().slice(8, 10)) >= 0, info: '도장 ' + calData().days.length + '개', to: 'cal' });
  return items;
}
const LK_LINES = [
  '오늘은 큰 물고기가 물 것 같아요!',
  '입질이 조금 느려도 포기하지 말아요.',
  '새벽과 밤에 귀한 손님이 찾아와요.',
  '완벽한 포획이 잘 되는 날이에요.',
  '바람이 순해서 릴 감기가 편해요.',
  '오늘은 새로운 섬에 가 볼 좋은 날이에요.',
  '친구에게 낚시 자랑을 하면 행운이 와요.'
];
const LK_COLORS = ['빨강', '주황', '노랑', '초록', '파랑', '보라', '분홍', '하양'];
function luckToday() {
  const rnd = xRand(xHash(xDay() + 'luck'));
  const f = DX_FISH[Math.floor(rnd() * DX_FISH.length)];
  return { fish: f, island: Math.floor(rnd() * ISLN.length), color: LK_COLORS[Math.floor(rnd() * LK_COLORS.length)], num: 1 + Math.floor(rnd() * 9), line: LK_LINES[Math.floor(rnd() * LK_LINES.length)] };
}
// 행운의 물고기를 잡으면 값 +15%
XH.catch.push((it, f) => {
  if (f.id === luckToday().fish.id && !it.lucky) {
    it.lucky = 1;
    const e = Math.round(it.v * .15);
    it.v += e;
    toast('🔮 행운의 물고기! 값 +15% (+' + fmt(e) + ')', 2400);
  }
});
const ALLCLEAR_MIN = 8;
const ALLCLEAR_RW = { c: 6000, x: 400, it: { crate2: 1 }, bi: { 4: 5 } };
function acData() {
  const d = xs('ac', { d: '', got: 0, total: 0 });
  if (d.d !== xDay()) { d.d = xDay(); d.got = 0; }
  return d;
}
function acDone() { return todayItems().filter(i => i.done).length; }
function acReady() { return !acData().got && acDone() >= ALLCLEAR_MIN; }
function acClaim() {
  if (!acReady()) return false;
  const d = acData();
  d.got = 1;
  d.total++;
  toast('🎁 올클리어 보너스! ' + xGive(ALLCLEAR_RW), 3400);
  award(2);
  return true;
}
MORE.push({
  id: 'today', em: '✅', n: '오늘의 할 일 · 운세', d: '하루 활동 한눈에 보기',
  badge: () => acReady() || !whData().free || qzPending(),
  html() {
    const items = todayItems(), done = items.filter(i => i.done).length, lk = luckToday();
    let h = `<div class="row" style="flex-direction:column;align-items:stretch;background:#0c2a4d"><b>🔮 오늘의 운세</b><small>${lk.line}</small><small>행운의 물고기: <b>${lk.fish.em} ${lk.fish.name}</b> (잡으면 값 +15%)</small><small>행운의 섬: ${ISLE[lk.island]} ${ISLN[lk.island]} · 행운의 색: ${lk.color} · 행운의 숫자: ${lk.num}</small></div>`;
    h += `<button class="btn ${acReady() ? 'p' : ''}" data-ac="1" style="margin:8px 0;${acReady() || acData().got ? '' : 'opacity:.55'}">${acData().got ? '✅ 오늘 올클리어 보너스 받음' : '🎁 ' + ALLCLEAR_MIN + '개 이상 끝내면 보너스 (' + done + '/' + ALLCLEAR_MIN + ') · ' + xRw(ALLCLEAR_RW)}</button>`;
    h += `<p style="text-align:center;font-size:13px;opacity:.85">오늘 한 일 ${done}/${items.length}</p><div class="xp2"><i style="width:${done / items.length * 100}%"></i></div>`;
    items.forEach(i => {
      const go = MORE.find(m => m.id === i.to);
      h += `<div class="row" style="padding:6px 10px;opacity:${i.done ? .6 : 1}"><div class="em" style="font-size:22px;flex-basis:30px">${i.done ? '✅' : i.em}</div><div class="tx"><b>${i.n}</b><small>${i.info}${go ? '' : ' · ' + i.to}</small></div>${go ? `<button data-td="${i.to}" class="eq">가기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-td]').forEach(b => { b.onclick = () => { moreSub = b.dataset.td; moreRender(); }; });
    q('[data-ac]').forEach(b => { b.onclick = () => { acClaim(); moreRender(); }; });
  }
});

/* =====================================================================
   ⚙️ 편의 설정 · 🐟 낚시 상식: 자동 받기 · 알림 · 물고기 이야기
   ===================================================================== */
function optData() { return xs('opt', { auto: 0, facts: 1, dots: 1, quiet: 0, n: 0 }); }
function optOn(k) { return !!optData()[k]; }
function optToggle(k) {
  const d = optData();
  d[k] = d[k] ? 0 : 1;
  saveNow();
}
// 자동 받기: 눌러야 받는 보상을 대신 받아 줘요 (켜 둔 경우만)
function autoSweep() {
  let n = 0;
  n += achClaimAll();
  RAR.forEach((r, i) => { if (dxClaimRar(i)) n++; });
  ZONES.forEach((z, i) => { if (dxClaimZone(i)) n++; });
  DX_TOTAL.forEach((t, i) => { if (dxClaimTot(i)) n++; });
  wkData().list.forEach((q, i) => { if (wkClaim(i)) n++; });
  if (wkBonusClaim()) n++;
  for (let i = exData().list.length - 1; i >= 0; i--) if (exCollect(i)) n++;
  if (aqData().bank >= 1 && aqCollect() > 0) n++;
  if (tnClaim()) n++;
  CAL_MILES.forEach((m, i) => { if (calClaim(i)) n++; });
  ISLN.forEach((x, i) => { if (psClaim(i)) n++; });
  if (psClaimAll()) n++;
  BG_PAGES.forEach(p => { if (bgClaim(p.id)) n++; });
  if (qzAllClaim()) n++;
  if (acClaim()) n++;
  return n;
}
let autoT = 0;
XH.tick.push(dt => {
  autoT += dt;
  if (autoT < 20) return;
  autoT = 0;
  if (optOn('auto') && !F.fish) {
    const n = autoSweep();
    if (n > 0) optData().n += n;
  }
});
const FACTS = [
  '참치는 쉬지 않고 헤엄쳐야 숨을 쉴 수 있어요.',
  '문어는 세 개의 심장과 푸른 피를 가지고 있어요.',
  '해마는 수컷이 새끼를 낳아요.',
  '상어는 뼈 대신 말랑한 연골로 몸이 이루어져 있어요.',
  '고래는 노래로 멀리 있는 친구와 이야기해요.',
  '해파리는 뇌가 없는데도 헤엄치고 사냥해요.',
  '흰동가리는 말미잘 속에서 안전하게 살아요.',
  '복어는 위험을 느끼면 몸을 부풀려요.',
  '갈치는 은빛으로 반짝이는 몸을 세워서 헤엄쳐요.',
  '연어는 태어난 강으로 돌아와 알을 낳아요.',
  '아귀는 머리에 달린 등불로 먹이를 유혹해요.',
  '가오리는 날개처럼 펼친 지느러미로 바다를 날듯 헤엄쳐요.',
  '전기뱀장어는 강한 전기로 먹이를 기절시켜요.',
  '피라냐는 무리를 지어 다니는 작은 사냥꾼이에요.',
  '심해에는 스스로 빛을 내는 물고기가 많아요.',
  '붕어는 오래전부터 우리나라 연못에 살았어요.',
  '잉어는 강한 물살을 거슬러 오르는 힘이 있어요.',
  '빙어는 겨울 얼음 아래에서도 활발히 헤엄쳐요.',
  '오징어는 먹물을 뿜어서 도망쳐요.',
  '게는 옆으로 걷는 게 가장 편해요.',
  '바닷가재는 껍질을 벗으며 자라요.',
  '말미잘은 독침으로 작은 물고기를 잡아요.',
  '고등어는 등의 무늬로 바다 위에서 몸을 숨겨요.',
  '장어는 먼 바다에서 태어나 강으로 올라와요.',
  '낚시를 할 때는 입질이 올 때까지 조용히 기다려요.',
  '밤바다는 낮보다 조용하고 별이 잘 보여요.',
  '큰 물고기일수록 낚싯줄을 오래 감아야 해요.',
  '날씨가 바뀌면 물고기들도 움직임이 달라져요.'
];
let factT = 0;
XH.tick.push(dt => {
  if (!optOn('facts') || optOn('quiet')) return;
  factT += dt;
  if (factT < 300) return;
  factT = 0;
  if (anyPanel() || F.st !== 'idle') return;
  toast('🐟 상식 · ' + pick(FACTS), 5200);
});
const OPT_LIST = [
  ['auto', '🤖', '자동 받기', '20초마다 받을 수 있는 보상을 대신 받아 줘요'],
  ['facts', '🐟', '낚시 상식', '가끔 재미있는 물고기 이야기를 알려 줘요'],
  ['dots', '🔴', '빨간 점 표시', '더보기 목록에 받을 것이 있으면 점으로 알려 줘요'],
  ['quiet', '🔕', '조용히 하기', '상식 알림을 모두 꺼요']
];
MORE.push({
  id: 'opt', em: '⚙️', n: '편의 설정', d: '자동 받기 · 알림',
  html() {
    let h = '';
    OPT_LIST.forEach(o => {
      const on = optOn(o[0]);
      h += `<div class="row"><div class="em">${o[1]}</div><div class="tx"><b>${o[2]}</b><small>${o[3]}</small></div><button data-ot="${o[0]}" class="${on ? '' : 'dis'}">${on ? '켜짐' : '꺼짐'}</button></div>`;
    });
    h += `<p style="text-align:center;font-size:12px;opacity:.75">자동 받기로 받은 보상 ${optData().n}개 · 상식 ${FACTS.length}가지</p>`;
    h += '<button class="btn" data-os="1">🎁 지금 받을 수 있는 것 한꺼번에 받기</button>';
    return h;
  },
  bind(q) {
    q('[data-ot]').forEach(b => { b.onclick = () => { optToggle(b.dataset.ot); moreRender(); }; });
    q('[data-os]').forEach(b => {
      b.onclick = () => {
        if (!autoSweep()) toast('지금 받을 수 있는 보상이 없어요', 1800);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🎣 장비 숙련도: 낚싯대 · 미끼를 쓸수록 숙련 단계가 올라 보상이 나와요
   - 낚싯대: 그 낚싯대로 잡은 수  - 미끼: 그 미끼가 쓰인 낚시 횟수
   ===================================================================== */
const MS_STEPS = [10, 40, 120, 300, 800];
function msData() { return xs('ms', { rod: {}, bait: {}, claim: {} }); }
function msLv(n) {
  let lv = 0;
  MS_STEPS.forEach((s, i) => { if (n >= s) lv = i + 1; });
  return lv;
}
function msRodCount(i) { return msData().rod[i] || 0; }
function msBaitCount(i) { return msData().bait[i] || 0; }
XH.catch.push(() => {
  const d = msData();
  d.rod[S.rod] = (d.rod[S.rod] || 0) + 1;
  const b = curBait();
  if (b) d.bait[S.bait] = (d.bait[S.bait] || 0) + 1;
});
function msReward(kind, i, lv) {
  const base = kind === 'rod' ? 500 + (RODS[i].p || 0) * .02 : 300 + (BAITS[i].price || 100) * 2;
  return { c: Math.round(base * lv * lv * .6), x: 30 * lv, it: lv >= 4 ? { crate2: 1 } : (lv >= 2 ? { crate1: 1 } : undefined) };
}
function msKey(kind, i, lv) { return kind + i + ':' + lv; }
function msReady(kind, i, lv) {
  const n = kind === 'rod' ? msRodCount(i) : msBaitCount(i);
  return msLv(n) >= lv && !msData().claim[msKey(kind, i, lv)];
}
function msClaim(kind, i, lv) {
  if (!msReady(kind, i, lv)) return false;
  msData().claim[msKey(kind, i, lv)] = 1;
  const r = msReward(kind, i, lv);
  if (!r.it) delete r.it;
  toast('🎣 ' + (kind === 'rod' ? RODS[i].n : BAITS[i].n) + ' 숙련 ' + lv + '단계! ' + xGive(r), 3200);
  return true;
}
function msAnyReady() {
  const d = msData();
  for (const i in d.rod) for (let lv = 1; lv <= MS_STEPS.length; lv++) if (msReady('rod', +i, lv)) return true;
  for (const i in d.bait) for (let lv = 1; lv <= MS_STEPS.length; lv++) if (msReady('bait', +i, lv)) return true;
  return false;
}
function msClaimAll() {
  let n = 0;
  const d = msData();
  for (const i in d.rod) for (let lv = 1; lv <= MS_STEPS.length; lv++) if (msClaim('rod', +i, lv)) n++;
  for (const i in d.bait) for (let lv = 1; lv <= MS_STEPS.length; lv++) if (msClaim('bait', +i, lv)) n++;
  return n;
}
let msTab = 'rod';
MORE.push({
  id: 'ms', em: '🎣', n: '장비 숙련도', d: '낚싯대 · 미끼 숙련 보상',
  badge: msAnyReady,
  html() {
    const d = msData();
    let h = '<div class="tabs"><button data-mt="rod" class="' + (msTab === 'rod' ? 'on' : '') + '">🎣 낚싯대</button><button data-mt="bait" class="' + (msTab === 'bait' ? 'on' : '') + '">🪱 미끼</button></div>';
    if (msAnyReady()) h += '<button class="btn p" data-mall="1" style="margin:0 0 8px">🎁 받을 수 있는 보상 모두 받기</button>';
    const src = msTab === 'rod' ? d.rod : d.bait;
    const ids = Object.keys(src).map(Number).sort((a, b) => src[b] - src[a]);
    h += ids.length ? '' : '<p style="text-align:center;opacity:.8">아직 기록이 없어요. 낚시를 해요!</p>';
    ids.forEach(i => {
      const n = src[i], lv = msLv(n), next = MS_STEPS[lv];
      const name = msTab === 'rod' ? RODS[i].n : BAITS[i].em + ' ' + BAITS[i].n;
      h += `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between"><b>${name}</b><span>숙련 ${lv}/${MS_STEPS.length}</span></div><div class="xp2"><i style="width:${next ? Math.min(100, n / next * 100) : 100}%"></i></div><small>${fmt(n)}${next ? ' / ' + fmt(next) : ' (최고)'}</small><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">`;
      for (let k = 1; k <= MS_STEPS.length; k++) {
        const got = d.claim[msKey(msTab, i, k)], ok = msReady(msTab, i, k);
        h += `<button data-mc="${msTab}:${i}:${k}" style="border:0;border-radius:8px;padding:5px 8px;font-weight:900;font-size:11px;background:${ok ? '#22c55e' : '#334155'};color:${ok ? '#06260f' : '#94a3b8'}">${k}단계 ${got ? '✅' : ok ? '받기' : '🔒'}</button>`;
      }
      h += '</div></div>';
    });
    return h;
  },
  bind(q) {
    q('[data-mt]').forEach(b => { b.onclick = () => { msTab = b.dataset.mt; moreRender(); }; });
    q('[data-mall]').forEach(b => { b.onclick = () => { msClaimAll(); moreRender(); }; });
    q('[data-mc]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.mc.split(':');
        msClaim(a[0], +a[1], +a[2]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🧬 변이 도감: 스물네 가지 변이를 발견하고 많이 모을수록 보상이 나와요
   ===================================================================== */
function mdData() { return xs('md', { claim: {} }); }
function mdCount(i) { return S.mdex[i] || 0; }
function mdSeen() { return MUT.filter((m, i) => mdCount(i) > 0).length; }
const MD_GOALS = [1, 5, 20];
function mdReward(i, g) {
  const m = MUT[i];
  const base = Math.round(800 * m.m * (g === 1 ? 1 : g === 5 ? 2.5 : 6));
  return { c: base, x: Math.round(60 * m.m * (g === 1 ? 1 : g === 5 ? 2 : 4)), it: g === 20 ? { crate2: 1 } : undefined };
}
function mdKey(i, g) { return i + ':' + g; }
function mdReady(i, g) { return mdCount(i) >= g && !mdData().claim[mdKey(i, g)]; }
function mdClaim(i, g) {
  if (!mdReady(i, g)) return false;
  mdData().claim[mdKey(i, g)] = 1;
  const r = mdReward(i, g);
  if (!r.it) delete r.it;
  toast('🧬 ' + MUT[i].n + ' ' + g + '마리! ' + xGive(r), 3000);
  return true;
}
function mdAnyReady() { return MUT.some((m, i) => MD_GOALS.some(g => mdReady(i, g))); }
function mdClaimAll() {
  let n = 0;
  MUT.forEach((m, i) => MD_GOALS.forEach(g => { if (mdClaim(i, g)) n++; }));
  return n;
}
const MD_ALL = { c: 120000, x: 4000, it: { chest: 3 }, rel: 2 };
function mdAllReady() { return mdSeen() >= MUT.length && !mdData().claim.all; }
function mdAllClaim() {
  if (!mdAllReady()) return false;
  mdData().claim.all = 1;
  toast('🧬 모든 변이 발견! ' + xGive(MD_ALL), 3600);
  return true;
}
MORE.push({
  id: 'md', em: '🧬', n: '변이 도감', d: '변이 발견 · 수집 보상',
  badge: () => mdAnyReady() || mdAllReady(),
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">발견한 변이 ${mdSeen()}/${MUT.length}</p>`;
    if (mdAnyReady()) h += '<button class="btn p" data-mda="1" style="margin:0 0 8px">🎁 받을 수 있는 보상 모두 받기</button>';
    h += `<button class="btn ${mdAllReady() ? 'p' : ''}" data-mdc="1" style="margin:0 0 8px;${mdAllReady() || mdData().claim.all ? '' : 'opacity:.55'}">${mdData().claim.all ? '✅ 전체 발견 보상 받음' : '🎁 모든 변이 발견 · ' + xRw(MD_ALL)}</button>`;
    MUT.forEach((m, i) => {
      const n = mdCount(i);
      h += `<div class="row" style="flex-direction:column;align-items:stretch;opacity:${n ? 1 : .6}"><div style="display:flex;justify-content:space-between"><b style="color:${m.c}">${n ? m.n : '???'}</b><span>×${m.m} 값 · ${fmt(n)}마리</span></div><div style="display:flex;gap:6px;margin-top:4px">`;
      MD_GOALS.forEach(g => {
        const got = mdData().claim[mdKey(i, g)], ok = mdReady(i, g);
        h += `<button data-mdg="${i}:${g}" style="flex:1;border:0;border-radius:8px;padding:5px;font-weight:900;font-size:11px;background:${ok ? '#22c55e' : '#334155'};color:${ok ? '#06260f' : '#94a3b8'}">${g}마리 ${got ? '✅' : ok ? '받기' : '🔒'}</button>`;
      });
      h += '</div></div>';
    });
    return h;
  },
  bind(q) {
    q('[data-mda]').forEach(b => { b.onclick = () => { mdClaimAll(); moreRender(); }; });
    q('[data-mdc]').forEach(b => { b.onclick = () => { mdAllClaim(); moreRender(); }; });
    q('[data-mdg]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.mdg.split(':');
        mdClaim(+a[0], +a[1]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🖼️ 명예의 전당: 종류별 가장 큰 기록 · 가장 비싼 기록 · 시간대별 통계
   ===================================================================== */
function hlData() { return xs('hl', { rec: {}, day: 0, night: 0, wx: 0, zone: [0, 0, 0], best: null }); }
XH.catch.push((it, f) => {
  const d = hlData(), r = d.rec[f.id];
  if (!r || it.w > r.w) d.rec[f.id] = { w: it.w, v: it.v, m: it.m, day: xDay() };
  if (isNight()) d.night++; else d.day++;
  if (f.wx) d.wx++;
  d.zone[f.zone]++;
  if (!d.best || it.v > d.best.v) d.best = { id: f.id, v: it.v, w: it.w, m: it.m };
});
function hlTop(n, key) {
  const rec = hlData().rec;
  return Object.keys(rec).map(id => ({ id: +id, r: rec[id] })).sort((a, b) => b.r[key] - a.r[key]).slice(0, n);
}
let hlTab = 'w';
MORE.push({
  id: 'hl', em: '🖼️', n: '명예의 전당', d: '기록 · 시간대별 통계',
  html() {
    const d = hlData();
    let h = '<div class="tabs"><button data-ht="w" class="' + (hlTab === 'w' ? 'on' : '') + '">⚖️ 무게</button><button data-ht="v" class="' + (hlTab === 'v' ? 'on' : '') + '">🪙 값</button><button data-ht="s" class="' + (hlTab === 's' ? 'on' : '') + '">📊 통계</button></div>';
    if (hlTab === 's') {
      const tot = Math.max(1, d.day + d.night);
      h += `<div class="row"><div class="tx"><b>☀️ 낮 ${fmt(d.day)} · 🌙 밤 ${fmt(d.night)}</b><div class="xp2"><i style="width:${d.night / tot * 100}%;background:#6366f1"></i></div><small>밤 낚시 비율 ${Math.round(d.night / tot * 100)}%</small></div></div>`;
      h += '<h3>구역별</h3>' + ZONES.map((z, i) => `<div class="row" style="padding:6px 10px"><div class="tx"><b>${z}</b></div><b>${fmt(d.zone[i] || 0)}마리</b></div>`).join('');
      h += `<div class="row" style="padding:6px 10px"><div class="tx"><b>☁️ 날씨 물고기</b></div><b>${fmt(d.wx)}마리</b></div>`;
      if (d.best) h += `<h3>역대 최고가</h3><div class="row"><div class="em">${FISH[d.best.id].em}</div><div class="tx"><b>${d.best.m >= 0 ? MUT[d.best.m].n + ' ' : ''}${FISH[d.best.id].name}</b><small>${fmtKg(d.best.w)} · 🪙 ${fmt(d.best.v)}</small></div></div>`;
      return h;
    }
    const top = hlTop(10, hlTab);
    h += top.length ? top.map((o, i) => `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:18px;flex-basis:30px">${i + 1}</div><div class="em" style="font-size:24px;flex-basis:30px">${FISH[o.id].em}</div><div class="tx"><b style="color:${RAR[FISH[o.id].rar].c}">${FISH[o.id].name}</b><small>${fmtKg(o.r.w)} · 🪙 ${fmt(o.r.v)}${o.r.m >= 0 ? ' · ' + MUT[o.r.m].n : ''}</small></div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
    return h;
  },
  bind(q) { q('[data-ht]').forEach(b => { b.onclick = () => { hlTab = b.dataset.ht; moreRender(); }; }); }
});

/* =====================================================================
   ❓ 도움말 + 📤 자랑 카드: 처음 하는 친구를 위한 설명, 그리고 내 기록을 글로 만들어 복사해요
   ===================================================================== */
const HELP = [
  { q: '낚시는 어떻게 하나요?', a: '부두 끝으로 걸어가서 버튼을 길게 눌러 던지고, 입질이 오면 한 번 더 눌러 걸어요. 릴 감기에서는 초록 구간에 물고기를 맞춰요.' },
  { q: '물고기를 팔려면?', a: '상점 › 판매에서 한 마리씩 또는 전부 팔 수 있어요. 비싼 물고기는 수족관에 넣으면 시간이 지날수록 코인이 쌓여요.' },
  { q: '더 좋은 낚싯대는 어떻게 사나요?', a: '상점에서 코인으로 낚싯대를 살 수 있어요. 낚싯대마다 행운 · 입질 속도 · 힘이 달라요.' },
  { q: '미끼는 어디에 쓰나요?', a: '가방에서 미끼를 고르면 행운이 올라가요. 좋아하는 미끼를 쓰면 그 물고기가 더 잘 와요. 미끼 연구소에서 합쳐 볼 수도 있어요.' },
  { q: '심해에는 어떻게 가나요?', a: '배를 타고 섬에서 멀리 나가요. 구역은 연안 → 바다 → 심해 순서로, 멀수록 귀한 물고기가 나와요.' },
  { q: '보스는 어떻게 잡나요?', a: '가끔 바다에 나타나요. 큰 힘이 필요하니 좋은 낚싯대와 미끼를 준비해요.' },
  { q: '변이는 무엇인가요?', a: '물고기에게 가끔 붙는 특별한 모습이에요. 값과 무게가 크게 올라가요. 날씨와 시간대에 따라 다른 변이가 나와요.' },
  { q: '더보기에 빨간 점이 떠요', a: '받을 수 있는 보상이 있다는 뜻이에요. 열어서 받기 버튼을 눌러요. 편의 설정에서 자동 받기도 켤 수 있어요.' },
  { q: '낚시 대회는 어떻게 하나요?', a: '따로 신청할 필요가 없어요. 하루 동안 잡은 물고기 값이 점수가 되고, 자정이 지나면 결과가 나와요.' },
  { q: '요리는 어디에 좋나요?', a: '가방의 물고기를 재료로 써서 몇 분 동안 행운 · 경험치 · 입질 속도 같은 능력을 올려 줘요.' },
  { q: '원정대는 무엇인가요?', a: '배를 바다로 보내 두면 시간이 지난 뒤 물고기와 코인을 가져와요. 게임을 꺼 두어도 계속 흘러요.' },
  { q: '저장은 어떻게 되나요?', a: '자동으로 저장돼요. 로그인해서 하면 다른 기기에서도 이어서 할 수 있어요.' }
];
let helpOpen = -1;
function shareText() {
  const cur = typeof ttlCurrent === 'function' ? ttlCurrent() : { em: '🎣', n: '낚시꾼' };
  return [
    '🎣 낚시 내 기록',
    cur.em + ' ' + cur.n + ' · Lv.' + S.lv,
    '잡은 물고기 ' + fmt(S.st.caught) + '마리 · 도감 ' + dxCount() + '/' + DX_FISH.length,
    '가장 큰 물고기 ' + fmtKg(S.st.big) + ' · 신화 이상 ' + (S.cnt.myth || 0) + '마리',
    '낚싯대 ' + S.rods.length + '개 · 배 ' + S.boats.length + '척 · 방문한 섬 ' + psCount() + '/' + ISLN.length,
    '업적 ' + achCount() + '/' + FI_ACH.length + ' · 변이 ' + mdSeen() + '/' + MUT.length
  ].join('\n');
}
function shareCopy() {
  const t = shareText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(() => toast('📤 복사했어요! 친구에게 붙여넣기 해요', 2400), () => toast('복사할 수 없어요. 글을 길게 눌러서 복사해요', 2600));
      return true;
    }
  } catch (e) { /* 복사 권한 없음 */ }
  toast('복사할 수 없어요. 글을 길게 눌러서 복사해요', 2600);
  return false;
}
MORE.push({
  id: 'help', em: '❓', n: '도움말 · 자랑 카드', d: '자주 묻는 질문 · 기록 복사',
  html() {
    let h = '<h3>📤 내 자랑 카드</h3><div class="row" style="flex-direction:column;align-items:stretch"><pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:13px;user-select:text">' + esc(shareText()) + '</pre><button class="btn g" data-hs="1">복사하기</button></div><h3>❓ 자주 묻는 질문</h3>';
    HELP.forEach((x, i) => {
      h += `<div class="row" style="flex-direction:column;align-items:stretch;cursor:pointer" data-hq="${i}"><b>${helpOpen === i ? '▼' : '▶'} ${x.q}</b>${helpOpen === i ? '<small style="margin-top:4px;font-size:13px">' + x.a + '</small>' : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-hq]').forEach(b => { b.onclick = () => { helpOpen = helpOpen === +b.dataset.hq ? -1 : +b.dataset.hq; moreRender(); }; });
    q('[data-hs]').forEach(b => { b.onclick = () => { shareCopy(); }; });
  }
});

/* =====================================================================
   🔎 이 물고기는 누구? · ⚖️ 물고기 비교
   - 그림자만 보고 이름 맞히기 (하루 보상 6번)
   - 가방의 물고기 두 마리의 무게 · 값 · 변이를 비교해요
   ===================================================================== */
function gsData() {
  const d = xs('gs', { d: '', plays: 0, right: 0, best: 0, streak: 0 });
  if (d.d !== xDay()) { d.d = xDay(); d.plays = 0; }
  return d;
}
let gs = null, gsTab = 'guess', cmpA = -1, cmpB = -1;
function gsNew() {
  const all = DX_FISH.filter(f => !f.cr);
  const ans = pick(all), opts = [ans];
  while (opts.length < 4) {
    const c = pick(all);
    if (!opts.some(o => o.id === c.id)) opts.push(c);
  }
  opts.sort(() => Math.random() - .5);
  gs = { ans, opts, res: 0, picked: -1 };
}
function gsPick(id) {
  if (!gs || gs.res) return false;
  const d = gsData();
  gs.picked = id;
  if (id === gs.ans.id) {
    gs.res = 1;
    d.right++;
    d.streak++;
    if (d.streak > d.best) d.best = d.streak;
    if (d.plays < 6) {
      d.plays++;
      toast('🔎 정답! ' + xGive({ c: 200 + d.streak * 40, x: 20 }), 2400);
    } else toast('🔎 정답! (오늘 보상은 다 받았어요)', 1800);
  } else {
    gs.res = 2;
    d.streak = 0;
    sfx(220, .2);
  }
  saveNow();
  return true;
}
function cmpRow(label, a, b, fmtFn) {
  const win = a > b ? 'a' : a < b ? 'b' : '';
  return `<div class="row" style="padding:6px 10px"><b style="flex:1;text-align:center;color:${win === 'a' ? '#86efac' : '#fff'}">${fmtFn(a)}</b><div class="tx" style="flex:0 0 64px;text-align:center"><small>${label}</small></div><b style="flex:1;text-align:center;color:${win === 'b' ? '#86efac' : '#fff'}">${fmtFn(b)}</b></div>`;
}
MORE.push({
  id: 'gs', em: '🔎', n: '이 물고기는 누구? · 비교', d: '그림자 퀴즈 · 물고기 비교',
  badge: () => gsData().plays < 6,
  html() {
    let h = '<div class="tabs"><button data-gt="guess" class="' + (gsTab === 'guess' ? 'on' : '') + '">🔎 이 물고기는 누구?</button><button data-gt="cmp" class="' + (gsTab === 'cmp' ? 'on' : '') + '">⚖️ 물고기 비교</button></div>';
    if (gsTab === 'guess') {
      const d = gsData();
      if (!gs) gsNew();
      h += `<p style="text-align:center;font-size:13px;opacity:.85">오늘 보상 ${d.plays}/6 · 연속 ${d.streak} (최고 ${d.best}) · 정답 ${d.right}</p>`;
      h += `<div style="text-align:center;font-size:90px;margin:6px 0;filter:${gs.res ? 'none' : 'brightness(0)'};transition:filter .3s">${gs.ans.em}</div>`;
      h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + gs.opts.map(o => {
        const mark = gs.res && o.id === gs.ans.id ? 'outline:3px solid #86efac;' : gs.picked === o.id && gs.res === 2 ? 'outline:3px solid #ef4444;' : '';
        return `<button class="btn" data-gk="${o.id}" style="margin:0;${mark}">${o.name}</button>`;
      }).join('') + '</div>';
      if (gs.res) h += `<button class="btn p" data-gn="1">다음 문제 ▶</button><p style="text-align:center;font-size:12px;opacity:.8">${gs.ans.name}: ${ZONES[gs.ans.zone]} · ${wikiCond(gs.ans)}</p>`;
    } else {
      const A = S.bag[cmpA], B = S.bag[cmpB];
      h += '<p style="text-align:center;font-size:12px;opacity:.8">가방의 물고기 두 마리를 차례로 눌러서 비교해요</p><div class="pgrid">' + S.bag.slice(0, 24).map((it, i) => `<div class="pc ${i === cmpA ? 'on' : i === cmpB ? 'sel' : ''}" data-cp="${i}"><div class="e">${FISH[it.id].em}</div><b>${FISH[it.id].name.slice(0, 7)}</b>${fmtKg(it.w)}</div>`).join('') + '</div>';
      if (A && B) {
        h += `<div style="margin-top:8px"><div class="row" style="padding:6px 10px"><b style="flex:1;text-align:center">${FISH[A.id].em} ${FISH[A.id].name}</b><div style="flex:0 0 40px;text-align:center">VS</div><b style="flex:1;text-align:center">${FISH[B.id].em} ${FISH[B.id].name}</b></div>`;
        h += cmpRow('무게', A.w, B.w, fmtKg);
        h += cmpRow('값', A.v, B.v, v => '🪙 ' + fmt(v));
        h += cmpRow('등급', FISH[A.id].rar, FISH[B.id].rar, v => RAR[v].n);
        h += cmpRow('변이', A.m >= 0 ? MUT[A.m].m : 0, B.m >= 0 ? MUT[B.m].m : 0, v => v ? '×' + v : '없음');
        h += cmpRow('수족관', aqRate(A), aqRate(B), v => v.toFixed(1) + '/분');
        h += '</div>';
      }
    }
    return h;
  },
  bind(q) {
    q('[data-gt]').forEach(b => { b.onclick = () => { gsTab = b.dataset.gt; moreRender(); }; });
    q('[data-gk]').forEach(b => { b.onclick = () => { gsPick(+b.dataset.gk); moreRender(); }; });
    q('[data-gn]').forEach(b => { b.onclick = () => { gsNew(); moreRender(); }; });
    q('[data-cp]').forEach(b => {
      b.onclick = () => {
        const i = +b.dataset.cp;
        if (cmpA === i) cmpA = -1;
        else if (cmpB === i) cmpB = -1;
        else if (cmpA < 0) cmpA = i;
        else cmpB = i;
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🎯 위시리스트: 갖고 싶은 낚싯대 · 배 · 미끼를 골라 두면 얼마나 모았는지 알려 줘요
   ===================================================================== */
function wsItems() {
  const items = [];
  RODS.forEach((r, i) => { if (r.p && S.rods.indexOf(i) < 0) items.push({ id: 'rod:' + i, em: '🎣', n: r.n, price: r.p, t: '낚싯대' }); });
  BOATS.forEach((b, i) => { if (b.p && S.boats.indexOf(i) < 0) items.push({ id: 'boat:' + i, em: b.em || '🚤', n: b.n, price: b.p, t: '배' }); });
  items.push({ id: 'talent', em: '🌟', n: '재능 초기화', price: talResetCost(), t: '재능' });
  items.push({ id: 'aq', em: '🐠', n: '수조 칸 늘리기', price: aqUpCost() || 0, t: '수족관' });
  return items.filter(it => it.price > 0);
}
function wsData() { return xs('ws', { list: [], told: {}, done: 0 }); }
function wsFind(id) { return wsItems().find(x => x.id === id); }
function wsToggle(id) {
  const d = wsData(), i = d.list.indexOf(id);
  if (i >= 0) {
    d.list.splice(i, 1);
    delete d.told[id];
  } else if (d.list.length < 5) d.list.push(id);
  else { toast('위시리스트는 5개까지예요'); return false; }
  saveNow();
  return true;
}
function wsPct(it) { return Math.min(100, Math.floor(S.coins / it.price * 100)); }
function wsReadyList() { return wsData().list.map(wsFind).filter(it => it && S.coins >= it.price); }
XH.tick.push(() => {
  const d = wsData();
  d.list.forEach(id => {
    const it = wsFind(id);
    if (!it) return;
    if (S.coins >= it.price && !d.told[id]) {
      d.told[id] = 1;
      toast('🎯 ' + it.em + ' ' + it.n + ' 살 코인을 모았어요!', 3200);
      sfx(1000, .1);
    } else if (S.coins < it.price && d.told[id]) delete d.told[id];
  });
});
MORE.push({
  id: 'ws', em: '🎯', n: '위시리스트', d: '갖고 싶은 장비 목표',
  badge: () => wsReadyList().length > 0,
  html() {
    const d = wsData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">🪙 ${fmt(S.coins)} · 고른 목표 ${d.list.length}/5</p>`;
    d.list.forEach(id => {
      const it = wsFind(id);
      if (!it) return;
      const pct = wsPct(it);
      h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n}</b><small>🪙 ${fmt(it.price)} · ${pct >= 100 ? '살 수 있어요! (상점에서)' : '부족 ' + fmt(it.price - S.coins)}</small><div class="xp2"><i style="width:${pct}%;background:${pct >= 100 ? '#22c55e' : ''}"></i></div></div><button data-wx="${id}" class="red">✕</button></div>`;
    });
    h += '<h3>목표 고르기</h3><div class="pgrid">' + wsItems().slice(0, 30).map(it => `<div class="pc ${d.list.indexOf(it.id) >= 0 ? 'on' : ''}" data-wt="${it.id}"><div class="e">${it.em}</div><b>${it.n.slice(0, 8)}</b>🪙 ${fmt(it.price)}</div>`).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-wt]').forEach(b => { b.onclick = () => { wsToggle(b.dataset.wt); moreRender(); }; });
    q('[data-wx]').forEach(b => { b.onclick = () => { wsToggle(b.dataset.wx); moreRender(); }; });
  }
});

/* =====================================================================
   📈 활동 그래프: 최근 7일 동안 번 코인 · 잡은 물고기 · 희귀 물고기를 막대로 보여 줘요
   ===================================================================== */
function grData() { return xs('gr', { days: {}, last: null }); }
function grKeep() {
  const d = grData(), keys = Object.keys(d.days).sort();
  while (keys.length > 14) delete d.days[keys.shift()];
}
function grSnap() { return { e: S.st.earned, w: S.st.caught, r: S.st.rare, x: S.xp + S.lv * 1000 }; }
function grTickRun() {
  const d = grData(), now = grSnap(), day = xDay();
  if (!d.last) { d.last = now; return; }
  const row = d.days[day] || (d.days[day] = { e: 0, w: 0, r: 0, x: 0 });
  ['e', 'w', 'r', 'x'].forEach(k => {
    const diff = now[k] - (d.last[k] || 0);
    if (diff > 0) row[k] += diff;
  });
  d.last = now;
  grKeep();
}
let grT = 0;
XH.tick.push(dt => {
  grT += dt;
  if (grT < 5) return;
  grT = 0;
  grTickRun();
});
function grLast7() {
  const d = grData(), out = [];
  for (let i = 6; i >= 0; i--) {
    const key = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), row = d.days[key] || { e: 0, w: 0, r: 0, x: 0 };
    out.push({ key, label: key.slice(8, 10), e: row.e, w: row.w, r: row.r, x: row.x });
  }
  return out;
}
const GR_METRICS = [
  { id: 'e', em: '🪙', n: '번 코인', col: '#fde047' },
  { id: 'w', em: '🐟', n: '잡은 물고기', col: '#22d3ee' },
  { id: 'r', em: '💎', n: '희귀 이상', col: '#c084fc' },
  { id: 'x', em: '⭐', n: '얻은 경험치', col: '#86efac' }
];
let grMetric = 'e';
MORE.push({
  id: 'gr', em: '📈', n: '활동 그래프', d: '최근 7일 기록',
  html() {
    grTickRun();
    const rows = grLast7(), met = GR_METRICS.find(m => m.id === grMetric);
    const max = Math.max(1, Math.max.apply(null, rows.map(r => r[grMetric])));
    const total = rows.reduce((a, r) => a + r[grMetric], 0);
    let h = '<div class="tabs">' + GR_METRICS.map(m => `<button data-gm="${m.id}" class="${m.id === grMetric ? 'on' : ''}">${m.em} ${m.n}</button>`).join('') + '</div>';
    h += `<p style="text-align:center;font-size:13px">최근 7일 합계 <b>${fmt(total)}</b> · 하루 평균 ${fmt(total / 7)}</p>`;
    h += '<div style="display:flex;align-items:flex-end;gap:6px;height:130px;padding:6px;background:#0b1226;border-radius:14px">';
    rows.forEach(r => {
      const v = r[grMetric], ht = Math.max(3, Math.round(v / max * 100));
      h += `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><small style="font-size:10px">${v ? fmt(v) : ''}</small><div style="width:100%;height:${ht}%;background:${met.col};border-radius:6px 6px 2px 2px;opacity:${v ? 1 : .25}"></div></div>`;
    });
    h += '</div><div style="display:flex;gap:6px;padding:0 6px">' + rows.map(r => `<small style="flex:1;text-align:center;opacity:.8">${r.label}일</small>`).join('') + '</div>';
    h += '<p style="text-align:center;font-size:12px;opacity:.75">게임을 켜 둔 동안 기록돼요</p>';
    return h;
  },
  bind(q) { q('[data-gm]').forEach(b => { b.onclick = () => { grMetric = b.dataset.gm; moreRender(); }; }); }
});

/* =====================================================================
   🔒 정리 창고: 아끼는 물고기는 잠가 두고, 조건을 골라 한꺼번에 팔아요
   (잠근 물고기는 이 화면의 판매에서 빠지고, 수족관 · 납품에도 쓰이지 않아요)
   ===================================================================== */
const STK_RULES = [
  { id: 'cmn', n: '일반 등급', f: it => FISH[it.id].rar === 0 },
  { id: 'low', n: '값 100 미만', f: it => it.v < 100 },
  { id: 'mid', n: '값 1,000 미만', f: it => it.v < 1000 },
  { id: 'nom', n: '변이 없는 것', f: it => it.m < 0 },
  { id: 'old', n: '앞쪽 절반', f: (it, i, n) => i < n / 2 },
  { id: 'bel', n: '값이 평균 이하', f: (it, i, n, avg) => it.v <= avg }
];
let stkRule = 'cmn', stkSel = {};
function stkLocked(it) { return !!it.lock; }
function stkSellable() { return S.bag.filter(it => !stkLocked(it)); }
function stkMatches(rule) {
  const r = STK_RULES.find(x => x.id === rule), n = S.bag.length;
  const avg = n ? S.bag.reduce((a, b) => a + b.v, 0) / n : 0;
  const out = [];
  S.bag.forEach((it, i) => { if (!stkLocked(it) && r.f(it, i, n, avg)) out.push(i); });
  return out;
}
function stkSellIdx(list) {
  const set = {};
  list.forEach(i => { set[i] = 1; });
  let total = 0, n = 0;
  const keep = [];
  S.bag.forEach((it, i) => {
    if (set[i] && !stkLocked(it)) {
      total += Math.round(it.v * sellMul());
      n++;
    } else keep.push(it);
  });
  if (!n) return 0;
  S.bag = keep;
  S.coins += total;
  S.st.earned += total;
  sfx(1000, .1);
  toast('🪙 ' + n + '마리 판매 +' + fmt(total), 2200);
  stkSel = {};
  afterEco();
  return total;
}
function stkToggleLock(i) {
  const it = S.bag[i];
  if (!it) return false;
  it.lock = it.lock ? 0 : 1;
  if (!it.lock) delete it.lock;
  return true;
}
function stkLockBest(n) {
  const order = S.bag.map((it, i) => i).sort((a, b) => S.bag[b].v - S.bag[a].v).slice(0, n);
  order.forEach(i => { S.bag[i].lock = 1; });
  return order.length;
}
function stkUnlockAll() {
  let n = 0;
  S.bag.forEach(it => { if (it.lock) { delete it.lock; n++; } });
  return n;
}
let stkTab = 'rule';
MORE.push({
  id: 'stk', em: '🔒', n: '정리 창고', d: '잠금 · 조건 판매',
  html() {
    const locked = S.bag.filter(stkLocked).length;
    let h = '<div class="tabs"><button data-st="rule" class="' + (stkTab === 'rule' ? 'on' : '') + '">🧹 조건 판매</button><button data-st="lock" class="' + (stkTab === 'lock' ? 'on' : '') + '">🔒 잠금</button></div>';
    h += `<p style="text-align:center;font-size:13px;opacity:.85">가방 ${S.bag.length}마리 · 잠금 ${locked}마리 · 이 화면에서 팔 수 있는 값 🪙 ${fmt(Math.round(stkSellable().reduce((a, b) => a + b.v, 0) * sellMul()))}</p>`;
    if (stkTab === 'rule') {
      h += '<div class="tabs" style="flex-wrap:wrap">' + STK_RULES.map(r => `<button data-sr="${r.id}" class="${stkRule === r.id ? 'on' : ''}">${r.n}</button>`).join('') + '</div>';
      const list = stkMatches(stkRule), val = Math.round(list.reduce((a, i) => a + S.bag[i].v, 0) * sellMul());
      h += `<div class="row"><div class="tx"><b>${STK_RULES.find(r => r.id === stkRule).n}</b><small>${list.length}마리 · 🪙 ${fmt(val)}</small></div><button data-sg="1" class="${list.length ? '' : 'dis'}">팔기</button></div>`;
      h += '<div class="pgrid">' + list.slice(0, 18).map(i => `<div class="pc"><div class="e">${FISH[S.bag[i].id].em}</div><b>${FISH[S.bag[i].id].name.slice(0, 7)}</b>🪙 ${fmt(S.bag[i].v)}</div>`).join('') + '</div>';
      if (list.length > 18) h += `<p style="text-align:center;font-size:12px;opacity:.7">그 밖에 ${list.length - 18}마리</p>`;
    } else {
      h += '<div style="display:flex;gap:8px"><button class="btn" data-sb="3" style="margin:0">비싼 3마리 잠그기</button><button class="btn" data-su="1" style="margin:0">모두 풀기</button></div>';
      h += '<div class="pgrid" style="margin-top:8px">' + S.bag.slice(0, 40).map((it, i) => `<div class="pc ${it.lock ? 'on' : ''}" data-sl="${i}"><div class="e">${it.lock ? '🔒' : FISH[it.id].em}</div><b>${FISH[it.id].name.slice(0, 7)}</b>🪙 ${fmt(it.v)}</div>`).join('') + '</div>';
    }
    return h;
  },
  bind(q) {
    q('[data-st]').forEach(b => { b.onclick = () => { stkTab = b.dataset.st; moreRender(); }; });
    q('[data-sr]').forEach(b => { b.onclick = () => { stkRule = b.dataset.sr; moreRender(); }; });
    q('[data-sg]').forEach(b => { b.onclick = () => { stkSellIdx(stkMatches(stkRule)); moreRender(); }; });
    q('[data-sl]').forEach(b => { b.onclick = () => { stkToggleLock(+b.dataset.sl); moreRender(); }; });
    q('[data-sb]').forEach(b => { b.onclick = () => { stkLockBest(+b.dataset.sb); moreRender(); }; });
    q('[data-su]').forEach(b => { b.onclick = () => { stkUnlockAll(); moreRender(); }; });
  }
});

/* =====================================================================
   🧭 길잡이: 지금 레벨에서 다음에 하면 좋은 일을 순서대로 알려 줘요
   🗺️ 성장 로드맵: 레벨별로 열리는 것들
   ===================================================================== */
function advTips() {
  const tips = [];
  const next = RODS.map((r, i) => ({ r, i })).filter(o => o.r.p && S.rods.indexOf(o.i) < 0).sort((a, b) => a.r.p - b.r.p)[0];
  if (next) tips.push({ em: '🎣', t: '다음 낚싯대: ' + next.r.n, d: S.coins >= next.r.p ? '코인이 충분해요! 상점에서 살 수 있어요.' : '🪙 ' + fmt(next.r.p - S.coins) + ' 더 필요해요.', p: S.coins >= next.r.p ? 9 : 4 });
  if (!S.boats.length) tips.push({ em: '🚤', t: '첫 배를 사 보세요', d: '배가 있으면 먼 바다로 나가고 원정대도 보낼 수 있어요.', p: 7 });
  else if (S.boats.length < 3 && S.lv >= 10) tips.push({ em: '⛵', t: '배를 더 모아요', d: '배가 많으면 원정대를 여러 번 보낼 수 있어요.', p: 3 });
  if (!curBait()) tips.push({ em: '🪱', t: '미끼를 장착해요', d: '미끼가 없으면 행운이 낮아요. 가방에서 골라요.', p: 8 });
  if (aqData().tanks.length < 3) tips.push({ em: '🐠', t: '수족관에 물고기를 넣어요', d: '넣어 둔 물고기가 시간이 지날수록 코인을 벌어요.', p: 6 });
  if (dxCount() < DX_FISH.length / 2) tips.push({ em: '📖', t: '도감을 채워요', d: dxCount() + '/' + DX_FISH.length + ' · 새 물고기를 잡으면 도감 보상도 받아요.', p: 5 });
  if (psCount() < ISLN.length) tips.push({ em: '🗺️', t: '새로운 섬을 찾아가요', d: '아직 못 가 본 섬이 ' + (ISLN.length - psCount()) + '곳 있어요.', p: 5 });
  if (S.rel > 0) tips.push({ em: '🔮', t: '인챈트 유물이 ' + S.rel + '개 있어요', d: '낚싯대에 인챈트를 해서 능력을 올려요.', p: 7 });
  if (S.bag.length > 80) tips.push({ em: '🎒', t: '가방이 가득 차 가요', d: '정리 창고에서 조건 판매를 해 보세요.', p: 8 });
  if (!optOn('auto')) tips.push({ em: '🤖', t: '자동 받기를 켜 보세요', d: '편의 설정에서 켜면 보상을 알아서 받아요.', p: 2 });
  if (acReady()) tips.push({ em: '🎁', t: '오늘 올클리어 보너스를 받아요', d: '더보기 › 오늘의 할 일에서 받을 수 있어요.', p: 9 });
  if (msAnyReady()) tips.push({ em: '🎣', t: '장비 숙련 보상이 있어요', d: '더보기 › 장비 숙련도에서 받아요.', p: 8 });
  if (!tips.length) tips.push({ em: '🌟', t: '모든 준비가 끝났어요!', d: '이제 마음껏 낚시를 즐겨요.', p: 1 });
  return tips.sort((a, b) => b.p - a.p).slice(0, 6);
}
const ROAD = [
  [1, '🎣', '낚시 시작', '부두에서 첫 물고기를 잡아요'],
  [5, '🪱', '미끼 활용', '미끼로 행운을 올려요'],
  [10, '🚤', '배와 원정', '먼 바다와 원정대가 열려요'],
  [15, '🏔️', '새로운 섬들', '섬을 돌아다니며 도감을 채워요'],
  [20, '🐠', '수족관 확장', '수조 칸을 늘려요'],
  [30, '🔮', '인챈트', '낚싯대를 강화해요'],
  [40, '🌊', '심해', '귀한 물고기가 나타나요'],
  [50, '🌟', '재능 완성', '재능 포인트를 모두 써요'],
  [60, '👑', '전설의 낚시꾼', '신화 이상을 노려요'],
  [80, '🏆', '낚시의 달인', '모든 도감과 업적 도전']
];
function roadStage() {
  let st = 0;
  ROAD.forEach((r, i) => { if (S.lv >= r[0]) st = i; });
  return st;
}
MORE.push({
  id: 'adv', em: '🧭', n: '길잡이 · 로드맵', d: '다음에 할 일 · 성장 단계',
  html() {
    let h = '<h3>🧭 지금 하면 좋은 일</h3>';
    advTips().forEach(t => { h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.t}</b><small>${t.d}</small></div></div>`; });
    h += '<h3>🗺️ 성장 로드맵</h3>';
    const st = roadStage();
    ROAD.forEach((r, i) => {
      const cur = i === st, done = S.lv >= r[0];
      h += `<div class="row" style="padding:6px 10px;opacity:${done ? 1 : .55};${cur ? 'outline:2px solid #38bdf8' : ''}"><div class="em" style="font-size:22px;flex-basis:30px">${done ? r[1] : '🔒'}</div><div class="tx"><b>Lv.${r[0]} ${r[2]}${cur ? ' ◀ 지금' : ''}</b><small>${r[3]}</small></div></div>`;
    });
    return h;
  }
});

/* =====================================================================
   📜 현상금 게시판: 하루 4개의 특별 의뢰 (구역 · 등급 · 변이 · 무게 조건)
   - 새로고침은 하루 두 번 (코인 사용)
   ===================================================================== */
const BT_KINDS = [
  { id: 'zone', mk: (r) => { const z = Math.floor(r() * 3); return { z, need: 4 + Math.floor(r() * 5), t: ZONES[z] + '에서 물고기 잡기' }; }, ok: (b, f) => f.zone === b.z },
  { id: 'rar', mk: (r) => { const q = 1 + Math.floor(r() * 3); return { q, need: 2 + Math.floor(r() * 3), t: RAR[q].n + ' 이상 물고기 잡기' }; }, ok: (b, f) => f.rar >= b.q },
  { id: 'mut', mk: (r) => ({ need: 1 + Math.floor(r() * 2), t: '변이 물고기 잡기' }), ok: (b, f, it) => it.m >= 0 },
  { id: 'heavy', mk: (r) => { const kg = [5, 10, 20, 50][Math.floor(r() * 4)]; return { kg, need: 1 + Math.floor(r() * 2), t: kg + 'kg 이상 물고기 잡기' }; }, ok: (b, f, it) => it.w >= b.kg },
  { id: 'night', mk: (r) => ({ need: 3 + Math.floor(r() * 4), t: '밤에 물고기 잡기' }), ok: () => isNight() },
  { id: 'any', mk: (r) => ({ need: 10 + Math.floor(r() * 10), t: '물고기 아무거나 잡기' }), ok: () => true }
];
function btData() { return xs('bt', { d: '', list: [], re: 0, done: 0 }); }
function btMake(seed) {
  const r = xRand(xHash(seed));
  const list = [];
  const kinds = BT_KINDS.slice().sort(() => r() - .5).slice(0, 4);
  kinds.forEach((k, i) => {
    const o = k.mk(r);
    o.k = k.id;
    o.got = 0;
    o.claim = 0;
    o.rw = { c: xScale(600 + o.need * 220 + i * 300), x: 50 + o.need * 12 };
    list.push(o);
  });
  return list;
}
function btEnsure() {
  const d = btData(), day = xDay();
  if (d.d !== day) {
    d.d = day;
    d.re = 0;
    d.list = btMake(day);
  }
  return d;
}
function btReroll() {
  const d = btEnsure();
  const cost = xScale(1500) * (d.re + 1);
  if (d.re >= 2) { toast('오늘은 새로고침을 다 썼어요'); return false; }
  if (S.coins < cost) { toast('🪙 ' + fmt(cost) + ' 필요해요'); return false; }
  S.coins -= cost;
  d.re++;
  d.list = btMake(xDay() + 'r' + d.re);
  toast('📜 의뢰를 새로 받았어요', 1600);
  saveNow();
  return true;
}
XH.catch.push((it, f) => {
  const d = btEnsure();
  d.list.forEach(b => {
    const k = BT_KINDS.find(x => x.id === b.k);
    if (b.got < b.need && k.ok(b, f, it)) {
      b.got++;
      if (b.got === b.need) toast('📜 현상금 완료: ' + b.t, 2200);
    }
  });
});
function btClaim(i) {
  const b = btEnsure().list[i];
  if (!b || b.claim || b.got < b.need) return false;
  b.claim = 1;
  toast('📜 현상금 보상 ' + xGive(b.rw), 2600);
  return true;
}
function btReady() { return btEnsure().list.some(b => !b.claim && b.got >= b.need); }
MORE.push({
  id: 'bt', em: '📜', n: '현상금 게시판', d: '오늘의 특별 의뢰 4개',
  badge: btReady,
  html() {
    const d = btEnsure();
    let h = '';
    d.list.forEach((b, i) => {
      const ok = b.got >= b.need;
      h += `<div class="row" style="flex-direction:column;align-items:stretch;opacity:${b.claim ? .55 : 1}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${b.t}</b><button data-bc="${i}" class="${ok && !b.claim ? '' : 'dis'}">${b.claim ? '완료' : ok ? '받기' : b.got + '/' + b.need}</button></div><div class="xp2"><i style="width:${Math.min(100, b.got / b.need * 100)}%"></i></div><small>보상 ${xRw(b.rw)}</small></div>`;
    });
    const cost = xScale(1500) * (d.re + 1);
    h += `<button class="btn" data-br="1" style="${d.re >= 2 ? 'opacity:.5' : ''}">🔄 의뢰 새로 받기 (${d.re}/2) · 🪙 ${fmt(cost)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-bc]').forEach(b => { b.onclick = () => { btClaim(+b.dataset.bc); moreRender(); }; });
    q('[data-br]').forEach(b => { b.onclick = () => { btReroll(); moreRender(); }; });
  }
});

/* =====================================================================
   🏅 시즌 패스: 낚시를 할수록 시즌 포인트가 쌓이고, 단계마다 보상을 받아요
   - 한 시즌은 4주(28일). 새 시즌이 시작되면 포인트가 처음부터예요.
   ===================================================================== */
const SEASON_DAYS = 28, SEASON_MAX = 30, SEASON_STEP = 60;
function ssNum() { return Math.floor(Date.now() / 864e5 / SEASON_DAYS); }
function ssLeft() { return SEASON_DAYS - (Math.floor(Date.now() / 864e5) % SEASON_DAYS); }
function ssData() {
  const d = xs('ss', { n: -1, pt: 0, got: {}, done: 0 });
  if (d.n !== ssNum()) {
    if (d.n >= 0) d.done++;
    d.n = ssNum();
    d.pt = 0;
    d.got = {};
  }
  return d;
}
function ssLv() { return Math.min(SEASON_MAX, Math.floor(ssData().pt / SEASON_STEP)); }
function ssAdd(n) {
  const d = ssData(), before = ssLv();
  d.pt += n;
  const after = ssLv();
  if (after > before) toast('🏅 시즌 ' + after + '단계 달성!', 2200);
}
XH.catch.push((it, f) => { ssAdd(4 + f.rar * 3 + (it.m >= 0 ? 6 : 0)); });
XH.lvl.push(() => { ssAdd(40); });
function ssReward(l) {
  const r = { c: xScale(800 + l * 260), x: 30 + l * 8 };
  if (l % 5 === 0) r.it = { crate2: 1 };
  else if (l % 2 === 0) r.it = { crate1: 1 };
  if (l % 10 === 0) r.rel = 1;
  if (l === SEASON_MAX) r.it = { chest: 2 };
  return r;
}
function ssReady(l) { return ssLv() >= l && !ssData().got[l]; }
function ssClaim(l) {
  if (!ssReady(l)) return false;
  ssData().got[l] = 1;
  toast('🏅 시즌 ' + l + '단계 보상 ' + xGive(ssReward(l)), 2800);
  return true;
}
function ssAnyReady() {
  for (let l = 1; l <= SEASON_MAX; l++) if (ssReady(l)) return true;
  return false;
}
function ssClaimAll() {
  let n = 0;
  for (let l = 1; l <= SEASON_MAX; l++) if (ssClaim(l)) n++;
  return n;
}
MORE.push({
  id: 'ss', em: '🏅', n: '시즌 패스', d: '4주 시즌 · 단계 보상',
  badge: ssAnyReady,
  html() {
    const d = ssData(), lv = ssLv(), into = lv >= SEASON_MAX ? SEASON_STEP : d.pt % SEASON_STEP;
    let h = `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between"><b>시즌 ${ssNum() % 100 + 1} · ${lv}/${SEASON_MAX}단계</b><span>남은 ${ssLeft()}일</span></div><div class="xp2"><i style="width:${into / SEASON_STEP * 100}%"></i></div><small>포인트 ${fmt(d.pt)} · 지난 시즌 ${d.done}번 완주 기록</small></div>`;
    if (ssAnyReady()) h += '<button class="btn p" data-sa="1" style="margin:8px 0">🎁 받을 수 있는 보상 모두 받기</button>';
    for (let l = 1; l <= SEASON_MAX; l++) {
      const got = d.got[l], ok = ssReady(l);
      h += `<div class="row" style="padding:5px 10px;opacity:${got ? .5 : lv >= l ? 1 : .7}"><div class="em" style="font-size:16px;flex-basis:36px">${l}</div><div class="tx"><small>${xRw(ssReward(l))}</small></div><button data-sc="${l}" class="${ok ? '' : 'dis'}">${got ? '✅' : ok ? '받기' : '🔒'}</button></div>`;
    }
    return h;
  },
  bind(q) {
    q('[data-sa]').forEach(b => { b.onclick = () => { ssClaimAll(); moreRender(); }; });
    q('[data-sc]').forEach(b => { b.onclick = () => { ssClaim(+b.dataset.sc); moreRender(); }; });
  }
});

/* =====================================================================
   🏝️ 섬 임무: 섬마다 정해진 목표를 채우면 보상 (섬별 잡은 수 · 희귀 수 · 변이 수)
   ===================================================================== */
const ISM_GOALS = [
  { id: 'n', n: '물고기 {x}마리', need: [20, 100, 400], k: 'n' },
  { id: 'r', n: '희귀 이상 {x}마리', need: [5, 30, 120], k: 'r' },
  { id: 'm', n: '변이 {x}마리', need: [2, 10, 40], k: 'm' }
];
function imData() { return xs('im', { c: {}, got: {} }); }
function imRow(i) {
  const c = imData().c;
  return c[i] || (c[i] = { n: 0, r: 0, m: 0 });
}
XH.catch.push((it, f) => {
  const r = imRow(typeof curIsl === 'number' ? curIsl : 0);
  r.n++;
  if (f.rar >= 1) r.r++;
  if (it.m >= 0) r.m++;
});
function imKey(i, g, t) { return i + ':' + g + ':' + t; }
function imReward(i, t) { return { c: xScale(1200 * (t + 1) * (t + 1) + i * 400), x: 60 * (t + 1), it: t === 2 ? { crate2: 1 } : (t === 1 ? { crate1: 1 } : undefined) }; }
function imReady(i, g, t) {
  const goal = ISM_GOALS[g];
  return imRow(i)[goal.k] >= goal.need[t] && !imData().got[imKey(i, g, t)];
}
function imClaim(i, g, t) {
  if (!imReady(i, g, t)) return false;
  imData().got[imKey(i, g, t)] = 1;
  const r = imReward(i, t);
  if (!r.it) delete r.it;
  toast('🏝️ ' + ISLN[i] + ' 임무 완료! ' + xGive(r), 2800);
  return true;
}
function imAnyReady() {
  for (let i = 0; i < ISLN.length; i++) for (let g = 0; g < 3; g++) for (let t = 0; t < 3; t++) if (imReady(i, g, t)) return true;
  return false;
}
function imClaimAll() {
  let n = 0;
  for (let i = 0; i < ISLN.length; i++) for (let g = 0; g < 3; g++) for (let t = 0; t < 3; t++) if (imClaim(i, g, t)) n++;
  return n;
}
let imIsl = 0;
MORE.push({
  id: 'im', em: '🏝️', n: '섬 임무', d: '섬마다 목표 · 보상',
  badge: imAnyReady,
  html() {
    let h = '<div class="tabs" style="flex-wrap:wrap">' + ISLN.map((n, i) => `<button data-ii="${i}" class="${i === imIsl ? 'on' : ''}">${ISLE[i]}</button>`).join('') + '</div>';
    if (imAnyReady()) h += '<button class="btn p" data-ia="1" style="margin:0 0 8px">🎁 받을 수 있는 보상 모두 받기</button>';
    const r = imRow(imIsl);
    h += `<div class="row"><div class="em">${ISLE[imIsl]}</div><div class="tx"><b>${ISLN[imIsl]}</b><small>잡은 수 ${fmt(r.n)} · 희귀 ${fmt(r.r)} · 변이 ${fmt(r.m)}</small></div></div>`;
    ISM_GOALS.forEach((g, gi) => {
      h += `<h3>${g.n.replace('{x}', '')}</h3>`;
      g.need.forEach((n, t) => {
        const got = imData().got[imKey(imIsl, gi, t)], ok = imReady(imIsl, gi, t);
        h += `<div class="row" style="padding:6px 10px;opacity:${got ? .55 : 1}"><div class="tx"><b>${g.n.replace('{x}', n)}</b><small>${fmt(Math.min(r[g.k], n))}/${n} · ${xRw(imReward(imIsl, t))}</small></div><button data-ig="${gi}:${t}" class="${ok ? '' : 'dis'}">${got ? '✅' : ok ? '받기' : '🔒'}</button></div>`;
      });
    });
    return h;
  },
  bind(q) {
    q('[data-ii]').forEach(b => { b.onclick = () => { imIsl = +b.dataset.ii; moreRender(); }; });
    q('[data-ia]').forEach(b => { b.onclick = () => { imClaimAll(); moreRender(); }; });
    q('[data-ig]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.ig.split(':');
        imClaim(imIsl, +a[0], +a[1]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🏆 업적 2집: 콤보 · 오늘의 어종 · 숙련 · 현상금 · 시즌 같은 새 기능의 업적을 더해요
   (기존 업적 목록 FI_ACH에 이어 붙어서 같은 화면에서 받아요)
   ===================================================================== */
function msTotalLv() {
  const d = msData();
  let n = 0;
  for (const i in d.rod) n += msLv(d.rod[i]);
  for (const i in d.bait) n += msLv(d.bait[i]);
  return n;
}
function imDoneCount() { return Object.keys(imData().got).length; }
function btCount() { return xs('btc', { n: 0 }).n; }
function imTotalCaught() {
  const c = imData().c;
  let n = 0;
  for (const i in c) n += c[i].n;
  return n;
}
function stkLockedCount() { return S.bag.filter(it => it.lock).length; }
XH.catch.push(() => { /* 현상금 완료 횟수는 완료 알림을 세어요 */ });
const ACH2 = [
  { id: 'cb10', em: '🔥', n: '불붙은 손', d: '10연속 성공', v: () => cbData().best, g: 10, r: { c: 4000 } },
  { id: 'cb25', em: '🔥', n: '멈추지 않는 낚시', d: '25연속 성공', v: () => cbData().best, g: 25, r: { c: 25000, it: { crate2: 1 } } },
  { id: 'cb40', em: '🔥', n: '콤보의 신', d: '40연속 성공', v: () => cbData().best, g: 40, r: { c: 80000, it: { chest: 2 } } },
  { id: 'tf5', em: '🎯', n: '표적 명중', d: '오늘의 어종 5번', v: () => tfData().total, g: 5, r: { c: 8000 } },
  { id: 'tf30', em: '🎯', n: '오늘의 달인', d: '오늘의 어종 30번', v: () => tfData().total, g: 30, r: { c: 60000, it: { chest: 1 } } },
  { id: 'tfs7', em: '📆', n: '일주일의 약속', d: '오늘의 어종 7일 연속', v: () => tfData().streak, g: 7, r: { c: 30000, it: { crate2: 2 } } },
  { id: 'ms5', em: '🛠️', n: '손에 익은 장비', d: '장비 숙련 합계 5단계', v: msTotalLv, g: 5, r: { c: 6000 } },
  { id: 'ms20', em: '🛠️', n: '장비의 달인', d: '장비 숙련 합계 20단계', v: msTotalLv, g: 20, r: { c: 60000, it: { crate2: 2 } } },
  { id: 'md1', em: '🧬', n: '변이 첫 발견', d: '변이 도감 5종', v: mdSeen, g: 5, r: { c: 4000 } },
  { id: 'md2', em: '🧬', n: '변이 전문가', d: '변이 도감 전부', v: mdSeen, g: MUT.length, r: { c: 150000, it: { chest: 2 } } },
  { id: 'ac1', em: '🎁', n: '하루를 꽉 채웠어요', d: '올클리어 보너스 1번', v: () => acData().total, g: 1, r: { c: 5000 } },
  { id: 'ac10', em: '🎁', n: '성실의 증거', d: '올클리어 보너스 10번', v: () => acData().total, g: 10, r: { c: 60000, it: { chest: 2 } } },
  { id: 'gs10', em: '🔎', n: '그림자 박사', d: '그림자 퀴즈 정답 10개', v: () => gsData().right, g: 10, r: { c: 5000 } },
  { id: 'gs100', em: '🔎', n: '그림자 대가', d: '그림자 퀴즈 정답 100개', v: () => gsData().right, g: 100, r: { c: 50000, it: { crate2: 2 } } },
  { id: 'gsb5', em: '🔎', n: '눈썰미', d: '그림자 퀴즈 5연속 정답', v: () => gsData().best, g: 5, r: { c: 12000 } },
  { id: 'im3', em: '🏝️', n: '섬 임무 시작', d: '섬 임무 3개 완료', v: imDoneCount, g: 3, r: { c: 8000 } },
  { id: 'im20', em: '🏝️', n: '섬 임무 달인', d: '섬 임무 20개 완료', v: imDoneCount, g: 20, r: { c: 80000, it: { chest: 2 } } },
  { id: 'im72', em: '🏝️', n: '섬의 지배자', d: '섬 임무 72개 모두 완료', v: imDoneCount, g: 72, r: { c: 600000, it: { chest: 5 }, rel: 3 } },
  { id: 'ss10', em: '🏅', n: '시즌 10단계', d: '시즌 포인트 600', v: () => ssData().pt, g: 600, r: { c: 8000 } },
  { id: 'ss30', em: '🏅', n: '시즌 만렙', d: '시즌 포인트 1,800', v: () => ssData().pt, g: 1800, r: { c: 90000, it: { chest: 2 } } },
  { id: 'hl1', em: '🌙', n: '올빼미 낚시꾼', d: '밤에 50마리', v: () => hlData().night, g: 50, r: { c: 10000 } },
  { id: 'hl2', em: '☀️', n: '아침형 낚시꾼', d: '낮에 200마리', v: () => hlData().day, g: 200, r: { c: 12000 } },
  { id: 'hl3', em: '☁️', n: '날씨 사냥꾼', d: '날씨 물고기 30마리', v: () => hlData().wx, g: 30, r: { c: 30000, it: { crate2: 1 } } },
  { id: 'op1', em: '🤖', n: '게으른 낚시꾼', d: '자동 받기 20개', v: () => optData().n, g: 20, r: { c: 5000 } },
  { id: 'stk1', em: '🔒', n: '보물 창고', d: '물고기 5마리 잠금', v: stkLockedCount, g: 5, r: { c: 3000 } },
  { id: 'ws1', em: '🎯', n: '목표가 있는 사람', d: '위시리스트 3개 고르기', v: () => wsData().list.length, g: 3, r: { c: 4000 } },
  { id: 'lk1', em: '🔮', n: '운이 좋은 날', d: '행운의 물고기 5마리', v: () => xs('lkc', { n: 0 }).n, g: 5, r: { c: 8000 } },
  { id: 'tt1', em: '🌟', n: '길잡이를 따라', d: '레벨 40 달성', v: () => S.lv, g: 40, r: { c: 40000, it: { crate2: 2 } } },
  { id: 'tt2', em: '👑', n: '낚시의 달인', d: '레벨 80 달성', v: () => S.lv, g: 80, r: { c: 300000, it: { chest: 4 }, rel: 2 } },
  { id: 'tt3', em: '🎣', n: '낚시꾼의 길', d: '물고기 5,000마리', v: () => S.st.caught, g: 5000, r: { c: 150000, it: { chest: 3 } } }
];
ACH2.forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });
// 행운의 물고기를 잡은 횟수 (오늘의 운세 모듈이 값을 올려 준 것을 센다)
XH.catch.push((it) => { if (it.lucky) xs('lkc', { n: 0 }).n++; });

/* =====================================================================
   🎣 낚싯대 진열장: 가진 낚싯대와 아직 못 가진 낚싯대의 능력을 비교해요
   ===================================================================== */
function rsStat(r) {
  return [
    ['🍀 행운', Math.round(r.luck * 100) + '%'],
    ['🎛️ 조작', Math.round(r.ctl * 100)],
    ['⚡ 입질', (1 / r.lure).toFixed(2) + '배'],
    ['💪 힘', '×' + r.str.toFixed(2)],
    ['📏 거리', r.rng + 'm'],
    ['⚖️ 최대', fmtKg(r.maxkg)]
  ];
}
let rsSel = 0, rsFilter = 'all';
function rsList() {
  return RODS.map((r, i) => ({ r, i })).filter(o => rsFilter === 'all' || (rsFilter === 'own' ? S.rods.indexOf(o.i) >= 0 : S.rods.indexOf(o.i) < 0));
}
function rsBest(key) {
  let best = -1, bv = -1;
  S.rods.forEach(i => {
    const v = key === 'lure' ? 1 / RODS[i].lure : RODS[i][key];
    if (v > bv) { bv = v; best = i; }
  });
  return best;
}
MORE.push({
  id: 'rs', em: '🖼️', n: '낚싯대 진열장', d: '낚싯대 능력 비교',
  html() {
    const list = rsList();
    if (rsSel >= RODS.length) rsSel = 0;
    const o = RODS[rsSel], own = S.rods.indexOf(rsSel) >= 0;
    let h = '<div class="tabs"><button data-rf="all" class="' + (rsFilter === 'all' ? 'on' : '') + '">전체</button><button data-rf="own" class="' + (rsFilter === 'own' ? 'on' : '') + '">보유</button><button data-rf="no" class="' + (rsFilter === 'no' ? 'on' : '') + '">미보유</button></div>';
    h += '<div class="pgrid">' + list.map(x => `<div class="pc ${x.i === rsSel ? 'on' : ''}" data-rp="${x.i}"><div class="e">${S.rods.indexOf(x.i) >= 0 ? '🎣' : '🔒'}</div><b>${x.r.n.slice(0, 8)}</b>${x.r.p ? '🪙 ' + fmt(x.r.p) : '기본'}</div>`).join('') + '</div>';
    h += `<div class="row" style="flex-direction:column;align-items:stretch;margin-top:8px"><div style="display:flex;justify-content:space-between"><b>${o.n}</b><span>${own ? '보유 중' : o.p ? '🪙 ' + fmt(o.p) : '기본'}</span></div>`;
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:6px">' + rsStat(o).map(s => `<div style="background:#0b1226;border-radius:8px;padding:6px 8px;font-size:12px;display:flex;justify-content:space-between"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('') + '</div>';
    if (o.pas) h += `<small style="margin-top:6px">✨ 특수 능력: ${o.pas}</small>`;
    const cur = RODS[S.rod];
    if (!own) {
      h += `<small style="margin-top:6px">지금 낚싯대(${cur.n})와 비교: 행운 ${(o.luck - cur.luck) >= 0 ? '+' : ''}${Math.round((o.luck - cur.luck) * 100)}% · 힘 ${(o.str - cur.str) >= 0 ? '+' : ''}${(o.str - cur.str).toFixed(2)}</small>`;
    }
    h += '</div>';
    const bl = rsBest('luck'), bs = rsBest('str');
    h += `<p style="text-align:center;font-size:12px;opacity:.8">보유 중 최고 행운: ${RODS[bl] ? RODS[bl].n : '-'} · 최고 힘: ${RODS[bs] ? RODS[bs].n : '-'}</p>`;
    return h;
  },
  bind(q) {
    q('[data-rf]').forEach(b => { b.onclick = () => { rsFilter = b.dataset.rf; moreRender(); }; });
    q('[data-rp]').forEach(b => { b.onclick = () => { rsSel = +b.dataset.rp; moreRender(); }; });
  }
});

/* =====================================================================
   🧩 물고기 세트 수집: 테마별 세트를 모두 잡으면 보너스
   (도감에 기록된 물고기 기준으로 자동 계산돼요)
   ===================================================================== */
function setDefs() {
  const out = [];
  [0, 1, 2].forEach(z => {
    const list = DX_FISH.filter(f => f.zone === z && f.rar <= 1).map(f => f.id);
    if (list.length) out.push({ id: 'z' + z + 'c', n: ZONES[z] + ' 기본 세트', em: ['🌊', '🐠', '🦑'][z], ids: list, rw: { c: xScale(8000 + z * 6000), x: 200, it: { crate1: 2 } } });
  });
  [0, 1, 2].forEach(z => {
    const list = DX_FISH.filter(f => f.zone === z && f.rar >= 2).map(f => f.id);
    if (list.length) out.push({ id: 'z' + z + 'h', n: ZONES[z] + ' 귀한 세트', em: ['💎', '👑', '🔱'][z], ids: list, rw: { c: xScale(30000 + z * 20000), x: 600, it: { crate2: 2 } } });
  });
  out.push({ id: 'ngt', n: '밤의 손님 세트', em: '🌙', ids: DX_FISH.filter(f => f.night).map(f => f.id), rw: { c: xScale(40000), x: 800, it: { chest: 1 } } });
  out.push({ id: 'wxs', n: '날씨 세트', em: '⛈️', ids: DX_FISH.filter(f => f.wx).map(f => f.id), rw: { c: xScale(60000), x: 1000, it: { chest: 1 } } });
  ISLN.forEach((n, i) => {
    const list = DX_FISH.filter(f => f.reg === i).map(f => f.id);
    if (list.length >= 2) out.push({ id: 'i' + i, n: n + ' 세트', em: ISLE[i], ids: list, rw: { c: xScale(15000 + i * 5000), x: 400, it: { crate2: 1 } } });
  });
  return out.filter(s => s.ids.length > 0);
}
const SETS = setDefs();
function stData() { return xs('st', { claim: {} }); }
function stHave(s) { return s.ids.filter(id => S.dex[id]).length; }
function stReady(s) { return !stData().claim[s.id] && stHave(s) >= s.ids.length; }
function stClaim(id) {
  const s = SETS.find(x => x.id === id);
  if (!s || !stReady(s)) return false;
  stData().claim[id] = 1;
  toast('🧩 ' + s.n + ' 완성! ' + xGive(s.rw), 3200);
  return true;
}
function stAnyReady() { return SETS.some(stReady); }
function stClaimAll() {
  let n = 0;
  SETS.forEach(s => { if (stClaim(s.id)) n++; });
  return n;
}
let stOpen = '';
MORE.push({
  id: 'set', em: '🧩', n: '세트 수집', d: '테마별 물고기 세트',
  badge: stAnyReady,
  html() {
    const done = SETS.filter(s => stData().claim[s.id]).length;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">완성한 세트 ${done}/${SETS.length}</p>`;
    if (stAnyReady()) h += '<button class="btn p" data-sa="1" style="margin:0 0 8px">🎁 완성한 세트 보상 모두 받기</button>';
    SETS.forEach(s => {
      const have = stHave(s), ok = stReady(s), got = stData().claim[s.id], open = stOpen === s.id;
      h += `<div class="row" style="flex-direction:column;align-items:stretch;opacity:${got ? .6 : 1}"><div style="display:flex;justify-content:space-between;gap:8px;cursor:pointer" data-so="${s.id}"><b>${s.em} ${s.n}</b><span>${have}/${s.ids.length}</span></div><div class="xp2"><i style="width:${have / s.ids.length * 100}%"></i></div><small>보상 ${xRw(s.rw)}</small>`;
      if (open) h += '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">' + s.ids.map(id => `<span style="font-size:20px;opacity:${S.dex[id] ? 1 : .3}" title="${FISH[id].name}">${FISH[id].em}</span>`).join('') + '</div>';
      if (ok) h += `<button class="btn p" data-sg="${s.id}" style="margin:6px 0 0">받기</button>`;
      if (got) h += '<small>✅ 받았어요</small>';
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-sa]').forEach(b => { b.onclick = () => { stClaimAll(); moreRender(); }; });
    q('[data-sg]').forEach(b => { b.onclick = () => { stClaim(b.dataset.sg); moreRender(); }; });
    q('[data-so]').forEach(b => { b.onclick = () => { stOpen = stOpen === b.dataset.so ? '' : b.dataset.so; moreRender(); }; });
  }
});

/* =====================================================================
   📊 어시장 시세: 매일 바뀌는 물고기 값. 시세가 높은 날 팔면 더 받아요
   - 이 화면의 '시세로 팔기'로만 적용돼요. 시세는 하루 동안 같아요.
   ===================================================================== */
const MK_FAM = [
  { n: '일반 어종', em: '🐟', f: f => f.rar === 0 },
  { n: '희귀 어종', em: '🐠', f: f => f.rar === 1 },
  { n: '에픽 어종', em: '🦈', f: f => f.rar === 2 },
  { n: '전설 이상', em: '🐉', f: f => f.rar >= 3 },
  { n: '연안 어종', em: '🌊', f: f => f.zone === 0 },
  { n: '심해 어종', em: '🦑', f: f => f.zone === 2 }
];
function mkIndex() {
  const rnd = xRand(xHash(xDay() + 'mk'));
  return MK_FAM.map(() => Math.round((0.8 + rnd() * 0.7) * 100) / 100);
}
function mkMul(f) {
  const idx = mkIndex();
  let best = 1;
  MK_FAM.forEach((m, i) => { if (m.f(f) && idx[i] > best) best = idx[i]; });
  const worst = MK_FAM.reduce((a, m, i) => (m.f(f) && idx[i] < a ? idx[i] : a), 9);
  return worst < 1 && best <= 1 ? worst : best;
}
function mkValue(it) { return Math.round(it.v * sellMul() * mkMul(FISH[it.id])); }
function mkData() { return xs('mk', { gain: 0, n: 0 }); }
function mkSellBest() {
  const rows = S.bag.map((it, i) => ({ it, i, m: mkMul(FISH[it.id]) })).filter(o => !o.it.lock && o.m > 1);
  if (!rows.length) { toast('시세가 높은 물고기가 없어요'); return 0; }
  let total = 0, extra = 0;
  const set = {};
  rows.forEach(o => {
    set[o.i] = 1;
    const base = Math.round(o.it.v * sellMul()), val = mkValue(o.it);
    total += val;
    extra += val - base;
  });
  S.bag = S.bag.filter((it, i) => !set[i]);
  S.coins += total;
  S.st.earned += total;
  mkData().gain += extra;
  mkData().n += rows.length;
  sfx(1000, .1);
  toast('📊 시세로 ' + rows.length + '마리 판매 +' + fmt(total) + ' (시세 덕분에 +' + fmt(extra) + ')', 3000);
  afterEco();
  return total;
}
function mkSellOne(i) {
  const it = S.bag[i];
  if (!it || it.lock) return false;
  const v = mkValue(it), base = Math.round(it.v * sellMul());
  S.bag.splice(i, 1);
  S.coins += v;
  S.st.earned += v;
  mkData().gain += v - base;
  mkData().n++;
  sfx(900, .08);
  afterEco();
  return true;
}
MORE.push({
  id: 'mk', em: '📊', n: '어시장 시세', d: '오늘의 물고기 값',
  html() {
    const idx = mkIndex();
    let h = '<h3>📊 오늘의 시세</h3>';
    MK_FAM.forEach((m, i) => {
      const v = idx[i], up = v > 1.05, down = v < .95;
      h += `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${m.em}</div><div class="tx"><b>${m.n}</b></div><b style="color:${up ? '#86efac' : down ? '#fca5a5' : '#fff'}">${up ? '▲' : down ? '▼' : '■'} ×${v.toFixed(2)}</b></div>`;
    });
    const good = S.bag.filter(it => !it.lock && mkMul(FISH[it.id]) > 1);
    h += `<button class="btn ${good.length ? 'p' : ''}" data-mb="1" style="margin-top:8px">📈 시세 높은 ${good.length}마리 팔기</button>`;
    h += `<p style="text-align:center;font-size:12px;opacity:.8">시세 덕분에 더 번 코인 ${fmt(mkData().gain)} · 시세 판매 ${fmt(mkData().n)}마리</p>`;
    h += '<h3>🎒 가방 (눌러서 한 마리 팔기)</h3><div class="pgrid">' + S.bag.slice(0, 30).map((it, i) => {
      const m = mkMul(FISH[it.id]);
      return `<div class="pc" data-ms="${i}"><div class="e">${it.lock ? '🔒' : FISH[it.id].em}</div><b>${FISH[it.id].name.slice(0, 7)}</b>🪙 ${fmt(mkValue(it))}<br><small style="color:${m > 1 ? '#86efac' : m < 1 ? '#fca5a5' : '#cbd5e1'}">×${m.toFixed(2)}</small></div>`;
    }).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-mb]').forEach(b => { b.onclick = () => { mkSellBest(); moreRender(); }; });
    q('[data-ms]').forEach(b => { b.onclick = () => { mkSellOne(+b.dataset.ms); moreRender(); }; });
  }
});

/* =====================================================================
   🧩 낚시 퀴즈 2집: 문제 은행을 서른 문제 더 늘려요 (같은 퀴즈 화면에서 나와요)
   ===================================================================== */
const QZ2 = [
  { q: '시즌 패스는 며칠마다 새로 시작할까요?', a: ['28일', '7일', '3일', '365일'], c: 0, e: '한 시즌은 4주(28일)예요. 새 시즌이 오면 포인트가 처음부터 시작해요.' },
  { q: '콤보가 끊기는 때는 언제일까요?', a: ['물고기를 놓쳤을 때', '밤이 되었을 때', '배를 탔을 때', '가방을 열었을 때'], c: 0, e: '놓치지 않고 연달아 잡아야 콤보가 이어져요.' },
  { q: '오늘의 어종을 잡으면 어떻게 될까요?', a: ['큰 보상을 받는다', '아무 일도 없다', '낚싯대가 사라진다', '가방이 줄어든다'], c: 0, e: '하루에 한 번 큰 보상을 받을 수 있어요.' },
  { q: '수족관에 넣은 물고기는 무엇을 줄까요?', a: ['시간이 지나면 코인', '새 낚싯대', '날씨', '밤낮 바꾸기'], c: 0, e: '비싼 물고기일수록 시간당 코인이 더 많이 쌓여요.' },
  { q: '변이 물고기는 일반 물고기보다 어떨까요?', a: ['값과 무게가 크다', '값이 싸다', '더 작다', '팔 수 없다'], c: 0, e: '변이는 값과 무게를 크게 올려 줘요.' },
  { q: '어시장 시세가 높을 때 팔면 어떨까요?', a: ['더 많은 코인을 받는다', '코인이 줄어든다', '팔 수 없다', '경험치가 오른다'], c: 0, e: '시세가 1보다 크면 같은 물고기를 더 비싸게 팔 수 있어요.' },
  { q: '낚시꾼이 가장 조용히 기다려야 하는 때는?', a: ['입질을 기다릴 때', '코인을 셀 때', '배를 살 때', '도감을 볼 때'], c: 0, e: '입질이 올 때까지 가만히 기다리는 것도 낚시의 일부예요.' },
  { q: '장비 숙련도는 무엇으로 오를까요?', a: ['그 장비로 많이 낚시하기', '코인 쓰기', '잠자기', '섬 이동'], c: 0, e: '같은 낚싯대와 미끼를 오래 쓸수록 숙련 단계가 올라요.' },
  { q: '정리 창고에서 잠근 물고기는?', a: ['조건 판매에서 빠진다', '자동으로 팔린다', '사라진다', '무거워진다'], c: 0, e: '잠금을 하면 실수로 팔 걱정이 없어요.' },
  { q: '위시리스트는 무엇을 도와줄까요?', a: ['갖고 싶은 장비 목표', '날씨 바꾸기', '물고기 불러오기', '시간 멈추기'], c: 0, e: '살 코인을 모으면 알려 줘요.' },
  { q: '해마는 누가 새끼를 낳을까요?', a: ['수컷', '암컷', '둘 다', '아무도'], c: 0, e: '해마는 수컷이 새끼를 낳아요.' },
  { q: '문어의 심장은 몇 개일까요?', a: ['3개', '1개', '2개', '8개'], c: 0, e: '문어는 심장이 세 개예요.' },
  { q: '상어의 뼈는 어떤 것일까요?', a: ['연골', '단단한 뼈', '뼈가 없다', '철'], c: 0, e: '상어는 말랑한 연골로 이루어져 있어요.' },
  { q: '복어는 위험하면 어떻게 할까요?', a: ['몸을 부풀린다', '소리를 낸다', '땅으로 올라간다', '색이 사라진다'], c: 0, e: '몸을 크게 부풀려서 적을 놀라게 해요.' },
  { q: '연어는 알을 낳으려고 어디로 돌아올까요?', a: ['태어난 강', '깊은 바다', '호수 바닥', '섬'], c: 0, e: '연어는 태어난 강으로 돌아와요.' },
  { q: '아귀가 먹이를 부르는 방법은?', a: ['머리의 등불', '큰 소리', '냄새', '춤'], c: 0, e: '머리에 달린 등불로 작은 물고기를 유혹해요.' },
  { q: '흰동가리가 사는 곳은?', a: ['말미잘 속', '모래 속', '배 밑', '구름 위'], c: 0, e: '말미잘의 독침에 보호받으며 살아요.' },
  { q: '전기뱀장어는 어떻게 사냥할까요?', a: ['전기로 기절시킨다', '독을 쏜다', '불을 낸다', '모래를 뿌린다'], c: 0, e: '강한 전기로 먹이를 기절시켜요.' },
  { q: '해파리에게 없는 것은?', a: ['뇌', '입', '촉수', '몸'], c: 0, e: '해파리는 뇌가 없어도 헤엄치고 먹이를 잡아요.' },
  { q: '오징어가 도망갈 때 뿜는 것은?', a: ['먹물', '물', '불꽃', '모래'], c: 0, e: '먹물로 적의 눈을 가려요.' },
  { q: '게가 편하게 걷는 방향은?', a: ['옆으로', '앞으로', '뒤로', '위로'], c: 0, e: '다리 구조 때문에 옆으로 걷는 게 가장 편해요.' },
  { q: '심해 물고기가 스스로 빛을 내는 이유는?', a: ['먹이 유인 · 소통', '추워서', '심심해서', '배고파서 우는 것'], c: 0, e: '어두운 심해에서 빛으로 먹이를 부르거나 신호를 보내요.' },
  { q: '큰 물고기를 잡을 때 필요한 것은?', a: ['좋은 낚싯대와 힘', '큰 가방', '아침 시간', '노래'], c: 0, e: '낚싯대의 힘이 모자라면 줄이 끊어져요.' },
  { q: '낚시 날씨 중 비는 어떤 영향을 줄까요?', a: ['특별한 물고기가 나온다', '아무 영향 없다', '낚시가 안 된다', '배가 빨라진다'], c: 0, e: '비 오는 날에만 나오는 물고기가 있어요.' },
  { q: '무지개 변이의 값 배수는 약 몇 배일까요?', a: ['3배 이상', '1배', '0.5배', '10000배'], c: 0, e: '무지개 변이는 값이 3배 넘게 올라요.' },
  { q: '낚시 대회 점수는 무엇일까요?', a: ['잡은 물고기 값', '레벨', '시간', '가방 크기'], c: 0, e: '하루 동안 잡은 물고기의 값이 점수가 돼요.' },
  { q: '납품 의뢰에 낸 물고기는 어떻게 될까요?', a: ['가방에서 빠진다', '더 커진다', '수족관으로 간다', '다시 돌아온다'], c: 0, e: '의뢰를 채우면 보상을 받는 대신 물고기가 사라져요.' },
  { q: '원정대는 게임을 꺼도 계속 흐를까요?', a: ['그렇다', '아니다', '밤에만', '비 올 때만'], c: 0, e: '시간이 지나면 돌아오니 나중에 받으면 돼요.' },
  { q: '섬 임무를 모두 채우면?', a: ['큰 보상을 받는다', '섬이 사라진다', '낚시가 어려워진다', '아무것도 없다'], c: 0, e: '섬마다 세 단계 목표가 있어요.' },
  { q: '올클리어 보너스를 받으려면?', a: ['오늘 할 일을 8개 이상 끝낸다', '코인 1억', '레벨 100', '친구 3명'], c: 0, e: '일일 · 주간 · 퀴즈 · 납품 같은 할 일을 8개 이상 마치면 받아요.' }
];
QZ2.forEach(x => { QZ.push(x); });
// 정답이 늘 첫 번째에 오지 않도록, 문제마다 보기 순서를 한 번씩 돌려 놓아요 (문제 글로 정한 값이라 항상 같아요)
QZ.forEach(x => {
  const k = xHash(x.q) % x.a.length;
  if (!k) return;
  x.a = x.a.slice(k).concat(x.a.slice(0, k));
  x.c = (x.c - k + x.a.length) % x.a.length;
});

/* =====================================================================
   🌤️ 낚시 예보: 지금 날씨와 시간, 보스 상태를 보고 어떤 낚시가 좋은지 알려 줘요
   ===================================================================== */
const FC_WX = [
  ['gold', '✨', '황금 시간'], ['rain', '🌧️', '비'], ['storm', '⛈️', '폭풍'], ['fog', '🌫️', '안개'],
  ['aurora', '🌌', '오로라'], ['eclipse', '🌑', '일식'], ['meteor', '☄️', '유성우'], ['blizz', '❄️', '눈보라'],
  ['dawn', '🌅', '새벽'], ['rainbow', '🌈', '무지개'], ['lightning', '⚡', '번개'], ['wind', '💨', '바람']
];
function fcActive() {
  return FC_WX.filter(w => W[w[0]] > 0);
}
function fcPhase() {
  const p = dayPhase();
  if (p < -0.15) return { em: '🌙', n: '밤', tip: '밤에만 나오는 물고기를 노려요' };
  if (p < 0.2) return { em: '🌅', n: '새벽 · 저녁', tip: '낮과 밤 물고기가 섞여요' };
  return { em: '☀️', n: '낮', tip: '무난하게 낚시하기 좋은 시간이에요' };
}
function fcFishNow() {
  const phase = isNight();
  const act = fcActive().map(w => w[0]);
  return DX_FISH.filter(f => {
    if (f.night && !phase) return false;
    if (f.wx && act.indexOf(f.wx) < 0 && !(f.wx === 'rain' && W.storm > 0)) return false;
    return !!(f.night || f.wx);
  });
}
function fcScore() {
  let s = 50;
  const a = fcActive().map(w => w[0]);
  ['gold', 'dawn', 'rainbow', 'aurora', 'meteor'].forEach(k => { if (a.indexOf(k) >= 0) s += 12; });
  ['rain', 'fog'].forEach(k => { if (a.indexOf(k) >= 0) s += 6; });
  if (a.indexOf('blizz') >= 0 || a.indexOf('storm') >= 0) s -= 4;
  if (isNight()) s += 4;
  if (BOSS.active) s += 15;
  return Math.max(10, Math.min(100, s));
}
MORE.push({
  id: 'fc', em: '🌤️', n: '낚시 예보', d: '지금 낚시하기 좋은가요?',
  html() {
    const ph = fcPhase(), act = fcActive(), score = fcScore(), fish = fcFishNow();
    let h = `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between"><b>${ph.em} ${ph.n}</b><b>낚시 지수 ${score}</b></div><div class="xp2"><i style="width:${score}%;background:${score >= 70 ? '#22c55e' : score >= 45 ? '#facc15' : '#f87171'}"></i></div><small>${ph.tip}</small></div>`;
    h += '<h3>지금 날씨</h3>';
    h += act.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + act.map(w => `<span style="background:#1e3a5f;border-radius:10px;padding:5px 10px;font-weight:900">${w[1]} ${w[2]} ${Math.ceil(W[w[0]])}초</span>`).join('') + '</div>' : '<p style="opacity:.8">특별한 날씨가 없어요</p>';
    if (BOSS.active) h += '<div class="row" style="margin-top:8px;outline:2px solid #f87171"><div class="em">🐙</div><div class="tx"><b>보스가 나타났어요!</b><small>좋은 낚싯대로 도전해 보세요</small></div></div>';
    else h += `<p style="font-size:12px;opacity:.75">다음 보스는 약 ${Math.max(0, Math.ceil(BOSS.next))}초 뒤에 올 수 있어요</p>`;
    h += `<h3>지금 노릴 수 있는 특별한 물고기 (${fish.length})</h3><div class="pgrid">` + fish.slice(0, 24).map(f => `<div class="pc"><div class="e">${f.em}</div><b>${f.name.slice(0, 7)}</b><small style="color:${RAR[f.rar].c}">${RAR[f.rar].n}</small></div>`).join('') + '</div>';
    if (!fish.length) h += '<p style="text-align:center;opacity:.75">조건이 맞는 특별한 물고기가 아직 없어요</p>';
    return h;
  }
});

/* =====================================================================
   🏆 트로피 진열장: 이룬 기록을 트로피로 모아 보여 줘요 (업적 · 세트 · 도감 · 숙련 · 시즌)
   ===================================================================== */
function trList() {
  const out = [];
  FI_ACH.forEach(a => { if (achData().claim[a.id]) out.push({ em: a.em, n: a.n, g: '업적' }); });
  SETS.forEach(s => { if (stData().claim[s.id]) out.push({ em: s.em, n: s.n, g: '세트' }); });
  if (mdData().claim.all) out.push({ em: '🧬', n: '변이 전부 발견', g: '도감' });
  ISLN.forEach((n, i) => { if (psData().claim[i]) out.push({ em: ISLE[i], n: n + ' 여권', g: '여행' }); });
  const ss = ssData();
  if (ss.done > 0) out.push({ em: '🏅', n: '시즌 완주 ×' + ss.done, g: '시즌' });
  return out;
}
const TR_GROUPS = ['업적', '세트', '도감', '여행', '시즌'];
let trGroup = '';
MORE.push({
  id: 'tr', em: '🏆', n: '트로피 진열장', d: '이룬 기록 모아 보기',
  html() {
    const all = trList(), list = all.filter(t => !trGroup || t.g === trGroup);
    let h = `<p style="text-align:center;font-size:13px">모은 트로피 <b>${all.length}</b>개</p>`;
    h += '<div class="tabs" style="flex-wrap:wrap"><button data-tg="" class="' + (!trGroup ? 'on' : '') + '">전체</button>' + TR_GROUPS.map(g => `<button data-tg="${g}" class="${trGroup === g ? 'on' : ''}">${g} ${all.filter(t => t.g === g).length}</button>`).join('') + '</div>';
    h += list.length ? '<div class="pgrid">' + list.map(t => `<div class="pc on"><div class="e">${t.em}</div><b>${t.n.slice(0, 9)}</b><small>${t.g}</small></div>`).join('') + '</div>' : '<p style="text-align:center;opacity:.75">아직 트로피가 없어요. 업적을 받아 보세요!</p>';
    return h;
  },
  bind(q) { q('[data-tg]').forEach(b => { b.onclick = () => { trGroup = b.dataset.tg; moreRender(); }; }); }
});

/* =====================================================================
   🌱 초보 가이드: 처음 시작하는 사람을 위한 열두 걸음 체크리스트 (끝내면 보너스)
   ===================================================================== */
const GD_STEPS = [
  { id: 'g1', n: '첫 물고기 잡기', ok: () => S.st.caught >= 1 },
  { id: 'g2', n: '물고기 10마리 잡기', ok: () => S.st.caught >= 10 },
  { id: 'g3', n: '레벨 5 달성', ok: () => S.lv >= 5 },
  { id: 'g4', n: '미끼 장착하기', ok: () => !!curBait() || msData().bait && Object.keys(msData().bait).length > 0 },
  { id: 'g5', n: '새 낚싯대 사기', ok: () => S.rods.length >= 2 },
  { id: 'g6', n: '도감 10종 채우기', ok: () => dxCount() >= 10 },
  { id: 'g7', n: '희귀 이상 물고기 잡기', ok: () => S.st.rare >= 1 },
  { id: 'g8', n: '일일 미션 1개 끝내기', ok: () => S.cnt.daily >= 1 },
  { id: 'g9', n: '배 사기', ok: () => S.boats.length >= 1 },
  { id: 'g10', n: '수족관에 물고기 넣기', ok: () => aqData().tanks.length >= 1 },
  { id: 'g11', n: '업적 1개 받기', ok: () => achCount() >= 1 },
  { id: 'g12', n: '다른 섬에 가 보기', ok: () => psCount() >= 2 }
];
const GD_RW = { c: 5000, x: 300, it: { crate2: 1 }, bi: { 3: 5 } };
function gdData() { return xs('gd', { all: 0 }); }
function gdDone() { return GD_STEPS.filter(s => s.ok()).length; }
function gdReady() { return gdDone() >= GD_STEPS.length && !gdData().all; }
function gdClaim() {
  if (!gdReady()) return false;
  gdData().all = 1;
  toast('🌱 초보 가이드 완료! ' + xGive(GD_RW), 3200);
  return true;
}
MORE.push({
  id: 'gd', em: '🌱', n: '초보 가이드', d: '열두 걸음 체크리스트',
  badge: gdReady,
  html() {
    const n = gdDone();
    let h = `<p style="text-align:center;font-size:13px">${n}/${GD_STEPS.length} 완료</p><div class="xp2"><i style="width:${n / GD_STEPS.length * 100}%"></i></div>`;
    h += `<button class="btn ${gdReady() ? 'p' : ''}" data-gc="1" style="margin:8px 0;${gdReady() || gdData().all ? '' : 'opacity:.55'}">${gdData().all ? '✅ 완료 보상을 받았어요' : '🎁 모두 끝내면 · ' + xRw(GD_RW)}</button>`;
    GD_STEPS.forEach((s, i) => {
      const ok = s.ok();
      h += `<div class="row" style="padding:6px 10px;opacity:${ok ? .6 : 1}"><div class="em" style="font-size:22px;flex-basis:30px">${ok ? '✅' : (i + 1)}</div><div class="tx"><b>${s.n}</b></div></div>`;
    });
    return h;
  },
  bind(q) { q('[data-gc]').forEach(b => { b.onclick = () => { gdClaim(); moreRender(); }; }); }
});

/* =====================================================================
   📋 내 낚시 대시보드: 한 화면에서 숫자로 보는 내 기록 (등급별 · 구역별 · 도감 · 가방)
   ===================================================================== */
function dbRarCounts() {
  const c = RAR.map(() => 0);
  DX_FISH.forEach(f => { const d = S.dex[f.id]; if (d) c[f.rar] += d.n; });
  return c;
}
function dbRarSeen() {
  const c = RAR.map(() => [0, 0]);
  DX_FISH.forEach(f => { c[f.rar][1]++; if (S.dex[f.id]) c[f.rar][0]++; });
  return c;
}
function dbBagStat() {
  const n = S.bag.length, tot = S.bag.reduce((a, b) => a + b.v, 0), mut = S.bag.filter(it => it.m >= 0).length;
  const best = S.bag.reduce((a, b) => (!a || b.v > a.v ? b : a), null);
  return { n, tot, mut, best };
}
function dbPerHour() {
  const rows = grLast7();
  const days = rows.filter(r => r.e > 0).length || 1;
  return Math.round(rows.reduce((a, r) => a + r.e, 0) / days);
}
MORE.push({
  id: 'db', em: '📋', n: '내 낚시 대시보드', d: '숫자로 보는 내 기록',
  html() {
    const seen = dbRarSeen(), cnt = dbRarCounts(), bag = dbBagStat();
    const cell = (a, b) => `<div style="background:#0b1226;border-radius:10px;padding:8px;text-align:center"><div style="font-size:11px;opacity:.75">${a}</div><b>${b}</b></div>`;
    let h = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">' + cell('레벨', S.lv) + cell('잡은 물고기', fmt(S.st.caught)) + cell('누적 코인', fmt(S.st.earned)) + cell('가장 큰 물고기', fmtKg(S.st.big)) + cell('완벽한 포획', fmt(S.cnt.perfect || 0)) + cell('보스 처치', fmt(S.cnt.boss || 0)) + '</div>';
    h += '<h3>등급별 도감 · 잡은 수</h3>';
    RAR.forEach((r, i) => {
      if (!seen[i][1]) return;
      h += `<div class="row" style="padding:6px 10px"><div class="tx"><b style="color:${r.c}">${r.n}</b><div class="xp2"><i style="width:${seen[i][0] / seen[i][1] * 100}%;background:${r.c}"></i></div></div><div style="text-align:right;font-size:12px">${seen[i][0]}/${seen[i][1]}<br>${fmt(cnt[i])}마리</div></div>`;
    });
    h += '<h3>가방</h3><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">' + cell('마리 수', bag.n) + cell('총 값', fmt(bag.tot)) + cell('변이', bag.mut) + '</div>';
    if (bag.best) h += `<div class="row" style="margin-top:6px"><div class="em">${FISH[bag.best.id].em}</div><div class="tx"><b>가방에서 가장 비싼 물고기</b><small>${FISH[bag.best.id].name} · 🪙 ${fmt(bag.best.v)}</small></div></div>`;
    h += `<h3>벌이</h3><p style="font-size:13px;margin:0">활동한 날 하루 평균 🪙 ${fmt(dbPerHour())} · 수족관에 쌓인 🪙 ${fmt(aqData().bank)}</p>`;
    return h;
  }
});

/* =====================================================================
   🪱 미끼 도감: 모든 미끼의 능력과, 그 미끼를 좋아하는 물고기를 한눈에 봐요
   ===================================================================== */
let bdSort = 'price', bdOpen = -1;
const BD_SORTS = [['price', '값'], ['pl', '선호 행운'], ['ul', '전체 행운'], ['lure', '입질'], ['res', '내구']];
function bdFans(i) { return DX_FISH.filter(f => (f.pb || []).indexOf(i) >= 0); }
function bdList() {
  return BAITS.map((b, i) => ({ b, i })).sort((a, c) => (c.b[bdSort] || 0) - (a.b[bdSort] || 0));
}
function bdBestFor(f) {
  const list = (f.pb || []).map(i => ({ i, b: BAITS[i] })).filter(o => o.b);
  if (!list.length) return null;
  list.sort((a, b) => (b.b.pl + b.b.ul) - (a.b.pl + a.b.ul));
  return list[0];
}
function bdOwned(i) { return S.bi[i] || 0; }
function bdEquip(i) {
  if (!bdOwned(i)) { toast('이 미끼가 가방에 없어요'); return false; }
  S.bait = i;
  toast(BAITS[i].em + ' ' + BAITS[i].n + ' 장착!', 1400);
  saveNow();
  return true;
}
MORE.push({
  id: 'bd', em: '🪱', n: '미끼 도감', d: '미끼 능력 · 좋아하는 물고기',
  html() {
    let h = '<div class="tabs" style="flex-wrap:wrap">' + BD_SORTS.map(s => `<button data-bs="${s[0]}" class="${bdSort === s[0] ? 'on' : ''}">${s[1]}순</button>`).join('') + '</div>';
    bdList().forEach(o => {
      const b = o.b, i = o.i, open = bdOpen === i, own = bdOwned(i);
      h += `<div class="row" style="flex-direction:column;align-items:stretch;opacity:${own ? 1 : .8}"><div style="display:flex;justify-content:space-between;gap:8px;cursor:pointer" data-bo="${i}"><b>${b.em} ${b.n}</b><span>${own ? '보유 ' + fmt(own) : '🪙 ' + fmt(b.price)}</span></div><small>선호 행운 +${b.pl}% · 전체 +${b.ul}% · 입질 +${b.lure}% · 내구 +${b.res}%</small>`;
      if (open) {
        const fans = bdFans(i);
        h += `<small style="margin-top:4px">좋아하는 물고기 ${fans.length}종</small><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">` + fans.slice(0, 30).map(f => `<span style="font-size:20px;opacity:${S.dex[f.id] ? 1 : .35}" title="${f.name}">${f.em}</span>`).join('') + '</div>';
        if (own) h += `<button class="btn ${S.bait === i ? 'dis' : ''}" data-be="${i}" style="margin:6px 0 0">${S.bait === i ? '장착 중' : '장착하기'}</button>`;
      }
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-bs]').forEach(b => { b.onclick = () => { bdSort = b.dataset.bs; moreRender(); }; });
    q('[data-bo]').forEach(b => { b.onclick = () => { bdOpen = bdOpen === +b.dataset.bo ? -1 : +b.dataset.bo; moreRender(); }; });
    q('[data-be]').forEach(b => { b.onclick = () => { bdEquip(+b.dataset.be); moreRender(); }; });
  }
});

/* =====================================================================
   ⚓ 선착장: 가진 배와 살 수 있는 배의 능력을 보고, 원정대가 어떻게 되는지 확인해요
   ===================================================================== */
function dkStats(b) {
  return [['🚀 속도', b.sp], ['🎛️ 조향', b.st], ['🪤 통발', b.cg + '개'], ['⭐ 필요 레벨', b.lv || '-']];
}
function dkOwned(i) { return S.boats.indexOf(i) >= 0; }
function dkNext() {
  return BOATS.map((b, i) => ({ b, i })).filter(o => !dkOwned(o.i) && o.b.p).sort((a, b) => a.b.p - b.b.p)[0];
}
function dkTotalValue() {
  return S.boats.reduce((a, i) => a + (BOATS[i].p || 0), 0);
}
let dkSel = 0;
MORE.push({
  id: 'dk', em: '⚓', n: '선착장', d: '배 능력 · 원정 현황',
  html() {
    if (dkSel >= BOATS.length) dkSel = 0;
    const ex = exData(), nx = dkNext();
    let h = `<div class="row"><div class="em">⛵</div><div class="tx"><b>내 배 ${S.boats.length}척 · 원정 칸 ${ex.list.length}/${exSlots()}</b><small>배 값 합계 🪙 ${fmt(dkTotalValue())} · 원정 완료 ${fmt(ex.done)}번</small></div></div>`;
    if (nx) h += `<div class="row"><div class="em">${nx.b.em || '🚤'}</div><div class="tx"><b>다음 배: ${nx.b.n}</b><small>🪙 ${fmt(nx.b.p)} · ${S.coins >= nx.b.p ? '살 수 있어요 (상점)' : '부족 ' + fmt(nx.b.p - S.coins)}</small></div></div>`;
    h += '<div class="pgrid">' + BOATS.map((b, i) => `<div class="pc ${i === dkSel ? 'on' : ''}" data-ds="${i}"><div class="e">${dkOwned(i) ? (b.em || '🚤') : '🔒'}</div><b>${b.n.slice(0, 8)}</b>${b.p ? '🪙 ' + fmt(b.p) : '기본'}</div>`).join('') + '</div>';
    const b = BOATS[dkSel];
    h += `<div class="row" style="flex-direction:column;align-items:stretch;margin-top:8px"><div style="display:flex;justify-content:space-between"><b>${b.em || '🚤'} ${b.n}</b><span>${dkOwned(dkSel) ? '보유 중' : b.p ? '🪙 ' + fmt(b.p) : '기본'}</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:6px">` + dkStats(b).map(s => `<div style="background:#0b1226;border-radius:8px;padding:6px 8px;font-size:12px;display:flex;justify-content:space-between"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('') + '</div></div>';
    return h;
  },
  bind(q) { q('[data-ds]').forEach(b => { b.onclick = () => { dkSel = +b.dataset.ds; moreRender(); }; }); }
});

/* =====================================================================
   🎯 오늘의 목표 정하기: 하루 목표(물고기 수 · 코인)를 직접 정하고, 이루면 보상을 받아요
   ===================================================================== */
const GL_OPTS = {
  fish: { n: '물고기', em: '🐟', steps: [10, 25, 50, 100, 200], rw: n => ({ c: xScale(n * 40), x: Math.round(n * .8) }) },
  coin: { n: '번 코인', em: '🪙', steps: [5000, 20000, 100000, 500000], rw: n => ({ c: Math.round(n * .15), x: Math.round(Math.sqrt(n) / 2) }) },
  rare: { n: '희귀 이상', em: '💎', steps: [3, 8, 20, 50], rw: n => ({ c: xScale(n * 700), x: n * 12, it: n >= 8 ? { crate2: 1 } : { crate1: 1 } }) }
};
function glData() {
  const d = xs('gl', { d: '', kind: 'fish', idx: 0, base: 0, done: 0, total: 0, streak: 0, last: '' });
  if (d.d !== xDay()) {
    d.d = xDay();
    d.done = 0;
    d.base = glCur(d.kind);
  }
  return d;
}
function glCur(kind) {
  return kind === 'fish' ? S.st.caught : kind === 'coin' ? S.st.earned : S.st.rare;
}
function glGoal() {
  const d = glData(), o = GL_OPTS[d.kind];
  return o.steps[Math.min(d.idx, o.steps.length - 1)];
}
function glProgress() {
  const d = glData();
  return Math.max(0, glCur(d.kind) - d.base);
}
function glSet(kind, idx) {
  const d = glData();
  if (d.done) { toast('오늘 목표는 이미 이뤘어요'); return false; }
  d.kind = kind;
  d.idx = idx;
  d.base = glCur(kind);
  saveNow();
  return true;
}
function glReady() { return !glData().done && glProgress() >= glGoal(); }
function glClaim() {
  if (!glReady()) return false;
  const d = glData(), o = GL_OPTS[d.kind], g = glGoal();
  d.done = 1;
  d.total++;
  d.streak = d.last === xDayAgo(1) ? d.streak + 1 : 1;
  d.last = xDay();
  const bonus = Math.min(1.5, 1 + d.streak * .05);
  const r = o.rw(g);
  r.c = Math.round(r.c * bonus);
  toast('🎯 오늘의 목표 달성! ' + xGive(r) + (bonus > 1 ? ' (연속 보너스 ×' + bonus.toFixed(2) + ')' : ''), 3400);
  return true;
}
MORE.push({
  id: 'gl', em: '🎯', n: '오늘의 목표', d: '하루 목표를 직접 정해요',
  badge: glReady,
  html() {
    const d = glData(), o = GL_OPTS[d.kind], g = glGoal(), p = Math.min(g, glProgress());
    let h = `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between"><b>${o.em} ${o.n} ${fmt(g)}${d.kind === 'coin' ? '' : '마리'}</b><span>${fmt(p)}/${fmt(g)}</span></div><div class="xp2"><i style="width:${p / g * 100}%"></i></div><small>보상 ${xRw(o.rw(g))} · 연속 ${d.streak}일 · 달성 ${d.total}번</small></div>`;
    h += `<button class="btn ${glReady() ? 'p' : ''}" data-gc="1" style="margin:8px 0;${glReady() || d.done ? '' : 'opacity:.55'}">${d.done ? '✅ 오늘 목표를 이뤘어요' : '🎁 목표 보상 받기'}</button>`;
    h += '<h3>목표 바꾸기 (오늘 처음부터 다시 세요)</h3>';
    Object.keys(GL_OPTS).forEach(k => {
      h += `<div style="margin-bottom:6px"><b style="font-size:13px">${GL_OPTS[k].em} ${GL_OPTS[k].n}</b><div class="tabs" style="flex-wrap:wrap;margin-top:4px">` + GL_OPTS[k].steps.map((n, i) => `<button data-gs="${k}:${i}" class="${d.kind === k && d.idx === i ? 'on' : ''}">${fmt(n)}</button>`).join('') + '</div></div>';
    });
    return h;
  },
  bind(q) {
    q('[data-gc]').forEach(b => { b.onclick = () => { glClaim(); moreRender(); }; });
    q('[data-gs]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.gs.split(':');
        glSet(a[0], +a[1]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   📝 낚시 메모장: 오늘 있었던 일이나 기억하고 싶은 것을 적어 두면 날짜별로 남아요
   ===================================================================== */
const NT_MAX = 40, NT_LEN = 120;
function ntData() { return xs('nt', { list: [] }); }
function ntAdd(text) {
  const t = String(text || '').trim().slice(0, NT_LEN);
  if (!t) { toast('내용을 적어 주세요'); return false; }
  const d = ntData();
  d.list.unshift({ d: xDay(), t, f: '' });
  if (d.list.length > NT_MAX) d.list.length = NT_MAX;
  saveNow();
  return true;
}
function ntDel(i) {
  const d = ntData();
  if (!d.list[i]) return false;
  d.list.splice(i, 1);
  saveNow();
  return true;
}
function ntAutoLine() {
  const best = S.st.big;
  return '오늘 잡은 물고기 ' + glProgress() + '마리 · 최고 기록 ' + fmtKg(best) + ' · Lv.' + S.lv;
}
MORE.push({
  id: 'nt', em: '📝', n: '낚시 메모장', d: '날짜별 한 줄 기록',
  html() {
    const d = ntData();
    let h = `<div class="row" style="flex-direction:column;align-items:stretch"><input id="ntIn" maxlength="${NT_LEN}" placeholder="기억하고 싶은 것을 적어요 (최대 ${NT_LEN}자)" style="width:100%;box-sizing:border-box;border:0;border-radius:10px;padding:10px;font-size:14px"><div style="display:flex;gap:8px;margin-top:6px"><button class="btn" data-na="1" style="margin:0;flex:1">저장</button><button class="btn" data-ns="1" style="margin:0;flex:1">오늘 기록 자동으로 적기</button></div></div>`;
    h += `<p style="text-align:center;font-size:12px;opacity:.75">메모 ${d.list.length}/${NT_MAX}</p>`;
    d.list.forEach((n, i) => {
      h += `<div class="row" style="padding:6px 10px"><div class="tx"><small>${n.d}</small><b style="font-size:13px;word-break:break-all">${esc(n.t)}</b></div><button data-nd="${i}" class="red">✕</button></div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-na]').forEach(b => {
      b.onclick = () => {
        const el = document.getElementById('ntIn');
        if (ntAdd(el && el.value)) moreRender();
      };
    });
    q('[data-ns]').forEach(b => { b.onclick = () => { ntAdd(ntAutoLine()); moreRender(); }; });
    q('[data-nd]').forEach(b => { b.onclick = () => { ntDel(+b.dataset.nd); moreRender(); }; });
  }
});

/* =====================================================================
   📅 낚시 연보: 처음 해낸 일들을 날짜와 함께 기록해서 보여 줘요
   (레벨 · 첫 희귀 · 첫 신화 · 첫 변이 · 기록 경신 등)
   ===================================================================== */
const CH_MAX = 60;
function chData() { return xs('ch', { list: [], seen: {}, start: '' }); }
function chAdd(key, em, text) {
  const d = chData();
  if (d.seen[key]) return false;
  d.seen[key] = 1;
  d.list.unshift({ d: xDay(), em, t: text });
  if (d.list.length > CH_MAX) d.list.length = CH_MAX;
  return true;
}
function chDays() {
  const d = chData();
  if (!d.start) d.start = xDay();
  return Math.max(1, Math.round((Date.parse(xDay()) - Date.parse(d.start)) / 864e5) + 1);
}
XH.catch.push((it, f) => {
  const d = chData();
  if (!d.start) d.start = xDay();
  if (f.rar >= 1) chAdd('r1', '💎', '첫 희귀 물고기: ' + f.name);
  if (f.rar >= 2) chAdd('r2', '💜', '첫 에픽 물고기: ' + f.name);
  if (f.rar >= 3) chAdd('r3', '🌟', '첫 전설 물고기: ' + f.name);
  if (f.rar >= 4) chAdd('r4', '🔥', '첫 신화 물고기: ' + f.name);
  if (it.m >= 0) chAdd('m0', '🧬', '첫 변이 물고기: ' + MUT[it.m].n + ' ' + f.name);
  if (f.boss) chAdd('boss', '🐙', '첫 보스 처치: ' + f.name);
  if (it.w >= 100) chAdd('w100', '⚖️', '100kg 넘는 물고기: ' + f.name);
  if (it.w >= 1000) chAdd('w1k', '⚖️', '1t 넘는 물고기: ' + f.name);
  if (S.st.caught === 100) chAdd('c100', '🎣', '물고기 100마리 달성');
  if (S.st.caught === 1000) chAdd('c1k', '🎣', '물고기 1,000마리 달성');
});
XH.lvl.push(lv => {
  [10, 20, 30, 40, 50, 60, 80, 100].forEach(n => { if (lv >= n) chAdd('lv' + n, '⭐', '레벨 ' + n + ' 달성'); });
});
XH.isl.push(i => { chAdd('isl' + i, ISLE[i], ISLN[i] + ' 첫 방문'); });
MORE.push({
  id: 'ch', em: '📅', n: '낚시 연보', d: '처음 해낸 일들',
  html() {
    const d = chData();
    let h = `<div class="row"><div class="em">🎣</div><div class="tx"><b>낚시를 시작한 지 ${chDays()}일째</b><small>시작일 ${d.start || xDay()} · 기록 ${d.list.length}개</small></div></div>`;
    h += d.list.length ? d.list.map(n => `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${n.em}</div><div class="tx"><b style="font-size:13px">${esc(n.t)}</b><small>${n.d}</small></div></div>`).join('') : '<p style="text-align:center;opacity:.75">처음 하는 일들이 여기에 기록돼요</p>';
    return h;
  }
});

/* =====================================================================
   🏆 업적 3집: 목표 · 메모 · 미끼 · 선착장 · 연보 같은 새 기능에 맞는 업적
   ===================================================================== */
const ACH3 = [
  { id: 'gl1', em: '🎯', n: '목표를 이루는 사람', d: '오늘의 목표 1번 달성', v: () => glData().total, g: 1, r: { c: 4000 } },
  { id: 'gl7', em: '🎯', n: '꾸준한 목표', d: '오늘의 목표 7번 달성', v: () => glData().total, g: 7, r: { c: 30000, it: { crate2: 1 } } },
  { id: 'gl30', em: '🎯', n: '목표의 달인', d: '오늘의 목표 30번 달성', v: () => glData().total, g: 30, r: { c: 150000, it: { chest: 2 } } },
  { id: 'nt1', em: '📝', n: '첫 메모', d: '메모 1개 남기기', v: () => ntData().list.length, g: 1, r: { c: 1500 } },
  { id: 'nt10', em: '📝', n: '기록하는 낚시꾼', d: '메모 10개 남기기', v: () => ntData().list.length, g: 10, r: { c: 10000 } },
  { id: 'ch5', em: '📅', n: '낚시 연대기', d: '연보 기록 5개', v: () => chData().list.length, g: 5, r: { c: 8000 } },
  { id: 'ch15', em: '📅', n: '살아 있는 역사', d: '연보 기록 15개', v: () => chData().list.length, g: 15, r: { c: 60000, it: { crate2: 2 } } },
  { id: 'bd1', em: '🪱', n: '미끼 연구가', d: '미끼 5종 사용해 보기', v: () => Object.keys(msData().bait).length, g: 5, r: { c: 6000 } },
  { id: 'dk1', em: '⚓', n: '작은 선단', d: '배 2척 보유', v: () => S.boats.length, g: 2, r: { c: 5000 } },
  { id: 'stg', em: '🧩', n: '세트 수집가', d: '세트 3개 완성', v: () => Object.keys(stData().claim).length, g: 3, r: { c: 20000, it: { crate2: 1 } } },
  { id: 'stg2', em: '🧩', n: '세트 마스터', d: '세트 10개 완성', v: () => Object.keys(stData().claim).length, g: 10, r: { c: 150000, it: { chest: 2 } } },
  { id: 'mk1', em: '📊', n: '시세를 읽는 눈', d: '시세 덕분에 코인 5,000 더 벌기', v: () => mkData().gain, g: 5000, r: { c: 12000 } },
  { id: 'gd1', em: '🌱', n: '초보 졸업', d: '초보 가이드 완료', v: () => gdData().all, g: 1, r: { c: 5000 } }
];
ACH3.forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });

/* =====================================================================
   🎪 낚시 축제 달력: 요일마다 다른 축제가 열려요. 축제 날에는 해당 물고기 값이 올라요
   (값 보너스는 잡을 때 물고기 값에 더해져요)
   ===================================================================== */
const FEST = [
  { n: '일요일 가족 낚시 한마당', em: '👨‍👩‍👧', d: '모든 물고기 값 +5%', f: () => true, b: .05 },
  { n: '월요일 일반 어종 장터', em: '🐟', d: '일반 등급 값 +20%', f: f => f.rar === 0, b: .2 },
  { n: '화요일 연안 축제', em: '🌊', d: '연안 구역 값 +15%', f: f => f.zone === 0, b: .15 },
  { n: '수요일 희귀 어종의 날', em: '💎', d: '희귀 등급 값 +20%', f: f => f.rar === 1, b: .2 },
  { n: '목요일 심해 탐험제', em: '🦑', d: '심해 구역 값 +15%', f: f => f.zone === 2, b: .15 },
  { n: '금요일 밤낚시 축제', em: '🌙', d: '밤 물고기 값 +25%', f: f => f.night, b: .25 },
  { n: '토요일 대어 대회', em: '🏆', d: '에픽 이상 값 +10%', f: f => f.rar >= 2, b: .1 }
];
function fsToday() { return FEST[new Date().getDay()]; }
function fsData() { return xs('fs', { gain: 0, n: 0 }); }
XH.catch.push((it, f) => {
  const fe = fsToday();
  if (!fe.f(f)) return;
  const e = Math.round(it.v * fe.b);
  if (e <= 0) return;
  it.v += e;
  fsData().gain += e;
  fsData().n++;
});
MORE.push({
  id: 'fs', em: '🎪', n: '낚시 축제 달력', d: '요일별 값 보너스',
  html() {
    const today = new Date().getDay(), fe = FEST[today], dn = ['일', '월', '화', '수', '목', '금', '토'];
    let h = `<div class="row" style="outline:2px solid #fb923c"><div class="em">${fe.em}</div><div class="tx"><b>오늘은 ${fe.n}!</b><small>${fe.d}</small></div></div>`;
    h += `<p style="text-align:center;font-size:12px;opacity:.8">축제 덕분에 더 번 코인 ${fmt(fsData().gain)} · 보너스를 받은 물고기 ${fmt(fsData().n)}마리</p><h3>이번 주 축제</h3>`;
    for (let k = 0; k < 7; k++) {
      const i = (today + k) % 7, x = FEST[i];
      h += `<div class="row" style="padding:6px 10px;opacity:${k ? .8 : 1}"><div class="em" style="font-size:22px;flex-basis:30px">${x.em}</div><div class="tx"><b>${dn[i]}요일 ${k ? '' : '(오늘)'}</b><small>${x.n} · ${x.d}</small></div></div>`;
    }
    return h;
  }
});

/* =====================================================================
   🥇 대어 순위표: 이웃 낚시꾼들의 이번 주 최고 기록과 내 기록을 견줘요
   - 내 기록은 이번 주에 잡은 가장 큰 물고기 (주가 바뀌면 처음부터)
   ===================================================================== */
const LD_NAMES = ['바다곰', '파란고래', '갈매기', '낚시왕', '조개', '산호', '돌고래', '초보낚시'];
function ldData() {
  const d = xs('ld', { w: -1, best: 0, id: -1, claim: {} });
  if (d.w !== xWeek()) { d.w = xWeek(); d.best = 0; d.id = -1; d.claim = {}; }
  return d;
}
XH.catch.push((it, f) => {
  const d = ldData();
  if (it.w > d.best) { d.best = it.w; d.id = f.id; }
});
function ldRows() {
  const rnd = xRand(xHash(xWeek() + 'ld')), mine = ldData();
  const base = Math.max(2, S.st.big * .35);
  const rows = LD_NAMES.map(n => ({ n, w: Math.round(base * (.3 + rnd() * 1.4) * 10) / 10, me: false }));
  rows.push({ n: '나', w: mine.best, me: true });
  return rows.sort((a, b) => b.w - a.w);
}
function ldRank() { return ldRows().findIndex(r => r.me) + 1; }
const LD_RW = [{ c: 20000, x: 400, it: { crate2: 1 } }, { c: 10000, x: 250 }, { c: 5000, x: 150 }];
function ldReady(i) { return mineRank() <= i + 1 && ldData().best > 0 && !ldData().claim[i]; }
function mineRank() { return ldRank(); }
function ldClaim(i) {
  if (!ldReady(i)) return false;
  ldData().claim[i] = 1;
  toast('🥇 순위 보상 ' + xGive({ c: xScale(LD_RW[i].c), x: LD_RW[i].x, it: LD_RW[i].it }), 3000);
  return true;
}
MORE.push({
  id: 'ld', em: '🥇', n: '대어 순위표', d: '이번 주 최고 기록 겨루기',
  badge: () => [0, 1, 2].some(ldReady),
  html() {
    const rows = ldRows(), d = ldData();
    let h = `<p style="text-align:center;font-size:13px">내 순위 <b>${ldRank()}위</b> / ${rows.length} · 이번 주 최고 ${d.best ? FISH[d.id].em + ' ' + fmtKg(d.best) : '기록 없음'}</p>`;
    rows.forEach((r, i) => { h += `<div class="row" style="padding:6px 10px;${r.me ? 'outline:2px solid #38bdf8' : ''}"><div class="em" style="font-size:18px;flex-basis:30px">${i + 1}</div><div class="tx"><b>${r.n}</b></div><b>${fmtKg(r.w)}</b></div>`; });
    h += '<h3>순위 보상 (이번 주)</h3>';
    LD_RW.forEach((r, i) => { h += `<div class="row" style="padding:6px 10px;opacity:${d.claim[i] ? .5 : 1}"><div class="tx"><b>${i + 1}위 이내</b><small>${xRw({ c: xScale(r.c), x: r.x, it: r.it })}</small></div><button data-lc="${i}" class="${ldReady(i) ? '' : 'dis'}">${d.claim[i] ? '✅' : ldReady(i) ? '받기' : '🔒'}</button></div>`; });
    return h;
  },
  bind(q) { q('[data-lc]').forEach(b => { b.onclick = () => { ldClaim(+b.dataset.lc); moreRender(); }; }); }
});

/* =====================================================================
   🧭 바다 탐험 공통: 매 프레임 알림 · 물 위 위치 고르기 · 3D 표식 도우미
   ===================================================================== */
const { MATS, CHARMS, SPOTS, FLOTS, LETTERS, CREATURES, SURGES } = window.FD.XD;
XH.frame = [];
const _xpUpdate = update;
update = function (dt) {
  _xpUpdate(dt);
  if (ready) xfire('frame', dt);
};
function xpPick(list) {
  let t = list.reduce((a, x) => a + x.w, 0) * Math.random();
  for (const x of list) { t -= x.w; if (t <= 0) return x; }
  return list[list.length - 1];
}
function xpDist(o) { return Math.hypot(o.x - P.x, o.z - P.z); }
// 부두 끝 앞바다(배를 타면 배 주변)에서 던져서 닿을 수 있는 물 위 자리를 골라요
function xpWaterSpot(minD, maxD) {
  for (let k = 0; k < 30; k++) {
    let x, z;
    if (B.on) {
      const a = rnd(0, 6.28), d = rnd(minD + 4, maxD + 14);
      x = P.x + Math.sin(a) * d;
      z = P.z + Math.cos(a) * d;
    } else {
      const i = ISL[curIsl], a = rnd(-1.35, 1.35), d = rnd(minD, maxD);
      x = i.x + Math.sin(a) * d;
      z = i.z + i.r + 24 + Math.cos(a) * d;
    }
    if (!nearLand(x, z)) return { x, z };
  }
  return null;
}
function xpMesh(g, geo, color, sx, sy, sz, x, y, z, opt) {
  const m = mesh(geo, mat(color, opt), sx, sy, sz, x, y, z, g, false);
  return m;
}
function xpSea(o) { return waterY(o.x, o.z, clock); }
// 카메라가 목표를 바라보게 돌려요 (태블릿에서도 조준이 쉬워져요)
function xpLookAt(o) {
  cam.yaw = Math.atan2(o.x - P.x, o.z - P.z) + Math.PI;
  P.face = cam.yaw + Math.PI;
}
function xpCan() { return ready && !DV.on && !GL.on && !SP.on && F.st === 'idle'; }
// 부적 효과의 합 (단계가 높을수록 커져요)
function amData() { return xs('am', { mat: {}, lv: {}, eq: [], made: 0 }); }
function amFx(key) {
  const d = amData();
  return d.eq.reduce((a, id) => {
    const c = CHARMS.find(x => x.id === id);
    return a + (c && c.fx[key] ? c.fx[key] * (d.lv[id] || 0) : 0);
  }, 0);
}
function matDef(id) { return MATS.find(m => m.id === id); }
function matHave(id) { return amData().mat[id] || 0; }
function matAdd(id, n) {
  const d = amData();
  d.mat[id] = Math.max(0, (d.mat[id] || 0) + n);
  if (n > 0) exData2().got += n;
}
// 탐험 기록 (수첩과 업적에서 써요)
function exData2() {
  return xs('xp', { got: 0, spot: 0, flot: {}, letters: {}, surgeOk: 0, surgeNo: 0, surgeRow: 0, surgeBest: 0, clam: 0, pinch: 0, dig: 0, maps: 0, claim: {} });
}

/* =====================================================================
   🫧 낚시 명당: 바다에 반짝이는 명당이 생겨요. 그 안에 찌를 던지면 보너스!
   - 명당은 몇 번 낚거나 시간이 지나면 사라져요
   ===================================================================== */
const spots = [];
let spotT = 8;
function spotSpawn(kind) {
  const at = xpWaterSpot(7, 13);
  if (!at) return null;
  const k = kind || xpPick(SPOTS), g = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: k.col, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
  const disc = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.8, 28), ringMat);
  disc.rotation.x = -Math.PI / 2;
  g.add(disc);
  const dots = [];
  for (let i = 0; i < 7; i++) {
    const m = xpMesh(g, SPH, '#' + k.col.toString(16).padStart(6, '0'), .16, .16, .16, rnd(-2, 2), 0, rnd(-2, 2), { emissive: k.col, emissiveIntensity: .6 });
    dots.push(m);
  }
  g.position.set(at.x, .15, at.z);
  disc.renderOrder = 1;
  scene.add(g);
  const s = { k, g, dots, disc, x: at.x, z: at.z, t: 75, uses: 3 };
  spots.push(s);
  return s;
}
function spotRemove(s) {
  const i = spots.indexOf(s);
  if (i >= 0) spots.splice(i, 1);
  scene.remove(s.g);
  s.disc.geometry.dispose();
  s.disc.material.dispose();
}
function spotAt(x, z) { return spots.find(s => Math.hypot(s.x - x, s.z - z) <= 3.4) || null; }
function spotNearest() { return spots.slice().sort((a, b) => xpDist(a) - xpDist(b))[0] || null; }
function spotApply(s, st) {
  const f = s.k.fx, m = 1 + amFx('spot');
  if (f.L) st.L += f.L * m;
  if (f.lure) st.lure *= Math.max(.2, 1 - f.lure * m);
  if (f.val) st.val *= 1 + f.val * m;
  if (f.wt) st.wt *= 1 + f.wt * m;
  if (f.xp) st.xp *= 1 + f.xp * m;
}
XH.frame.push(dt => {
  spotT -= dt;
  if (spotT <= 0) {
    spotT = rnd(35, 60);
    if (spots.length < 2 && !DV.on && !GL.on) {
      const s = spotSpawn();
      if (s && xpDist(s) < 45) toast(s.k.em + ' ' + s.k.n + ' 발견! 그 안에 찌를 던져 보세요', 2400);
    }
  }
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    s.t -= dt;
    if (s.t <= 0 || xpDist(s) > 90) { if (F.hot !== s || F.st === 'idle') spotRemove(s); continue; }
    s.g.position.y = xpSea(s) + .22;
    s.disc.material.opacity = .35 + .25 * Math.sin(P.t * 4 + i);
    s.dots.forEach((m, j) => { m.position.y = Math.abs(Math.sin(P.t * (2 + j * .3) + j)) * (s.k.id === 'bird' ? 2.4 : .7) + (s.k.id === 'bird' ? .8 : 0); });
  }
});
XH.catch.push(() => {
  const s = F.hot;
  if (!s) return;
  F.hot = null;
  exData2().spot++;
  s.uses--;
  if (s.uses <= 0 && spots.indexOf(s) >= 0) {
    spotRemove(s);
    toast('🫧 명당의 물고기를 다 낚았어요', 1600);
  }
});
// 던질 세기 눈금: 명당이나 표류물을 바라보면 파워 게이지에 알맞은 위치가 표시돼요
const aimMark = document.createElement('b');
aimMark.style.cssText = 'position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 6px #000;display:none';
$('power').style.position = 'relative';
$('power').appendChild(aimMark);
function aimPower() {
  const fx = Math.sin(P.face), fz = Math.cos(P.face), rng = RODS[S.rod].rng;
  let best = null;
  spots.concat(flots, shadows).forEach(o => {
    const dx = o.x - P.x, dz = o.z - P.z, along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
    if (side < 2.6 && along >= 5 && along <= rng && (!best || along < best)) best = along;
  });
  return best === null ? -1 : clamp((best - 4) / (rng - 4), 0, 1);
}
XH.frame.push(() => {
  const p = F.st === 'charge' ? aimPower() : -1;
  aimMark.style.display = p < 0 ? 'none' : 'block';
  if (p >= 0) aimMark.style.left = (p * 100) + '%';
});
XCTX.push(items => {
  if (!xpCan()) return;
  const s = spotNearest();
  if (s && xpDist(s) < 40) items.push([s.k.em + ' 명당 바라보기', () => { xpLookAt(s); toast(s.k.n + ' · ' + s.k.t + ' · 파워 눈금(흰 선)에 맞춰 던져요', 2600); }]);
});

/* =====================================================================
   🛟 표류물: 바다에 떠다니는 물건. 배로 다가가거나 찌를 맞히면 건져요
   ===================================================================== */
const flots = [];
let flotT = 18;
function flotModel(k) {
  const g = new THREE.Group();
  if (k.id === 'barrel') {
    const b = xpMesh(g, CYL, k.col, .45, 1.1, .45, 0, 0, 0);
    b.rotation.z = Math.PI / 2;
    xpMesh(g, CYL, '#334155', .48, .1, .48, -.3, 0, 0).rotation.z = Math.PI / 2;
    xpMesh(g, CYL, '#334155', .48, .1, .48, .3, 0, 0).rotation.z = Math.PI / 2;
  } else if (k.id === 'bottle') {
    xpMesh(g, CYL, k.col, .2, .7, .2, 0, .15, 0, { transparent: true, opacity: .75 }).rotation.z = 1;
    xpMesh(g, CYL, '#fef3c7', .08, .4, .08, 0, .15, 0).rotation.z = 1;
  } else if (k.id === 'ring') {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.28;
      xpMesh(g, SPH, i % 2 ? '#f8fafc' : k.col, .24, .18, .24, Math.cos(a) * .55, .1, Math.sin(a) * .55);
    }
  } else {
    xpMesh(g, BOX, k.col, .9, .6, .9, 0, .1, 0);
    xpMesh(g, BOX, k.id === 'gold' ? '#fef08a' : '#6b4423', .96, .12, .96, 0, .28, 0, k.id === 'gold' ? { emissive: '#a16207', emissiveIntensity: .6 } : undefined);
  }
  return g;
}
function flotSpawn(kind) {
  const at = xpWaterSpot(6, 14);
  if (!at) return null;
  const k = kind || xpPick(FLOTS), g = flotModel(k);
  g.position.set(at.x, 0, at.z);
  scene.add(g);
  const o = { k, g, x: at.x, z: at.z, t: 110, ph: rnd(0, 6) };
  flots.push(o);
  return o;
}
function flotRemove(o) {
  const i = flots.indexOf(o);
  if (i >= 0) flots.splice(i, 1);
  scene.remove(o.g);
}
function flotCollect(o) {
  if (flots.indexOf(o) < 0) return false;
  const k = o.k, d = exData2(), extra = [];
  flotRemove(o);
  d.flot[k.id] = (d.flot[k.id] || 0) + 1;
  if (k.mats) {
    for (let i = 0; i < k.mats; i++) {
      const m = xpPick(MATS.filter(x => x.isl === -1));
      matAdd(m.id, 1);
      extra.push(m.em);
    }
  }
  if (k.letter) {
    const left = LETTERS.map((t, i) => i).filter(i => !d.letters[i]);
    const n = left.length ? pick(left) : ri(0, LETTERS.length - 1);
    if (!d.letters[n]) { d.letters[n] = 1; extra.push('✉️ 새 편지'); }
    if (Math.random() < .65) { tmAddPiece(); extra.push('🗺️ 지도 조각'); }
  }
  if (k.id === 'gold') { tmAddPiece(); extra.push('🗺️ 지도 조각'); }
  const got = xGive(k.r);
  toast(k.em + ' ' + k.n + ' 건짐! ' + got + (extra.length ? ' · ' + extra.join(' ') : ''), 3200);
  setUi();
  return true;
}
function flotAt(x, z) { return flots.find(o => Math.hypot(o.x - x, o.z - z) <= 2.6 + amFx('grab') * .5) || null; }
XH.frame.push(dt => {
  flotT -= dt;
  if (flotT <= 0) {
    flotT = rnd(40, 70);
    if (flots.length < 3 && !DV.on && !GL.on) flotSpawn();
  }
  for (let i = flots.length - 1; i >= 0; i--) {
    const o = flots[i];
    o.t -= dt;
    if (o.t <= 0 || xpDist(o) > 90) { flotRemove(o); continue; }
    o.x += Math.sin(o.ph) * dt * (W.wind > 0 ? .35 : .08);
    o.g.position.set(o.x, xpSea(o) + .1, o.z);
    o.g.rotation.y += dt * .25;
    o.g.rotation.x = Math.sin(P.t * 1.4 + o.ph) * .15;
    if (B.on && !DV.on && xpDist(o) < 3.2 + amFx('grab')) flotCollect(o);
  }
});
const _xpStartWait = startWait;
startWait = function () {
  F.hot = null;
  const o = flotAt(F.target.x, F.target.z);
  if (o) { reelIn(); flotCollect(o); return; }
  const s = spotAt(F.target.x, F.target.z);
  if (s) {
    F.hot = s;
    spotApply(s, F.s);
    toast(s.k.em + ' 명당 명중! ' + s.k.t, 1800);
    sfx(1250, .12);
  }
  _xpStartWait();
};
XCTX.push(items => {
  if (!xpCan()) return;
  const o = flots.slice().sort((a, b) => xpDist(a) - xpDist(b))[0];
  if (o && xpDist(o) < 40) items.push([o.k.em + ' 표류물 바라보기', () => { xpLookAt(o); toast(B.on ? '배로 가까이 가면 건져요' : '찌를 표류물에 맞히면 건져요 (흰 눈금)', 2400); }]);
});

/* =====================================================================
   🤸 릴링 돌발 행동: 희귀 이상 물고기는 릴링 중에 도약 · 돌진 · 몸부림을 해요
   - 알맞게 대처하면 진행도가 크게 오르고, 놓치면 조금 깎여요
   ===================================================================== */
const surgeEl = document.createElement('div');
surgeEl.style.cssText = 'display:none;text-align:center;font-weight:900;font-size:18px;border-radius:12px;padding:7px 10px;margin-bottom:8px;color:#08111f';
$('reel').insertBefore(surgeEl, $('reel').firstChild);
function surgeStart(R, kind) {
  const k = kind || pick(SURGES), len = (1.5 + (k.id === 'shake' ? .5 : 0)) * (1 + amFx('surge'));
  // lead 동안은 예고만 하고 판정하지 않아요
  R.sg = { k, lead: .6, left: len, len, good: 0, taps: 0, was: F.keyDown };
  surgeEl.style.background = k.col;
  surgeEl.textContent = k.em + ' ' + k.n + ' ' + k.t;
  surgeEl.style.display = 'block';
  sfx(k.id === 'dash' ? 520 : 880, .12, 'square');
}
function surgeStep(R, dt) {
  const g = R.sg;
  if (g.lead > 0) { g.lead -= dt; g.was = F.keyDown; return; }
  const step = Math.min(dt, g.left);
  g.left -= step;
  if (g.k.id === 'jump' && !F.keyDown) g.good += step;
  if (g.k.id === 'dash' && F.keyDown) g.good += step;
  if (g.k.id === 'shake' && F.keyDown && !g.was) g.taps++;
  g.was = F.keyDown;
  // 대처하는 동안에는 진행도가 거의 줄지 않아요
  R.prog = Math.max(R.prog, .06);
  surgeEl.textContent = g.k.em + ' ' + g.k.n + ' ' + g.k.t + (g.k.id === 'shake' ? ' (' + Math.min(g.taps, 2) + '/2)' : '') + ' ' + '▮'.repeat(Math.max(0, Math.ceil(g.left * 4)));
  if (g.left <= 0) surgeEnd(R);
}
function surgeEnd(R) {
  const g = R.sg, d = exData2();
  const ok = g.k.id === 'shake' ? g.taps >= 2 : g.good / g.len >= .6;
  R.sg = null;
  R.sgWait = rnd(3.5, 6);
  surgeEl.style.display = 'none';
  if (ok) {
    R.prog += .14;
    R.sgOk = (R.sgOk || 0) + 1;
    d.surgeOk++;
    d.surgeRow++;
    d.surgeBest = Math.max(d.surgeBest, d.surgeRow);
    sfx(1350, .12);
  } else {
    R.prog -= .08;
    d.surgeNo++;
    d.surgeRow = 0;
    sfx(200, .15, 'sawtooth');
  }
  toast(ok ? '👍 멋진 대처! 진행도 상승' : '💦 대처 실패… 진행도 감소', 1000);
}
const _xpReel = updateReel;
updateReel = function (dt) {
  const R = F.reel, f = F.fish;
  if (R && f && !f.crate && f.rar >= 1) {
    if (R.sgWait === undefined) R.sgWait = rnd(1.4, 3);
    if (R.sg) surgeStep(R, dt);
    else {
      R.sgWait -= dt;
      if (R.sgWait <= 0 && R.prog < .85) surgeStart(R);
    }
    if (R.sgOk) F.surgeBonus = R.sgOk;
  }
  _xpReel(dt);
};
const _xpReelIn = reelIn;
reelIn = function () {
  F.hot = null;
  surgeEl.style.display = 'none';
  F.surgeBonus = 0;
  _xpReelIn();
};
XH.catch.push((it) => {
  const n = F.surgeBonus || 0;
  if (!n) return;
  F.surgeBonus = 0;
  const e = Math.round(it.v * .05 * Math.min(4, n));
  it.v += e;
});
XH.lose.push(() => { F.hot = null; });

/* =====================================================================
   🐚 해변 채집: 섬 곳곳에 재료가 떨어져 있어요. 걸어가면 자동으로 주워요
   ===================================================================== */
const forage = [];
let forageT = 2, forageIsl = -1;
function forageClear() {
  forage.forEach(o => scene.remove(o.g));
  forage.length = 0;
}
function forageModel(m) {
  const g = new THREE.Group();
  const col = { shell: '#fbcfe8', wood: '#8a5a2b', glass: '#38bdf8', star: '#fb923c', pine: '#7c4a1e', frost: '#e0f2fe', spore: '#a855f7', amber: '#f59e0b', obsid: '#111827', rune: '#5eead4', coin: '#facc15', coral: '#fb7185' }[m.id] || '#ffffff';
  const glow = { emissive: col, emissiveIntensity: .35 };
  if (m.id === 'wood') xpMesh(g, CYL, col, .13, .9, .13, 0, .1, 0).rotation.z = Math.PI / 2;
  else if (m.id === 'coin') xpMesh(g, CYL, col, .28, .08, .28, 0, .1, 0, glow);
  else if (m.id === 'coral') {
    xpMesh(g, CYL, col, .09, .6, .09, 0, .3, 0);
    xpMesh(g, CYL, col, .07, .4, .07, .16, .35, 0).rotation.z = -.7;
  } else if (m.id === 'star') {
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * 6.28, arm = xpMesh(g, BOX, col, .12, .08, .34, Math.sin(a) * .17, .08, Math.cos(a) * .17);
      arm.rotation.y = a;
    }
  } else xpMesh(g, m.id === 'frost' || m.id === 'rune' ? CON : SPH, col, .24, m.id === 'shell' ? .12 : .26, .24, 0, .18, 0, glow);
  // 눈에 잘 띄도록 위에 작은 반짝이를 띄워요
  const sp = xpMesh(g, SPH, '#fff7c2', .07, .07, .07, 0, .9, 0, { emissive: '#fde047', emissiveIntensity: 1 });
  g.userData.spark = sp;
  return g;
}
function forageSpawn(isl, kind) {
  const i = ISL[isl], a = rnd(0, 6.28), d = rnd(3, i.r - 3);
  const m = kind || xpPick(MATS.filter(x => x.isl === -1 || x.isl === isl));
  const o = { m, isl, x: i.x + Math.cos(a) * d, z: i.z + Math.sin(a) * d, g: forageModel(m) };
  o.g.position.set(o.x, .42, o.z);
  scene.add(o.g);
  forage.push(o);
  return o;
}
// 섬마다 남은 개수를 기억해서, 섬을 오가도 무한히 새로 생기지 않아요
const forageStock = {};
function forageGrab(o) {
  const i = forage.indexOf(o);
  if (i < 0) return false;
  forage.splice(i, 1);
  scene.remove(o.g);
  matAdd(o.m.id, 1);
  forageStock[o.isl] = Math.max(0, (forageStock[o.isl] || 0) - 1);
  toast(o.m.em + ' ' + o.m.n + ' +1 (보유 ' + matHave(o.m.id) + ')', 1300);
  sfx(990, .08);
  return true;
}
XH.frame.push(dt => {
  if (forageIsl !== curIsl) {
    forageIsl = curIsl;
    forageClear();
    if (forageStock[curIsl] === undefined) forageStock[curIsl] = 4;
    for (let k = 0; k < forageStock[curIsl]; k++) forageSpawn(curIsl);
  }
  forageT -= dt;
  if (forageT <= 0) {
    forageT = 30;
    for (const k in forageStock) forageStock[k] = Math.min(6, forageStock[k] + 1);
    if (forage.length < forageStock[curIsl]) forageSpawn(curIsl);
  }
  const reach = 1.3 + amFx('grab');
  for (let i = forage.length - 1; i >= 0; i--) {
    const o = forage[i];
    o.g.userData.spark.position.y = .8 + Math.sin(P.t * 3 + i) * .15;
    if (!B.on && !DV.on && !GL.on && xpDist(o) < reach) forageGrab(o);
  }
});

/* =====================================================================
   📿 부적 공방: 채집한 재료로 부적을 만들고 두 개까지 지녀요 (3단계까지 강화)
   ===================================================================== */
const AM_MAX = 3, AM_SLOTS = 2;
function amNeed(c) {
  const next = (amData().lv[c.id] || 0) + 1, out = {};
  for (const k in c.need) out[k] = c.need[k] * next;
  return out;
}
function amCost(c) {
  const next = (amData().lv[c.id] || 0) + 1;
  return c.coin * next * next;
}
function amCan(c) {
  if ((amData().lv[c.id] || 0) >= AM_MAX || S.coins < amCost(c)) return false;
  const n = amNeed(c);
  return Object.keys(n).every(k => matHave(k) >= n[k]);
}
function amCraft(id) {
  const c = CHARMS.find(x => x.id === id);
  if (!c || !amCan(c)) { toast('재료나 코인이 부족해요'); return false; }
  const d = amData(), n = amNeed(c);
  S.coins -= amCost(c);
  for (const k in n) matAdd(k, -n[k]);
  d.lv[id] = (d.lv[id] || 0) + 1;
  d.made++;
  if (d.eq.indexOf(id) < 0 && d.eq.length < AM_SLOTS) d.eq.push(id);
  toast(c.em + ' ' + c.n + ' ' + d.lv[id] + '단계 완성!', 2600);
  sfx(1100, .15);
  saveNow();
  setUi();
  return true;
}
function amEquip(id) {
  const d = amData(), i = d.eq.indexOf(id);
  if (i >= 0) d.eq.splice(i, 1);
  else {
    if (!d.lv[id]) return false;
    if (d.eq.length >= AM_SLOTS) d.eq.shift();
    d.eq.push(id);
  }
  saveNow();
  setUi();
  return true;
}
function matSell(id, all) {
  const m = matDef(id), have = matHave(id);
  if (!m || have < 1) return false;
  const n = all ? have : 1, v = m.sell * n;
  matAdd(id, -n);
  S.coins += v;
  S.st.earned += v;
  toast('🪙 ' + m.n + ' ' + n + '개를 ' + fmt(v) + '에 팔았어요', 1600);
  saveNow();
  setUi();
  return true;
}
const _amStats = stats;
stats = function () {
  const s = _amStats();
  s.L += amFx('L');
  s.xp *= 1 + amFx('xp');
  s.lure *= Math.max(.5, 1 - amFx('lure'));
  s.ctl = Math.min(.72, s.ctl + amFx('ctl'));
  s.wt *= 1 + amFx('wt');
  s.val *= 1 + amFx('val');
  s.mut *= 1 + amFx('mut');
  return s;
};
let amTab = 'charm';
MORE.push({
  id: 'am', em: '📿', n: '부적 공방', d: '해변 재료로 부적 만들기',
  badge: () => CHARMS.some(c => !amData().lv[c.id] && amCan(c)),
  html() {
    const d = amData();
    let h = `<div class="tabs"><button data-at="charm" class="${amTab === 'charm' ? 'on' : ''}">📿 부적</button><button data-at="mat" class="${amTab === 'mat' ? 'on' : ''}">🐚 재료 주머니</button></div>`;
    if (amTab === 'mat') {
      h += '<p style="font-size:12px;opacity:.8;text-align:center">섬을 걸어 다니면 재료를 주워요. 진주는 다이빙 중 조개에서 나와요.</p>';
      MATS.forEach(m => {
        const n = matHave(m.id), where = m.isl >= 0 ? ISLN[m.isl] : m.isl === -2 ? '다이빙 조개' : '모든 섬 · 표류 상자';
        h += `<div class="row" style="padding:6px 10px"><div class="em">${m.em}</div><div class="tx"><b>${m.n} × ${n}</b><small>${where} · 개당 🪙 ${fmt(m.sell)}</small></div><button data-as="${m.id}" class="${n ? '' : 'dis'}">1개 팔기</button></div>`;
      });
      return h;
    }
    h += `<p style="font-size:12px;opacity:.85;text-align:center">지닌 부적 ${d.eq.length}/${AM_SLOTS} · 만들거나 강화한 횟수 ${d.made}</p>`;
    CHARMS.forEach(c => {
      const lv = d.lv[c.id] || 0, on = d.eq.indexOf(c.id) >= 0, n = amNeed(c);
      const need = Object.keys(n).map(k => `${matDef(k).em}${Math.min(matHave(k), n[k])}/${n[k]}`).join(' ');
      h += `<div class="row" style="${on ? 'outline:2px solid #22d3ee' : ''}"><div class="em">${c.em}</div><div class="tx"><b>${c.n} ${'★'.repeat(lv)}</b><small>${c.t} (단계마다)<br>${lv >= AM_MAX ? '최고 단계' : need + ' · 🪙 ' + fmt(amCost(c))}</small></div>`;
      h += '<div style="display:flex;flex-direction:column;gap:4px">';
      if (lv < AM_MAX) h += `<button data-ac="${c.id}" class="${amCan(c) ? '' : 'dis'}">${lv ? '강화' : '제작'}</button>`;
      if (lv) h += `<button data-ae="${c.id}" class="eq">${on ? '벗기' : '지니기'}</button>`;
      h += '</div></div>';
    });
    return h;
  },
  bind(q) {
    q('[data-at]').forEach(b => { b.onclick = () => { amTab = b.dataset.at; moreRender(); }; });
    q('[data-ac]').forEach(b => { b.onclick = () => { amCraft(b.dataset.ac); moreRender(); }; });
    q('[data-ae]').forEach(b => { b.onclick = () => { amEquip(b.dataset.ae); moreRender(); }; });
    q('[data-as]').forEach(b => { b.onclick = () => { matSell(b.dataset.as); moreRender(); }; });
  }
});

/* =====================================================================
   🗺️ 보물 지도: 지도 조각 4장을 모으면 어느 섬에 보물 자리가 정해져요
   - 그 섬에서 '파기' 버튼의 온도를 보며 자리를 찾아 파요
   ===================================================================== */
const TM_PIECES = 4;
function tmData() { return xs('tm', { pc: 0, site: null, found: 0, tries: 0 }); }
function tmNewSite() {
  const k = ri(0, ISL.length - 1), i = ISL[k], a = rnd(0, 6.28), d = rnd(3, i.r - 4);
  return { isl: k, x: Math.round((i.x + Math.cos(a) * d) * 10) / 10, z: Math.round((i.z + Math.sin(a) * d) * 10) / 10 };
}
function tmAddPiece() {
  const d = tmData();
  d.pc++;
  exData2().maps++;
  tmAssemble();
}
function tmAssemble() {
  const d = tmData();
  if (d.site || d.pc < TM_PIECES) return false;
  d.pc -= TM_PIECES;
  d.site = tmNewSite();
  d.tries = 0;
  const k = d.site.isl;
  setTimeout(() => toast('🗺️ 보물 지도 완성! ' + ISLE[k] + ' ' + ISLN[k] + '에 보물이 있어요', 3600), 3300);
  return true;
}
function tmBuyPrice() { return xScale(5000); }
function tmBuyPiece() {
  const p = tmBuyPrice();
  if (S.coins < p) { toast('코인이 부족해요'); return false; }
  S.coins -= p;
  tmAddPiece();
  saveNow();
  setUi();
  return true;
}
function tmHeat(dist) {
  if (dist < 2) return '🔥 바로 여기!';
  if (dist < 5) return '♨️ 뜨거워요';
  if (dist < 10) return '🌤️ 따뜻해요';
  if (dist < 18) return '🍃 미지근해요';
  return '🧊 차가워요';
}
const tmMarkG = new THREE.Group();
[.75, -.75].forEach(r => { xpMesh(tmMarkG, BOX, '#dc2626', 1.5, .08, .22, 0, 0, 0).rotation.y = r; });
tmMarkG.visible = false;
scene.add(tmMarkG);
function tmDig() {
  const d = tmData(), s = d.site;
  if (!s || !xpCan() || B.on || curIsl !== s.isl) return false;
  const dist = xpDist(s);
  d.tries++;
  ring(P.x, P.z, 0xd6a45c);
  sfx(130, .2, 'sawtooth');
  if (dist >= 2) { toast('⛏️ 아무것도 없어요 · ' + tmHeat(dist), 1800); return false; }
  d.site = null;
  d.found++;
  exData2().dig++;
  const quick = d.tries <= 3;
  const rw = { c: 6000 + (quick ? 3000 : 0), x: 350, it: { chest: 1 } };
  if (d.found % 3 === 0) rw.rel = 1;
  const m = xpPick(MATS.filter(x => x.isl === s.isl));
  matAdd(m.id, 3);
  toast('💰 보물 발견! ' + xGive(rw) + ' · ' + m.em + '×3' + (quick ? ' · ⚡ 빠른 발굴' : ''), 3600);
  tmAssemble();
  saveNow();
  setUi();
  return true;
}
XH.frame.push(() => {
  const s = tmData().site;
  const show = !!s && curIsl === s.isl && !DV.on && xpDist(s) < 4.5;
  tmMarkG.visible = show;
  if (show) tmMarkG.position.set(s.x, .5, s.z);
});
XCTX.push(items => {
  const s = tmData().site;
  if (!s || !xpCan() || B.on || curIsl !== s.isl || !onIsland(P.x, P.z)) return;
  items.push(['⛏️ 파기 · ' + tmHeat(xpDist(s)), tmDig]);
});
MORE.push({
  id: 'tm', em: '🗺️', n: '보물 지도', d: '조각 모아 섬에서 발굴',
  badge: () => !!tmData().site,
  html() {
    const d = tmData();
    let h = `<div class="row"><div class="em">🧩</div><div class="tx"><b>지도 조각 ${d.pc}/${TM_PIECES}</b><small>유리병 · 황금 표류 상자에서 나와요</small><div class="xp2"><i style="width:${Math.min(100, d.pc / TM_PIECES * 100)}%"></i></div></div></div>`;
    if (d.site) h += `<div class="row" style="outline:2px solid #facc15"><div class="em">${ISLE[d.site.isl]}</div><div class="tx"><b>보물 자리: ${ISLN[d.site.isl]}</b><small>섬에 내려서 '파기' 버튼의 온도를 따라가요 · 파 본 횟수 ${d.tries} (3번 안에 찾으면 보너스)</small></div></div>`;
    else h += '<p style="font-size:13px;text-align:center;opacity:.8">아직 완성한 지도가 없어요</p>';
    h += `<button class="btn ${S.coins >= tmBuyPrice() ? 'p' : ''}" data-tb="1">🧓 노인에게 조각 사기 · 🪙 ${fmt(tmBuyPrice())}</button>`;
    h += `<p style="font-size:12px;text-align:center;opacity:.75">지금까지 찾은 보물 ${d.found}개 · 세 번째마다 🔮 인챈트 유물</p>`;
    return h;
  },
  bind(q) { q('[data-tb]').forEach(b => { b.onclick = () => { tmBuyPiece(); moreRender(); }; }); }
});

/* =====================================================================
   🦪 진주 조개: 다이빙하면 바닥에 큰 조개가 있어요. 입을 벌렸을 때 열어야 해요
   - 닫혀 있을 때 손대면 물려서 산소가 줄어요
   ===================================================================== */
const clams = [];
function clamClear() {
  clams.forEach(c => scene.remove(c.g));
  clams.length = 0;
}
function clamSpawn(x, z) {
  const g = new THREE.Group();
  xpMesh(g, SPH, '#8b7e9e', .85, .28, .7, 0, 0, 0);
  const lid = new THREE.Group();
  lid.position.set(0, .12, -.6);
  xpMesh(lid, SPH, '#a897bd', .85, .25, .7, 0, 0, .6);
  g.add(lid);
  const gem = xpMesh(g, SPH, '#f8fafc', .2, .2, .2, 0, .2, .1, { emissive: '#e0f2fe', emissiveIntensity: .8 });
  g.position.set(x, -5.2, z);
  scene.add(g);
  const c = { g, lid, gem, x, z, ph: rnd(0, 4), done: false };
  clams.push(c);
  return c;
}
function clamIsOpen(c) { return (P.t + c.ph) % 4 < 1.9; }
function clamOpen(c) {
  if (!DV.on || c.done || xpDist(c) > 3) return false;
  const d = exData2();
  if (!clamIsOpen(c)) {
    DV.o2 = Math.max(.5, DV.o2 - 4);
    d.pinch++;
    toast('🦪 앗! 조개에 물렸어요 (산소 -4초) · 입을 벌릴 때 열어요', 1800);
    sfx(150, .2, 'sawtooth');
    return false;
  }
  c.done = true;
  c.gem.visible = false;
  d.clam++;
  const r = Math.random();
  const black = r < .06 + Math.min(.06, S.lv * .001);
  if (black) { matAdd('bpearl', 1); toast('🟣 흑진주를 찾았어요!', 2400); }
  else if (r < .75) { const n = r < .15 ? 2 : 1; matAdd('pearl', n); toast('⚪ 진주 ×' + n, 1600); }
  else { matAdd('coral', 1); toast('🪸 진주 대신 산호 가지가 있었어요', 1600); }
  sfx(1500, .15);
  saveNow();
  return true;
}
function clamNearest() { return clams.filter(c => !c.done).sort((a, b) => xpDist(a) - xpDist(b))[0] || null; }
const _clDive = toggleDive;
toggleDive = function () {
  const was = DV.on;
  _clDive();
  if (was || !DV.on) return;
  clamClear();
  for (let k = 0, n = 0; k < 40 && n < 3; k++) {
    const a = rnd(0, 6.28), r = rnd(5, 18), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    if (!nearLand(x, z)) { clamSpawn(x, z); n++; }
  }
  setCtx();
};
XH.frame.push(() => {
  if (!DV.on) { if (clams.length) clamClear(); return; }
  clams.forEach(c => {
    const open = c.done || clamIsOpen(c);
    c.lid.rotation.x += ((open ? -.85 : 0) - c.lid.rotation.x) * .2;
    c.gem.visible = !c.done && open;
  });
});
XCTX.push(items => {
  if (!DV.on) return;
  const c = clamNearest();
  if (c && xpDist(c) < 3) items.push(['🦪 조개 열기', () => { clamOpen(c); }]);
});

/* =====================================================================
   📷 바다 생물 사진첩: 가끔 나타나는 바다 생물을 찍어요
   - 가까이에서, 화면 가운데에 두고 찍을수록 별이 많아요 (최대 3개)
   ===================================================================== */
let critter = null, critterT = 25;
function phData() { return xs('ph', { star: {}, shots: 0, claim: {} }); }
function critterModel(c) {
  const g = new THREE.Group(), parts = [];
  const body = (col, sx, sy, sz, x, y, z, opt) => xpMesh(g, SPH, col, sx, sy, sz, x, y, z, opt);
  if (c.id === 'gull') {
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Group();
      b.position.set(Math.cos(i * 1.6) * 2, 5 + i * .4, Math.sin(i * 1.6) * 2);
      xpMesh(b, SPH, '#f8fafc', .2, .18, .4, 0, 0, 0);
      xpMesh(b, BOX, '#cbd5e1', 1.3, .05, .28, 0, .08, 0);
      g.add(b);
      parts.push(b);
    }
  } else if (c.id === 'dolphin') {
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Group();
      b.position.x = (i - 1) * 2.2;
      xpMesh(b, SPH, '#64748b', .45, .45, 1.2, 0, 0, 0);
      xpMesh(b, CON, '#475569', .22, .55, .12, 0, .55, 0);
      xpMesh(b, BOX, '#475569', .9, .08, .35, 0, 0, -1.3);
      g.add(b);
      parts.push(b);
    }
  } else if (c.id === 'turtle') {
    body('#3f7d3a', 1.1, .45, 1.3, 0, 0, 0);
    body('#86efac', .35, .3, .4, 0, .1, 1.45);
    [[-1, .6], [1, .6], [-1, -.7], [1, -.7]].forEach(p => parts.push(xpMesh(g, BOX, '#65a30d', .75, .1, .35, p[0], -.05, p[1])));
  } else if (c.id === 'seal') {
    body('#7c6f64', .6, .75, .6, 0, .25, 0);
    body('#1c1917', .09, .09, .09, -.22, .55, .52);
    body('#1c1917', .09, .09, .09, .22, .55, .52);
    parts.push(body('#a8a29e', .3, .18, .25, 0, .28, .55));
  } else if (c.id === 'fin') {
    parts.push(xpMesh(g, CON, '#475569', .55, 1.3, .14, 0, .5, 0));
    xpMesh(g, CON, '#334155', .25, .55, .09, 0, .2, -1.6);
  } else if (c.id === 'manta') {
    body('#1e293b', .8, .22, 1.2, 0, 0, 0);
    [-1, 1].forEach(s => parts.push(xpMesh(g, BOX, '#334155', 1.8, .1, 1, s * 1.45, 0, 0)));
    xpMesh(g, BOX, '#1e293b', .08, .06, 1.8, 0, 0, -1.9);
  } else if (c.id === 'whale') {
    body('#334e68', 1.8, 1.2, 4, 0, -.3, 0);
    xpMesh(g, BOX, '#243b53', 2.6, .15, .9, 0, .1, -4.3);
    for (let i = 0; i < 6; i++) parts.push(body('#e0f2fe', .22, .22, .22, 0, 2, 2, { transparent: true, opacity: .8 }));
  } else if (c.id === 'jelly') {
    for (let i = 0; i < 9; i++) parts.push(body('#67e8f9', .35, .25, .35, rnd(-3, 3), 0, rnd(-3, 3), { emissive: '#22d3ee', emissiveIntensity: 1, transparent: true, opacity: .8 }));
  } else {
    for (let i = 0; i < 9; i++) parts.push(body(i ? '#15803d' : '#22c55e', .75 - i * .05, .75 - i * .05, .8, 0, 0, -i * 1.15));
    [-.3, .3].forEach(x => body('#fde047', .12, .12, .12, x, 1.3, .6, { emissive: '#facc15', emissiveIntensity: 1 }));
  }
  g.userData.parts = parts;
  return g;
}
function critterAnimate(o, dt) {
  const p = o.g.userData.parts, t = o.age, id = o.c.id;
  o.a += dt * o.c.sp / o.rad;
  o.x = o.cx + Math.cos(o.a) * o.rad;
  o.z = o.cz + Math.sin(o.a) * o.rad;
  let y = xpSea(o);
  if (id === 'gull') p.forEach((b, i) => { b.children[1].scale.y = .05; b.children[1].rotation.z = Math.sin(t * 7 + i) * .35; });
  else if (id === 'dolphin') p.forEach((b, i) => { const k = Math.sin(t * 2.2 + i * 1.3); b.position.y = Math.max(-1, k * 2.1); b.rotation.x = -Math.cos(t * 2.2 + i * 1.3) * .7; });
  else if (id === 'turtle') p.forEach((m, i) => { m.rotation.y = Math.sin(t * 3 + i * 1.5) * .45; });
  else if (id === 'seal') y += Math.sin(t * .9) * .5 - .15;
  else if (id === 'manta') { y += Math.max(0, Math.sin(t * .8)) * 2.4 - .1; p.forEach((m, i) => { m.rotation.z = Math.sin(t * 3) * (i ? -.4 : .4); }); }
  else if (id === 'whale') p.forEach((m, i) => { const k = (t * .8 + i / 6) % 1; m.visible = (t % 6) < 2.4; m.position.set(Math.sin(i * 2.1) * k * .9, 1 + k * 3, 2); });
  else if (id === 'jelly') p.forEach((m, i) => { m.position.y = Math.sin(t * 1.5 + i) * .3 - .1; });
  else if (id === 'serpent') p.forEach((m, i) => { m.position.y = Math.sin(t * 3 - i * .8) * .9 + (i ? 0 : 1); });
  o.g.position.set(o.x, y, o.z);
  o.g.rotation.y = -o.a;
}
function critterPlace(c) {
  for (let k = 0; k < 60; k++) {
    const a = rnd(0, 6.28), d = rnd(12, 34), cx = P.x + Math.sin(a) * d, cz = P.z + Math.cos(a) * d, rad = rnd(3.5, 6);
    if (dist2land(cx, cz) > c.far + rad) return { cx, cz, rad };
  }
  return null;
}
function critterRemove() {
  if (!critter) return;
  scene.remove(critter.g);
  critter = null;
}
function critterSpawn(kind) {
  const c = kind || xpPick(CREATURES.filter(x => !x.night || isNight()));
  const at = critterPlace(c);
  if (!at) return null;
  critterRemove();
  const g = critterModel(c);
  critter = Object.assign({ c, g, a: rnd(0, 6.28), age: 0, t: 50, shot: false, x: at.cx, z: at.cz }, at);
  scene.add(g);
  critterAnimate(critter, 0);
  toast('📷 ' + c.em + ' ' + c.n + ' 출현! 사진을 찍어 보세요', 2600);
  return critter;
}
function photoStars(o) {
  const dist = xpDist(o);
  let diff = Math.atan2(o.x - P.x, o.z - P.z) - (cam.yaw + Math.PI);
  diff = Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)));
  if (diff > .75 || dist > 48) return 0;
  return 1 + (dist < 22 ? 1 : 0) + (diff < .22 ? 1 : 0);
}
const flashEl = document.createElement('div');
flashEl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:15;transition:opacity .35s';
document.body.appendChild(flashEl);
function photoShoot() {
  const o = critter;
  if (!o || !ready || DV.on) return false;
  if (o.shot) { toast('이미 찍었어요. 다음 기회를 기다려요'); return false; }
  const n = photoStars(o);
  if (!n) { toast(xpDist(o) > 48 ? '너무 멀어요! 더 가까이 가요' : '화면 가운데에 오도록 시점을 돌려요'); return false; }
  const d = phData(), c = o.c, old = d.star[c.id] || 0;
  o.shot = true;
  o.t = Math.min(o.t, 12);
  d.shots++;
  flashEl.style.opacity = .85;
  setTimeout(() => { flashEl.style.opacity = 0; }, 90);
  sfx(1800, .05, 'square');
  let msg = c.em + ' ' + c.n + ' ' + '⭐'.repeat(n);
  if (n > old) {
    d.star[c.id] = n;
    const share = (n - old) / 3;
    msg += ' · ' + (old ? '최고 기록! ' : '새 사진! ') + xGive({ c: Math.round(c.r.c * share), x: Math.round(c.r.x * share), it: old ? undefined : c.r.it, rel: old ? undefined : c.r.rel });
  } else {
    const v = xScale(Math.round(c.r.c * .08));
    S.coins += v;
    S.st.earned += v;
    msg += ' · 잡지사 원고료 🪙 ' + fmt(v);
    saveNow();
  }
  toast(msg, 3200);
  setUi();
  return true;
}
XH.frame.push(dt => {
  if (!critter) {
    critterT -= dt;
    if (critterT <= 0) {
      critterT = rnd(55, 100);
      if (!DV.on && !GL.on) critterSpawn();
    }
    return;
  }
  critter.age += dt;
  critter.t -= dt;
  critterAnimate(critter, dt);
  if (critter.t <= 0 || xpDist(critter) > 100 || (critter.c.night && !isNight())) critterRemove();
});
XCTX.push(items => {
  if (!critter || critter.shot || !xpCan() || xpDist(critter) > 60) return;
  const o = critter, n = photoStars(o);
  items.push(['📷 사진 찍기 ' + (n ? '⭐'.repeat(n) : '(조준 필요)'), photoShoot]);
  items.push([o.c.em + ' 생물 바라보기', () => { xpLookAt(o); setCtx(); }]);
});
function phTotal() { return CREATURES.reduce((a, c) => a + (phData().star[c.id] || 0), 0); }
const PH_RW = [
  { n: 5, r: { c: 3000, x: 150 } },
  { n: 11, r: { c: 10000, x: 400, it: { crate2: 2 } } },
  { n: 18, r: { c: 30000, x: 900, it: { chest: 2 } } },
  { n: 27, r: { c: 120000, x: 3000, it: { chest: 3 }, rel: 2 } }
];
function phReady(i) { return phTotal() >= PH_RW[i].n && !phData().claim[i]; }
function phClaim(i) {
  if (!phReady(i)) return false;
  phData().claim[i] = 1;
  toast('📷 사진전 보상 ' + xGive(PH_RW[i].r), 3000);
  return true;
}
MORE.push({
  id: 'ph', em: '📷', n: '바다 사진첩', d: '바다 생물을 찍어 별 모으기',
  badge: () => PH_RW.some((x, i) => phReady(i)),
  html() {
    const d = phData();
    let h = `<p style="text-align:center;font-size:13px">모은 별 <b>${phTotal()}</b>/${CREATURES.length * 3} · 찍은 사진 ${d.shots}장</p><div class="pgrid">`;
    CREATURES.forEach(c => {
      const n = d.star[c.id] || 0;
      h += `<div class="pc" style="cursor:default;opacity:${n ? 1 : .6}"><div class="e">${n ? c.em : '❓'}</div><b>${n ? c.n : '???'}</b>${'⭐'.repeat(n) || (c.night ? '🌙 밤에만' : '아직')}<br><span style="opacity:.75">${c.t}</span></div>`;
    });
    h += '</div><h3>사진전 보상</h3>';
    PH_RW.forEach((x, i) => { h += `<div class="row" style="padding:6px 10px"><div class="tx"><b>별 ${x.n}개</b><small>${xRw(x.r)}</small></div><button data-pr="${i}" class="${phReady(i) ? '' : 'dis'}">${d.claim[i] ? '✅' : '받기'}</button></div>`; });
    return h;
  },
  bind(q) { q('[data-pr]').forEach(b => { b.onclick = () => { phClaim(+b.dataset.pr); moreRender(); }; }); }
});

/* =====================================================================
   🧳 탐험 수첩: 명당 · 표류물 · 돌발 대처 · 채집 · 조개 · 발굴 기록과 단계 목표, 주운 편지
   ===================================================================== */
const XG = [
  { id: 'spot', em: '🫧', n: '명당에서 낚기', v: () => exData2().spot, g: [5, 30, 100], c: 1500 },
  { id: 'flot', em: '🛟', n: '표류물 건지기', v: () => Object.values(exData2().flot).reduce((a, b) => a + b, 0), g: [5, 25, 80], c: 1800 },
  { id: 'surge', em: '🤸', n: '돌발 행동 대처', v: () => exData2().surgeOk, g: [10, 60, 200], c: 1600 },
  { id: 'row', em: '🔥', n: '연속 대처 기록', v: () => exData2().surgeBest, g: [3, 8, 15], c: 2500 },
  { id: 'mat', em: '🐚', n: '재료 모으기', v: () => exData2().got, g: [30, 150, 500], c: 1200 },
  { id: 'clam', em: '🦪', n: '진주 조개 열기', v: () => exData2().clam, g: [3, 20, 60], c: 2200 },
  { id: 'dig', em: '💰', n: '보물 발굴', v: () => exData2().dig, g: [1, 5, 15], c: 4000 },
  { id: 'mail', em: '✉️', n: '병 편지 모으기', v: () => Object.keys(exData2().letters).length, g: [3, 7, LETTERS.length], c: 3000 }
];
function xgStage(g) { return exData2().claim[g.id] || 0; }
function xgReady(g) { const s = xgStage(g); return s < g.g.length && g.v() >= g.g[s]; }
function xgReward(g) {
  const s = xgStage(g), r = { c: g.c * Math.pow(4, s), x: 100 * (s + 1) * (s + 1) };
  if (s === 1) r.it = { crate2: 1 };
  if (s === 2) { r.it = { chest: 2 }; r.rel = 1; }
  return r;
}
function xgClaim(id) {
  const g = XG.find(x => x.id === id);
  if (!g || !xgReady(g)) return false;
  const r = xgReward(g);
  exData2().claim[id] = xgStage(g) + 1;
  toast(g.em + ' ' + g.n + ' 단계 달성! ' + xGive(r), 3000);
  return true;
}
let xbTab = 'goal';
MORE.push({
  id: 'xb', em: '🧳', n: '탐험 수첩', d: '바다 탐험 기록 · 편지',
  badge: () => XG.some(xgReady),
  html() {
    const d = exData2();
    let h = `<div class="tabs">${[['goal', '🎯 목표'], ['mail', '✉️ 편지'], ['help', '❓ 방법']].map(t => `<button data-xt="${t[0]}" class="${xbTab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>`;
    if (xbTab === 'mail') {
      LETTERS.forEach((t, i) => { h += `<div class="row" style="padding:6px 10px;opacity:${d.letters[i] ? 1 : .5}"><div class="em" style="font-size:20px">${d.letters[i] ? '✉️' : '🔒'}</div><div class="tx"><small>${d.letters[i] ? t : '아직 못 주운 편지'}</small></div></div>`; });
    } else if (xbTab === 'help') {
      SPOTS.forEach(s => { h += `<div class="row" style="padding:6px 10px"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${s.t}</small></div></div>`; });
      SURGES.forEach(s => { h += `<div class="row" style="padding:6px 10px"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>릴링 중 ${s.t} · 성공하면 진행도 상승, 잡은 물고기 값 +5% (최대 +20%)</small></div></div>`; });
      FLOTS.forEach(f => { h += `<div class="row" style="padding:6px 10px"><div class="em">${f.em}</div><div class="tx"><b>${f.n} · ${d.flot[f.id] || 0}개 건짐</b><small>배로 다가가거나 찌를 맞혀요</small></div></div>`; });
    } else {
      h += `<p style="font-size:12px;text-align:center;opacity:.8">돌발 대처 성공 ${d.surgeOk} · 실패 ${d.surgeNo} · 조개에 물린 횟수 ${d.pinch} · 지도 조각 ${d.maps}장</p>`;
      XG.forEach(g => {
        const s = xgStage(g), done = s >= g.g.length, goal = g.g[Math.min(s, g.g.length - 1)], v = g.v();
        h += `<div class="row"><div class="em">${g.em}</div><div class="tx"><b>${g.n} ${'★'.repeat(s)}</b><small>${done ? '모두 달성!' : Math.min(v, goal) + '/' + goal + ' · ' + xRw(xgReward(g))}</small><div class="xp2"><i style="width:${done ? 100 : Math.min(100, v / goal * 100)}%"></i></div></div><button data-xg="${g.id}" class="${xgReady(g) ? '' : 'dis'}">${done ? '✅' : '받기'}</button></div>`;
      });
    }
    return h;
  },
  bind(q) {
    q('[data-xt]').forEach(b => { b.onclick = () => { xbTab = b.dataset.xt; moreRender(); }; });
    q('[data-xg]').forEach(b => { b.onclick = () => { xgClaim(b.dataset.xg); moreRender(); }; });
  }
});
[
  { id: 'xp_spot', em: '🫧', n: '명당 사냥꾼', d: '명당에서 50마리 낚기', v: () => exData2().spot, g: 50, r: { c: 20000, it: { crate2: 2 } } },
  { id: 'xp_surge', em: '🤸', n: '바다의 곡예사', d: '돌발 행동 100번 대처', v: () => exData2().surgeOk, g: 100, r: { c: 40000, it: { chest: 1 } } },
  { id: 'xp_charm', em: '📿', n: '부적 장인', d: '부적 10번 만들거나 강화', v: () => amData().made, g: 10, r: { c: 50000, rel: 1 } },
  { id: 'xp_photo', em: '📷', n: '해양 사진가', d: '사진 별 15개', v: () => phTotal(), g: 15, r: { c: 30000, it: { chest: 1 } } },
  { id: 'xp_dig', em: '🗺️', n: '보물 사냥꾼', d: '보물 3번 발굴', v: () => tmData().found, g: 3, r: { c: 25000, it: { crate2: 2 } } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });
window.__fxp = { spots, flots, forage, clams, F, S: () => S, crit: () => critter, spotSpawn, spotRemove, spotAt, flotSpawn, flotCollect, surgeStart, surgeStep, forageSpawn, forageGrab, amData, amCraft, amEquip, amFx, matAdd, matHave, matSell, tmData, tmAddPiece, tmBuyPiece, tmDig, clamSpawn, clamOpen, clamIsOpen, critterSpawn, critterRemove, photoShoot, photoStars, phData, phTotal, phClaim, exData2, xgClaim, aimPower, mergeSave, setS: v => { S = v; }, reel: dt => updateReel(dt), startWait: () => startWait(), setCtx: () => { ctxKey = ''; setCtx(); }, setCur: v => { curIsl = v; }, CREATURES, SPOTS, FLOTS, SURGES };


/* =====================================================================
   🏁 부표 경주: 배를 타고 부표를 순서대로 지나요. 지금 타는 배의 속도에 맞춰 메달 기준이 정해져요
   ===================================================================== */
const { COURSES } = window.FD.XD;
const MEDALS = [{ n: '동메달', em: '🥉', k: 2.2, add: 9, mul: 1 }, { n: '은메달', em: '🥈', k: 1.65, add: 6, mul: 2 }, { n: '금메달', em: '🥇', k: 1.3, add: 4, mul: 4 }];
let race = null;
function rcData() { return xs('rc', { medal: {}, best: {}, d: '', today: {}, runs: 0, gold: 0 }); }
function rcPoints(c, isl) {
  const i = ISL[isl];
  return c.pts.map(p => {
    let d = p[1], q;
    // 다른 섬이나 바다 끝에 걸리는 부표는 출발한 섬 쪽으로 당겨요
    do {
      q = { x: i.x + Math.sin(p[0]) * (i.r + d), z: i.z + Math.cos(p[0]) * (i.r + d) };
      d -= 4;
    } while (d > 12 && (nearLand(q.x, q.z) || Math.hypot(q.x, q.z) > 322));
    return q;
  });
}
// 부두 앞 출발점부터 부표를 잇는 길이로, 배의 최고 속도에 맞는 기준 시간을 구해요
function rcTargets(c, isl, boat) {
  const i = ISL[isl], vmax = BOATS[boat].sp * .33;
  let px = i.x, pz = i.z + i.r + 30, len = 0;
  rcPoints(c, isl).forEach(p => { len += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; });
  return MEDALS.map(m => Math.round(len / vmax * m.k + m.add));
}
const raceEl = document.createElement('div');
raceEl.className = 'chip';
raceEl.style.cssText = 'position:absolute;left:50%;top:172px;transform:translateX(-50%);display:none;z-index:6;pointer-events:none;white-space:nowrap';
document.body.appendChild(raceEl);
function buoyModel(n) {
  const g = new THREE.Group();
  xpMesh(g, CYL, '#f97316', .6, 1.1, .6, 0, .5, 0);
  xpMesh(g, CYL, '#f8fafc', .63, .25, .63, 0, .55, 0);
  xpMesh(g, CYL, '#334155', .07, 2.2, .07, 0, 2, 0);
  const flag = xpMesh(g, BOX, n ? '#ef4444' : '#22c55e', .9, .55, .06, .45, 2.8, 0);
  g.userData.flag = flag;
  return g;
}
function rcClear() {
  if (!race) return;
  race.buoys.forEach(b => scene.remove(b.g));
  race = null;
  raceEl.style.display = 'none';
}
function rcStart(id) {
  const c = COURSES.find(x => x.id === id);
  if (!c || race) return false;
  if (!B.on || DV.on || F.st !== 'idle') { toast('⛵ 배를 탄 상태에서 시작해요'); return false; }
  if (dist2land(B.x, B.z) > 75) { toast('섬 가까이에서 시작해요'); return false; }
  const isl = curIsl, pts = rcPoints(c, isl);
  const buoys = pts.map((p, n) => {
    const g = buoyModel(n);
    g.position.set(p.x, 0, p.z);
    scene.add(g);
    return { x: p.x, z: p.z, g };
  });
  const i = ISL[isl];
  B.x = i.x;
  B.z = i.z + i.r + 30;
  B.h = Math.atan2(pts[0].x - B.x, pts[0].z - B.z);
  B.v = 0;
  P.x = B.x;
  P.z = B.z;
  cam.yaw = B.h + Math.PI;
  const goal = rcTargets(c, isl, B.id);
  race = { c, isl, buoys, next: 0, t: 0, wait: 3, goal, limit: goal[0] * 1.6 };
  closeAll();
  setCtx();
  return true;
}
function rcFinish() {
  const r = race, d = rcData(), id = r.c.id, t = Math.round(r.t * 10) / 10;
  let tier = 0;
  r.goal.forEach((g, k) => { if (t <= g) tier = k + 1; });
  const old = d.medal[id] || 0;
  d.runs++;
  if (!d.best[id] || t < d.best[id]) d.best[id] = t;
  if (d.d !== xDay()) { d.d = xDay(); d.today = {}; }
  let msg = '🏁 완주 ' + t + '초 · ' + (tier ? MEDALS[tier - 1].em + ' ' + MEDALS[tier - 1].n : '메달 없음');
  if (tier > old) {
    let mul = 0;
    for (let k = old; k < tier; k++) mul += MEDALS[k].mul;
    d.medal[id] = tier;
    if (tier === 3) d.gold++;
    msg += ' · 새 메달 ' + xGive({ c: r.c.r.c * mul, x: r.c.r.x * mul, it: tier === 3 ? { chest: 1 } : undefined });
  } else if (tier && !d.today[id]) {
    msg += ' · 오늘의 완주 보상 ' + xGive(r.c.r);
  }
  if (tier) d.today[id] = 1;
  rcClear();
  toast(msg, 3800);
  sfx(1320, .2);
  saveNow();
  setUi();
  setCtx();
}
function rcAbort(why) {
  rcClear();
  toast(why || '🏳️ 경주를 포기했어요');
  setCtx();
}
function rcStep(dt) {
  const r = race;
  if (!r) return;
  if (!B.on || DV.on) { rcAbort('🏳️ 배에서 내려 경주가 끝났어요'); return; }
  raceEl.style.display = 'block';
  if (r.wait > 0) {
    r.wait -= dt;
    B.v = 0;
    raceEl.textContent = '🚦 준비… ' + Math.max(1, Math.ceil(r.wait));
    if (r.wait <= 0) sfx(1500, .25, 'square');
    return;
  }
  r.t += dt;
  const n = r.buoys[r.next];
  let rel = Math.atan2(n.x - P.x, n.z - P.z) - (cam.yaw + Math.PI);
  rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  const arrow = ARR[((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8];
  raceEl.textContent = `🏁 ${r.next + 1}/${r.buoys.length} ${arrow} ${Math.round(xpDist(n))}m · ⏱️ ${r.t.toFixed(1)}초 · 🥇 ${r.goal[2]}초`;
  r.buoys.forEach((b, k) => {
    b.g.visible = k >= r.next;
    b.g.position.y = xpSea(b);
    b.g.scale.setScalar(k === r.next ? 1.35 + Math.sin(P.t * 6) * .12 : .85);
    if (k === r.next) b.g.userData.flag.rotation.y += dt * 4;
  });
  if (xpDist(n) < 4.6) {
    ring(n.x, n.z, 0x22c55e);
    sfx(900 + r.next * 90, .1);
    r.next++;
    if (r.next >= r.buoys.length) rcFinish();
  } else if (r.t > r.limit) rcAbort('⌛ 시간 초과! 다시 도전해요');
}
XH.frame.push(dt => { if (!anyPanel()) rcStep(dt); });
XCTX.push(items => {
  if (race) { items.push(['🏳️ 경주 포기', () => rcAbort()]); return; }
  if (B.on && xpCan() && dist2land(B.x, B.z) <= 75) items.push(['🏁 부표 경주', () => { moreSub = 'rc'; openMore(); }]);
});
MORE.push({
  id: 'rc', em: '🏁', n: '부표 경주', d: '배로 겨루는 시간 도전',
  html() {
    const d = rcData(), boat = B.on ? B.id : S.boat;
    let h = `<p style="text-align:center;font-size:12px;opacity:.85">완주 ${d.runs}번 · 금메달 ${d.gold}개 · ${B.on ? '지금 섬: ' + ISLN[curIsl] : '배를 타면 시작할 수 있어요'}</p>`;
    COURSES.forEach(c => {
      const m = d.medal[c.id] || 0, g = boat >= 0 ? rcTargets(c, curIsl, boat) : null;
      h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n} ${m ? MEDALS[m - 1].em : ''}</b><small>${c.t}<br>${g ? '🥉' + g[0] + ' 🥈' + g[1] + ' 🥇' + g[2] + '초' : '배가 필요해요'}${d.best[c.id] ? ' · 최고 ' + d.best[c.id] + '초' : ''}</small></div><button data-rs="${c.id}" class="${B.on ? '' : 'dis'}">출발</button></div>`;
    });
    return h;
  },
  bind(q) { q('[data-rs]').forEach(b => { b.onclick = () => { if (!rcStart(b.dataset.rs)) moreRender(); }; }); }
});
Object.assign(window.__fxp, { rcStart, rcStep, rcAbort, rcData, rcPoints, rcTargets, race: () => race, COURSES, ISL, B, P, DV, W, cam, toggleDive, endDive, nearLand, xpDist });
window.__fix = { MORE, XH, openMore, moreRender, setSub: id => { moreSub = id; }, xs, xGive, xRw, dxCount, achClaimAll, achCount };

/* =====================================================================
   ⚓ 해전: 배를 몰고 대포로 해적 · 괴물과 싸워요
   - 적을 옆구리에 두고 쏘면 일제사격, 정면 · 뒤는 한 발
   - 파도 사이에 전리품 카드를 고르고, 해적 금화로 배를 개조해요
   ===================================================================== */
const NVD = window.FD.NV;
const NV_SEA = { x: 25, z: -118, r: 46 };
const NV_BASE = { dmg: 14, load: 1.5, range: 27 };
let nvb = null, nvTab = 'voy';
function nvData() {
  return xs('nv', { gold: 0, mod: {}, crew: {}, eq: [], ammo: {}, clear: {}, best: 0, sunk: {}, wins: 0, losses: 0, total: 0, day: '', dayN: 0, dayDone: 0 });
}
function nvFoe(id) { return NVD.FOES.find(f => f.id === id); }
function nvModLv(id) { return nvData().mod[id] || 0; }
function nvModCost(m) { return Math.round(m.cost * Math.pow(1.6, nvModLv(m.id))); }
// 개조 · 선원 · 카드 효과를 모두 합친 값
function nvSum(key) {
  const d = nvData();
  let v = d.eq.reduce((a, id) => {
    const c = NVD.CREW.find(x => x.id === id);
    return a + (c && c.fx[key] ? c.fx[key] : 0);
  }, 0);
  if (nvb) v += nvb.cards.reduce((a, c) => a + (c.fx[key] || 0), 0);
  return v;
}
function nvStats() {
  return {
    hp: 100 + nvModLv('hull') * 18 + nvSum('hp'),
    dmg: NV_BASE.dmg * (1 + nvModLv('gun') * .12 + nvSum('dmg')) * (1 + Math.min(60, S.lv) * .008),
    load: NV_BASE.load * Math.max(.35, 1 - nvModLv('load') * .07 - nvSum('load')),
    range: NV_BASE.range * (1 + nvModLv('scope') * .08 + nvSum('range')),
    plate: Math.min(.7, nvModLv('plate') * .06 + nvSum('plate')),
    side: 3 + nvModLv('side') + nvSum('balls'),
    front: 1 + nvSum('balls'),
    crit: .05 + nvSum('crit'),
    regen: nvSum('regen'),
    leech: nvSum('leech'),
    gold: 1 + nvSum('gold'),
    ram: nvSum('ram')
  };
}
function nvBuyMod(id) {
  const m = NVD.MODS.find(x => x.id === id), d = nvData();
  if (!m || nvb || nvModLv(id) >= m.max) return false;
  const c = nvModCost(m);
  if (d.gold < c) { toast('🪙 해적 금화가 모자라요'); return false; }
  d.gold -= c;
  d.mod[id] = nvModLv(id) + 1;
  sfx(880, .12);
  saveNow();
  return true;
}
function nvCrew(id) {
  const c = NVD.CREW.find(x => x.id === id), d = nvData();
  if (!c || nvb) return false;
  if (!d.crew[id]) {
    if (d.gold < c.price) { toast('🪙 해적 금화가 모자라요'); return false; }
    d.gold -= c.price;
    d.crew[id] = 1;
  }
  const i = d.eq.indexOf(id);
  if (i >= 0) d.eq.splice(i, 1);
  else {
    if (d.eq.length >= 3) d.eq.shift();
    d.eq.push(id);
  }
  saveNow();
  return true;
}
function nvBuyAmmo(id) {
  const a = NVD.AMMO.find(x => x.id === id), d = nvData();
  if (!a || !a.cost) return false;
  const price = a.cost * 3;
  if (d.gold < price) { toast('🪙 해적 금화가 모자라요'); return false; }
  if ((d.ammo[id] || 0) >= 99) { toast('더 실을 수 없어요'); return false; }
  d.gold -= price;
  d.ammo[id] = Math.min(99, (d.ammo[id] || 0) + a.pack);
  saveNow();
  return true;
}
function nvUnlocked(v) { return S.lv >= v.lv && (v.id === 1 || !!nvData().clear[v.id - 1]); }
// 오늘의 현상 수배: 날짜로 정해지는 적을 가라앉혀요
function nvWanted() {
  const list = NVD.FOES.filter(f => !f.boss && f.id !== 'mine'), day = xDay();
  const reach = clamp(2 + Object.keys(nvData().clear).length, 2, list.length);
  const f = list[xHash('nvw' + day) % reach];
  const d = nvData();
  if (d.day !== day) { d.day = day; d.dayN = 0; d.dayDone = 0; }
  return { f, need: 5, got: d.dayN, done: !!d.dayDone };
}
function nvWantedClaim() {
  const w = nvWanted(), d = nvData();
  if (w.done || w.got < w.need) return false;
  d.dayDone = 1;
  const gold = 40 + w.f.loot * 6;
  d.gold += gold;
  toast('📜 현상금 수령! 해적 금화 +' + gold + ' · ' + xGive({ c: 2000, x: 150 }), 3000);
  return true;
}

// ----- 전투 화면 -----
const nvHud = document.createElement('div');
nvHud.id = 'nvHud';
nvHud.innerHTML = '<b class="nvt"></b><div class="nvbar hp"><i></i></div><div class="nvbar boss"><i></i></div><div class="nvbar load"><i></i></div><small class="nvs"></small>';
document.body.appendChild(nvHud);
{
  const st = document.createElement('style');
  st.textContent = '#nvHud{position:absolute;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(280px,58vw);display:none;z-index:6;pointer-events:none;background:#000a;border:1px solid #ffffff33;border-radius:12px;padding:6px 9px;font-size:12px;text-align:center}' +
    '.nvbar{height:9px;background:#ffffff26;border-radius:5px;overflow:hidden;margin-top:4px}.nvbar i{display:block;height:100%;width:100%;background:#22c55e}' +
    '.nvbar.boss i{background:#c026d3}.nvbar.load{height:5px}.nvbar.load i{background:#facc15}#nvHud small{display:block;margin-top:3px;font-weight:800}';
  document.head.appendChild(st);
}
const nvEl = {
  t: nvHud.querySelector('.nvt'), hp: nvHud.querySelector('.hp i'), boss: nvHud.querySelector('.boss'), bossI: nvHud.querySelector('.boss i'),
  load: nvHud.querySelector('.load i'), s: nvHud.querySelector('.nvs')
};
const nvOv = document.createElement('div');
nvOv.className = 'ov';
nvOv.id = 'ovNv';
nvOv.innerHTML = '<div class="card" id="nvCard"></div>';
document.body.appendChild(nvOv);
const NV_RING = new THREE.RingGeometry(.82, 1, 32);
const NV_WARN = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false });
const NV_RANGE = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false });
function nvDisc(r, m) {
  const o = new THREE.Mesh(NV_RING, m);
  o.rotation.x = -Math.PI / 2;
  o.scale.set(r, r, 1);
  scene.add(o);
  return o;
}
function nvFoeModel(f) {
  const g = new THREE.Group(), r = f.r;
  const own = f.ai === 'blink' ? { transparent: true, opacity: .8, emissive: '#0f766e', emissiveIntensity: .4 } : undefined;
  if (f.id === 'mine') {
    xpMesh(g, SPH, f.col, r * .8, r * .8, r * .8, 0, .5, 0);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.28;
      xpMesh(g, CON, '#ef4444', .18, .5, .18, Math.cos(a) * r * .8, .6, Math.sin(a) * r * .8);
    }
  } else if (f.id === 'shark') {
    xpMesh(g, SPH, f.col, .6, .55, r * 1.3, 0, .1, 0);
    xpMesh(g, CON, f.col, .15, 1.1, .5, 0, .85, -.2);
    xpMesh(g, CON, f.col, .6, .9, .15, 0, .2, -r * 1.4).rotation.x = -1.2;
  } else if (f.id === 'squid' || f.id === 'kraken') {
    xpMesh(g, SPH, f.col, r * .75, r * .9, r * .75, 0, r * .5, 0);
    for (let i = -1; i <= 1; i += 2) xpMesh(g, SPH, '#fef08a', r * .16, r * .16, r * .12, i * r * .32, r * .75, r * .66);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.28, t = xpMesh(g, CON, f.col, r * .2, r * 1.5, r * .2, Math.cos(a) * r * 1.05, r * .45, Math.sin(a) * r * 1.05);
      t.rotation.z = Math.cos(a) * -.45;
      t.rotation.x = Math.sin(a) * .45;
    }
  } else {
    xpMesh(g, BOX, f.col, r * .9, r * .35, r * 2, 0, .35, 0, own);
    xpMesh(g, BOX, f.col, r * .62, r * .35, r * .62, 0, .35, r, own).rotation.y = Math.PI / 4;
    if (f.id === 'iron') {
      xpMesh(g, CYL, '#64748b', r * .34, r * .35, r * .34, 0, r * .65, 0);
      xpMesh(g, CYL, '#111827', .2, r * .9, .2, 0, r * .75, r * .55).rotation.x = Math.PI / 2;
    } else {
      const masts = f.boss ? [-.55, .35] : [0];
      masts.forEach(z => {
        xpMesh(g, CYL, '#3b2a1a', .12, r * 1.5, .12, 0, r * 1.1, z * r);
        xpMesh(g, BOX, f.ai === 'blink' ? '#99f6e4' : (f.boss ? '#450a0a' : '#e7e5e4'), r * 1.1, r * .75, .08, 0, r * 1.3, z * r + .15, own);
      });
    }
  }
  scene.add(g);
  return g;
}
function nvSpawn(id, near) {
  if (!nvb) return null;
  const f = nvFoe(id);
  const a = rnd(0, 6.28), d = near ? rnd(6, 11) : rnd(25, 37);
  const base = near || NV_SEA;
  const scale = 1 + nvb.power;
  const e = {
    f, x: base.x + Math.sin(a) * d, z: base.z + Math.cos(a) * d, hp: Math.round(f.hp * scale), max: Math.round(f.hp * scale),
    cd: rnd(1.5, 3.5), h: a + Math.PI, slow: 0, burn: 0, burnDps: 0, skill: 6, skillN: 0, under: f.ai === 'lurk' ? 2 : 0, warn: null, dir: Math.random() < .5 ? 1 : -1, g: nvFoeModel(f)
  };
  e.g.position.set(e.x, 0, e.z);
  nvb.foes.push(e);
  return e;
}
function nvDropFoe(e) {
  if (e.warn) { scene.remove(e.warn); e.warn = null; }
  scene.remove(e.g);
}
function nvWaveList() {
  if (nvb.voy) return nvb.voy.waves[nvb.wave];
  // 끝없는 바다: 파도가 올라갈수록 강한 적이 섞여요
  const n = nvb.wave + 1, pool = ['raft', 'shark', 'mine', 'sloop', 'squid', 'ghost', 'iron'].slice(0, clamp(2 + Math.floor(n / 2), 2, 7));
  if (n % 5 === 0) {
    const boss = ['blackbeard', 'kraken', 'dutchman'][(n / 5 - 1) % 3];
    return [[boss, 1], [pick(pool), 2]];
  }
  const out = [];
  let budget = 2 + Math.min(10, n);
  while (budget > 0) {
    const k = Math.min(budget, ri(1, 3));
    out.push([pick(pool), k]);
    budget -= k;
  }
  return out;
}
function nvWaveStart() {
  nvb.power = nvb.voy ? 0 : nvb.wave * .09;
  nvWaveList().forEach(([id, n]) => { for (let i = 0; i < n; i++) nvSpawn(id); });
  nvb.phase = 'fight';
  const boss = nvb.foes.find(e => e.f.boss);
  toast(boss ? boss.f.em + ' ' + boss.f.n + ' 출현!' : '🌊 ' + (nvb.wave + 1) + '번째 파도!', 2200);
  sfx(boss ? 110 : 330, .35, 'square');
}
function nvStart(id) {
  const voy = id ? NVD.VOY.find(v => v.id === id) : null;
  if (id && (!voy || !nvUnlocked(voy))) { toast('아직 열리지 않은 항해예요'); return false; }
  if (nvb || race || DV.on || GL.on || SP.on || !ready || (F.st !== 'idle' && F.st !== 'charge')) { toast('지금은 출항할 수 없어요'); return false; }
  F.st = 'idle';
  closeAll();
  const back = { on: B.on, x: B.x, z: B.z, h: B.h, id: B.id, px: P.x, pz: P.z, face: P.face, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist };
  const boat = B.on ? B.id : (S.boat >= 0 && S.lv >= BOATS[S.boat].lv ? S.boat : 0);
  if (!B.on || !B.mesh) buildBoat(boat);
  B.on = true;
  B.id = boat;
  B.mesh.visible = true;
  B.x = NV_SEA.x;
  B.z = NV_SEA.z + 20;
  B.h = Math.PI;
  B.v = 0;
  P.x = B.x;
  P.z = B.z;
  cam.yaw = 0;
  cam.pitch = .62;
  cam.dist = 15;
  nvb = { voy, wave: 0, foes: [], shots: [], cards: [], back, reload: 0, gold: 0, sunk: 0, ammo: 0, power: 0, phase: 'fight', wait: 0, hurt: 0, ramCd: 0, boost: 0, boostCd: 0, edge: null, ring: null, hp: 0, kits: 0 };
  nvb.hp = nvStats().hp;
  nvb.kits = 2 + nvModLv('kit');
  nvb.edge = nvDisc(NV_SEA.r + 1, NV_RANGE);
  nvb.edge.position.set(NV_SEA.x, .5, NV_SEA.z);
  nvb.ring = nvDisc(nvStats().range, NV_RANGE);
  $('bar').style.display = 'none';
  nvHud.style.display = 'block';
  nvWaveStart();
  ctxKey = '';
  setUi();
  setCtx();
  return true;
}
function nvLeave() {
  if (!nvb) return;
  const b = nvb.back;
  nvb.foes.forEach(nvDropFoe);
  nvb.shots.forEach(nvDropShot);
  scene.remove(nvb.edge);
  scene.remove(nvb.ring);
  nvb = null;
  B.on = b.on;
  B.x = b.x;
  B.z = b.z;
  B.h = b.h;
  B.v = 0;
  if (b.on) { B.id = b.id; buildBoat(b.id).visible = true; }
  else if (B.mesh) B.mesh.visible = false;
  P.x = b.px;
  P.z = b.pz;
  P.face = b.face;
  cam.yaw = b.yaw;
  cam.pitch = b.pitch;
  cam.dist = b.dist;
  nvOv.classList.remove('on');
  $('bar').style.display = '';
  nvHud.style.display = 'none';
  ctxKey = '';
  setUi();
  setCtx();
}
function nvShot(x, z, tx, tz, opt) {
  const dist = Math.hypot(tx - x, tz - z), spd = opt.mine ? 34 : 19;
  const m = mesh(SPH, mat(opt.col), opt.size || .3, opt.size || .3, opt.size || .3, x, 1.2, z, scene, false);
  const s = { m, x, z, sx: x, sz: z, tx, tz, t: 0, dur: Math.max(.25, dist / spd), arc: 1 + dist * .08, mine: !!opt.mine, dmg: opt.dmg, ammo: opt.ammo || null, crit: !!opt.crit, warn: null };
  if (!s.mine) {
    s.warn = nvDisc(2.2, NV_WARN);
    s.warn.position.set(tx, .45, tz);
  }
  nvb.shots.push(s);
  return s;
}
function nvDropShot(s) {
  scene.remove(s.m);
  if (s.warn) scene.remove(s.warn);
}
function nvAmmoNow() { return NVD.AMMO[nvb ? nvb.ammo : 0]; }
function nvCycleAmmo() {
  if (!nvb) return;
  const d = nvData();
  for (let k = 1; k <= NVD.AMMO.length; k++) {
    const i = (nvb.ammo + k) % NVD.AMMO.length, a = NVD.AMMO[i];
    if (!a.cost || d.ammo[a.id] > 0) { nvb.ammo = i; break; }
  }
  const a = nvAmmoNow();
  toast(a.em + ' ' + a.n + ' · ' + a.t, 1500);
}
function nvTarget(range) {
  let best = null, bd = range;
  nvb.foes.forEach(e => {
    if (e.under > 0) return;
    const d = Math.hypot(e.x - B.x, e.z - B.z);
    if (d - e.f.r < bd) { bd = d - e.f.r; best = e; }
  });
  return best;
}
function nvIsSide(e) {
  const rel = Math.atan2(e.x - B.x, e.z - B.z) - B.h;
  return Math.abs(Math.sin(rel)) > .76;
}
function nvFire() {
  if (!nvb || nvb.phase !== 'fight' || nvb.reload > 0 || anyPanel()) return false;
  const st = nvStats(), e = nvTarget(st.range);
  if (!e) { toast('🔭 사거리 안에 적이 없어요', 900); return false; }
  const d = nvData();
  let a = nvAmmoNow();
  if (a.cost) {
    if (!(d.ammo[a.id] > 0)) { nvb.ammo = 0; a = NVD.AMMO[0]; }
    else d.ammo[a.id]--;
  }
  const side = nvIsSide(e), n = side ? st.side : st.front;
  for (let i = 0; i < n; i++) {
    const spread = (i - (n - 1) / 2) * 1.1, crit = Math.random() < st.crit;
    nvShot(B.x + Math.sin(B.h) * spread, B.z + Math.cos(B.h) * spread, e.x + rnd(-.8, .8) * (side ? 1 : .4), e.z + rnd(-.8, .8) * (side ? 1 : .4),
      { mine: true, col: a.col, size: crit ? .42 : .3, dmg: st.dmg * a.dmg * (crit ? 2 : 1), ammo: a, crit });
  }
  nvb.reload = st.load * (side ? 1 : .6);
  sfx(side ? 90 : 140, .22, 'sawtooth');
  return true;
}
function nvDamageFoe(e, dmg, pierce) {
  if (e.hp <= 0) return;
  e.hp -= dmg * (pierce ? 1 : 1 - (e.f.armor || 0));
  if (e.hp <= 0) nvSink(e);
}
function nvSink(e) {
  const i = nvb.foes.indexOf(e);
  if (i < 0) return;
  nvb.foes.splice(i, 1);
  nvDropFoe(e);
  ring(e.x, e.z, 0xff9a2e);
  ring(e.x + 1, e.z - 1, 0xffffff);
  sfx(e.f.boss ? 70 : 180, .3, 'square');
  const st = nvStats(), d = nvData();
  const gold = Math.round(e.f.loot * st.gold);
  nvb.gold += gold;
  nvb.sunk++;
  d.total++;
  d.sunk[e.f.id] = (d.sunk[e.f.id] || 0) + 1;
  const w = nvWanted();
  if (w.f.id === e.f.id) d.dayN++;
  if (st.leech) nvb.hp = Math.min(st.hp, nvb.hp + st.leech);
  if (e.f.boss) toast('👑 ' + e.f.n + ' 격침! 금화 +' + gold, 2600);
}
function nvImpact(s) {
  if (!s.mine) {
    if (Math.hypot(B.x - s.tx, B.z - s.tz) < 2.7) nvHurt(s.dmg);
    ring(s.tx, s.tz, 0xff6b4a);
    return;
  }
  const a = s.ammo;
  const hit = nvb.foes.find(e => e.under <= 0 && Math.hypot(e.x - s.tx, e.z - s.tz) < e.f.r + .9);
  ring(s.tx, s.tz, hit ? 0xffd24a : 0xffffff);
  if (!hit) return;
  if (a.slow) hit.slow = a.slow;
  if (a.burn) { hit.burn = a.burn; hit.burnDps = s.dmg * .3; }
  if (a.splash) nvb.foes.filter(e => e !== hit && Math.hypot(e.x - s.tx, e.z - s.tz) < a.splash).forEach(e => nvDamageFoe(e, s.dmg * .6));
  nvDamageFoe(hit, s.dmg, a.pierce);
  if (s.crit) sfx(1200, .08);
}
function nvHurt(dmg) {
  if (!nvb || nvb.phase !== 'fight') return;
  const st = nvStats();
  nvb.hp -= dmg * (1 - st.plate);
  nvb.hurt = .35; if (window.FL_HIT) FL_HIT();
  sfx(100, .18, 'square');
  if (nvb.hp <= 0) nvEnd(false);
}
function nvRepair() {
  if (!nvb || nvb.phase !== 'fight') return false;
  if (nvb.kits <= 0) { toast('🧰 수리 도구가 없어요'); return false; }
  const max = nvStats().hp;
  if (nvb.hp >= max) { toast('배가 멀쩡해요'); return false; }
  nvb.kits--;
  nvb.hp = Math.min(max, nvb.hp + max * .4);
  toast('🧰 뚝딱뚝딱! 체력을 고쳤어요');
  sfx(700, .15);
  return true;
}
function nvBoost() {
  if (!nvb || nvb.boostCd > 0) return false;
  nvb.boost = 1.4;
  nvb.boostCd = 9;
  sfx(520, .2, 'triangle');
  return true;
}
function nvBossSkill(e) {
  const sk = e.f.skill[e.skillN++ % e.f.skill.length];
  if (sk === 'volley') {
    const a = Math.atan2(B.x - e.x, B.z - e.z), dist = Math.hypot(B.x - e.x, B.z - e.z);
    for (let i = -2; i <= 2; i++) nvShot(e.x, e.z, e.x + Math.sin(a + i * .22) * dist, e.z + Math.cos(a + i * .22) * dist, { col: '#7f1d1d', size: .45, dmg: e.f.dmg });
    toast(e.f.em + ' 부채꼴 일제사격!', 1200);
  } else if (sk === 'rain') {
    for (let i = 0; i < 7; i++) {
      const s = nvShot(e.x, e.z, B.x + rnd(-9, 9) * (i ? 1 : 0), B.z + rnd(-9, 9) * (i ? 1 : 0), { col: '#4c1d95', size: .5, dmg: e.f.dmg * .9 });
      s.dur += .5 + i * .22;
      s.arc = 12;
    }
    toast(e.f.em + ' 하늘에서 쏟아져요! 계속 움직여요', 1400);
  } else if (nvb.foes.length < 6) {
    nvSpawn(e.f.add, e);
    nvSpawn(e.f.add, e);
    toast(e.f.em + ' 부하를 불렀어요', 1200);
  }
}
function nvMoveFoe(e, ang, sp, dt) {
  e.h = ang;
  const nx = e.x + Math.sin(ang) * sp * dt, nz = e.z + Math.cos(ang) * sp * dt;
  if (Math.hypot(nx - NV_SEA.x, nz - NV_SEA.z) > NV_SEA.r + 4) { e.dir *= -1; return; }
  e.x = nx;
  e.z = nz;
}
function nvFoeStep(e, dt) {
  const f = e.f, dx = B.x - e.x, dz = B.z - e.z, dist = Math.hypot(dx, dz), to = Math.atan2(dx, dz);
  const slow = e.slow > 0 ? .4 : 1, sp = f.sp * slow;
  e.slow -= dt;
  e.cd -= dt * slow;
  if (e.burn > 0) {
    e.burn -= dt;
    nvDamageFoe(e, e.burnDps * dt, true);
    if (e.hp <= 0) return;
  }
  if (f.ai === 'ram') {
    // 들이받은 뒤에는 잠깐 물러났다가 다시 달려와요
    if (e.cd > 1.2) nvMoveFoe(e, to + Math.PI + e.dir * .5, sp * .7, dt);
    else nvMoveFoe(e, to, sp, dt);
    if (dist < f.r + 1.8 && e.cd <= 0) { nvHurt(f.dmg); e.cd = f.cd; ring(B.x, B.z, 0xff6b4a); }
  } else if (f.ai === 'drift') {
    nvMoveFoe(e, to, sp, dt);
    if (dist < f.r + 1.7) {
      nvHurt(f.dmg);
      if (nvb && nvb.phase === 'fight') { nvb.foes.splice(nvb.foes.indexOf(e), 1); nvDropFoe(e); ring(e.x, e.z, 0xff3b30); }
      return;
    }
  } else if (f.ai === 'lurk') {
    if (e.under > 0) {
      e.under -= dt;
      if (!e.warn) {
        e.x = clamp(B.x + Math.sin(B.h) * B.v * .5, NV_SEA.x - 36, NV_SEA.x + 36);
        e.z = clamp(B.z + Math.cos(B.h) * B.v * .5, NV_SEA.z - 36, NV_SEA.z + 36);
        e.warn = nvDisc(f.r + 1.8, NV_WARN);
        e.warn.position.set(e.x, .45, e.z);
      }
      if (e.under <= 0) {
        scene.remove(e.warn);
        e.warn = null;
        ring(e.x, e.z, 0xf472b6);
        if (Math.hypot(B.x - e.x, B.z - e.z) < f.r + 2) nvHurt(f.dmg);
        e.cd = f.cd;
      }
    } else {
      nvMoveFoe(e, to, sp * (dist > 9 ? 1 : 0), dt);
      if (e.cd <= 0) { e.under = 1.5; }
    }
  } else {
    const want = 14 + f.r;
    const ang = dist > want + 4 ? to : (dist < want - 4 ? to + Math.PI : to + e.dir * Math.PI / 2);
    nvMoveFoe(e, ang, sp, dt);
    if (e.cd <= 0 && dist < 30) {
      if (f.ai === 'blink') {
        const a = rnd(0, 6.28);
        ring(e.x, e.z, 0x5eead4);
        e.x = clamp(B.x + Math.sin(a) * want, NV_SEA.x - 38, NV_SEA.x + 38);
        e.z = clamp(B.z + Math.cos(a) * want, NV_SEA.z - 38, NV_SEA.z + 38);
      }
      const lead = Math.min(1.2, dist / 19) * B.v * .6;
      nvShot(e.x, e.z, B.x + Math.sin(B.h) * lead, B.z + Math.cos(B.h) * lead, { col: f.ai === 'blink' ? '#0d9488' : '#451a03', size: .35, dmg: f.dmg });
      e.cd = f.cd;
    }
  }
  if (f.boss) {
    e.skill -= dt * slow;
    if (e.skill <= 0) { e.skill = e.hp < e.max * .5 ? 5 : 8; nvBossSkill(e); }
  }
  // 충각: 빠른 속도로 부딪치면 서로 밀려나요
  if (e.under <= 0 && dist < f.r + 1.6 && Math.abs(B.v) > 4 && nvb && nvb.ramCd <= 0) {
    const ram = nvStats().ram;
    nvb.ramCd = 1.2;
    if (!ram) nvHurt(4);
    if (nvb && nvb.phase === 'fight') nvDamageFoe(e, Math.abs(B.v) * (ram ? 5 : 1), ram > 0);
  }
}
function nvStep(dt) {
  const n = nvb;
  if (!n) return;
  if (n.phase !== 'fight') {
    B.v = 0;
    // 선택 창이 닫혀 버리면 다시 띄워요
    if (!nvOv.classList.contains('on')) nvOv.classList.add('on');
    return;
  }
  const st = nvStats();
  n.reload = Math.max(0, n.reload - dt);
  n.ramCd -= dt;
  n.hurt -= dt;
  n.boost -= dt;
  n.boostCd = Math.max(0, n.boostCd - dt);
  if (st.regen) n.hp = Math.min(st.hp, n.hp + st.regen * dt);
  B.v = clamp(B.v, -8, 20);
  if (n.boost > 0) B.v = 22;
  const ox = B.x - NV_SEA.x, oz = B.z - NV_SEA.z, od = Math.hypot(ox, oz);
  if (od > NV_SEA.r) {
    B.x = P.x = NV_SEA.x + ox / od * NV_SEA.r;
    B.z = P.z = NV_SEA.z + oz / od * NV_SEA.r;
    B.v *= .6;
  }
  // 카메라는 배 뒤를 천천히 따라가요 (손으로 돌리는 중에는 그대로)
  if (look.id < 0) {
    let dy = B.h + Math.PI - cam.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    cam.yaw += dy * Math.min(1, dt * 1.6);
  }
  for (const e of n.foes.slice()) {
    if (nvb !== n || n.phase !== 'fight') return;
    if (n.foes.indexOf(e) < 0) continue;
    nvFoeStep(e, dt);
    e.g.visible = e.under <= 0;
    e.g.position.set(e.x, waterY(e.x, e.z, clock) * .6, e.z);
    e.g.rotation.y = e.h;
    e.g.rotation.z = Math.sin(P.t * 2 + e.x) * .06;
  }
  for (let i = n.shots.length - 1; i >= 0; i--) {
    if (nvb !== n || n.phase !== 'fight') return;
    const s = n.shots[i];
    s.t += dt;
    const k = Math.min(1, s.t / s.dur);
    s.m.position.set(s.sx + (s.tx - s.sx) * k, 1.2 * (1 - k) + .3 + Math.sin(k * Math.PI) * s.arc, s.sz + (s.tz - s.sz) * k);
    if (k >= 1) {
      n.shots.splice(i, 1);
      nvDropShot(s);
      nvImpact(s);
    }
  }
  if (nvb !== n || n.phase !== 'fight') return;
  const target = nvTarget(st.range);
  n.ring.position.set(B.x, .4, B.z);
  n.ring.scale.set(st.range, st.range, 1);
  const boss = n.foes.find(e => e.f.boss);
  nvEl.t.textContent = (n.voy ? '⚓ ' + n.voy.n + ' ' + (n.wave + 1) + '/' + n.voy.waves.length : '♾️ 끝없는 바다 ' + (n.wave + 1) + '파도') + ' · 적 ' + n.foes.length;
  nvEl.hp.style.width = clamp(n.hp / st.hp * 100, 0, 100) + '%';
  nvEl.hp.style.background = n.hurt > 0 ? '#fff' : (n.hp > st.hp * .35 ? '#22c55e' : '#ef4444');
  nvEl.boss.style.display = boss ? 'block' : 'none';
  if (boss) nvEl.bossI.style.width = clamp(boss.hp / boss.max * 100, 0, 100) + '%';
  nvEl.load.style.width = (100 - clamp(n.reload / st.load, 0, 1) * 100) + '%';
  const am = nvAmmoNow();
  let guide = '적에게 다가가요';
  if (target) guide = nvIsSide(target) ? '💥 일제사격 각도!' : '옆구리를 돌려 보세요';
  else if (n.foes.length) {
    const e = n.foes[0];
    let rel = Math.atan2(e.x - B.x, e.z - B.z) - (cam.yaw + Math.PI);
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    guide = '적 방향 ' + ARR[((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8];
  }
  nvEl.s.textContent = `❤️ ${Math.ceil(n.hp)} · ${am.em}${am.cost ? nvData().ammo[am.id] || 0 : '∞'} · 🪙${n.gold} · ${guide}`;
  if (!n.foes.length) nvWaveClear();
}
function nvWaveClear() {
  const n = nvb;
  n.shots.forEach(nvDropShot);
  n.shots.length = 0;
  n.wave++;
  const d = nvData();
  if (!n.voy && n.wave > d.best) d.best = n.wave;
  if (n.voy && n.wave >= n.voy.waves.length) { nvEnd(true); return; }
  n.phase = 'card';
  const pool = NVD.CARDS.slice(), offer = [];
  while (offer.length < 3) offer.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
  $('nvCard').innerHTML = `<h2>🎁 전리품 선택</h2><p style="text-align:center;font-size:13px;margin:0 0 6px">${n.wave}번째 파도 격퇴! 하나를 고르면 다음 파도가 와요</p>` +
    offer.map(c => `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n}</b><small>${c.t}</small></div><button data-nc="${c.id}">선택</button></div>`).join('') +
    '<button class="btn" data-nq="1">⚓ 여기서 귀항하기</button>';
  nvOv.querySelectorAll('[data-nc]').forEach(b => { b.onclick = () => nvPick(b.dataset.nc); });
  nvOv.querySelector('[data-nq]').onclick = () => nvEnd(false, true);
  nvOv.classList.add('on');
}
function nvPick(id) {
  const c = NVD.CARDS.find(x => x.id === id);
  if (!nvb || nvb.phase !== 'card' || !c) return false;
  nvb.cards.push(c);
  const d = nvData();
  if (c.fx.hp) nvb.hp += c.fx.hp;
  if (c.fx.kit) nvb.kits += c.fx.kit;
  if (c.fx.ammo) NVD.AMMO.filter(a => a.cost).forEach(a => { d.ammo[a.id] = Math.min(99, (d.ammo[a.id] || 0) + c.fx.ammo); });
  // 파도 사이에는 조금씩 수리돼요
  const max = nvStats().hp;
  nvb.hp = Math.min(max, nvb.hp + max * .15);
  nvOv.classList.remove('on');
  nvWaveStart();
  return true;
}
function nvEnd(win, retreat) {
  const n = nvb;
  if (!n || n.phase === 'over') return;
  n.phase = 'over';
  const d = nvData();
  let gold = win || retreat ? n.gold : Math.floor(n.gold / 2), extra = '';
  if (win) {
    const first = !d.clear[n.voy.id];
    d.clear[n.voy.id] = (d.clear[n.voy.id] || 0) + 1;
    d.wins++;
    gold += first ? n.voy.gold : Math.round(n.voy.gold * .35);
    const r = first ? n.voy.r : { c: Math.round(n.voy.r.c * .3), x: Math.round(n.voy.r.x * .4) };
    extra = (first ? '🎉 첫 완수 보상 ' : '보상 ') + xGive(r);
    if (first && n.voy.waves.some(w => w.some(g => nvFoe(g[0]).boss))) award(20);
  } else if (!n.voy && n.wave > 0) {
    extra = '보상 ' + xGive({ c: n.wave * n.wave * 120, x: n.wave * 60, it: n.wave >= 8 ? { chest: 1 } : undefined });
  }
  if (!win && !retreat) d.losses++;
  d.gold += gold;
  saveNow();
  const title = win ? '🏆 항해 성공!' : (retreat ? '⚓ 무사 귀항' : '🌊 배가 가라앉았어요');
  $('nvCard').innerHTML = `<h2>${title}</h2><p style="text-align:center;font-size:14px;line-height:1.8">격침 ${n.sunk}척(마리) · 해적 금화 +${gold}${!win && !retreat ? ' (절반만 건졌어요)' : ''}<br>${extra}</p>` +
    '<button class="btn g" data-nb="1">항구로 돌아가기</button><button class="btn" data-nm="1">⚓ 항구에서 개조하기</button>';
  nvOv.querySelector('[data-nb]').onclick = nvLeave;
  nvOv.querySelector('[data-nm]').onclick = () => { nvLeave(); nvTab = 'mod'; moreSub = 'nv'; openMore(); };
  nvOv.classList.add('on');
}

// ----- 전투 중에는 낚시 버튼이 대포가 돼요 -----
const _nvActDown = actDown;
actDown = function () {
  if (!nvb) { _nvActDown(); return; }
  $('act').classList.add('down');
  nvFire();
};
const _nvActUp = actUp;
actUp = function () {
  if (!nvb) { _nvActUp(); return; }
  $('act').classList.remove('down');
};
const _nvSetUi = setUi;
setUi = function () {
  _nvSetUi();
  if (nvb) $('act').textContent = '💣 발사!';
};
const _nvToggleBoat = toggleBoat;
toggleBoat = function () { if (!nvb) _nvToggleBoat(); };
const _nvToggleDive = toggleDive;
toggleDive = function () { if (!nvb) _nvToggleDive(); };
const _nvToggleSpear = toggleSpear;
toggleSpear = function () { if (!nvb) _nvToggleSpear(); };
const _nvPlaceCage = placeCage;
placeCage = function () { if (!nvb) _nvPlaceCage(); };
const _nvOpenPanel = openPanel;
openPanel = function (name) { if (!nvb) _nvOpenPanel(name); };
const _nvCloseAll = closeAll;
closeAll = function () {
  _nvCloseAll();
  if (nvb && nvb.phase !== 'fight') nvOv.classList.add('on');
};
addEventListener('keydown', e => {
  if (!nvb || e.repeat) return;
  if (e.code === 'KeyF') nvCycleAmmo();
  if (e.code === 'KeyG') nvRepair();
  if (e.code === 'ShiftLeft') nvBoost();
});
XH.frame.push(dt => {
  if (!nvb) return;
  // 전투 중에는 명당 · 표류물이 새로 생겨 알림이 끼어들지 않게 미뤄요
  spotT = Math.max(spotT, 20);
  flotT = Math.max(flotT, 20);
  if (!anyPanel() || nvb.phase !== 'fight') nvStep(dt);
});

// ----- 해전 항구 창 -----
function nvHtmlVoy() {
  const d = nvData(), w = nvWanted();
  let h = `<div class="row"><div class="em">📜</div><div class="tx"><b>오늘의 현상 수배: ${w.f.em} ${w.f.n}</b><small>${Math.min(w.got, w.need)}/${w.need} 격침 · 금화 ${40 + w.f.loot * 6}</small></div><button data-nw="1" class="${!w.done && w.got >= w.need ? '' : 'dis'}">${w.done ? '✅' : '받기'}</button></div>`;
  h += `<div class="row"><div class="em">♾️</div><div class="tx"><b>끝없는 바다</b><small>5파도마다 두목 · 최고 ${d.best}파도 돌파</small></div><button data-nv="0" class="${d.clear[2] ? '' : 'dis'}">${d.clear[2] ? '출항' : '2장 이후'}</button></div>`;
  NVD.VOY.forEach(v => {
    const open = nvUnlocked(v);
    const foes = [...new Set(v.waves.reduce((a, g) => a.concat(g.map(x => nvFoe(x[0]).em)), []))].join('');
    h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${d.clear[v.id] ? '✅' : (open ? '⚓' : '🔒')}</div><div class="tx"><b>${v.id}. ${v.n}</b><small>Lv.${v.lv} · ${v.waves.length}파도 ${foes}<br>첫 보상 🪙${v.gold} · ${xRw(v.r)}</small></div><button data-nv="${v.id}" class="${open ? '' : 'dis'}">출항</button></div>`;
  });
  return h;
}
function nvHtmlShop() {
  const d = nvData();
  let h = '<h3>🔧 선박 개조</h3>';
  NVD.MODS.forEach(m => {
    const lv = nvModLv(m.id), max = lv >= m.max;
    h += `<div class="row"><div class="em">${m.em}</div><div class="tx"><b>${m.n} ${lv}/${m.max}</b><small>${m.t}</small></div><button data-nu="${m.id}" class="${!max && d.gold >= nvModCost(m) ? '' : 'dis'}">${max ? '최대' : '🪙' + nvModCost(m)}</button></div>`;
  });
  h += '<h3>💣 특수 포탄</h3>';
  NVD.AMMO.filter(a => a.cost).forEach(a => {
    h += `<div class="row"><div class="em">${a.em}</div><div class="tx"><b>${a.n} · ${d.ammo[a.id] || 0}발</b><small>${a.t}</small></div><button data-na="${a.id}" class="${d.gold >= a.cost * 3 ? '' : 'dis'}">${a.pack}발 🪙${a.cost * 3}</button></div>`;
  });
  return h;
}
function nvHtmlCrew() {
  const d = nvData();
  let h = '<p style="font-size:12px;text-align:center;opacity:.8">선원은 3명까지 태울 수 있어요</p>';
  NVD.CREW.forEach(c => {
    const own = !!d.crew[c.id], on = d.eq.includes(c.id);
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n}</b><small>${c.t}</small></div><button data-nr="${c.id}" class="${on ? 'eq' : (own || d.gold >= c.price ? '' : 'dis')}">${on ? '승선 중' : (own ? '태우기' : '🪙' + c.price)}</button></div>`;
  });
  return h;
}
function nvHtmlLog() {
  const d = nvData(), st = nvStats();
  let h = `<p style="font-size:12px;text-align:center">성공 ${d.wins} · 침몰 ${d.losses} · 총 격침 ${d.total}<br>❤️${Math.round(st.hp)} · 💥${Math.round(st.dmg)} · ⏱️${st.load.toFixed(2)}초 · 🔭${Math.round(st.range)}m · 🛡️${Math.round(st.plate * 100)}%</p>`;
  NVD.FOES.forEach(f => {
    const n = d.sunk[f.id] || 0;
    h += `<div class="row" style="padding:6px 10px;opacity:${n ? 1 : .5}"><div class="em">${n ? f.em : '❔'}</div><div class="tx"><b>${n ? f.n : '미확인'} ${f.boss ? '👑' : ''}</b><small>${n ? '격침 ' + n + ' · 체력 ' + f.hp + ' · 금화 ' + f.loot : '아직 가라앉힌 적이 없어요'}</small></div></div>`;
  });
  h += '<p style="font-size:12px;line-height:1.6;opacity:.85">조종: 왼쪽 화면(또는 WASD) · 아래 버튼(스페이스)으로 발사 · 적을 배 옆에 두면 일제사격<br>오른쪽 버튼: 포탄 바꾸기(F) · 수리(G) · 돌진(Shift) · 붉은 원은 피해요</p>';
  return h;
}
MORE.push({
  id: 'nv', em: '⚓', n: '해전 항구', d: '대포를 쏘는 바다 전투',
  badge: () => { const w = nvWanted(); return !w.done && w.got >= w.need; },
  html() {
    const tabs = [['voy', '🗺️ 항해'], ['mod', '🔧 개조'], ['crew', '👥 선원'], ['log', '📔 일지']];
    const body = { voy: nvHtmlVoy, mod: nvHtmlShop, crew: nvHtmlCrew, log: nvHtmlLog }[nvTab];
    return `<p style="text-align:center;font-weight:900;margin:2px 0 8px">해적 금화 🪙 ${fmt(nvData().gold)}</p><div class="tabs">${tabs.map(t => `<button data-nt="${t[0]}" class="${nvTab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>` + body();
  },
  bind(q) {
    q('[data-nt]').forEach(b => { b.onclick = () => { nvTab = b.dataset.nt; moreRender(); }; });
    q('[data-nv]').forEach(b => {
      b.onclick = () => {
        const id = +b.dataset.nv;
        if (!id && !nvData().clear[2]) { toast('2장 항해를 먼저 마쳐요'); return; }
        nvStart(id);
      };
    });
    q('[data-nw]').forEach(b => { b.onclick = () => { nvWantedClaim(); moreRender(); }; });
    q('[data-nu]').forEach(b => { b.onclick = () => { nvBuyMod(b.dataset.nu); moreRender(); }; });
    q('[data-na]').forEach(b => { b.onclick = () => { nvBuyAmmo(b.dataset.na); moreRender(); }; });
    q('[data-nr]').forEach(b => { b.onclick = () => { nvCrew(b.dataset.nr); moreRender(); }; });
  }
});
[
  { id: 'nv_first', em: '⚓', n: '첫 승전보', d: '항해 1번 성공', v: () => nvData().wins, g: 1, r: { c: 3000 } },
  { id: 'nv_100', em: '💣', n: '바다의 포병', d: '적 100척 격침', v: () => nvData().total, g: 100, r: { c: 30000, it: { chest: 1 } } },
  { id: 'nv_boss', em: '👑', n: '두목 사냥꾼', d: '두목 3종 모두 격침', v: () => NVD.FOES.filter(f => f.boss && nvData().sunk[f.id]).length, g: 3, r: { c: 120000, it: { chest: 3 }, rel: 2 } },
  { id: 'nv_end', em: '♾️', n: '끝없는 용기', d: '끝없는 바다 10파도', v: () => nvData().best, g: 10, r: { c: 80000, rel: 1 } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });

/* =====================================================================
   🐉 전설의 대어: 섬에서 낚으며 흔적 3개 → 음파 탐지 → 힘겨루기
   - 대어의 행동을 보고 감기 · 풀기 · 좌우 버티기로 대응해요
   - 낚으면 박제가 되어 능력이 올라가고, 비늘로 전용 장비를 강화해요
   ===================================================================== */
const LGD = window.FD.LG;
const LG_GRID = 6, LG_MAXRANK = 5;
let lgHunt = null, lgFight = null, lgTab = 'list';
function lgData() { return xs('lg', { clue: {}, star: {}, rank: {}, got: {}, best: {}, scale: 0, gear: {}, lost: 0, found: 0, perfect: 0 }); }
function lgBeast(id) { return LGD.BEASTS.find(b => b.id === id); }
function lgGearLv(id) { return lgData().gear[id] || 0; }
function lgGearCost(g) { return g.cost * (lgGearLv(g.id) + 1); }
function lgRank(id) { return clamp(lgData().rank[id] || 0, 0, LG_MAXRANK); }
function lgClues(id) { return lgData().clue[id] || 0; }
function lgRumor() { return LGD.BEASTS[xHash('rumor' + xDay()) % LGD.BEASTS.length]; }
function lgFx(key) {
  const d = lgData();
  return LGD.BEASTS.reduce((a, b) => a + (b.fx[key] || 0) * (d.star[b.id] || 0), 0);
}
const _lgStats = stats;
stats = function () {
  const s = _lgStats();
  s.L += lgFx('L');
  s.xp *= 1 + lgFx('xp');
  s.wt *= 1 + lgFx('wt');
  s.val *= 1 + lgFx('val');
  s.mut *= 1 + lgFx('mut');
  s.lure *= Math.max(.6, 1 - lgFx('lure'));
  s.ctl = Math.min(.72, s.ctl + lgFx('ctl'));
  return s;
};
function lgAddClue(b) {
  const d = lgData(), n = lgClues(b.id);
  if (n >= 3) return false;
  d.clue[b.id] = n + 1;
  toast('🔎 전설의 흔적 (' + (n + 1) + '/3): ' + b.clue[n] + (n === 2 ? ' · 더보기 › 전설의 대어에서 추적해요!' : ''), 3600);
  return true;
}
XH.catch.push((it, f) => {
  if (!f || f.crate) return;
  const b = LGD.BEASTS.find(x => x.isl === curIsl);
  if (!b || S.lv < b.lv) return;
  const chance = (.07 + f.rar * .025) * (lgRumor().id === b.id ? 2 : 1);
  if (Math.random() < chance) setTimeout(() => lgAddClue(b), 1900);
});
const lgOv = document.createElement('div');
lgOv.className = 'ov';
lgOv.id = 'ovLg';
lgOv.innerHTML = '<div class="card" id="lgCard"></div>';
document.body.appendChild(lgOv);
{
  const st = document.createElement('style');
  st.textContent = '.lgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;max-width:330px;margin:8px auto}' +
    '.lgrid button{aspect-ratio:1;border:0;border-radius:9px;background:#0e3a5f;color:#fff;font-weight:900;font-size:15px;cursor:pointer;touch-action:manipulation}' +
    '.lgbar{height:14px;background:#ffffff22;border-radius:8px;overflow:hidden;margin:3px 0 7px}.lgbar i{display:block;height:100%;width:0}' +
    '.lgsea{position:relative;height:84px;border-radius:14px;background:linear-gradient(#0ea5e9,#082f49);overflow:hidden;margin:6px 0}.lgsea b{position:absolute;font-size:38px;transform:translate(-50%,-50%)}' +
    '.lgmove{border-radius:12px;padding:7px;text-align:center;font-weight:900;margin-bottom:6px;color:#111;min-height:50px}' +
    '.lgpad{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px}.lgpad button{padding:15px 4px;border:0;border-radius:14px;background:#1e3a5f;color:#fff;font-weight:900;font-size:14px;cursor:pointer;touch-action:none;user-select:none}' +
    '.lgpad button.down{background:#0ea5e9;transform:translateY(2px)}';
  document.head.appendChild(st);
}

// ----- 1단계: 음파 탐지 -----
function lgPings(b) { return 6 + lgGearLv('sonar') - (lgRank(b.id) >= 3 ? 1 : 0); }
function lgStartHunt(id) {
  const b = lgBeast(id);
  if (!b || lgHunt || lgFight || nvb || !ready || DV.on || GL.on || F.st !== 'idle') { toast('지금은 추적할 수 없어요'); return false; }
  if (S.lv < b.lv) { toast('레벨 ' + b.lv + ' 부터 추적할 수 있어요'); return false; }
  if (lgClues(id) < 3) { toast('🔎 흔적 3개가 필요해요. ' + ISLN[b.isl] + '에서 낚시해요'); return false; }
  lgData().clue[id] = 0;
  lgHunt = { b, tx: ri(0, LG_GRID - 1), tz: ri(0, LG_GRID - 1), left: lgPings(b), used: 0, marks: {}, msg: '바다 칸을 눌러 음파를 보내요' };
  closeAll();
  lgOv.classList.add('on');
  lgHuntRender();
  saveNow();
  return true;
}
function lgHuntRender() {
  const h = lgHunt;
  if (!h) return;
  let cells = '';
  for (let z = 0; z < LG_GRID; z++) {
    for (let x = 0; x < LG_GRID; x++) {
      const m = h.marks[x + ',' + z];
      const col = m === undefined ? '' : (m <= 1 ? '#dc2626' : (m <= 3 ? '#d97706' : '#334155'));
      cells += `<button data-lp="${x},${z}" ${col ? 'style="background:' + col + '"' : ''}>${m === undefined ? '〰️' : m}</button>`;
    }
  }
  const moves = lgRank(h.b.id) > 0;
  $('lgCard').innerHTML = `<h2>📡 ${h.b.n} 추적</h2><p style="font-size:12px;text-align:center;margin:0">숫자 = 대어까지의 칸 수 (가로+세로) · 남은 탐지 <b>${h.left}</b>${moves ? '<br>⚠️ 등급이 오른 대어는 탐지 3번마다 한 칸 움직여요' : ''}</p>` +
    `<div class="lgrid">${cells}</div><p style="text-align:center;font-size:13px;min-height:18px;margin:4px 0">${h.msg}</p><button class="btn" data-lq="1">포기하기 (흔적 1개는 남아요)</button>`;
  lgOv.querySelectorAll('[data-lp]').forEach(btn => {
    btn.onclick = () => { const p = btn.dataset.lp.split(','); lgPing(+p[0], +p[1]); };
  });
  lgOv.querySelector('[data-lq]').onclick = () => lgHuntFail('추적을 멈췄어요');
}
function lgPing(x, z) {
  const h = lgHunt;
  if (!h || h.marks[x + ',' + z] !== undefined) return false;
  const dist = Math.abs(x - h.tx) + Math.abs(z - h.tz);
  h.left--;
  h.used++;
  h.marks[x + ',' + z] = dist;
  sfx(1200 - dist * 90, .12);
  if (!dist) {
    lgData().found++;
    const b = h.b, spare = h.left;
    lgHunt = null;
    lgStartFight(b, spare);
    return true;
  }
  if (h.left <= 0) { lgHuntFail('📡 탐지 횟수를 다 썼어요… 대어가 사라졌어요'); return true; }
  h.msg = dist <= 1 ? '🔴 바로 옆이에요!' : (dist <= 3 ? '🟠 가까워지고 있어요' : '⚫ 아직 멀어요');
  if (lgRank(h.b.id) > 0 && h.used % 3 === 0) {
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(o => h.tx + o[0] >= 0 && h.tx + o[0] < LG_GRID && h.tz + o[1] >= 0 && h.tz + o[1] < LG_GRID);
    const o = pick(opts);
    h.tx += o[0];
    h.tz += o[1];
    h.marks = {};
    h.msg = '💨 대어가 움직였어요! 이전 기록이 지워졌어요';
  }
  lgHuntRender();
  return true;
}
function lgHuntFail(msg) {
  if (!lgHunt) return;
  const id = lgHunt.b.id;
  lgData().clue[id] = Math.max(lgClues(id), 1);
  lgHunt = null;
  lgOv.classList.remove('on');
  toast(msg, 2600);
  saveNow();
}

// ----- 2단계: 힘겨루기 -----
const lgIn = { reel: false, give: false, left: false, right: false };
let lgNodes = null;
function lgStartFight(b, spare) {
  const rank = lgRank(b.id), sta = Math.round(b.sta * (1 + rank * .18));
  lgFight = {
    b, rank, sta, max: sta, dist: 30, ten: 40, slack: 0, move: null, mt: 0, tele: 0, next: 'rest', swap: false,
    pow: b.pow * (1 + rank * .08), t: 0, limit: 100, err: 0, shock: 0, tap: 0, last: '', over: false, rage: false
  };
  // 남은 탐지 횟수만큼 대어가 지친 상태로 시작해요
  lgFight.sta = Math.round(sta * (1 - Math.min(.2, (spare || 0) * .04)));
  for (const k in lgIn) lgIn[k] = false;
  lgOv.classList.add('on');
  $('lgCard').innerHTML = `<h2>${b.em} ${b.n}${rank ? ' +' + rank : ''}</h2><div class="lgmove"></div><div class="lgsea"><b>${b.em}</b></div>` +
    '<small>줄 장력 (가운데를 유지해요)</small><div class="lgbar lgten"><i></i></div><small class="lgsl">대어 체력</small><div class="lgbar lgsta"><i></i></div><small class="lgdl"></small><div class="lgbar lgdist"><i style="background:#38bdf8"></i></div>' +
    '<div class="lgpad"><button data-lk="left">⬅️ 버티기</button><button data-lk="reel">🎣 감기</button><button data-lk="right">버티기 ➡️</button>' +
    '<button data-lk="give">🪢 풀기</button><button data-ls="1">⚡ 챔질</button><button data-lx="1">✂️ 줄 끊기</button></div>';
  const q = s => lgOv.querySelector(s);
  lgNodes = { move: q('.lgmove'), fish: q('.lgsea b'), ten: q('.lgten i'), sta: q('.lgsta i'), dist: q('.lgdist i'), dl: q('.lgdl'), sl: q('.lgsl'), shock: q('[data-ls]'), moveKey: '' };
  lgOv.querySelectorAll('[data-lk]').forEach(btn => {
    const k = btn.dataset.lk;
    const up = () => { lgIn[k] = false; btn.classList.remove('down'); };
    btn.onpointerdown = e => {
      e.preventDefault();
      lgPress(k);
      btn.classList.add('down');
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    };
    btn.onpointerup = up;
    btn.onpointercancel = up;
  });
  lgNodes.shock.onclick = lgShock;
  q('[data-lx]').onclick = () => lgFinish(false, '✂️ 줄을 끊었어요');
  lgPlanMove();
  sfx(220, .4, 'sawtooth');
}
function lgPress(k) {
  lgIn[k] = true;
  const f = lgFight;
  if (!f || f.over || f.move !== 'thrash' || f.tele > 0) return;
  if (k !== 'left' && k !== 'right') return;
  if (f.last !== k) {
    f.last = k;
    f.tap++;
    f.sta -= 2.4 * (1 + lgGearLv('grip') * .12);
    f.ten = Math.max(15, f.ten - 3);
    sfx(500 + f.tap * 30, .05);
  }
}
function lgPickMove() {
  const f = lgFight, list = Object.keys(f.b.moves).map(k => ({ k, w: f.b.moves[k] * (k === 'rest' ? (f.rage ? .5 : 1) : 1) * (k === f.move ? .35 : 1) }));
  return xpPick(list).k;
}
function lgPlanMove() {
  const f = lgFight;
  f.next = lgPickMove();
  f.move = f.next;
  // 예고 시간: 이 동안에는 벌점 없이 준비할 수 있어요
  f.tele = Math.max(.45, 1 - f.rank * .08 - (f.rage ? .15 : 0));
  f.mt = LGD.MOVES[f.move].dur * rnd(.85, 1.2);
  f.swap = f.move === 'fake';
  if (f.swap) f.fakeDir = Math.random() < .5 ? 'runL' : 'runR';
  f.tap = 0;
  f.last = '';
}
function lgShock() {
  const f = lgFight;
  if (!f || f.over || f.shock > 0) return false;
  const lv = lgGearLv('shock');
  if (f.ten > 70) { toast('⚠️ 장력이 높을 때 챔질하면 위험해요', 1200); f.ten += 18; }
  else {
    f.sta -= (14 + f.max * .03) * (1 + lv * .25);
    f.ten += 14;
    sfx(950, .15, 'square');
  }
  f.shock = 12 - lv * 2;
  return true;
}
// 지금 행동에 맞게 대처했는지 판단해서 장력 · 거리 · 체력 변화를 돌려줘요
function lgReact(f, move) {
  const reel = lgIn.reel && !lgIn.give, give = lgIn.give && !lgIn.reel;
  const grip = 1 + lgGearLv('grip') * .12;
  if (move === 'rest') {
    if (reel) return { ten: 11, dist: -3.8, sta: -3, ok: true };
    return { ten: give ? -22 : -9, dist: give ? 1.2 : .3, sta: 1.2, ok: false };
  }
  if (move === 'runL' || move === 'runR') {
    const need = move === 'runL' ? 'right' : 'left', wrong = move === 'runL' ? 'left' : 'right';
    if (lgIn[need] && !lgIn[wrong]) return { ten: reel ? 17 : (give ? -12 : 2), dist: reel ? -1.6 : (give ? 1.6 : .2), sta: -8.5 * grip, ok: true };
    return { ten: give ? 4 : 24, dist: give ? 4 : 2.4, sta: -.5, ok: false };
  }
  if (move === 'dive') {
    if (give) return { ten: -3, dist: 1.1, sta: -7, ok: true };
    return { ten: reel ? 36 : 19, dist: reel ? -.4 : 1.8, sta: -1.5, ok: false };
  }
  if (move === 'leap') {
    const free = !lgIn.reel && !lgIn.give && !lgIn.left && !lgIn.right;
    if (free) return { ten: -7, dist: .2, sta: -10, ok: true };
    return { ten: 42, dist: 1, sta: -1, ok: false };
  }
  // 몸부림: 번갈아 두드린 횟수가 많을수록 안정돼요
  const good = f.tap >= 3;
  return { ten: reel ? 30 : (good ? -5 : 15), dist: good ? 0 : 1.5, sta: good ? -3 : 0, ok: good };
}
function lgStep(dt) {
  const f = lgFight;
  if (!f || f.over) return;
  if (!lgOv.classList.contains('on')) { lgFinish(false, '🎣 낚싯대를 놓쳤어요'); return; }
  f.t += dt;
  f.shock = Math.max(0, f.shock - dt);
  f.mt -= dt;
  let move = f.move;
  if (f.swap) {
    // 속임 동작: 한쪽으로 가는 척하다가 중간에 방향을 바꿔요
    const half = f.mt < LGD.MOVES.fake.dur * .5;
    move = half ? (f.fakeDir === 'runL' ? 'runR' : 'runL') : f.fakeDir;
  }
  const r = lgReact(f, move);
  const tele = f.tele > 0;
  if (tele) f.tele -= dt;
  const lineK = 1 - lgGearLv('line') * .08;
  let dTen = r.ten * (r.ten > 0 ? f.pow * lineK : 1), dDist = r.dist * (r.dist > 0 ? f.pow : 1 + lgGearLv('reel') * .1);
  if (tele) { dTen *= .25; dDist *= .25; }
  f.ten = clamp(f.ten + dTen * dt, 0, 110);
  f.dist = Math.max(0, f.dist + dDist * dt);
  f.sta = clamp(f.sta + r.sta * dt, 0, f.max);
  if (!tele && !r.ok) f.err += dt;
  // 지친 대어는 가까이 끌려와요
  if (f.sta <= 0) f.dist = Math.max(0, f.dist - 4 * dt);
  const minDist = f.sta > f.max * .35 ? 7 : 0;
  if (f.dist < minDist) f.dist = minDist;
  if (!f.rage && f.sta < f.max * .4) {
    f.rage = true;
    f.pow *= 1.12;
    toast('💢 ' + f.b.n + '이(가) 마지막 힘을 쥐어짜요!', 1800);
  }
  f.slack = f.ten <= 4 ? f.slack + dt : Math.max(0, f.slack - dt * 2);
  if (f.ten >= 100) { lgFinish(false, '💥 줄이 끊어졌어요!'); return; }
  if (f.slack > 2.5 + lgGearLv('hook') * .5) { lgFinish(false, '🪝 줄이 느슨해져 바늘이 빠졌어요'); return; }
  if (f.dist >= 60) { lgFinish(false, '🌊 대어가 너무 멀리 달아났어요'); return; }
  if (f.t >= f.limit + f.rank * 10) { lgFinish(false, '⌛ 날이 저물어 놓아주었어요'); return; }
  if (f.dist <= 0) { lgFinish(true); return; }
  if (f.mt <= 0) lgPlanMove();
  lgDraw(f, move, r.ok);
}
function lgDraw(f, move, ok) {
  const n = lgNodes, m = LGD.MOVES[f.swap && f.mt >= LGD.MOVES.fake.dur * .5 ? f.fakeDir : move];
  const key = f.move + move + (f.tele > 0) + ok + f.tap;
  if (n.moveKey !== key) {
    n.moveKey = key;
    n.move.style.background = m.col;
    n.move.innerHTML = `${m.em} ${f.swap ? '❓ ' : ''}${m.n}${f.tele > 0 ? ' (준비!)' : ''}<br><small>${m.t}${move === 'thrash' ? ' · ' + f.tap + '번' : ''} ${f.tele > 0 ? '' : (ok ? '✅' : '❌')}</small>`;
  }
  const swing = move === 'runL' ? -28 : (move === 'runR' ? 28 : (move === 'thrash' ? Math.sin(f.t * 18) * 16 : Math.sin(f.t * 1.7) * 7));
  const depth = move === 'dive' ? 74 : (move === 'leap' ? 18 - Math.abs(Math.sin(f.t * 6)) * 8 : 48 + Math.sin(f.t * 3) * 5);
  n.fish.style.left = (50 + swing) + '%';
  n.fish.style.top = depth + '%';
  n.ten.style.width = Math.min(100, f.ten) + '%';
  n.ten.style.background = f.ten > 75 ? '#ef4444' : (f.ten < 18 ? '#f59e0b' : '#22c55e');
  n.sta.style.width = (f.sta / f.max * 100) + '%';
  n.sta.style.background = f.rage ? '#f43f5e' : '#a78bfa';
  n.sl.textContent = '대어 체력 ' + Math.ceil(f.sta) + (f.sta > f.max * .35 ? ' · 지치게 해야 가까이 와요' : ' · 지금 끌어와요!');
  n.dist.style.width = clamp(100 - f.dist / 60 * 100, 0, 100) + '%';
  n.dl.textContent = '남은 거리 ' + f.dist.toFixed(1) + 'm · 남은 시간 ' + Math.ceil(f.limit + f.rank * 10 - f.t) + '초';
  const label = f.shock > 0 ? '⚡ ' + Math.ceil(f.shock) + '초' : '⚡ 챔질';
  if (n.shock.textContent !== label) n.shock.textContent = label;
}
function lgStars(f) {
  const ratio = f.err / Math.max(1, f.t);
  return ratio < .12 ? 3 : (ratio < .28 ? 2 : 1);
}
function lgFinish(win, why) {
  const f = lgFight;
  if (!f || f.over) return;
  f.over = true;
  lgFight = null;
  for (const k in lgIn) lgIn[k] = false;
  const d = lgData(), b = f.b;
  lgOv.classList.add('on');
  let h;
  if (!win) {
    d.lost++;
    d.clue[b.id] = Math.max(lgClues(b.id), 2);
    const part = f.sta < f.max * .5 ? Math.ceil(b.scale * .25) : 0;
    d.scale += part;
    h = `<h2>${why}</h2><p style="text-align:center;font-size:13px">흔적 2개가 남았어요. 하나만 더 찾으면 다시 도전!${part ? '<br>떨어진 비늘 🐚 +' + part : ''}</p>`;
    sfx(150, .4, 'sawtooth');
  } else {
    const stars = lgStars(f), first = !d.got[b.id];
    d.got[b.id] = (d.got[b.id] || 0) + 1;
    d.star[b.id] = Math.max(d.star[b.id] || 0, stars);
    if (stars === 3) d.perfect++;
    const time = Math.round(f.t * 10) / 10;
    if (!d.best[b.id] || time < d.best[b.id]) d.best[b.id] = time;
    const scale = Math.round(b.scale * (1 + f.rank * .35) * (1 + (stars - 1) * .25));
    d.scale += scale;
    d.rank[b.id] = Math.min(LG_MAXRANK, f.rank + 1);
    const mul = (first ? 1 : .4) * (1 + f.rank * .3);
    const rw = xGive({ c: Math.round(b.r.c * mul), x: Math.round(b.r.x * mul), it: first ? b.r.it : undefined, rel: first ? b.r.rel : 0 });
    if (first) award(30);
    h = `<div style="font-size:70px;text-align:center">${b.em}</div><h2>${b.n} 낚기 성공!</h2><p style="text-align:center;font-size:14px;line-height:1.8">${'⭐'.repeat(stars)} · ${time}초<br>🐚 전설의 비늘 +${scale}<br>${rw}<br>🖼️ 박제 효과: ${b.ft} × ${d.star[b.id]}</p>`;
    sfx(880, .15);
    setTimeout(() => sfx(1320, .25), 140);
  }
  $('lgCard').innerHTML = h + '<button class="btn g" data-lc="1">확인</button>';
  lgOv.querySelector('[data-lc]').onclick = () => { lgOv.classList.remove('on'); setUi(); };
  saveNow();
}
const LG_KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'reel', ArrowDown: 'give', KeyA: 'left', KeyD: 'right', KeyW: 'reel', KeyS: 'give' };
addEventListener('keydown', e => {
  if (!lgFight) return;
  if (e.code === 'KeyF') lgShock();
  if (LG_KEYS[e.code] && !e.repeat) lgPress(LG_KEYS[e.code]);
});
addEventListener('keyup', e => { if (lgFight && LG_KEYS[e.code]) lgIn[LG_KEYS[e.code]] = false; });
XH.frame.push(dt => {
  if (lgHunt && !lgOv.classList.contains('on')) lgHuntFail('추적을 멈췄어요');
  if (lgFight) lgStep(dt);
});

// ----- 전설 기록실 -----
function lgBuyGear(id) {
  const g = LGD.GEAR.find(x => x.id === id), d = lgData();
  if (!g || lgGearLv(id) >= g.max) return false;
  const c = lgGearCost(g);
  if (d.scale < c) { toast('🐚 전설의 비늘이 모자라요'); return false; }
  d.scale -= c;
  d.gear[id] = lgGearLv(id) + 1;
  sfx(990, .12);
  saveNow();
  return true;
}
// 비늘이 아닌 코인으로 흔적 정보를 살 수도 있어요 (하루에 한 번 소문의 대어만)
function lgTipPrice(b) { return Math.round(b.r.c * .2); }
function lgBuyTip(id) {
  const b = lgBeast(id), d = lgData(), s = xs('lgtip', { day: '' });
  if (!b || lgRumor().id !== id || S.lv < b.lv || s.day === xDay() || lgClues(id) >= 3) return false;
  if (S.coins < lgTipPrice(b)) { toast('🪙 코인이 모자라요'); return false; }
  S.coins -= lgTipPrice(b);
  s.day = xDay();
  d.clue[id] = lgClues(id);
  lgAddClue(b);
  saveNow();
  setUi();
  return true;
}
function lgHtmlList() {
  const d = lgData(), rumor = lgRumor(), tip = xs('lgtip', { day: '' });
  let h = `<div class="row"><div class="em">🗣️</div><div class="tx"><b>오늘의 소문: ${rumor.n}</b><small>${ISLN[rumor.isl]}에서 흔적이 2배로 보여요</small></div><button data-lt="${rumor.id}" class="${S.lv >= rumor.lv && tip.day !== xDay() && lgClues(rumor.id) < 3 ? '' : 'dis'}">정보 🪙${fmt(lgTipPrice(rumor))}</button></div>`;
  LGD.BEASTS.forEach(b => {
    const open = S.lv >= b.lv, c = lgClues(b.id), star = d.star[b.id] || 0;
    const notes = b.clue.slice(0, c).map(t => '· ' + t).join('<br>');
    h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${d.got[b.id] ? b.em : (open ? '❔' : '🔒')}</div><div class="tx"><b>${d.got[b.id] ? b.n : ISLN[b.isl] + '의 전설'} ${'⭐'.repeat(star)}${lgRank(b.id) ? ' +' + lgRank(b.id) : ''}</b>` +
      `<small>Lv.${b.lv} · ${ISLE[b.isl]} ${ISLN[b.isl]} · 흔적 ${'🔎'.repeat(c)}${'▫️'.repeat(3 - c)}${notes ? '<br>' + notes : ''}${d.got[b.id] ? '<br>' + d.got[b.id] + '번 낚음 · 최단 ' + d.best[b.id] + '초' : ''}</small></div><button data-lh="${b.id}" class="${open && c >= 3 ? '' : 'dis'}">추적</button></div>`;
  });
  return h;
}
function lgHtmlGear() {
  let h = '';
  LGD.GEAR.forEach(g => {
    const lv = lgGearLv(g.id), max = lv >= g.max;
    h += `<div class="row"><div class="em">${g.em}</div><div class="tx"><b>${g.n} ${lv}/${g.max}</b><small>${g.t}</small></div><button data-lg="${g.id}" class="${!max && lgData().scale >= lgGearCost(g) ? '' : 'dis'}">${max ? '최대' : '🐚' + lgGearCost(g)}</button></div>`;
  });
  return h;
}
function lgHtmlWall() {
  const d = lgData();
  let h = `<p style="text-align:center;font-size:12px">탐지 성공 ${d.found} · 놓침 ${d.lost} · 별 3개 ${d.perfect}번</p><div class="pgrid">`;
  LGD.BEASTS.forEach(b => {
    const s = d.star[b.id] || 0;
    h += `<div class="pc ${s ? 'on' : ''}"><div class="e">${s ? b.em : '🖼️'}</div><b>${s ? '⭐'.repeat(s) : '빈 액자'}</b>${s ? b.ft + ' ×' + s : ISLN[b.isl]}</div>`;
  });
  h += '</div><h3>🥊 힘겨루기 방법</h3>';
  Object.values(LGD.MOVES).forEach(m => { h += `<div class="row" style="padding:5px 10px"><div class="em">${m.em}</div><div class="tx"><b>${m.n}</b><small>${m.t}</small></div></div>`; });
  return h + '<p style="font-size:12px;opacity:.8">키보드: 방향키(WASD)로 감기 · 풀기 · 버티기, F 챔질</p>';
}
MORE.push({
  id: 'lg', em: '🐉', n: '전설의 대어', d: '흔적 추적 · 힘겨루기',
  badge: () => LGD.BEASTS.some(b => S.lv >= b.lv && lgClues(b.id) >= 3),
  html() {
    const tabs = [['list', '🔎 추적'], ['gear', '🛠️ 장비'], ['wall', '🖼️ 박제']];
    const body = { list: lgHtmlList, gear: lgHtmlGear, wall: lgHtmlWall }[lgTab];
    return `<p style="text-align:center;font-weight:900;margin:2px 0 8px">전설의 비늘 🐚 ${fmt(lgData().scale)}</p><div class="tabs">${tabs.map(t => `<button data-lv="${t[0]}" class="${lgTab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>` + body();
  },
  bind(q) {
    q('[data-lv]').forEach(b => { b.onclick = () => { lgTab = b.dataset.lv; moreRender(); }; });
    q('[data-lh]').forEach(b => { b.onclick = () => { lgStartHunt(b.dataset.lh); }; });
    q('[data-lg]').forEach(b => { b.onclick = () => { lgBuyGear(b.dataset.lg); moreRender(); }; });
    q('[data-lt]').forEach(b => { b.onclick = () => { lgBuyTip(b.dataset.lt); moreRender(); }; });
  }
});
[
  { id: 'lg_one', em: '🐉', n: '전설과의 만남', d: '전설의 대어 1종', v: () => Object.keys(lgData().got).length, g: 1, r: { c: 5000 } },
  { id: 'lg_all', em: '🏛️', n: '전설의 박물관', d: '전설의 대어 8종', v: () => Object.keys(lgData().got).length, g: 8, r: { c: 300000, it: { chest: 5 }, rel: 3 } },
  { id: 'lg_perfect', em: '🥊', n: '완벽한 힘겨루기', d: '별 3개로 10번', v: () => lgData().perfect, g: 10, r: { c: 60000, it: { chest: 2 } } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });

// ----- 상황 버튼: 전투 중에는 전투 버튼만, 평소에는 바로 가기 -----
XCTX.push(items => {
  if (nvb) {
    items.length = 0;
    const a = nvAmmoNow();
    items.push([a.em + ' 포탄 바꾸기', nvCycleAmmo]);
    items.push(['🧰 수리 ×' + nvb.kits, nvRepair]);
    items.push([nvb.boostCd > 0 ? '💨 돌진 ' + Math.ceil(nvb.boostCd) + 's' : '💨 돌진', nvBoost]);
    items.push(['🏳️ 후퇴', () => nvEnd(false, true)]);
    return;
  }
  if (!xpCan() || race) return;
  if (B.on) items.push(['⚓ 해전', () => { moreSub = 'nv'; openMore(); }]);
  const b = LGD.BEASTS.find(x => x.isl === curIsl && S.lv >= x.lv && lgClues(x.id) >= 3);
  if (b) items.push(['🐉 전설 추적', () => lgStartHunt(b.id)]);
});
/* =====================================================================
   🛥️ 심해 잠수정: 직접 조종해서 깊은 바다를 탐사해요
   - 화면을 누르고 있으면 잠수정이 손가락 쪽으로 움직여요
   - 아래쪽을 누르면 빨리, 위쪽을 누르면 천천히 내려가요
   - 부상하기 전까지 담은 표본은 위험해요 (고장 나면 절반을 잃어요)
   ===================================================================== */
const SBD = window.FD.SB;
const SB_W = 360, SB_H = 460, SB_MAXCH = 4, SB_REGEN = 25 * 60000;
let sbRun = null, sbTab = 'go', sbLast = null;
function sbData() {
  const d = xs('sb', { ch: SB_MAXCH, at: 0, part: {}, seen: {}, relic: {}, deep: {}, clear: {}, dives: 0, got: 0, wrecks: 0 });
  d.ch = clamp(d.ch | 0, 0, SB_MAXCH);
  return d;
}
function sbSite(id) { return SBD.SITES.find(s => s.id === id); }
function sbPartLv(id) {
  const p = SBD.PARTS.find(x => x.id === id);
  return p ? clamp(sbData().part[id] | 0, 0, p.max) : 0;
}
function sbPartCost(p) { return Math.round(p.cost * Math.pow(2.2, sbPartLv(p.id))); }
// 잠수 횟수는 시간이 지나면 다시 차요
function sbCharges(now) {
  const d = sbData();
  now = now || Date.now();
  if (d.ch >= SB_MAXCH || !d.at || d.at > now) { d.at = now; return d.ch; }
  const n = Math.floor((now - d.at) / SB_REGEN);
  if (n > 0) {
    d.ch = Math.min(SB_MAXCH, d.ch + n);
    d.at += n * SB_REGEN;
  }
  return d.ch;
}
function sbNextIn() {
  const d = sbData();
  return sbCharges() >= SB_MAXCH ? 0 : Math.max(1, Math.ceil((d.at + SB_REGEN - Date.now()) / 60000));
}
function sbStats() {
  return {
    hull: 3 + sbPartLv('hull'),
    batt: 100 + sbPartLv('batt') * 20,
    light: 78 + sbPartLv('lamp') * 22,
    reach: 20 + sbPartLv('arm') * 6,
    hold: 8 + sbPartLv('hold') * 2,
    speed: 130 * (1 + sbPartLv('motor') * .15)
  };
}
function sbSetDone(set) {
  const d = sbData();
  return SBD.RELICS.filter(r => r.set === set).every(r => d.relic[r.id]);
}
function sbFx(key) {
  return Object.keys(SBD.SETS).reduce((a, k) => a + (sbSetDone(k) ? SBD.SETS[k].fx[key] || 0 : 0), 0);
}
function sbBuyPart(id) {
  const p = SBD.PARTS.find(x => x.id === id);
  if (!p || sbRun || sbPartLv(id) >= p.max) return false;
  const c = sbPartCost(p);
  if (S.coins < c) { toast('🪙 코인이 모자라요'); return false; }
  S.coins -= c;
  sbData().part[id] = sbPartLv(id) + 1;
  sfx(990, .12);
  saveNow();
  setUi();
  return true;
}
const sbOv = document.createElement('div');
sbOv.className = 'ov';
sbOv.id = 'ovSb';
sbOv.innerHTML = '<div class="card" id="sbCard" style="max-width:420px;padding:10px">' +
  '<div id="sbTop" style="display:flex;justify-content:space-between;font-weight:900;font-size:13px;margin-bottom:5px"></div>' +
  '<canvas id="sbCv" width="' + SB_W + '" height="' + SB_H + '" style="width:auto;height:auto;max-width:100%;max-height:62vh;margin:0 auto;border-radius:12px;touch-action:none;display:block"></canvas>' +
  '<div id="sbMsg" style="text-align:center;font-size:12px;font-weight:800;min-height:17px;margin:4px 0"></div>' +
  '<div class="lgpad"><button id="sbLamp">💡 조명</button><button id="sbPing">📡 음파</button><button id="sbUp">⬆️ 부상</button></div></div>';
document.body.appendChild(sbOv);
const sbCv = $('sbCv'), sbG = sbCv.getContext('2d');
function sbPoint(e) {
  const r = sbCv.getBoundingClientRect();
  return { x: clamp((e.clientX - r.left) / (r.width || 1) * SB_W, 0, SB_W), y: clamp((e.clientY - r.top) / (r.height || 1) * SB_H, 0, SB_H) };
}
sbCv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!sbRun) return;
  sbRun.ptr = sbPoint(e);
  try { sbCv.setPointerCapture(e.pointerId); } catch (_) {}
});
sbCv.addEventListener('pointermove', e => { if (sbRun && sbRun.ptr) sbRun.ptr = sbPoint(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => sbCv.addEventListener(n, () => { if (sbRun) sbRun.ptr = null; }));
$('sbLamp').onclick = () => sbToggleLamp();
$('sbPing').onclick = () => sbPing();
$('sbUp').onclick = () => sbEnd(true);
function sbStart(id) {
  const site = sbSite(id), d = sbData();
  if (!site || sbRun || nvb || lgHunt || lgFight || race || !ready || DV.on || GL.on || SP.on || F.st !== 'idle') { toast('지금은 잠수할 수 없어요'); return false; }
  if (S.lv < site.lv) { toast('레벨 ' + site.lv + ' 부터 갈 수 있어요'); return false; }
  if (sbCharges() < 1) { toast('🔋 잠수정 충전 중… ' + sbNextIn() + '분 뒤에 와요'); return false; }
  if (d.ch >= SB_MAXCH) d.at = Date.now();
  d.ch--;
  d.dives++;
  const st = sbStats();
  sbRun = { site, st, x: SB_W / 2, y: 130, depth: 0, hull: st.hull, batt: st.batt, lamp: false, ping: 0, pingCd: 0, inv: 0, slow: 0, blind: 0, spawn: .6, obj: [], cargo: [], relic: null, chest: false, ptr: null, t: 0, msg: '화면을 눌러 조종해요!', msgT: 3 };
  closeAll();
  sbOv.classList.add('on');
  saveNow();
  sbDraw();
  return true;
}
function sbSay(t) {
  if (!sbRun) return;
  sbRun.msg = t;
  sbRun.msgT = 2.2;
}
function sbToggleLamp() {
  if (!sbRun) return false;
  sbRun.lamp = !sbRun.lamp;
  sbSay(sbRun.lamp ? '💡 조명 켬 (전지를 더 써요)' : '조명을 껐어요');
  return sbRun.lamp;
}
function sbPing() {
  const R = sbRun;
  if (!R || R.pingCd > 0 || R.batt <= 6) return false;
  R.batt -= 6;
  R.ping = 2.5;
  R.pingCd = 7;
  sfx(1200, .25);
  sbSay('📡 주변이 환해졌어요');
  return true;
}
function sbPickThing(site) {
  return xpPick(SBD.THINGS.filter(t => t.site === site.id));
}
// 새 물체는 화면 아래에서 올라와요
function sbSpawnObj() {
  const R = sbRun, roll = Math.random();
  const o = { x: rnd(24, SB_W - 24), y: SB_H + 30, ph: rnd(0, 6.28) };
  if (roll < .46) {
    o.kind = 'thing';
    o.def = sbPickThing(R.site);
    o.r = 15;
  } else if (roll < .54) {
    o.kind = 'cell';
    o.r = 13;
  } else {
    o.kind = 'haz';
    o.def = SBD.HAZ[pick(R.site.haz)];
    o.r = o.def.r;
  }
  R.obj.push(o);
  return o;
}
function sbHit(o) {
  const R = sbRun;
  if (o.kind === 'thing') {
    if (R.cargo.length >= R.st.hold) { if (R.msgT <= 0) sbSay('🧺 보관함이 가득! 부상해서 옮겨요'); return false; }
    R.cargo.push(o.def.id);
    sfx(900, .08);
    sbSay(o.def.em + ' ' + o.def.n + (sbData().seen[o.def.id] ? '' : ' (처음 발견!)'));
    return true;
  }
  if (o.kind === 'cell') {
    R.batt = Math.min(R.st.batt, R.batt + 18);
    sfx(640, .1);
    sbSay('🔋 전지 보충 +18');
    return true;
  }
  if (R.inv > 0) return false;
  const h = o.def;
  R.inv = 1.3;
  if (h.dmg) R.hull -= h.dmg;
  if (h.slow) R.slow = h.slow;
  if (h.blind) R.blind = h.blind;
  sfx(130, .22, 'sawtooth');
  sbSay(h.em + ' ' + h.n + (h.dmg ? '! 선체가 다쳤어요' : h.slow ? '! 그물에 걸려 느려졌어요' : '! 앞이 안 보여요'));
  return true;
}
function sbReachBottom() {
  const R = sbRun, d = sbData(), site = R.site;
  R.chest = true;
  d.clear[site.id] = (d.clear[site.id] || 0) + 1;
  const missing = SBD.RELICS.filter(r => r.set === site.id && !d.relic[r.id]);
  if (missing.length && Math.random() < site.chest) R.relic = pick(missing).id;
  sbEnd(true);
}
// safe: 무사히 떠올랐는지. 고장이면 표본이 절반만 남고 유물은 놓쳐요
function sbEnd(safe) {
  const R = sbRun;
  if (!R) return null;
  sbRun = null;
  const d = sbData(), site = R.site;
  const cargo = safe ? R.cargo : R.cargo.slice(0, Math.floor(R.cargo.length / 2));
  let coins = 0, fresh = 0;
  const lines = {};
  cargo.forEach(id => {
    const t = SBD.THINGS.find(x => x.id === id);
    if (!d.seen[id]) { fresh++; coins += t.v * 3; d.seen[id] = 1; } else d.seen[id]++;
    coins += t.v;
    lines[id] = (lines[id] || 0) + 1;
  });
  if (R.chest) coins += Math.round(site.len * (1 + SBD.SITES.indexOf(site)) * 2);
  let relic = null;
  if (safe && R.relic) {
    d.relic[R.relic] = 1;
    relic = SBD.RELICS.find(r => r.id === R.relic);
  }
  d.got += cargo.length;
  if (!safe) d.wrecks++;
  d.deep[site.id] = Math.max(d.deep[site.id] || 0, Math.floor(R.depth));
  S.coins += coins;
  S.st.earned += coins;
  const xp = Math.round(cargo.length * 8 * (1 + SBD.SITES.indexOf(site)));
  if (xp) gainXp(xp);
  sbLast = { site: site.id, safe, coins, fresh, xp, n: cargo.length, lost: R.cargo.length - cargo.length, relic: relic && relic.id, bottom: R.chest };
  const list = Object.keys(lines).map(id => {
    const t = SBD.THINGS.find(x => x.id === id);
    return t.em + ' ' + t.n + ' ×' + lines[id];
  }).join('<br>') || '담아 온 표본이 없어요';
  sbOv.classList.remove('on');
  saveNow();
  setUi();
  showInfo(`<div class="big">${relic ? relic.em : safe ? '🛥️' : '🆘'}</div><h2>${R.chest ? '바닥 탐사 성공!' : safe ? '무사히 부상!' : '긴급 부상…'}</h2><p style="font-size:13px">${list}</p>` +
    `<p>🪙 ${fmt(coins)} · ⭐ ${fmt(xp)}${fresh ? ' · 새 생물 ' + fresh + '종' : ''}${sbLast.lost ? '<br>표본 ' + sbLast.lost + '개를 잃었어요' : ''}</p>` +
    (relic ? `<p style="font-weight:900;color:#fbbf24">유물 발견: ${relic.n}${sbSetDone(site.id) ? '<br>' + SBD.SETS[site.id].n + ' 세트 완성! ' + SBD.SETS[site.id].t : ''}</p>` : ''));
  return sbLast;
}
function sbStep(dt) {
  const R = sbRun;
  if (!R) return;
  // 창이 닫히면(ESC 등) 안전하게 올라온 것으로 해요
  if (!sbOv.classList.contains('on')) { sbEnd(true); return; }
  R.t += dt;
  ['ping', 'pingCd', 'inv', 'slow', 'blind', 'msgT'].forEach(k => { if (R[k] > 0) R[k] = Math.max(0, R[k] - dt); });
  let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  let dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  if (R.ptr) {
    dx = clamp((R.ptr.x - R.x) / 24, -1, 1);
    dy = clamp((R.ptr.y - R.y) / 60, -1, 1);
  }
  const slow = R.slow > 0 ? .45 : 1;
  R.x = clamp(R.x + dx * R.st.speed * slow * dt, 18, SB_W - 18);
  R.y = clamp(R.y + dy * 70 * slow * dt, 70, 260);
  const sink = (46 + SBD.SITES.indexOf(R.site) * 7) * (1 + dy * .6) * slow;
  R.depth += sink * dt / 11;
  R.batt -= dt * (1.5 + (R.lamp ? 1.1 : 0));
  R.spawn -= dt * (1 + dy * .5);
  if (R.spawn <= 0) { R.spawn = R.site.gap * rnd(.6, 1.3); sbSpawnObj(); }
  for (let i = R.obj.length - 1; i >= 0; i--) {
    const o = R.obj[i];
    o.y -= sink * dt;
    o.ph += dt * 2;
    if (o.kind === 'haz' && o.def.drift) o.x = clamp(o.x + Math.sin(o.ph) * o.def.drift * dt, 10, SB_W - 10);
    if (o.kind === 'thing') o.x = clamp(o.x + Math.cos(o.ph) * 14 * dt, 10, SB_W - 10);
    const reach = o.kind === 'haz' ? 11 : R.st.reach;
    if (Math.hypot(o.x - R.x, o.y - R.y) < o.r + reach && sbHit(o) && o.def !== SBD.HAZ.rock) { R.obj.splice(i, 1); continue; }
    if (o.y < -40) R.obj.splice(i, 1);
  }
  if (R.hull <= 0 || R.batt <= 0) { sbEnd(false); return; }
  if (R.depth >= R.site.len) { sbReachBottom(); return; }
  sbDraw();
}
function sbEmoji(g, em, x, y, size) {
  g.font = size + 'px sans-serif';
  g.fillText(em, x, y);
}
function sbDrawSub(g, x, y, lamp) {
  g.fillStyle = '#facc15';
  g.beginPath();
  g.ellipse(x, y, 21, 12, 0, 0, 6.29);
  g.fill();
  g.fillRect(x - 6, y - 19, 11, 9);
  g.fillRect(x - 27, y - 7, 6, 14);
  g.fillStyle = lamp ? '#fef9c3' : '#0ea5e9';
  g.beginPath();
  g.arc(x + 7, y - 1, 6, 0, 6.29);
  g.fill();
}
function sbDraw() {
  const R = sbRun;
  if (!R) return;
  const g = sbG, site = R.site, k = R.depth / site.len;
  const grad = g.createLinearGradient(0, 0, 0, SB_H);
  grad.addColorStop(0, site.top);
  grad.addColorStop(1, site.bot);
  g.fillStyle = grad;
  g.fillRect(0, 0, SB_W, SB_H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // 양옆 절벽과 올라가는 물방울로 내려가는 느낌을 줘요
  g.fillStyle = '#0006';
  for (let y = -(R.depth * 11 % 60); y < SB_H; y += 60) {
    const w = 10 + (xHash(site.id + Math.floor((y + R.depth * 11) / 60)) % 16);
    g.fillRect(0, y, w, 52);
    g.fillRect(SB_W - w * .8, y + 24, w, 52);
  }
  g.strokeStyle = '#ffffff55';
  for (let i = 0; i < 18; i++) {
    const bx = (i * 83) % SB_W, by = SB_H - ((R.t * (30 + i % 5 * 9) + i * 71) % SB_H);
    g.beginPath();
    g.arc(bx, by, 1.5 + i % 3, 0, 6.29);
    g.stroke();
  }
  R.obj.forEach(o => sbEmoji(g, o.kind === 'cell' ? '🔋' : o.def.em, o.x, o.y, o.r * 1.8));
  // 어둠: 잠수정 주변만 밝아요
  const dark = clamp(site.dark * (.45 + k) + (R.blind > 0 ? .5 : 0), 0, .96) * (R.ping > 0 ? .12 : 1);
  const lr = R.st.light * (R.lamp ? 1.8 : 1) * (R.blind > 0 ? .5 : 1);
  const shade = g.createRadialGradient(R.x, R.y, lr * .45, R.x, R.y, lr * 1.5);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,10,' + dark + ')');
  g.fillStyle = shade;
  g.fillRect(0, 0, SB_W, SB_H);
  if (R.inv <= 0 || Math.floor(R.t * 10) % 2) sbDrawSub(g, R.x, R.y, R.lamp);
  g.strokeStyle = '#7dd3fc66';
  g.beginPath();
  g.arc(R.x, R.y, R.st.reach + 12, 0, 6.29);
  g.stroke();
  g.fillStyle = '#0008';
  g.fillRect(8, 8, 104, 10);
  g.fillStyle = R.batt / R.st.batt < .25 ? '#ef4444' : '#facc15';
  g.fillRect(10, 10, 100 * clamp(R.batt / R.st.batt, 0, 1), 6);
  g.fillStyle = '#fff';
  g.fillRect(SB_W - 10, 40, 3, SB_H - 80);
  sbEmoji(g, '🔻', SB_W - 9, 40 + (SB_H - 80) * k, 12);
  $('sbTop').innerHTML = `<span>${site.em} ${Math.floor(R.depth * 5)} / ${site.len * 5}m</span><span>${'❤️'.repeat(Math.max(0, R.hull))}</span><span>🧺 ${R.cargo.length}/${R.st.hold}</span>`;
  $('sbMsg').textContent = R.msgT > 0 ? R.msg : '';
  $('sbPing').textContent = R.pingCd > 0 ? '📡 ' + Math.ceil(R.pingCd) + '초' : '📡 음파';
}
XH.frame.push(sbStep);
const _sbStats = stats;
stats = function () {
  const s = _sbStats();
  s.L += sbFx('L');
  s.val *= 1 + sbFx('val');
  s.wt *= 1 + sbFx('wt');
  s.xp *= 1 + sbFx('xp');
  s.mut *= 1 + sbFx('mut');
  return s;
};
function sbHtmlGo() {
  const d = sbData(), ch = sbCharges();
  let h = `<p style="text-align:center;font-weight:900;margin:2px 0 6px">잠수 기회 ${'🔋'.repeat(ch)}${'▫️'.repeat(Math.max(0, SB_MAXCH - ch))}${ch < SB_MAXCH ? ' · ' + sbNextIn() + '분 뒤 +1' : ''}</p>`;
  SBD.SITES.forEach(s => {
    const open = S.lv >= s.lv;
    const hz = s.haz.map(x => SBD.HAZ[x].em).join('');
    h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${open ? s.em : '🔒'}</div><div class="tx"><b>${s.n}</b><small>Lv.${s.lv} · 바닥 ${s.len * 5}m · 위험 ${hz}<br>최고 ${(d.deep[s.id] || 0) * 5}m · 바닥 도착 ${d.clear[s.id] || 0}번</small></div><button data-sg="${s.id}" class="${open && ch > 0 ? '' : 'dis'}">잠수</button></div>`;
  });
  return h + '<p style="font-size:12px;opacity:.8">누른 곳으로 움직여요. 아래를 누르면 빨리 내려가요. 바닥에 닿으면 유물을 찾을 수 있어요.</p>';
}
function sbHtmlParts() {
  return SBD.PARTS.map(p => {
    const lv = sbPartLv(p.id), max = lv >= p.max;
    return `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n} ${lv}/${p.max}</b><small>${p.t}</small></div><button data-sp="${p.id}" class="${!max && S.coins >= sbPartCost(p) ? '' : 'dis'}">${max ? '최대' : '🪙' + fmt(sbPartCost(p))}</button></div>`;
  }).join('');
}
function sbHtmlDex() {
  const d = sbData();
  let h = `<p style="text-align:center;font-size:12px">해양 생물 ${Object.keys(d.seen).length}/${SBD.THINGS.length} · 유물 ${Object.keys(d.relic).length}/${SBD.RELICS.length}</p>`;
  SBD.SITES.forEach(s => {
    const set = SBD.SETS[s.id];
    h += `<h3>${s.em} ${s.n}</h3><div class="pgrid">`;
    SBD.THINGS.filter(t => t.site === s.id).forEach(t => {
      const n = d.seen[t.id] || 0;
      h += `<div class="pc ${n ? 'on' : ''}"><div class="e">${n ? t.em : '❔'}</div><b>${n ? t.n : '???'}</b>${n ? t.t + '<br>×' + n : ''}</div>`;
    });
    const relics = SBD.RELICS.filter(r => r.set === s.id).map(r => d.relic[r.id] ? r.em + r.n : '▫️ ???').join(' · ');
    h += `</div><div class="row"><div class="em">${sbSetDone(s.id) ? '🏺' : '🧩'}</div><div class="tx"><b>${set.n} ${sbSetDone(s.id) ? '(완성)' : ''}</b><small>${relics}<br>세트 효과: ${set.t}</small></div></div>`;
  });
  return h;
}
MORE.push({
  id: 'sb', em: '🛥️', n: '심해 잠수정', d: '직접 조종 탐사 · 유물',
  badge: () => sbCharges() >= SB_MAXCH && S.lv >= SBD.SITES[0].lv,
  html() {
    const tabs = [['go', '🌊 탐사'], ['part', '🔧 개조'], ['dex', '🏺 표본실']];
    const body = { go: sbHtmlGo, part: sbHtmlParts, dex: sbHtmlDex }[sbTab];
    return `<div class="tabs">${tabs.map(t => `<button data-st="${t[0]}" class="${sbTab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>` + body();
  },
  bind(q) {
    q('[data-st]').forEach(b => { b.onclick = () => { sbTab = b.dataset.st; moreRender(); }; });
    q('[data-sg]').forEach(b => { b.onclick = () => { sbStart(b.dataset.sg); }; });
    q('[data-sp]').forEach(b => { b.onclick = () => { sbBuyPart(b.dataset.sp); moreRender(); }; });
  }
});
[
  { id: 'sb_dive', em: '🛥️', n: '첫 잠항', d: '잠수정 탐사 1번', v: () => sbData().dives, g: 1, r: { c: 800 } },
  { id: 'sb_got', em: '🧺', n: '표본 수집가', d: '표본 100개 가져오기', v: () => sbData().got, g: 100, r: { c: 20000, it: { chest: 1 } } },
  { id: 'sb_dex', em: '🔬', n: '해양 생물학자', d: '심해 생물 20종', v: () => Object.keys(sbData().seen).length, g: 20, r: { c: 100000, it: { chest: 3 }, rel: 2 } },
  { id: 'sb_relic', em: '🏺', n: '해저 고고학자', d: '유물 12개', v: () => Object.keys(sbData().relic).length, g: 12, r: { c: 250000, it: { chest: 4 }, rel: 3 } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });

/* =====================================================================
   🏗️ 섬 마을 재건: 코인 · 물고기 · 채집 재료를 모아 섬마다 건물을 세워요
   - 단계가 오를 때마다 섬에 실제 건물이 올라가고 능력이 영구히 늘어요
   - 지은 마을에서는 하루에 한 번 감사 선물을 받아요
   ===================================================================== */
const VLD = window.FD.VL;
const VL_MAX = 3;
let vlSel = 0;
function vlData() { return xs('vl', { stage: {}, put: {}, gift: {}, gifts: 0, fish: 0 }); }
function vlDef(id) { return VLD.find(v => v.id === id); }
function vlStage(id) { return clamp(vlData().stage[id] | 0, 0, VL_MAX); }
// 지금 단계에 필요한 것과 이미 넣은 것
function vlNeed(v) {
  const n = v.need[vlStage(v.id)];
  return n ? { coin: n[0], rar: n[1], fish: n[2], mats: n[3] } : null;
}
function vlPut(id) {
  const d = vlData();
  let p = d.put[id];
  if (!p || typeof p !== 'object') p = d.put[id] = { coin: 0, fish: 0, mats: {} };
  if (!p.mats || typeof p.mats !== 'object') p.mats = {};
  p.coin = Math.max(0, +p.coin || 0);
  p.fish = Math.max(0, p.fish | 0);
  return p;
}
function vlTotal() { return VLD.reduce((a, v) => a + vlStage(v.id), 0); }
function vlFx(key) { return VLD.reduce((a, v) => a + (v.fx[key] || 0) * vlStage(v.id), 0); }
function vlProgress(v) {
  const need = vlNeed(v);
  if (!need) return 1;
  const p = vlPut(v.id);
  let have = Math.min(1, p.coin / need.coin) + Math.min(1, p.fish / need.fish), all = 2;
  for (const k in need.mats) { have += Math.min(1, (p.mats[k] || 0) / need.mats[k]); all++; }
  return have / all;
}
function vlGiveCoin(id) {
  const v = vlDef(id), need = v && vlNeed(v);
  if (!need || S.lv < v.lv) return 0;
  const p = vlPut(id), n = Math.min(S.coins, need.coin - p.coin);
  if (n <= 0) { toast(p.coin >= need.coin ? '코인은 이미 다 냈어요' : '🪙 코인이 없어요'); return 0; }
  S.coins -= n;
  p.coin += n;
  vlCheck(v);
  return n;
}
// 잠그지 않은 물고기 중 조건에 맞는 것을 싼 것부터 골라요
function vlFishPick(v) {
  const need = vlNeed(v);
  if (!need) return [];
  const want = need.fish - vlPut(v.id).fish;
  return S.bag.map((it, i) => ({ it, i }))
    .filter(o => !o.it.lock && FISH[o.it.id].rar >= need.rar)
    .sort((a, b) => a.it.v - b.it.v)
    .slice(0, Math.max(0, want))
    .map(o => o.i);
}
function vlGiveFish(id) {
  const v = vlDef(id);
  if (!v || S.lv < v.lv) return 0;
  const list = vlFishPick(v);
  if (!list.length) { toast('낼 수 있는 물고기가 없어요 (잠근 물고기는 빼요)'); return 0; }
  const set = new Set(list);
  S.bag = S.bag.filter((it, i) => !set.has(i));
  vlPut(id).fish += list.length;
  vlData().fish += list.length;
  vlCheck(v);
  return list.length;
}
function vlGiveMats(id) {
  const v = vlDef(id), need = v && vlNeed(v);
  if (!need || S.lv < v.lv) return 0;
  const p = vlPut(id);
  let total = 0;
  for (const k in need.mats) {
    const n = Math.min(matHave(k), need.mats[k] - (p.mats[k] || 0));
    if (n <= 0) continue;
    matAdd(k, -n);
    p.mats[k] = (p.mats[k] || 0) + n;
    total += n;
  }
  if (!total) { toast('낼 수 있는 재료가 없어요. 해변에서 주워 와요'); return 0; }
  vlCheck(v);
  return total;
}
function vlCheck(v) {
  const done = vlProgress(v) >= 1 && vlNeed(v);
  if (done) {
    const d = vlData(), stage = vlStage(v.id) + 1, cost = vlNeed(v).coin;
    d.stage[v.id] = stage;
    delete d.put[v.id];
    vlBuild(v);
    const xp = Math.round(cost * .02) + 40 * stage;
    gainXp(xp);
    sfx(700, .12);
    setTimeout(() => sfx(1050, .18), 120);
    setTimeout(() => sfx(1400, .24), 260);
    closeAll();
    showInfo(`<div class="big">${v.em}</div><h2>${v.n} ${stage}/${VL_MAX}단계!</h2><p>"${v.say[stage - 1]}"<br><small>— ${v.who}</small></p><p style="font-weight:900;color:#4ade80">영구 효과: ${v.ft} ×${stage} · ⭐ ${fmt(xp)}</p>` +
      (vlTotal() === VLD.length * VL_MAX ? '<p style="font-weight:900;color:#fbbf24">🎆 모든 섬의 마을이 되살아났어요!</p>' : ''));
    if (stage === VL_MAX) award(30);
  }
  saveNow();
  setUi();
}
function vlGiftReady(v) { return vlStage(v.id) > 0 && vlData().gift[v.id] !== xDay(); }
function vlGiftOf(v) {
  const stage = vlStage(v.id), i = VLD.indexOf(v);
  const r = { c: 150 * stage * (1 + i) };
  const bait = REGBAIT[v.isl];
  if (bait >= 0) r.bi = { [bait]: stage * 2 };
  else r.bi = { 4: stage * 2 };
  if (stage === VL_MAX) r.it = { crate2: 1 };
  return r;
}
function vlClaimGifts() {
  let n = 0;
  const got = [];
  VLD.forEach(v => {
    if (!vlGiftReady(v)) return;
    vlData().gift[v.id] = xDay();
    got.push(v.who + ': ' + xGive(vlGiftOf(v)));
    n++;
  });
  if (n) {
    vlData().gifts += n;
    saveNow();
    toast('🎁 마을 선물 ' + n + '개! ' + got[0], 3200);
  }
  return n;
}

// ----- 섬에 세워지는 3D 건물 -----
const vlMeshes = {};
function vlPart(g, geo, color, sx, sy, sz, x, y, z, opt) {
  return mesh(geo, mat(color, opt), sx, sy, sz, x, y, z, g);
}
const vlGlow = { emissive: 0xffc233, emissiveIntensity: 1 };
const VL_SHAPE = {
  light(g, s) {
    vlPart(g, CYL, '#94a3b8', 1.7, .6, 1.7, 0, .7, 0);
    if (s > 1) for (let i = 0; i < 4; i++) vlPart(g, CYL, i % 2 ? '#ef4444' : '#f8fafc', 1.1 - i * .12, 1.2, 1.1 - i * .12, 0, 1.6 + i * 1.2, 0);
    if (s > 2) {
      vlPart(g, SPH, '#fde68a', .65, .65, .65, 0, 6.4, 0, vlGlow);
      vlPart(g, CON, '#1e293b', 1, .8, 1, 0, 7.3, 0);
    }
  },
  sauna(g, s) {
    vlPart(g, CYL, '#64748b', 2.2, .4, 2.2, 0, .6, 0);
    if (s > 1) [[-1.3, 0, .3, 2.4], [1.3, 0, .3, 2.4], [0, -1.2, 2.9, .3]].forEach(w => vlPart(g, BOX, '#92400e', w[2], 1.6, w[3], w[0], 1.5, w[1]));
    if (s > 2) {
      const roof = vlPart(g, CON, '#e2e8f0', 2.6, 1.3, 2.6, 0, 3, 0);
      roof.rotation.y = Math.PI / 4;
      for (let i = 0; i < 3; i++) vlPart(g, SPH, '#ffffff', .3 + i * .12, .3 + i * .1, .3 + i * .12, .7, 3.8 + i * .6, -.4, { transparent: true, opacity: .5 });
    }
  },
  herb(g, s) {
    [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]].forEach(p => vlPart(g, CYL, '#713f12', .16, 1.6, .16, p[0], 1.1, p[1]));
    vlPart(g, BOX, '#854d0e', 3, .2, 2.4, 0, 1.9, 0);
    if (s > 1) ['#a855f7', '#22c55e', '#38bdf8'].forEach((c, i) => vlPart(g, SPH, c, .28, .36, .28, -.9 + i * .9, 2.35, 0, { transparent: true, opacity: .85 }));
    if (s > 2) {
      vlPart(g, CON, '#166534', 2.3, 1.2, 2.3, 0, 4.1, 0);
      [-1.4, 1.4].forEach(x => vlPart(g, CYL, '#713f12', .1, 1.8, .1, x, 2.9, 0));
    }
  },
  well(g, s) {
    vlPart(g, CYL, '#a8a29e', 1.3, .5, 1.3, 0, .65, 0);
    vlPart(g, CYL, s > 1 ? '#38bdf8' : '#78350f', 1.05, .1, 1.05, 0, .93, 0);
    if (s > 2) [[-2.2, .6], [2, -.8]].forEach(p => {
      vlPart(g, CYL, '#92400e', .22, 3.2, .22, p[0], 1.9, p[1]);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.28;
        const leaf = vlPart(g, BOX, '#16a34a', 1.4, .08, .4, p[0] + Math.cos(a) * .6, 3.5, p[1] + Math.sin(a) * .6);
        leaf.rotation.y = -a;
      }
    });
  },
  forge(g, s) {
    vlPart(g, BOX, '#44403c', 3, .5, 2.4, 0, .65, 0);
    vlPart(g, BOX, '#57534e', 1.2, 1.1, 1.2, -.7, 1.4, -.3);
    if (s > 1) {
      vlPart(g, BOX, '#1f2937', .9, .35, .45, .8, 1.35, .3);
      vlPart(g, BOX, '#374151', .35, .5, .3, .8, 1, .3);
    }
    if (s > 2) {
      vlPart(g, CYL, '#292524', .35, 2.4, .35, -.7, 3, -.3);
      vlPart(g, SPH, '#fb923c', .4, .3, .4, -.7, 2, .32, { emissive: 0xff5500, emissiveIntensity: 1 });
    }
  },
  obs(g, s) {
    vlPart(g, CYL, '#9ca3af', 2, .6, 2, 0, .7, 0);
    if (s > 1) vlPart(g, CYL, '#d6d3d1', 1.5, 1.8, 1.5, 0, 1.9, 0);
    if (s > 2) {
      vlPart(g, SPH, '#6366f1', 1.55, 1.3, 1.55, 0, 2.9, 0);
      const tube = vlPart(g, CYL, '#fbbf24', .24, 1.7, .24, .7, 4, .5);
      tube.rotation.z = -.7;
    }
  },
  tavern(g, s) {
    vlPart(g, BOX, '#78350f', 4, .7, 2.2, 0, .8, 0);
    vlPart(g, BOX, '#92400e', 1, .5, 2, 2.1, 1.1, 0);
    if (s > 1) {
      vlPart(g, CYL, '#451a03', .12, 3.4, .12, 0, 2.8, 0);
      vlPart(g, BOX, '#fef3c7', .08, 1.6, 1.9, 0, 3.3, 0);
    }
    if (s > 2) {
      vlPart(g, BOX, '#111827', .06, .6, 1, 0, 4.8, .5);
      [-1.4, 1.2].forEach(x => vlPart(g, CYL, '#a16207', .4, .55, .4, x, 1.45, .6));
      vlPart(g, SPH, '#fde68a', .22, .28, .22, -1.9, 1.6, -.8, vlGlow);
    }
  },
  nursery(g, s) {
    vlPart(g, CYL, '#e7e5e4', 2.1, .35, 2.1, 0, .6, 0);
    vlPart(g, CYL, '#0ea5e9', 1.8, .1, 1.8, 0, .8, 0, { transparent: true, opacity: .8 });
    const cols = ['#fb7185', '#f97316', '#a855f7', '#2dd4bf', '#facc15'];
    for (let i = 0; i < s * 3; i++) {
      const a = i * 2.4, r = .35 + (i % 3) * .45, h = .5 + (i % 4) * .22;
      vlPart(g, CON, cols[i % cols.length], .2, h, .2, Math.cos(a) * r, .85 + h / 2, Math.sin(a) * r);
    }
  }
};
// 공사장을 가리는 나무 · 선인장은 치워요 (식물 재질만 골라요)
function vlClearTrees(v) {
  const isl = ISL[v.isl], leaves = ['#6b4423', '#1f6b3a', '#2a7f45', '#e8f1f5', '#4a3b28', '#2f5a2f', '#3f8f4a'].map(c => mat(c));
  scene.children.forEach(G => {
    if (!G.isGroup || G.position.x !== isl.x || G.position.z !== isl.z) return;
    G.children.forEach(o => {
      if (leaves.includes(o.material) && Math.hypot(o.position.x - v.at[0], o.position.z - v.at[1]) < 5.5) o.visible = false;
    });
  });
}
function vlBuild(v) {
  if (vlMeshes[v.id]) {
    scene.remove(vlMeshes[v.id].g);
    delete vlMeshes[v.id];
  }
  const stage = vlStage(v.id), isl = ISL[v.isl];
  const g = new THREE.Group();
  g.position.set(isl.x + v.at[0], 0, isl.z + v.at[1]);
  if (S.lv >= v.lv || stage > 0) vlClearTrees(v);
  if (stage > 0) VL_SHAPE[v.id](g, stage);
  else if (S.lv >= v.lv) {
    // 아직 공사 전: 말뚝과 팻말
    vlPart(g, CYL, '#92400e', .1, 1.2, .1, 0, 1, 0);
    vlPart(g, BOX, '#fef3c7', 1.1, .6, .1, 0, 1.65, 0);
  }
  scene.add(g);
  vlMeshes[v.id] = { g, stage, open: S.lv >= v.lv };
}
// 저장 파일을 새로 불러와도 건물이 맞게 보이도록 가끔 확인해요
function vlSync() {
  if (!ready) return;
  VLD.forEach(v => {
    const m = vlMeshes[v.id];
    if (!m || m.stage !== vlStage(v.id) || m.open !== (S.lv >= v.lv)) vlBuild(v);
  });
}
XH.tick.push(vlSync);
const _vlStats = stats;
stats = function () {
  const s = _vlStats();
  s.L += vlFx('L');
  s.xp *= 1 + vlFx('xp');
  s.wt *= 1 + vlFx('wt');
  s.val *= 1 + vlFx('val');
  s.mut *= 1 + vlFx('mut');
  s.ctl = Math.min(.72, s.ctl + vlFx('ctl'));
  return s;
};
function vlHtml() {
  const v = VLD[vlSel] || VLD[0], stage = vlStage(v.id), need = vlNeed(v), open = S.lv >= v.lv;
  const gifts = VLD.filter(vlGiftReady).length;
  let h = `<p style="text-align:center;font-size:12px;margin:2px 0">재건 ${vlTotal()} / ${VLD.length * VL_MAX}단계</p><div class="tabs">` +
    VLD.map((x, i) => `<button data-vs="${i}" class="${i === vlSel ? 'on' : ''}">${x.em}${vlStage(x.id) ? vlStage(x.id) : ''}</button>`).join('') + '</div>';
  h += `<div class="row"><div class="em">${v.em}</div><div class="tx"><b>${v.n} ${'🧱'.repeat(stage)}${'▫️'.repeat(VL_MAX - stage)}</b><small>${ISLE[v.isl]} ${ISLN[v.isl]} · ${v.who}<br>단계마다 ${v.ft}</small></div></div>`;
  if (!open) h += `<p style="text-align:center">🔒 레벨 ${v.lv} 부터 도울 수 있어요</p>`;
  else if (!need) h += `<p style="text-align:center;font-weight:900">"${v.say[VL_MAX - 1]}"</p>`;
  else {
    const p = vlPut(v.id), fishN = vlFishPick(v).length;
    h += `<div class="xp2"><i style="width:${Math.round(vlProgress(v) * 100)}%"></i></div>`;
    h += `<div class="row"><div class="em">🪙</div><div class="tx"><b>공사비</b><small>${fmt(p.coin)} / ${fmt(need.coin)}</small></div><button data-vc="${v.id}" class="${p.coin < need.coin && S.coins > 0 ? '' : 'dis'}">내기</button></div>`;
    h += `<div class="row"><div class="em">🐟</div><div class="tx"><b>일꾼들 식사 (${RAR[need.rar].n} 이상)</b><small>${p.fish} / ${need.fish}마리 · 지금 낼 수 있음 ${fishN}</small></div><button data-vf="${v.id}" class="${fishN ? '' : 'dis'}">내기</button></div>`;
    const mats = Object.keys(need.mats).map(k => `${matDef(k).em} ${matDef(k).n} ${p.mats[k] || 0}/${need.mats[k]} (보유 ${matHave(k)})`).join('<br>');
    const can = Object.keys(need.mats).some(k => matHave(k) > 0 && (p.mats[k] || 0) < need.mats[k]);
    h += `<div class="row"><div class="em">🪵</div><div class="tx"><b>건축 재료</b><small>${mats}</small></div><button data-vm="${v.id}" class="${can ? '' : 'dis'}">내기</button></div>`;
  }
  h += `<button class="btn ${gifts ? 'g' : ''}" data-vg="1">🎁 마을 감사 선물 받기 (${gifts})</button>`;
  h += `<button class="btn p" data-vt="${v.isl}">🚤 ${ISLN[v.isl]} 구경 가기</button>`;
  return h;
}
function vlVisit(isl) {
  if (B.on || DV.on || GL.on || F.st !== 'idle' || nvb || race) { toast('배에서 내리고 낚시를 멈춘 뒤 갈 수 있어요'); return false; }
  const v = VLD.find(x => x.isl === isl);
  if (!v || !S.cnt.vis[isl]) { toast('먼저 배를 타고 한 번 가 봐야 해요'); return false; }
  // 숲에 가리지 않도록 바다 쪽에서 건물 너머로 바라봐요
  P.x = ISL[isl].x + v.at[0] * .55;
  P.z = ISL[isl].z + v.at[1] * .55;
  cam.yaw = Math.atan2(v.at[0], v.at[1]);
  cam.pitch = .6;
  cam.dist = 13;
  closeAll();
  toast(v.em + ' ' + v.n + ' 에 도착!');
  return true;
}
MORE.push({
  id: 'vl', em: '🏗️', n: '섬 마을 재건', d: '건물 짓기 · 영구 능력',
  badge: () => VLD.some(vlGiftReady),
  html: vlHtml,
  bind(q) {
    q('[data-vs]').forEach(b => { b.onclick = () => { vlSel = +b.dataset.vs; moreRender(); }; });
    q('[data-vc]').forEach(b => { b.onclick = () => { vlGiveCoin(b.dataset.vc); moreRender(); }; });
    q('[data-vf]').forEach(b => { b.onclick = () => { vlGiveFish(b.dataset.vf); moreRender(); }; });
    q('[data-vm]').forEach(b => { b.onclick = () => { vlGiveMats(b.dataset.vm); moreRender(); }; });
    q('[data-vg]').forEach(b => { b.onclick = () => { vlClaimGifts(); moreRender(); }; });
    q('[data-vt]').forEach(b => { b.onclick = () => { vlVisit(+b.dataset.vt); }; });
  }
});
[
  { id: 'vl_one', em: '🏗️', n: '첫 삽', d: '마을 재건 1단계', v: vlTotal, g: 1, r: { c: 2000 } },
  { id: 'vl_half', em: '🏘️', n: '든든한 일꾼', d: '마을 재건 12단계', v: vlTotal, g: 12, r: { c: 50000, it: { chest: 2 } } },
  { id: 'vl_all', em: '🎆', n: '여덟 섬의 영웅', d: '마을 재건 24단계', v: vlTotal, g: 24, r: { c: 400000, it: { chest: 5 }, rel: 4 } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });

/* =====================================================================
   🦦 낚시 친구: 함께 다니는 동물 친구를 키워요
   - 물고기를 주면 자라고, 레벨만큼 능력을 도와줘요 (배고프면 절반)
   - 놀다 보면 선물을 물어 와요 · 모자 꾸미기 · 간식 숨바꼭질
   ===================================================================== */
const PTD = window.FD.PT;
const PT_MAXLV = 10, PT_BASKET = 5, PT_FULL_MIN = .35;
let ptTab = 'my', ptGame = null;
function ptData() {
  const d = xs('pt', { own: {}, cur: '', hats: {}, basket: [], timer: 0, petAt: 0, playAt: 0, fed: 0, gifts: 0, wins: 0 });
  for (const id in d.own) {
    const o = d.own[id];
    if (!ptDef(id) || !o || typeof o !== 'object') { delete d.own[id]; continue; }
    o.food = Math.max(0, +o.food || 0);
    o.full = clamp(+o.full || 0, 0, 100);
    o.love = Math.max(0, o.love | 0);
    if (typeof o.hat !== 'string') o.hat = 'none';
  }
  return d;
}
function ptDef(id) { return PTD.LIST.find(p => p.id === id); }
function ptCur() {
  const d = ptData();
  return d.own[d.cur] ? { def: ptDef(d.cur), o: d.own[d.cur] } : null;
}
// 레벨 n 이 되려면 모두 합쳐 4*n*(n-1) 만큼 먹어야 해요
function ptNeed(lv) { return 4 * lv * (lv - 1); }
function ptLevel(o) {
  let lv = 1;
  while (lv < PT_MAXLV && o.food >= ptNeed(lv + 1)) lv++;
  return lv;
}
function ptPower(def, o) { return def.per * ptLevel(o) * (o.full > 0 ? 1 : .5) * (o.love >= 50 ? 1.2 : 1); }
function ptFx(key) {
  const c = ptCur();
  return c && c.def.fx === key ? ptPower(c.def, c.o) : 0;
}
function ptFxText(def, o) {
  const v = ptPower(def, o);
  if (def.fx === 'grab') return def.t + ' +' + v.toFixed(2);
  if (def.fx === 'ctl') return def.t + ' +' + (v * 100).toFixed(1) + '%p';
  return def.t + ' +' + (v * 100).toFixed(1) + '%';
}
function ptAdopt(id) {
  const p = ptDef(id), d = ptData();
  if (!p || d.own[id]) return false;
  if (S.lv < p.lv) { toast('레벨 ' + p.lv + ' 부터 만날 수 있어요'); return false; }
  if (S.coins < p.price) { toast('🪙 코인이 모자라요'); return false; }
  S.coins -= p.price;
  d.own[id] = { food: 0, full: 60, love: 0, hat: 'none' };
  d.cur = id;
  sfx(880, .12);
  setTimeout(() => sfx(1320, .18), 110);
  toast(p.em + ' ' + p.n + ' 와 친구가 됐어요!', 2800);
  ptRefresh();
  saveNow();
  setUi();
  return true;
}
function ptSelect(id) {
  const d = ptData();
  if (id && !d.own[id]) return false;
  d.cur = d.cur === id ? '' : id;
  d.timer = 0;
  ptRefresh();
  saveNow();
  return true;
}
// 먹이 점수: 등급이 높을수록 많고, 좋아하는 바다에서 잡은 것은 2배
function ptFoodValue(def, it) {
  const f = FISH[it.id];
  return (1 + f.rar * 2) * (f.zone === def.fav ? 2 : 1);
}
function ptFeedPick(def) {
  let best = -1, bestV = Infinity;
  S.bag.forEach((it, i) => {
    if (it.lock || FISH[it.id].rar > 2 || it.m >= 0) return;
    // 값에 비해 먹이 점수가 높은 물고기부터 골라요
    const score = it.v / ptFoodValue(def, it);
    if (score < bestV) { bestV = score; best = i; }
  });
  return best;
}
function ptFeed() {
  const c = ptCur();
  if (!c) return false;
  if (c.o.full >= 100) { toast(c.def.em + ' 배가 불러요!'); return false; }
  const i = ptFeedPick(c.def);
  if (i < 0) { toast('줄 물고기가 없어요 (에픽 이하 · 변이 없음 · 안 잠근 것)'); return false; }
  const it = S.bag[i], lv0 = ptLevel(c.o), n = ptFoodValue(c.def, it);
  S.bag.splice(i, 1);
  c.o.food += n;
  c.o.full = Math.min(100, c.o.full + 12 + FISH[it.id].rar * 8);
  ptData().fed++;
  sfx(520, .08);
  const lv = ptLevel(c.o);
  toast(lv > lv0 ? '⬆️ ' + c.def.n + ' 레벨 ' + lv + '!' : c.def.em + ' ' + FISH[it.id].name + ' 냠냠 (+' + n + ')');
  ptHop(lv > lv0 ? 2 : 1);
  saveNow();
  setUi();
  return true;
}
function ptStroke(now) {
  const c = ptCur(), d = ptData();
  now = now || Date.now();
  if (!c) return false;
  if (now - d.petAt < 10 * 60000 && d.petAt <= now) { toast('조금 이따가 또 쓰다듬어 줘요'); return false; }
  d.petAt = now;
  c.o.love = Math.min(100, c.o.love + 3);
  toast(c.def.em + ' 💕 기분이 좋아요 (친밀도 ' + c.o.love + ')');
  ptHop(1.5);
  saveNow();
  return true;
}
// ----- 간식 숨바꼭질: 조개 세 개 중 간식이 든 곳 맞히기 -----
function ptPlayReady(now) {
  const d = ptData();
  now = now || Date.now();
  return d.playAt > now || now - d.playAt >= 30 * 60000;
}
function ptPlayStart() {
  if (!ptCur()) return false;
  if (!ptPlayReady()) { toast('놀이는 30분에 한 번이에요'); return false; }
  ptData().playAt = Date.now();
  ptGame = { at: ri(0, 2), round: 1, score: 0, last: '' };
  saveNow();
  return true;
}
function ptPlayPick(i) {
  const c = ptCur();
  if (!ptGame || !c || ptGame.round > 3) return false;
  const hit = i === ptGame.at;
  if (hit) ptGame.score++;
  ptGame.last = hit ? '🎉 찾았어요!' : '아쉬워요, ' + (ptGame.at + 1) + '번 조개였어요';
  sfx(hit ? 980 : 220, .12);
  ptGame.round++;
  ptGame.at = ri(0, 2);
  if (ptGame.round > 3) {
    const sc = ptGame.score;
    c.o.love = Math.min(100, c.o.love + 2 + sc * 2);
    c.o.full = Math.max(0, c.o.full - 5);
    ptData().wins += sc;
    const got = sc ? xGive({ c: 120 * sc * ptLevel(c.o) }) : '';
    ptGame.last += '<br>놀이 끝! ' + sc + '번 성공' + (got ? ' · ' + got : '') + ' · 친밀도 ' + c.o.love;
    ptHop(2);
    saveNow();
  }
  return hit;
}
// ----- 선물: 접속해서 놀고 있는 동안에만 시간이 쌓여요 -----
function ptMakeGift(def, lv) {
  if (def.gift === 'coin') return { c: 90 * lv + ri(0, 60) };
  if (def.gift === 'bait') {
    const reg = REGBAIT[curIsl];
    return { bi: { [reg >= 0 && Math.random() < .5 ? reg : pick([0, 2, 4, 6])]: 1 + Math.floor(lv / 4) } };
  }
  const pool = MATS.filter(m => m.isl === -1 || m.isl === curIsl);
  return { mat: xpPick(pool).id, n: 1 + Math.floor(lv / 4) };
}
function ptTick(s) {
  const c = ptCur(), d = ptData();
  if (!c) return;
  c.o.full = Math.max(0, c.o.full - s * .055);
  if (d.basket.length >= PT_BASKET || c.o.full <= 0) return;
  d.timer += s * (c.o.full / 100 < PT_FULL_MIN ? .5 : 1);
  if (d.timer >= c.def.every) {
    d.timer = 0;
    d.basket.push(ptMakeGift(c.def, ptLevel(c.o)));
    toast(c.def.em + ' ' + c.def.n + ' 가 선물을 물어 왔어요! 🧺');
    ptHop(2);
  }
}
function ptCollect() {
  const d = ptData();
  if (!d.basket.length) return 0;
  const list = d.basket.splice(0, d.basket.length);
  const out = [];
  list.forEach(g => {
    if (!g || typeof g !== 'object') return;
    if (g.mat) {
      if (!matDef(g.mat)) return;
      matAdd(g.mat, g.n);
      out.push(matDef(g.mat).em + g.n);
    } else out.push(xGive(g));
  });
  d.gifts += out.length;
  saveNow();
  setUi();
  if (out.length) toast('🧺 ' + out.join(' · '), 3000);
  return out.length;
}
function ptBuyHat(id) {
  const h = PTD.HATS.find(x => x.id === id), c = ptCur(), d = ptData();
  if (!h || !c) return false;
  if (h.price && !d.hats[id]) {
    if (S.coins < h.price) { toast('🪙 코인이 모자라요'); return false; }
    S.coins -= h.price;
    d.hats[id] = 1;
  }
  c.o.hat = id;
  ptRefresh();
  saveNow();
  setUi();
  return true;
}

// ----- 3D 모습과 따라다니기 -----
const ptBody = { g: null, key: '', x: 0, z: 0, y: .3, hop: 0, t: 0 };
function ptHop(n) { ptBody.hop = Math.max(ptBody.hop, n * .45); }
function ptModel(def, hat) {
  const g = new THREE.Group();
  const part = (geo, col, sx, sy, sz, x, y, z) => mesh(geo, mat(col), sx, sy, sz, x, y, z, g);
  let headY = .75, headZ = .28;
  if (def.shape === 'bird') {
    part(SPH, def.col, .3, .42, .28, 0, .45, 0);
    part(SPH, def.belly, .22, .32, .18, 0, .42, .15);
    part(SPH, def.col, .23, .22, .22, 0, .95, .03);
    part(CON, '#f97316', .07, .2, .07, 0, .93, .29).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => {
      part(BOX, def.col, .08, .4, .26, s * .32, .46, 0).rotation.z = s * .25;
      part(BOX, '#f97316', .14, .06, .24, s * .13, .04, .08);
    });
    headY = .95;
    headZ = .03;
  } else if (def.shape === 'shell') {
    part(SPH, def.col, .48, .3, .52, 0, .35, 0);
    part(SPH, '#365314', .3, .16, .32, 0, .56, 0);
    part(SPH, def.belly, .19, .18, .2, 0, .42, .62);
    [[-.4, .35], [.4, .35], [-.4, -.35], [.4, -.35]].forEach(p => part(SPH, def.belly, .14, .1, .18, p[0], .15, p[1]));
    headY = .42;
    headZ = .62;
  } else {
    const long = def.shape === 'long';
    part(SPH, def.col, .26, .25, long ? .58 : .4, 0, .32, -.05);
    part(SPH, def.belly, .2, .17, long ? .42 : .28, 0, .25, .06);
    part(SPH, def.col, .25, .23, .23, 0, .62, long ? .4 : .28);
    part(SPH, def.belly, .13, .09, .1, 0, .56, long ? .6 : .48);
    const tail = part(CYL, def.col, .07, .55, .07, 0, .42, long ? -.75 : -.5);
    tail.rotation.x = long ? -1.2 : -.5;
    if (def.shape === 'cat') [-1, 1].forEach(s => part(CON, def.col, .09, .18, .07, s * .14, .87, .28));
    [[-.18, .18], [.18, .18], [-.18, -.28], [.18, -.28]].forEach(p => part(CYL, def.col, .07, .2, .07, p[0], .1, p[1]));
    headY = .62;
    headZ = long ? .4 : .28;
  }
  [-1, 1].forEach(s => part(SPH, '#111827', .035, .04, .03, s * .09, headY + .06, headZ + .2));
  const h = PTD.HATS.find(x => x.id === hat);
  if (h && h.col) {
    const top = headY + .22;
    if (hat === 'party') part(CON, h.col, .14, .34, .14, 0, top + .13, headZ);
    else if (hat === 'crown') {
      part(CYL, h.col, .15, .08, .15, 0, top, headZ);
      for (let i = 0; i < 5; i++) part(CON, h.col, .04, .13, .04, Math.cos(i * 1.256) * .12, top + .1, headZ + Math.sin(i * 1.256) * .12);
    } else {
      part(CYL, h.col, hat === 'straw' ? .32 : .17, .04, hat === 'straw' ? .32 : .17, 0, top - .02, headZ);
      part(SPH, h.col, .15, .1, .15, 0, top + .03, headZ);
    }
  }
  return g;
}
function ptRefresh() {
  const c = ptCur();
  const key = c ? c.def.id + ':' + c.o.hat : '';
  if (key === ptBody.key) return;
  // 도형과 재질은 함께 쓰는 것이라 장면에서 빼기만 해요
  if (ptBody.g) scene.remove(ptBody.g);
  ptBody.g = null;
  ptBody.key = key;
  if (!c) return;
  ptBody.g = ptModel(c.def, c.o.hat);
  scene.add(ptBody.g);
  ptBody.x = P.x - 1;
  ptBody.z = P.z + .5;
}
function ptMove(dt) {
  const g = ptBody.g;
  if (!g) return;
  g.visible = !DV.on && !GL.on && !nvb && !race;
  if (!g.visible) return;
  ptBody.t += dt;
  ptBody.hop = Math.max(0, ptBody.hop - dt);
  let walking = false;
  if (B.on) {
    // 배 위에서는 뱃머리 쪽에 앉아요
    ptBody.x = P.x + Math.sin(B.h) * 1.1;
    ptBody.z = P.z + Math.cos(B.h) * 1.1;
    ptBody.y = .65 + waterY(B.x, B.z, clock) * .6;
    g.rotation.y = B.h;
  } else {
    const dx = P.x - ptBody.x, dz = P.z - ptBody.z, dist = Math.hypot(dx, dz);
    if (dist > 14) {
      ptBody.x = P.x - 1;
      ptBody.z = P.z;
    } else if (dist > 1.5) {
      const k = Math.min(1, dt * 2.6 * Math.max(1, dist - 1));
      const nx = ptBody.x + dx * k * (1 - 1.4 / dist), nz = ptBody.z + dz * k * (1 - 1.4 / dist);
      if (allowed(nx, nz)) { ptBody.x = nx; ptBody.z = nz; }
      else { ptBody.x = P.x; ptBody.z = P.z; }
      walking = true;
    }
    ptBody.y = .3;
    if (dist > .05) g.rotation.y = Math.atan2(dx, dz);
  }
  const bounce = ptBody.hop > 0 ? Math.abs(Math.sin(ptBody.hop * 11)) * .6 : walking ? Math.abs(Math.sin(ptBody.t * 10)) * .14 : 0;
  g.position.set(ptBody.x, ptBody.y + bounce, ptBody.z);
}
XH.frame.push(ptMove);
XH.tick.push(s => {
  if (!ready) return;
  ptRefresh();
  ptTick(s);
});
// 귀한 물고기를 잡으면 친구가 좋아서 폴짝 뛰어요
XH.catch.push((it, f) => {
  const c = ptCur();
  if (!c || !f || f.crate || f.rar < 2) return;
  ptHop(f.rar);
  if (f.rar >= 4) c.o.love = Math.min(100, c.o.love + 1);
});
const _ptStats = stats;
stats = function () {
  const s = _ptStats();
  s.val *= 1 + ptFx('val');
  s.xp *= 1 + ptFx('xp');
  s.wt *= 1 + ptFx('wt');
  s.lure *= Math.max(.8, 1 - ptFx('lure'));
  s.ctl = Math.min(.72, s.ctl + ptFx('ctl'));
  return s;
};
const _ptAmFx = amFx;
amFx = function (key) { return _ptAmFx(key) + (key === 'grab' ? ptFx('grab') : 0); };

function ptHtmlMy() {
  const c = ptCur(), d = ptData();
  if (!c) return '<p style="text-align:center">함께 다니는 친구가 없어요.<br>"친구 만나기"에서 데려오거나 골라 주세요.</p>';
  const lv = ptLevel(c.o), cur = ptNeed(lv), next = ptNeed(lv + 1);
  const pct = lv >= PT_MAXLV ? 100 : Math.round((c.o.food - cur) / (next - cur) * 100);
  let h = `<div class="row"><div class="em">${c.def.em}</div><div class="tx"><b>${c.def.n} Lv.${lv}</b><small>${ptFxText(c.def, c.o)}${c.o.full <= 0 ? ' (배고파서 절반)' : ''}${c.o.love >= 50 ? ' · 단짝 효과 +20%' : ''}</small><div class="xp2"><i style="width:${pct}%"></i></div></div></div>`;
  h += `<div class="row"><div class="em">🍽️</div><div class="tx"><b>배부름 ${Math.round(c.o.full)} · 친밀도 ${c.o.love}</b><small>좋아하는 먹이: ${ZONES[c.def.fav]} 물고기 (2배)</small></div><button data-pf="1" class="${c.o.full < 100 && ptFeedPick(c.def) >= 0 ? '' : 'dis'}">먹이</button></div>`;
  h += `<div class="row"><div class="em">🧺</div><div class="tx"><b>선물 바구니 ${d.basket.length}/${PT_BASKET}</b><small>${d.basket.length >= PT_BASKET ? '바구니가 가득 찼어요' : '다음 선물까지 약 ' + Math.max(1, Math.ceil((c.def.every - d.timer) / 60)) + '분 (배고프면 느려요)'}</small></div><button data-pc="1" class="${d.basket.length ? '' : 'dis'}">받기</button></div>`;
  h += '<button class="btn p" data-ps="1">✋ 쓰다듬기</button>';
  if (ptGame) {
    h += `<h3>🐚 간식 숨바꼭질 ${Math.min(3, ptGame.round)}/3</h3><p style="text-align:center;font-size:13px">${ptGame.last || '간식은 어느 조개에 있을까요?'}</p>`;
    if (ptGame.round <= 3) h += '<div class="lgpad">' + [0, 1, 2].map(i => `<button data-pg="${i}">🐚 ${i + 1}</button>`).join('') + '</div>';
  }
  if (!ptGame || ptGame.round > 3) h += `<button class="btn ${ptPlayReady() ? 'g' : ''}" data-pp="1">🎲 같이 놀기${ptPlayReady() ? '' : ' (잠시 쉬는 중)'}</button>`;
  h += '<h3>🎩 모자</h3><div class="pgrid">' + PTD.HATS.map(x => `<div class="pc ${c.o.hat === x.id ? 'on' : ''}" data-ph="${x.id}"><div class="e">${x.em}</div><b>${x.n}</b>${!x.price || d.hats[x.id] ? '보유' : '🪙' + fmt(x.price)}</div>`).join('') + '</div>';
  return h;
}
function ptHtmlMeet() {
  const d = ptData();
  return PTD.LIST.map(p => {
    const own = d.own[p.id], open = S.lv >= p.lv;
    const label = own ? (d.cur === p.id ? '쉬게 하기' : '함께 가기') : '🪙' + fmt(p.price);
    const cls = own ? (d.cur === p.id ? 'eq' : '') : (open && S.coins >= p.price ? '' : 'dis');
    return `<div class="row" style="opacity:${open || own ? 1 : .55}"><div class="em">${p.em}</div><div class="tx"><b>${p.n}${own ? ' Lv.' + ptLevel(own) : ''}</b><small>Lv.${p.lv} · ${p.t} 도움 · ${{ mat: '재료', bait: '미끼', coin: '코인' }[p.gift]} 선물</small></div><button data-pa="${p.id}" class="${cls}">${label}</button></div>`;
  }).join('');
}
MORE.push({
  id: 'pt', em: '🦦', n: '낚시 친구', d: '동물 친구 키우기',
  badge: () => ptData().basket.length > 0,
  html() {
    const tabs = [['my', '💕 내 친구'], ['meet', '🐾 친구 만나기']];
    return `<div class="tabs">${tabs.map(t => `<button data-pt="${t[0]}" class="${ptTab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>` + (ptTab === 'my' ? ptHtmlMy() : ptHtmlMeet());
  },
  bind(q) {
    const on = (sel, fn) => q(sel).forEach(b => { b.onclick = () => { fn(b); moreRender(); }; });
    on('[data-pt]', b => { ptTab = b.dataset.pt; });
    on('[data-pf]', () => ptFeed());
    on('[data-pc]', () => ptCollect());
    on('[data-ps]', () => ptStroke());
    on('[data-pp]', () => ptPlayStart());
    on('[data-pg]', b => ptPlayPick(+b.dataset.pg));
    on('[data-ph]', b => ptBuyHat(b.dataset.ph));
    on('[data-pa]', b => {
      const id = b.dataset.pa;
      if (ptData().own[id]) ptSelect(id);
      else ptAdopt(id);
    });
  }
});
[
  { id: 'pt_one', em: '🐾', n: '첫 친구', d: '낚시 친구 1마리', v: () => Object.keys(ptData().own).length, g: 1, r: { c: 1000 } },
  { id: 'pt_all', em: '🦭', n: '동물 농장', d: '낚시 친구 6마리', v: () => Object.keys(ptData().own).length, g: 6, r: { c: 120000, it: { chest: 3 } } },
  { id: 'pt_max', em: '💕', n: '다 컸구나', d: '친구 레벨 10', v: () => Math.max(0, ...Object.values(ptData().own).map(ptLevel)), g: 10, r: { c: 80000, it: { chest: 2 }, rel: 2 } },
  { id: 'pt_gift', em: '🧺', n: '보답의 선물', d: '선물 50개 받기', v: () => ptData().gifts, g: 50, r: { c: 30000, it: { crate2: 2 } } }
].forEach(a => { if (!FI_ACH.some(x => x.id === a.id)) FI_ACH.push(a); });
XCTX.push(items => {
  if (nvb || race || !xpCan()) return;
  if (ptData().basket.length) items.push(['🧺 친구 선물 ' + ptData().basket.length, ptCollect]);
  if (B.on && S.lv >= SBD.SITES[0].lv && sbCharges() > 0) items.push(['🛥️ 잠수정', () => { moreSub = 'sb'; sbTab = 'go'; openMore(); }]);
  const v = VLD.find(x => x.isl === curIsl);
  if (v && !B.on && S.lv >= v.lv && vlNeed(v) && Math.hypot(P.x - ISL[v.isl].x - v.at[0], P.z - ISL[v.isl].z - v.at[1]) < 4.5)
    items.push(['🏗️ ' + v.n, () => { moreSub = 'vl'; vlSel = VLD.indexOf(v); openMore(); }]);
});

/* =====================================================================
   🌊 바다 보기 좋게: 얕은 곳은 밝고 깊은 곳은 짙게 · 섬 둘레 파도 거품 · 가리는 나무 숨기기
   ===================================================================== */
const seaCol = new Float32Array(wpos.count * 3);
wg.setAttribute('color', new THREE.BufferAttribute(seaCol, 3));
wm.vertexColors = true;
wm.needsUpdate = true;
let seaAt = '';
function seaPaint() {
  const key = water.position.x + ',' + water.position.z;
  if (key === seaAt) return;
  seaAt = key;
  for (let i = 0; i < wpos.count; i++) {
    const d = dist2land(wpos.getX(i) + water.position.x, wpos.getZ(i) + water.position.z);
    const shallow = clamp(1 - d / 9, 0, 1), deep = clamp((d - 9) / 55, 0, 1);
    seaCol[i * 3] = 1 + shallow * .9 - deep * .55;
    seaCol[i * 3 + 1] = 1 + shallow * .55 - deep * .42;
    seaCol[i * 3 + 2] = 1 + shallow * .08 - deep * .22;
  }
  wg.attributes.color.needsUpdate = true;
}
const foamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide });
const foams = ISL.map(i => [0, 1].map(k => {
  const m = new THREE.Mesh(new THREE.RingGeometry(i.r + .15 + k * 1.1, i.r + .6 + k * 1.1, 48), foamMat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(i.x, .13 - k * .04, i.z);
  m.renderOrder = 1;
  scene.add(m);
  return m;
}));
function occludeStep() {
  const ax = camera.position.x, az = camera.position.z, bx = P.x - ax, bz = P.z - az, len = bx * bx + bz * bz || 1;
  for (const o of occluders) {
    if (Math.abs(o.x - P.x) > 30 || Math.abs(o.z - P.z) > 30) { o.g.visible = true; continue; }
    const t = clamp(((o.x - ax) * bx + (o.z - az) * bz) / len, 0, .92);
    o.g.visible = Math.hypot(o.x - ax - bx * t, o.z - az - bz * t) > o.r;
  }
}
XH.frame.push(() => {
  seaPaint();
  occludeStep();
  foamMat.opacity = .28 + .16 * Math.sin(P.t * 1.7);
  const f = foams[curIsl];
  f.forEach((m, k) => m.scale.setScalar(1 + Math.sin(P.t * 1.7 + k * 2) * .012));
});

/* =====================================================================
   🐠 3D 물고기 모형: 이름에 맞는 생김새와 색 (그림자 · 낚아 올리기 · 수족 도감에서 써요)
   - 모두 +x 쪽이 머리예요. 모양은 상자 · 공 · 원뿔을 함께 써서 가벼워요
   ===================================================================== */
const { FM, SH, SK, TALK, TALK_HEARTS } = window.FD;
function fmShape(f) {
  const hit = FM.SHAPES.find(s => s[0].split('|').some(w => f.name.includes(w)));
  return hit ? hit[1] : 'fish';
}
function fmColors(f, mut) {
  const tint = FM.TINTS.find(t => t[0].split('|').some(w => f.name.includes(w)));
  const base = tint ? [tint[1], tint[2]] : FM.PALETTE[xHash(f.name) % FM.PALETTE.length];
  const m = mut >= 0 ? MUT[mut] : null;
  return { body: m ? m.c : base[0], belly: base[1], glow: m ? .35 : (tint ? tint[3] : 0) };
}
// 모형 조각을 붙이는 도구: kit.add(모양, 색, 크기, 위치, 부모)
function fmKit(col, flat) {
  const g = new THREE.Group();
  const skin = c => flat || mat(c, col.glow ? { emissive: c, emissiveIntensity: col.glow } : undefined);
  const add = (geo, c, s, p, par) => {
    const m = new THREE.Mesh(geo, c === '#111' ? (flat || mat('#111')) : skin(c));
    m.scale.set(s[0], s[1], s[2]);
    m.position.set(p[0], p[1], p[2]);
    (par || g).add(m);
    return m;
  };
  const pivot = (x, y, z, par) => { const p = new THREE.Group(); p.position.set(x, y, z); (par || g).add(p); return p; };
  const eyes = (x, y, z, r) => [-z, z].forEach(k => { add(SPH, '#ffffff', [r, r, r], [x, y, k]); add(SPH, '#111', [r * .55, r * .55, r * .55], [x + r * .6, y, k * 1.12]); });
  g.userData = { tail: null, segs: [], legs: [] };
  return { g, add, pivot, eyes };
}
// 물결치는 긴 몸: 뱀 · 장어 · 용이 함께 써요
function fmSegments(k, col, n, r, gap) {
  for (let i = 0; i < n; i++) {
    const s = r * (1 - i / n * .65);
    const p = k.pivot(.55 - i * gap, 0, 0);
    k.add(SPH, col.body, [gap * 1.1, s, s], [0, 0, 0], p);
    k.add(SPH, col.belly, [gap, s * .6, s * .9], [0, -s * .45, 0], p);
    k.g.userData.segs.push(p);
  }
}
function fmTail(k, col, x, h, w) {
  const t = k.pivot(x, 0, 0);
  k.add(CON, col.body, [h, .34, w], [-.16, 0, 0], t).rotation.z = -Math.PI / 2;
  k.g.userData.tail = t;
  return t;
}
function fmBasic(k, col, len, hi, wide) {
  k.add(SPH, col.body, [len, hi, wide], [0, 0, 0]);
  k.add(SPH, col.belly, [len * .82, hi * .72, wide * 1.04], [.02, -hi * .34, 0]);
  fmTail(k, col, -len * .9, hi * .8, .04);
  k.add(CON, col.body, [len * .3, hi * .8, .03], [-.05, hi * 1.05, 0]).rotation.z = .45;
  [-1, 1].forEach(s => { k.add(CON, col.body, [.08, .24, .03], [.08, -hi * .35, s * wide]).rotation.x = s * 2.1; });
  k.eyes(len * .62, hi * .25, wide * .72, Math.min(.075, hi * .28));
}
const FM_BUILD = {
  fish(k, col) { fmBasic(k, col, .55, .28, .16); },
  puffer(k, col) {
    fmBasic(k, col, .4, .38, .34);
    for (let i = 0; i < 22; i++) {
      const y = 1 - i / 21 * 2, a = i * 2.4, rad = Math.sqrt(1 - y * y);
      const sp = k.add(CON, col.belly, [.035, .12, .035], [Math.cos(a) * rad * .4, y * .38, Math.sin(a) * rad * .34]);
      sp.lookAt(sp.position.clone().multiplyScalar(2));
      sp.rotateX(Math.PI / 2);
    }
  },
  sword(k, col) {
    fmBasic(k, col, .6, .22, .13);
    k.add(CYL, col.belly, [.022, .55, .022], [.82, 0, 0]).rotation.z = Math.PI / 2;
    k.add(CON, col.body, [.22, .34, .025], [.12, .3, 0]);
  },
  shark(k, col) {
    fmBasic(k, col, .68, .24, .2);
    k.add(CON, col.body, [.17, .4, .04], [-.02, .36, 0]).rotation.z = .35;
    [-1, 1].forEach(s => { k.add(CON, col.body, [.13, .42, .035], [.12, -.12, s * .26]).rotation.x = s * 1.8; });
    k.add(BOX, '#111', [.16, .02, .22], [.5, -.09, 0]);
  },
  whale(k, col) {
    k.add(SPH, col.body, [.62, .34, .32], [0, 0, 0]);
    k.add(SPH, col.belly, [.56, .25, .325], [.05, -.11, 0]);
    const t = k.pivot(-.55, 0, 0);
    k.add(SPH, col.body, [.22, .1, .1], [-.08, 0, 0], t);
    [-1, 1].forEach(s => { k.add(SPH, col.body, [.14, .03, .17], [-.27, 0, s * .13], t).rotation.y = -s * .5; });
    k.g.userData.tail = t;
    [-1, 1].forEach(s => { k.add(SPH, col.body, [.13, .03, .18], [.15, -.2, s * .33]).rotation.x = s * .4; });
    k.eyes(.42, -.02, .27, .04);
    for (let i = 0; i < 3; i++) k.add(SPH, '#e0f2fe', [.035, .07, .035], [.3 - i * .04, .42 + i * .07, (i - 1) * .08]);
  },
  long(k, col) {
    fmSegments(k, col, 10, .18, .13);
    k.add(CON, col.body, [.1, .26, .02], [-.62, .02, 0]).rotation.z = Math.PI / 2;
    k.eyes(.6, .07, .13, .045);
  },
  dragon(k, col) {
    fmSegments(k, col, 11, .2, .14);
    k.eyes(.66, .09, .13, .05);
    [-1, 1].forEach(s => {
      k.add(CON, '#fde68a', [.045, .28, .045], [.5, .24, s * .09]).rotation.z = .7;
      k.add(CYL, '#fde68a', [.012, .42, .012], [.8, -.02, s * .14]).rotation.set(s * .7, 0, 1.2);
    });
    k.g.userData.segs.forEach((p, i) => { if (i % 2) k.add(CON, '#ef4444', [.05, .16, .025], [0, .2 - i * .012, 0], p); });
  },
  ray(k, col) {
    k.add(SPH, col.body, [.42, .08, .34], [0, 0, 0]);
    [-1, 1].forEach(s => {
      const w = k.pivot(-.02, 0, s * .22);
      k.add(CON, col.body, [.3, .55, .035], [0, 0, s * .24], w).rotation.x = s * Math.PI / 2;
      k.g.userData.legs.push(w);
    });
    k.add(CYL, col.body, [.022, .75, .022], [-.7, 0, 0]).rotation.z = Math.PI / 2;
    k.eyes(.3, .08, .12, .045);
  },
  octo(k, col) {
    k.add(SPH, col.body, [.3, .32, .3], [.05, .18, 0]);
    k.eyes(.3, .12, .12, .07);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.28, leg = k.pivot(Math.cos(a) * .18, -.04, Math.sin(a) * .18);
      for (let j = 0; j < 4; j++) k.add(SPH, j % 2 ? col.belly : col.body, [.085 - j * .014, .08, .085 - j * .014], [Math.cos(a) * j * .11, -j * .07, Math.sin(a) * j * .11], leg);
      k.g.userData.legs.push(leg);
    }
  },
  squid(k, col) {
    k.add(CON, col.body, [.22, .62, .2], [.25, 0, 0]).rotation.z = -Math.PI / 2;
    [-1, 1].forEach(s => { k.add(CON, col.body, [.17, .22, .03], [.45, 0, s * .15]).rotation.x = s * Math.PI / 2; });
    k.add(SPH, col.body, [.17, .17, .17], [-.12, 0, 0]);
    k.eyes(-.1, .06, .15, .07);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.28, leg = k.pivot(-.24, Math.cos(a) * .09, Math.sin(a) * .09);
      k.add(CYL, col.belly, [.025, .42, .025], [-.2, 0, 0], leg).rotation.z = Math.PI / 2;
      k.g.userData.legs.push(leg);
    }
  },
  crab(k, col) {
    k.add(SPH, col.body, [.3, .18, .42], [0, 0, 0]);
    k.add(SPH, col.belly, [.26, .1, .36], [.02, -.08, 0]);
    k.eyes(.27, .2, .11, .055);
    [-1, 1].forEach(s => {
      for (let i = 0; i < 3; i++) {
        const leg = k.pivot(.08 - i * .16, -.04, s * .36);
        k.add(CYL, col.body, [.028, .34, .028], [0, -.08, s * .12], leg).rotation.x = -s * 1.0;
        k.g.userData.legs.push(leg);
      }
      k.add(CYL, col.body, [.045, .25, .045], [.26, 0, s * .4]).rotation.z = 1.2;
      k.add(SPH, col.body, [.16, .1, .11], [.44, .04, s * .42]);
      k.add(CON, col.belly, [.04, .16, .04], [.57, .09, s * .42]).rotation.z = -1.2;
    });
  },
  lobster(k, col) {
    for (let i = 0; i < 5; i++) k.add(SPH, i % 2 ? col.belly : col.body, [.13, .15 - i * .018, .17 - i * .022], [.2 - i * .16, 0, 0]);
    fmTail(k, col, -.55, .06, .18);
    k.eyes(.34, .12, .08, .045);
    [-1, 1].forEach(s => {
      k.add(CYL, col.body, [.035, .28, .035], [.38, -.02, s * .2]).rotation.set(s * .6, 0, 1.3);
      k.add(SPH, col.body, [.17, .08, .1], [.56, 0, s * .28]);
      k.add(CYL, col.belly, [.008, .55, .008], [.5, .2, s * .12]).rotation.set(s * .4, 0, -1.0);
    });
  },
  turtle(k, col) {
    k.add(SPH, col.body, [.42, .2, .36], [0, .05, 0]);
    k.add(SPH, col.belly, [.38, .1, .32], [0, -.06, 0]);
    for (let i = 0; i < 4; i++) k.add(SPH, col.belly, [.09, .04, .09], [.18 - (i % 2) * .34, .23, i < 2 ? .1 : -.1]);
    k.add(SPH, col.belly, [.15, .12, .12], [.52, .04, 0]);
    k.eyes(.58, .08, .09, .035);
    [[.22, 1], [.22, -1], [-.24, 1], [-.24, -1]].forEach(a => {
      const leg = k.pivot(a[0], -.05, a[1] * .3);
      k.add(SPH, col.belly, [.09, .035, .2], [0, 0, a[1] * .14], leg).rotation.y = a[1] * (a[0] > 0 ? .5 : -.7);
      k.g.userData.legs.push(leg);
    });
  },
  jelly(k, col) {
    k.add(SPH, col.body, [.34, .26, .34], [0, .18, 0]);
    k.add(SPH, col.belly, [.27, .14, .27], [0, .06, 0]);
    k.eyes(.3, .2, .11, .045);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.28, leg = k.pivot(Math.cos(a) * .2, .04, Math.sin(a) * .2);
      for (let j = 0; j < 4; j++) k.add(SPH, col.belly, [.022, .07, .022], [Math.sin(j * 1.7 + i) * .04, -.08 - j * .11, 0], leg);
      k.g.userData.legs.push(leg);
    }
  },
  horse(k, col) {
    [[.04, .34, .13], [0, .17, .11], [-.04, 0, .14], [-.03, -.17, .11], [.04, -.3, .08], [.13, -.33, .06], [.16, -.25, .045]].forEach((s, i) => {
      k.add(SPH, i % 2 ? col.belly : col.body, [s[2], s[2] * 1.15, s[2] * .7], [s[0], s[1], 0]);
    });
    k.add(CYL, col.body, [.04, .24, .04], [.22, .33, 0]).rotation.z = Math.PI / 2;
    k.add(CON, col.belly, [.07, .15, .025], [-.03, .5, 0]);
    k.add(CON, col.belly, [.09, .2, .02], [-.2, .02, 0]).rotation.z = Math.PI / 2;
    k.eyes(.1, .39, .08, .035);
  },
  croc(k, col) {
    k.add(BOX, col.body, [.62, .2, .28], [0, 0, 0]);
    k.add(BOX, col.body, [.4, .11, .17], [.48, -.02, 0]);
    k.add(BOX, col.belly, [.6, .07, .25], [.04, -.11, 0]);
    fmTail(k, col, -.32, .12, .1);
    for (let i = 0; i < 6; i++) k.add(CON, col.body, [.045, .1, .045], [.22 - i * .1, .14, 0]);
    [[.2, 1], [.2, -1], [-.2, 1], [-.2, -1]].forEach(a => k.add(BOX, col.body, [.09, .16, .09], [a[0], -.14, a[1] * .17]));
    k.eyes(.3, .14, .1, .055);
  },
  frog(k, col) {
    fmBasic(k, col, .4, .27, .28);
    [-1, 1].forEach(s => {
      k.add(SPH, col.body, [.11, .11, .11], [.2, .25, s * .16]);
      k.add(SPH, '#111', [.05, .05, .05], [.29, .27, s * .17]);
      k.add(SPH, col.body, [.2, .06, .09], [-.1, -.24, s * .28]);
    });
  }
};
function fmModel(f, mut, flat) {
  const col = fmColors(f, mut), shape = fmShape(f), k = fmKit(col, flat);
  FM_BUILD[shape](k, col);
  k.g.userData.shape = shape;
  return k.g;
}
// 꼬리 · 몸통 · 다리를 살랑살랑 움직여요
function fmAnim(g, t, speed) {
  const u = g.userData, s = speed || 1;
  if (u.tail) {
    if (u.shape === 'whale') u.tail.rotation.z = Math.sin(t * 3 * s) * .3;
    else u.tail.rotation.y = Math.sin(t * 7 * s) * .45;
  }
  for (let i = 0; i < u.segs.length; i++) u.segs[i].position.z = Math.sin(t * 6 * s - i * .7) * .02 * (i + 1) * .7;
  for (let i = 0; i < u.legs.length; i++) u.legs[i].rotation.x = Math.sin(t * 4 * s + i * 1.3) * .22;
}

/* =====================================================================
   👤 물고기 그림자: 물속에 보이는 그림자를 겨냥해 던지면 그 물고기가 다가와요
   - 톡톡 건드릴 때 당기면 놓치고, ! 가 뜰 때 당겨요. 큰 그림자일수록 귀한 물고기
   ===================================================================== */
const shadows = [];
let shSpawnT = 1, schoolT = rnd(150, 260), schoolLeft = 0;
function shData() { return xs('sh', { pts: 0, n: 0, big: 0, school: 0, scared: 0, claim: {} }); }
function shTierPick() {
  return xpPick(SH.TIERS.map(t => Object.assign({}, t, { w: schoolLeft > 0 && t.id !== 's' ? t.w * 1.6 : t.w })));
}
function shFishFor(tier, zone, isl) {
  const s = stats();
  for (let i = 0; i < 25; i++) {
    const f = pickFish(zone, isl, s);
    if (f.rar >= tier.min && f.rar <= tier.max) return f;
  }
  const pool = candidates(zone, isl).filter(f => f.rar >= tier.min && f.rar <= tier.max);
  return pool.length ? pick(pool) : pickFish(zone, isl, s);
}
// 플레이어가 지금 보는 쪽 앞바다에서 던져 닿는 곳을 골라요
function shSpot(near) {
  const rng = RODS[S.rod].rng;
  for (let i = 0; i < 24; i++) {
    const a = near ? near.a + rnd(-.25, .25) : cam.yaw + Math.PI + rnd(-1.15, 1.15);
    const d = near ? near.d + rnd(-2.5, 2.5) : rnd(6.5, Math.min(rng - 1, 22));
    const x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
    if (nearLand(x, z) || dist2land(x, z) < 2.5 || shadows.some(o => Math.hypot(o.x - x, o.z - z) < 2.2)) continue;
    return { x, z, a, d };
  }
  return null;
}
// 바다도 반투명이라 그림자는 바다보다 나중에 그려야 보여요
function shOnTop(g) { g.traverse(c => { c.renderOrder = 2; }); }
function shSpawn(tier, at) {
  at = at || shSpot();
  if (!at) return null;
  tier = tier || shTierPick();
  const d = Math.hypot(at.x - P.x, at.z - P.z);
  const zone = B.on ? zoneAt(at.x, at.z) : (d < 14 ? 0 : (d < 26 ? 1 : 2));
  const fish = shFishFor(tier, zone, curIsl);
  const m = new THREE.MeshBasicMaterial({ color: 0x041526, transparent: true, opacity: 0, depthWrite: false });
  const g = fmModel(fish, -1, m);
  g.scale.set(tier.size * 1.15, tier.size * .08, tier.size * 1.15);
  shOnTop(g);
  scene.add(g);
  const o = { tier, fish, g, m, x: at.x, z: at.z, hx: at.x, hz: at.z, tx: at.x, tz: at.z, dir: rnd(0, 6.28), t: rnd(40, 75), age: 0, st: 'swim', dip: 0, nib: 0, nibT: 0 };
  g.position.set(o.x, .3, o.z);
  g.rotation.y = -o.dir;
  shadows.push(o);
  return o;
}
function shRemove(o) {
  const i = shadows.indexOf(o);
  if (i >= 0) shadows.splice(i, 1);
  scene.remove(o.g);
  o.m.dispose();
  if (F.shadow === o) F.shadow = null;
}
function shFlee(o) {
  if (!o || o.st === 'flee') return;
  o.st = 'flee';
  o.t = 1.2;
  o.dir = Math.atan2(o.z - P.z, o.x - P.x) + rnd(-.5, .5);
  if (F.shadow === o) F.shadow = null;
  ring(o.x, o.z, 0xbfe9ff);
}
function shSwim(o, dt) {
  let sp = .9, tx = o.tx, tz = o.tz;
  if (o.st === 'come') {
    const T = F.target, gap = .4 + o.tier.size * .55;
    const a = Math.atan2(o.z - T.z, o.x - T.x);
    tx = T.x + Math.cos(a) * gap;
    tz = T.z + Math.sin(a) * gap;
    sp = 1.6;
    o.dir = Math.atan2(T.z - o.z, T.x - o.x);
  } else if (o.st === 'flee') {
    tx = o.x + Math.cos(o.dir) * 5;
    tz = o.z + Math.sin(o.dir) * 5;
    sp = 9;
  } else if (Math.hypot(tx - o.x, tz - o.z) < .4) {
    o.tx = o.hx + rnd(-2.2, 2.2);
    o.tz = o.hz + rnd(-2.2, 2.2);
    if (nearLand(o.tx, o.tz)) { o.tx = o.hx; o.tz = o.hz; }
  }
  const dx = tx - o.x, dz = tz - o.z, l = Math.hypot(dx, dz);
  if (l > .08) {
    const step = Math.min(l, sp * dt);
    o.x += dx / l * step;
    o.z += dz / l * step;
    if (o.st === 'swim') {
      const want = Math.atan2(dz, dx);
      o.dir += Math.atan2(Math.sin(want - o.dir), Math.cos(want - o.dir)) * Math.min(1, dt * 2.5);
    }
  }
  return l;
}
// 다가온 그림자가 톡톡 건드리다가 덥석 물어요
function shCourt(o, dt, dist) {
  if (o.dip > 0) o.dip -= dt;
  if (dist > .35) { F.wait = F.t + 1; return; }
  o.nibT -= dt;
  if (o.nibT > 0) { F.wait = F.t + 1; return; }
  if (o.nib > 0) {
    o.nib--;
    o.nibT = rnd(.8, 1.7);
    o.dip = .25;
    F.wait = F.t + 1;
    sfx(240, .07, 'triangle');
    ring(F.target.x, F.target.z, 0xbfe9ff);
    toast('톡… 아직이에요, ! 를 기다려요', 700);
  } else F.wait = 0;
}
function shStep(dt) {
  // 작살 · 해전 · 부표 경주 중에는 헷갈리지 않게 그림자를 치워요
  if (SP.on || nvb || race) { while (shadows.length) shRemove(shadows[0]); return; }
  const canSpawn = !DV.on && !GL.on && (B.on || canFishSpot() || onPier(P.x, P.z, 1));
  shSpawnT -= dt;
  const want = schoolLeft > 0 ? 8 : 4;
  if (shSpawnT <= 0) {
    shSpawnT = schoolLeft > 0 ? .8 : 2.5;
    if (canSpawn && shadows.length < want) shSpawn();
  }
  for (let i = shadows.length - 1; i >= 0; i--) {
    const o = shadows[i];
    o.age += dt;
    if (o.st !== 'come') o.t -= dt;
    const far = xpDist(o) > (B.on ? 34 : RODS[S.rod].rng + 4);
    if ((o.t <= 0 && F.shadow !== o) || (far && F.shadow !== o)) { shRemove(o); continue; }
    const dist = shSwim(o, dt);
    if (o.st === 'come') {
      if (F.shadow !== o || F.st === 'idle') o.st = 'swim';
      else if (F.st === 'wait') shCourt(o, dt, dist);
    }
    const fade = Math.min(1, o.age, Math.max(0, o.t));
    o.m.opacity = fade * (o.tier.id === 'xl' ? .72 : .6);
    o.g.position.set(o.x, waterY(o.x, o.z, clock) * .5 + .3 * wAmp + .05, o.z);
    o.g.rotation.y = -o.dir;
    fmAnim(o.g, P.t + i, o.st === 'flee' ? 3 : .6);
  }
}
function schoolStart() {
  schoolLeft = 45;
  shData().school++;
  for (let i = 0; i < 5; i++) shSpawn();
  toast('🐟🐟🐟 물고기 떼 출현! 45초 동안 그림자가 몰려와요', 3000);
  sfx(900, .15);
  setTimeout(() => sfx(1200, .2), 120);
}
XH.frame.push(dt => {
  if (schoolLeft > 0) schoolLeft -= dt;
  else if (B.on || canFishSpot()) {
    schoolT -= dt;
    if (schoolT <= 0 && !anyPanel()) { schoolT = rnd(200, 330); schoolStart(); }
  }
  shStep(dt);
  if (F.shadow && F.shadow.dip > 0 && F.st === 'wait') bobber.position.y -= .16 * Math.sin(F.shadow.dip / .25 * Math.PI);
});
const _shStartWait = startWait;
startWait = function () {
  F.shadow = null;
  _shStartWait();
  if (F.st !== 'wait') return;
  const T = F.target;
  let best = null, bd = 4.2;
  shadows.forEach(o => {
    const d = Math.hypot(o.x - T.x, o.z - T.z);
    if (o.st === 'swim' && d < bd) { best = o; bd = d; }
  });
  if (!best) { if (schoolLeft > 0) F.wait *= .5; return; }
  if (best.tier.shy && bd < best.tier.shy) {
    shData().scared++;
    shFlee(best);
    toast('💨 머리 위에 떨어져서 놀랐어요! 큰 그림자는 살짝 옆에 던져요', 2400);
    return;
  }
  F.shadow = best;
  best.st = 'come';
  best.nib = ri(best.tier.nib[0], best.tier.nib[1]);
  best.nibT = rnd(.4, .9);
  F.s.wt *= best.tier.wt;
  F.wait = F.t + 1;
  toast('👀 ' + best.tier.n + '가 다가와요!', 1300);
};
const _shOnBite = onBite;
onBite = function () {
  _shOnBite();
  const o = F.shadow;
  if (!o) return;
  if (F.fish && F.fish.boss) { shFlee(o); return; }
  F.fish = o.fish;
  F.biteT = o.tier.bite * (1 + F.s.insight);
  $('bite').style.setProperty('--bc', RAR[o.fish.rar].c);
  o.dip = 0;
};
const _shReelIn = reelIn;
reelIn = function () {
  const o = F.shadow;
  F.shadow = null;
  if (o) shFlee(o);
  _shReelIn();
};
XH.catch.push(() => {
  const o = F.shadow;
  if (!o) return;
  const d = shData();
  d.pts += o.tier.pts;
  d.n++;
  if (o.tier.id === 'xl') d.big++;
  F.shadow = null;
  shRemove(o);
});
function shReady(i) { return !shData().claim[i] && shData().pts >= SH.RANKS[i].p; }
function shClaim(i) {
  if (!shReady(i)) return false;
  shData().claim[i] = 1;
  saveNow();
  toast('👤 ' + SH.RANKS[i].n + ' 달성! ' + xGive(SH.RANKS[i].r), 3000);
  return true;
}
MORE.push({
  id: 'sh', em: '👤', n: '그림자 낚시', d: '점수 · 단계 보상',
  badge: () => SH.RANKS.some((r, i) => shReady(i)),
  html() {
    const d = shData(), next = SH.RANKS.find(r => d.pts < r.p);
    let h = '<div class="say">물 위의 검은 그림자 앞에 찌를 던지면 그 물고기가 다가와요.<br>톡톡 건드릴 때는 기다리고, <b>!</b> 가 뜨면 당겨요. 파워 게이지의 흰 눈금이 거리를 알려 줘요.</div>';
    h += `<p style="text-align:center;font-size:13px">점수 <b>${fmt(d.pts)}</b> · 그림자 ${fmt(d.n)}마리 · 거대 ${d.big}마리 · 만난 떼 ${d.school}번</p>`;
    if (next) h += `<div class="xp2"><i style="width:${clamp(d.pts / next.p * 100, 0, 100)}%"></i></div>`;
    SH.RANKS.forEach((r, i) => {
      h += `<div class="row"><div class="em">${d.claim[i] ? '✅' : '👤'}</div><div class="tx"><b>${r.n}</b><small>${r.p}점 · ${xRw(r.r)}</small></div><button data-shc="${i}" class="${shReady(i) ? '' : 'dis'}">${d.claim[i] ? '받음' : '받기'}</button></div>`;
    });
    h += '<h3>크기별 점수</h3>' + SH.TIERS.map(t => `<div class="row"><div class="em" style="font-size:${14 + t.size * 7}px">🐟</div><div class="tx"><b>${t.n} · ${t.pts}점</b><small>${RAR[t.min].n} ~ ${RAR[t.max].n}${t.shy ? ' · 겁이 많아요' : ''}</small></div></div>`).join('');
    return h;
  },
  bind(q) { q('[data-shc]').forEach(b => { b.onclick = () => { shClaim(+b.dataset.shc); moreRender(); }; }); }
});
XCTX.push(items => {
  if (!xpCan() || !(B.on || canFishSpot())) return;
  const list = shadows.filter(o => o.st === 'swim').sort((a, b) => b.tier.size - a.tier.size || xpDist(a) - xpDist(b));
  if (list.length) items.push(['👤 그림자 겨냥', () => { xpLookAt(list[0]); toast(list[0].tier.n + ' · 파워 게이지의 흰 눈금에 맞춰 던져요', 2000); }]);
});

/* =====================================================================
   💪 릴링 기술: 힘겨루기 중에 기력을 써요 (물고기를 초록 칸에 담으면 기력이 차요)
   ===================================================================== */
function skData() { const d = xs('sk', { lv: {}, eq: ['pull', 'calm', 'wide'], used: 0 }); d.eq = d.eq.filter(id => SK.some(k => k.id === id)).slice(0, 3); return d; }
const skDef = id => SK.find(k => k.id === id);
const skLv = id => skData().lv[id] || 1;
// 강화하면 효과가 한 단계마다 18% 좋아져요
const skBoost = id => 1 + (skLv(id) - 1) * .18;
const skBox = document.createElement('div');
skBox.id = 'skills';
$('reel').appendChild(skBox);
let skBtns = [];
function skBuild(R) {
  skBox.innerHTML = '';
  R.sk = { en: 40, cd: {}, on: {}, txt: -1 };
  const en = document.createElement('div');
  en.className = 'en';
  skBox.appendChild(en);
  skBtns = skData().eq.map(skDef).filter(k => S.lv >= k.lv).map((k, i) => {
    const b = document.createElement('button'), bar = document.createElement('i');
    b.textContent = k.em + ' ' + k.n;
    b.appendChild(bar);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); skUse(k.id); });
    skBox.appendChild(b);
    return { k, b, bar, i };
  });
}
function skUse(id) {
  const R = F.reel, k = skDef(id);
  if (F.st !== 'reel' || !R || !R.sk || !k) return false;
  const s = R.sk;
  if (s.cd[id] > 0 || s.en < k.cost) { sfx(150, .08, 'square'); return false; }
  s.en -= k.cost;
  s.cd[id] = k.cd;
  skData().used++;
  if (k.dur) s.on[id] = k.dur * skBoost(id);
  else R.prog = Math.min(.99, R.prog + k.pow * skBoost(id));
  ring(F.target.x, F.target.z, 0x7dd3fc);
  sfx(id === 'zap' ? 1600 : 760, .14, 'square');
  toast(k.em + ' ' + k.n + '!', 800);
  return true;
}
function skStep(R, dt) {
  const s = R.sk;
  const inz = Math.abs(R.fp - R.bp) < R.w / 2;
  s.en = Math.min(100, s.en + dt * (inz ? 15 : 4));
  for (const id in s.cd) s.cd[id] = Math.max(0, s.cd[id] - dt);
  for (const id in s.on) s.on[id] = Math.max(0, s.on[id] - dt);
  const n = Math.floor(s.en);
  if (n !== s.txt) { s.txt = n; skBox.firstElementChild.textContent = '⚡ 기력 ' + n; }
  skBtns.forEach(o => {
    const cd = s.cd[o.k.id] || 0, ready2 = cd <= 0 && s.en >= o.k.cost;
    o.b.classList.toggle('off', !ready2);
    o.bar.style.width = (cd > 0 ? (1 - cd / o.k.cd) * 100 : Math.min(100, s.en / o.k.cost * 100)) + '%';
  });
}
const _skReel = updateReel;
updateReel = function (dt) {
  const R = F.reel;
  if (!R) return _skReel(dt);
  if (!R.sk) skBuild(R);
  document.body.classList.add('reeling');
  skStep(R, dt);
  const s = R.sk, keep = { w: R.w, spd: R.spd, jit: R.jit, drain: R.drain };
  if (s.on.calm > 0) { R.spd *= skDef('calm').pow / skBoost('calm'); R.jit *= .3; }
  if (s.on.wide > 0) R.w = Math.min(.85, R.w * skDef('wide').pow);
  if (s.on.hold > 0) R.drain *= skDef('hold').pow / skBoost('hold');
  _skReel(dt);
  Object.assign(R, keep);
};
const _skReelIn = reelIn;
reelIn = function () {
  document.body.classList.remove('reeling');
  _skReelIn();
};
addEventListener('keydown', e => {
  if (F.st !== 'reel' || e.repeat) return;
  const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code);
  if (i >= 0 && skBtns[i]) skUse(skBtns[i].k.id);
});
function skToggle(id) {
  const d = skData(), i = d.eq.indexOf(id), k = skDef(id);
  if (i >= 0) d.eq.splice(i, 1);
  else if (S.lv < k.lv) return toast('레벨 ' + k.lv + '부터 쓸 수 있어요');
  else if (d.eq.length >= 3) return toast('기술은 3개까지예요. 하나를 먼저 빼요');
  else d.eq.push(id);
  saveNow();
}
function skUpgrade(id) {
  const lv = skLv(id), k = skDef(id);
  if (lv >= 3 || S.lv < k.lv) return false;
  const cost = k.up[lv - 1];
  if (S.coins < cost) { toast('코인이 부족해요 (🪙 ' + fmt(cost) + ')'); return false; }
  S.coins -= cost;
  skData().lv[id] = lv + 1;
  saveNow();
  setUi();
  sfx(1400, .2);
  toast(k.em + ' ' + k.n + ' ' + (lv + 1) + '단계!');
  return true;
}
MORE.push({
  id: 'sk', em: '💪', n: '릴링 기술', d: '장착 · 강화',
  html() {
    const d = skData();
    let h = '<div class="say">힘겨루기 때 오른쪽에 뜨는 버튼으로 써요 (키보드 1·2·3). 물고기를 초록 칸에 담으면 기력이 빨리 차요.</div>';
    SK.forEach(k => {
      const open = S.lv >= k.lv, on = d.eq.includes(k.id), lv = skLv(k.id);
      h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${k.em}</div><div class="tx"><b>${k.n} ${'★'.repeat(lv)}</b><small>${k.t}<br>기력 ${k.cost} · 쉬는 시간 ${k.cd}초${open ? '' : ' · 🔒 레벨 ' + k.lv}</small></div>` +
        `<div style="display:flex;flex-direction:column;gap:4px"><button data-ske="${k.id}" class="${on ? 'eq' : (open ? '' : 'dis')}">${on ? '장착 중' : '장착'}</button>${open && lv < 3 ? `<button data-sku="${k.id}" class="${S.coins >= k.up[lv - 1] ? '' : 'dis'}">강화 🪙${fmt(k.up[lv - 1])}</button>` : ''}</div></div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-ske]').forEach(b => { b.onclick = () => { skToggle(b.dataset.ske); moreRender(); }; });
    q('[data-sku]').forEach(b => { b.onclick = () => { skUpgrade(b.dataset.sku); moreRender(); }; });
  }
});

/* =====================================================================
   🖼️ 3D 물고기 보기: 잡은 순간 카드와 수족 도감에서 빙글빙글 돌려 봐요
   ===================================================================== */
let fv = null;
function fvInit() {
  if (fv !== null) return fv;
  try {
    const canvas = document.createElement('canvas');
    canvas.className = 'fv';
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(32, 11 / 7, .1, 20);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x334466, .95));
    const l = new THREE.DirectionalLight(0xffffff, .6);
    l.position.set(2, 3, 4);
    sc.add(l);
    cm.position.set(0, .25, 3);
    cm.lookAt(0, 0, 0);
    fv = { canvas, r, sc, cm, g: null, on: false, spin: .6, drag: null };
    canvas.addEventListener('pointerdown', e => { fv.drag = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => { if (fv.drag !== null) { fv.spin += (e.clientX - fv.drag) * .012; fv.drag = e.clientX; } });
    canvas.addEventListener('pointerup', () => { fv.drag = null; });
    canvas.addEventListener('pointercancel', () => { fv.drag = null; });
  } catch (e) { fv = false; }
  return fv;
}
function fvLoop(now) {
  const host = fv.canvas.closest('.ov');
  if (!fv.canvas.isConnected || !host || !host.classList.contains('on')) { fv.on = false; return; }
  const t = now / 1000;
  if (fv.drag === null) fv.spin += .012;
  fv.g.rotation.y = fv.spin;
  fmAnim(fv.g, t, .7);
  fv.r.render(fv.sc, fv.cm);
  requestAnimationFrame(fvLoop);
}
// el 안(맨 앞)에 물고기 모형을 보여 줘요
function fvShow(el, f, mut) {
  const v = fvInit();
  if (!v) return false;
  el.insertBefore(v.canvas, el.firstChild);
  v.r.setSize(v.canvas.clientWidth || 220, v.canvas.clientHeight || 140, false);
  v.cm.aspect = (v.canvas.clientWidth || 220) / (v.canvas.clientHeight || 140);
  v.cm.updateProjectionMatrix();
  if (v.g) v.sc.remove(v.g);
  v.g = fmModel(f, mut);
  const box = new THREE.Box3().setFromObject(v.g), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const k = 1 / Math.max(size.x / 2, size.y / 1.25, size.z / 2, .25);
  v.g.scale.setScalar(k);
  v.g.position.set(-mid.x * k, -mid.y * k, -mid.z * k);
  v.sc.add(v.g);
  if (!v.on) { v.on = true; requestAnimationFrame(fvLoop); }
  return true;
}
let fvSel = -1, fvZone = 0;
MORE.push({
  id: 'fv', em: '🐠', n: '3D 수족 도감', d: '잡은 물고기 돌려 보기',
  html() {
    const list = FISH.filter(f => f.zone === fvZone), got = FISH.filter(f => S.dex[f.id]).length;
    let h = `<div class="tabs">${ZONES.map((z, i) => `<button data-fvz="${i}" class="${fvZone === i ? 'on' : ''}">${z}</button>`).join('')}</div>`;
    const f = FISH[fvSel];
    if (f && S.dex[f.id]) h += `<div id="fvBox" class="say" style="text-align:center"><b style="color:${RAR[f.rar].c}">${f.name}</b><br><small>${RAR[f.rar].n} · 최대 ${fmtKg(S.dex[f.id].best)} · ${S.dex[f.id].n}마리 · 손가락으로 밀면 돌아가요</small></div>`;
    else h += `<p style="text-align:center;font-size:13px">잡은 물고기를 눌러 보세요 (${got}/${FISH.length}종)</p>`;
    h += '<div class="pgrid">' + list.map(x => S.dex[x.id]
      ? `<div class="pc ${x.id === fvSel ? 'on' : ''}" data-fvi="${x.id}"><div class="e">${x.em}</div><b style="color:${RAR[x.rar].c}">${x.name}</b></div>`
      : '<div class="pc" style="opacity:.45"><div class="e">❔</div><b>???</b></div>').join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-fvz]').forEach(b => { b.onclick = () => { fvZone = +b.dataset.fvz; fvSel = -1; moreRender(); }; });
    q('[data-fvi]').forEach(b => { b.onclick = () => { fvSel = +b.dataset.fvi; moreRender(); $('moreBody').parentNode.scrollTop = 0; }; });
    const box = $('fvBox');
    if (box) fvShow(box, FISH[fvSel], -1);
  }
});

/* =====================================================================
   💦 낚아 올리기: 물고기가 물보라를 일으키며 뛰어오른 뒤에 결과 카드가 떠요
   ===================================================================== */
const drops3 = [];
const dropMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: .9 });
for (let i = 0; i < 28; i++) {
  const m = new THREE.Mesh(SPH, dropMat);
  m.scale.setScalar(.09);
  m.visible = false;
  scene.add(m);
  drops3.push({ m, vx: 0, vy: 0, vz: 0, t: 0 });
}
function splash(x, z, n, power) {
  let left = n;
  for (const d of drops3) {
    if (left <= 0) break;
    if (d.t > 0) continue;
    left--;
    const a = rnd(0, 6.28), v = rnd(.6, 2.4) * power;
    d.m.position.set(x, .2, z);
    d.vx = Math.cos(a) * v;
    d.vz = Math.sin(a) * v;
    d.vy = rnd(2.5, 5.5) * power;
    d.t = 1;
    d.m.visible = true;
  }
}
let leap = null, leapWait = null;
function leapStart(f, mut, T, weight) {
  leapEnd();
  const g = fmModel(f, mut), size = clamp(1.7 + Math.log10(1 + weight) * .4, 1.7, 3.4);
  g.scale.setScalar(size);
  g.position.set(T.x, 0, T.z);
  scene.add(g);
  leap = { g, x: T.x, z: T.z, t: 0, size };
  splash(T.x, T.z, 20, .8 + size * .2);
  ring(T.x, T.z, 0xffffff);
}
function leapEnd() {
  if (!leap) return;
  scene.remove(leap.g);
  leap = null;
}
function cardOpen() {
  const w = leapWait;
  if (!w) return;
  leapWait = null;
  clearTimeout(w.timer);
  w.show();
}
XH.frame.push(dt => {
  for (const d of drops3) {
    if (d.t <= 0) continue;
    d.t -= dt * 1.2;
    d.vy -= 11 * dt;
    d.m.position.x += d.vx * dt;
    d.m.position.y += d.vy * dt;
    d.m.position.z += d.vz * dt;
    if (d.t <= 0 || d.m.position.y < 0) { d.t = 0; d.m.visible = false; }
  }
  if (!leap) return;
  leap.t += dt / 1.1;
  const k = Math.min(1, leap.t);
  leap.g.position.set(leap.x + (P.x - leap.x) * k * .7, Math.sin(k * Math.PI * .8) * (2.6 + leap.size) + .2, leap.z + (P.z - leap.z) * k * .7);
  leap.g.rotation.y = Math.atan2(P.z - leap.z, leap.x - P.x) + Math.sin(k * 14) * .5;
  leap.g.rotation.z = (1 - k * 2) * .9;
  fmAnim(leap.g, P.t, 2);
  if (leap.t >= 1) leapEnd();
});
const _lpShow = showCatch;
showCatch = function (it, xp, up, perfect, qmsg, drops, heavy, gt) {
  const f = FISH[it.id];
  const show = () => {
    _lpShow(it, xp, up, perfect, qmsg, drops, heavy, gt);
    const card = $('catchCard');
    if (fvShow(card, f, it.m)) {
      const big = card.querySelector('.big');
      if (big) big.style.display = 'none';
    }
  };
  if (!F.target) return show();
  leapStart(f, it.m, F.target, it.w);
  leapWait = { show, timer: setTimeout(cardOpen, 850) };
};
// 뛰어오르는 동안 화면을 누르면 바로 카드를 보여 주고, 그사이에 다시 던지지 않아요
const _lpCanFish = canFish;
canFish = function () { return !leapWait && _lpCanFish(); };
const _lpActDown = actDown;
actDown = function () {
  if (leapWait) { cardOpen(); return; }
  _lpActDown();
};

/* =====================================================================
   💬 섬 NPC와 이야기: 가까이 가면 대화 · 조언 · 퀘스트 보상 · 하루 한 번 호감도 선물
   ===================================================================== */
const npcAt = k => ({ x: ISL[k].x + (k === 0 ? 5.5 : 4.5), z: ISL[k].z + (k === 0 ? 1 : 2.5) });
function tkData() { return xs('tk', { heart: {}, day: {} }); }
function tkNear() {
  if (B.on || DV.on || GL.on) return false;
  const a = npcAt(curIsl);
  return Math.hypot(P.x - a.x, P.z - a.z) < 3.6;
}
let tkLine = '', tkIsl = 0;
function tkGreet(k) {
  const d = tkData(), today = xDay();
  tkIsl = k;
  if (d.day[k] === today) { tkLine = pick(TALK[k].hi); return false; }
  d.day[k] = today;
  d.heart[k] = (d.heart[k] || 0) + 1;
  const step = TALK_HEARTS.find(h => h.d === d.heart[k]);
  const base = step ? step.r : { c: 200, bi: { [REGBAIT[k] > 0 ? REGBAIT[k] : 1]: 2 } };
  saveNow();
  tkLine = TALK[k].gift + ' (' + xGive(base) + ')';
  setUi();
  return true;
}
const tkOv = document.createElement('div');
tkOv.className = 'ov';
tkOv.id = 'ovTalk';
tkOv.innerHTML = '<div class="card"><h2 id="tkName"></h2><div id="tkBody"></div><button class="btn" id="tkClose">또 올게요</button></div>';
document.body.appendChild(tkOv);
$('tkClose').onclick = closeAll;
function tkRender() {
  const k = tkIsl, n = NPC[k], d = tkData(), hearts = d.heart[k] || 0;
  const next = TALK_HEARTS.find(h => h.d > hearts);
  $('tkName').textContent = n.em + ' ' + n.n;
  if (!S.nq[k]) S.nq[k] = { s: 0, g: 0 };
  const st = S.nq[k];
  let h = `<div class="say">${tkLine}</div><p style="font-size:12px;text-align:center;margin:4px 0">❤️ 호감도 ${hearts}일${next ? ' · ' + next.d + '일째 선물 ' + xRw(next.r) : ' · 단짝이에요!'}</p>`;
  if (st.s < 3) {
    const q = n.st[st.s], done = st.g >= q[2];
    h += `<div class="row"><div class="em">📜</div><div class="tx"><b>부탁 ${st.s + 1}/3 · ${q[3]}</b><small>진행 ${Math.min(st.g, q[2])}/${q[2]} · 보상 🪙 ${fmt(q[4] * (1 + S.lv * .02))}${st.s === 2 ? ' + 인챈트 유물' : ''}</small></div><button data-tkq="1" class="${done ? '' : 'dis'}">보상</button></div>`;
  } else h += '<p style="text-align:center">✅ 이 섬의 부탁은 모두 들어줬어요</p>';
  h += '<button class="btn p" data-tkt="1">🎣 낚시 조언 듣기</button><button class="btn" data-tks="1">🛒 상점 열기</button>';
  const body = $('tkBody');
  body.innerHTML = h;
  body.querySelectorAll('[data-tkq]').forEach(b => { b.onclick = () => { const before = st.s; npcClaim(); if (st.s > before) tkLine = '고마워! 정말 큰 도움이 됐어.'; tkRender(); }; });
  body.querySelectorAll('[data-tkt]').forEach(b => { b.onclick = () => { const tips = TALK[k].tip; tkLine = tips[(tips.indexOf(tkLine) + 1) % tips.length]; tkRender(); }; });
  body.querySelectorAll('[data-tks]').forEach(b => { b.onclick = () => openPanel('Shop'); });
}
function tkOpen(k) {
  if (!ready || F.st !== 'idle') return;
  closeAll();
  tkGreet(k === undefined ? curIsl : k);
  tkOv.classList.add('on');
  tkRender();
  sfx(620, .08);
}
XCTX.push(items => {
  if (!xpCan() || !tkNear()) return;
  const n = NPC[curIsl], st = S.nq[curIsl];
  const done = st && st.s < 3 && st.g >= n.st[st.s][2];
  items.unshift(['💬 ' + n.n.split(' ').pop() + (done ? ' ❗' : ''), () => tkOpen(curIsl)]);
});

/* =====================================================================
   🎯 지금 목표: 화면 왼쪽에 다음에 할 일과 방향 화살표를 보여 줘요 (누르면 도와줘요)
   ===================================================================== */
const goalEl = document.createElement('button');
goalEl.id = 'goal';
goalEl.className = 'chip';
$('hud').appendChild(goalEl);
$('hud').appendChild($('gps'));
const goalArrow = new THREE.Group();
{
  const m = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const head = new THREE.Mesh(CON, m), stem = new THREE.Mesh(CYL, m);
  head.scale.set(.45, .65, .45);
  head.rotation.x = Math.PI;
  stem.scale.set(.16, .6, .16);
  stem.position.y = .6;
  goalArrow.add(head, stem);
}
goalArrow.visible = false;
scene.add(goalArrow);
let goal = null;
const pierEnd = () => ({ x: ISL[curIsl].x, z: ISL[curIsl].z + ISL[curIsl].r + 23 });
function goalShop(tab) { shopTab = tab; openPanel('Shop'); }
function goalPick() {
  const fishing = B.on || canFishSpot();
  const walk = (t, d) => ({ t, d, at: fishing ? null : pierEnd(), go: () => { if (!canFishSpot()) xpLookAt(pierEnd()); } });
  const c = S.st.caught;
  if (c < 1) return walk(fishing ? '첫 물고기를 낚아요' : '부두 끝으로 걸어가요', fishing ? '버튼을 누르고 있다 떼면 던져요' : '노란 화살표를 따라가요');
  if (c < 6 && S.rods.length < 2) return walk('물고기 ' + c + '/6마리 낚기', '그림자 앞에 던지면 빨리 물어요');
  if (S.rods.length < 2) {
    const price = RODS[1].p;
    if (S.coins >= price) return { t: '새 낚싯대를 사요!', d: '눌러서 상점 열기', go: () => goalShop('rod') };
    if (S.bag.length >= 5) return { t: '물고기를 팔아요', d: '눌러서 상점 열기', go: () => goalShop('sell') };
    return walk('새 낚싯대 모으기', '🪙 ' + fmt(S.coins) + ' / ' + fmt(price));
  }
  if (S.bag.length >= bagCap() - 3) return { t: '가방이 거의 찼어요', d: '눌러서 팔러 가기', go: () => goalShop('sell') };
  if (!curBait() && S.coins >= BAITS[0].price * 10 && S.lv < 15) return { t: '미끼를 달아요', d: '눌러서 미끼 상점 열기', go: () => goalShop('bait') };
  const n = NPC[curIsl], st = S.nq[curIsl] || { s: 0, g: 0 };
  if (st.s < 3) {
    const q = n.st[st.s], done = st.g >= q[2];
    if (done) return { t: n.n + '에게 보상 받기', d: '화살표 앞에서 💬 대화', at: npcAt(curIsl), go: () => { if (tkNear()) tkOpen(curIsl); else xpLookAt(npcAt(curIsl)); } };
    return walk(q[3], n.n + '의 부탁 ' + Math.min(st.g, q[2]) + '/' + q[2]);
  }
  const g = GD_STEPS.find(s => !s.ok());
  if (g) return { t: g.n, d: '초보 가이드 ' + (gdDone() + 1) + '/' + GD_STEPS.length, go: () => { moreSub = 'gd'; openMore(); } };
  if (!S.cnt.vis[(curIsl + 1) % ISL.length]) return { t: '새 섬에 가 보기', d: ISLN[(curIsl + 1) % ISL.length], go: () => openPanel('Travel') };
  return null;
}
goalEl.onclick = () => { if (goal && goal.go && (F.st === 'idle' || F.st === 'charge')) goal.go(); };
let goalT = 0, goalText = '';
XH.frame.push(dt => {
  goalT -= dt;
  if (goalT <= 0) {
    goalT = .5;
    goal = !DV.on && !GL.on && (!optData().nogoal) ? goalPick() : null;
    const text = goal ? goal.t + '|' + goal.d : '';
    if (text !== goalText) {
      goalText = text;
      goalEl.style.display = goal ? 'block' : 'none';
      goalEl.textContent = goal ? '🎯 ' + goal.t : '';
      if (goal) { const s = document.createElement('small'); s.textContent = goal.d; goalEl.appendChild(s); }
    }
  }
  const at = goal && goal.at, show = !!at && F.st === 'idle' && Math.hypot(P.x - at.x, P.z - at.z) > 2.5;
  goalArrow.visible = show;
  if (show) goalArrow.position.set(at.x, 3.2 + Math.sin(P.t * 4) * .3, at.z);
});
OPT_LIST.push(['nogoal', '🙈', '목표 안내 숨기기', '왼쪽의 지금 목표와 노란 화살표를 꺼요']);

/* =====================================================================
   📛 오늘의 대물 수배: 날마다 가 본 섬 가운데 한 곳에 이름난 대물의 황금 그림자가 나타나요
   - 하루에 한 번만 보상 · 놓치면 잠시 뒤 다시 나타나요
   ===================================================================== */
const { WANTED, DP_SLOTS } = window.FD;
function wtData() { return xs('wt', { day: '', total: 0, got: {} }); }
function wtIsl() {
  const open = WANTED.map((w, i) => i).filter(i => S.cnt.vis[i]);
  return open[xHash(xDay() + 'wanted') % (open.length || 1)] || 0;
}
const wtDone = () => wtData().day === xDay();
const wtFish = i => FISH.find(f => f.name === WANTED[i].fish);
const wtReward = i => ({ c: 2500 + i * 1500, x: 150 + i * 120, it: { chest: 1 } });
let wtT = 8;
function wtSpawn() {
  const at = shSpot();
  if (!at) return null;
  const tier = SH.TIERS[3], o = shSpawn(Object.assign({}, tier, { shy: 0, size: 3.2, nib: [2, 3], wanted: true }), at);
  if (!o) return null;
  // 지정된 어종으로 모양과 결과를 바꿔요
  o.fish = wtFish(wtIsl());
  scene.remove(o.g);
  o.g = fmModel(o.fish, -1, o.m);
  o.g.scale.set(tier.size * 1.25, tier.size * .08, tier.size * 1.25);
  o.m.color.setHex(0xb7791f);
  o.t = 120;
  shOnTop(o.g);
  scene.add(o.g);
  const glint = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(SPH, glint);
    s.scale.set(.03, .5, .03);
    s.position.set(rnd(-.5, .5), 1, rnd(-.25, .25));
    o.g.add(s);
  }
  o.glint = glint;
  return o;
}
const _wtRemove = shRemove;
shRemove = function (o) {
  if (o.glint) o.glint.dispose();
  _wtRemove(o);
};
XH.frame.push(dt => {
  wtT -= dt;
  if (wtT > 0) return;
  wtT = 6;
  if (wtDone() || S.st.caught < 5 || curIsl !== wtIsl() || F.st !== 'idle' || DV.on || GL.on || !(B.on || canFishSpot())) return;
  if (shadows.some(o => o.tier.wanted)) return;
  if (wtSpawn()) {
    toast('📛 수배 대물 "' + WANTED[curIsl].n + '"의 황금 그림자가 나타났어요!', 3200);
    sfx(520, .2);
  }
});
// 그림자 기록이 그림자를 지우기 전에 먼저 확인해요
XH.catch.unshift(() => {
  if (!F.shadow || !F.shadow.tier.wanted || wtDone()) return;
  const d = wtData(), i = wtIsl();
  d.day = xDay();
  d.total++;
  d.got[i] = (d.got[i] || 0) + 1;
  saveNow();
  setTimeout(() => toast('📛 ' + WANTED[i].n + ' 체포! ' + xGive(wtReward(i)), 3600), 1200);
});
MORE.push({
  id: 'want', em: '📛', n: '대물 수배', d: '하루 한 마리 황금 그림자',
  html() {
    const i = wtIsl(), w = WANTED[i], f = wtFish(i), d = wtData();
    let h = `<div class="say"><b>${wtDone() ? '✅ 오늘의 대물을 잡았어요!' : '📛 오늘의 수배: ' + w.n}</b><br>${ISLE[i]} ${ISLN[i]} 앞바다 · ${f.name} (${RAR[f.rar].n})<br>"${w.say}"<br><small>보상: ${xRw(wtReward(i))}${S.st.caught < 5 ? ' · 물고기 5마리를 잡으면 나타나요' : ''}</small></div>`;
    h += `<button class="btn p" data-wt="1">${curIsl === i ? '🎣 부두 끝에서 황금 그림자를 찾아요' : '🚤 ' + ISLN[i] + '(으)로 가기'}</button><h3>수배 기록 · 모두 ${d.total}마리</h3>`;
    WANTED.forEach((x, k) => {
      const n = d.got[k] || 0;
      h += `<div class="row" style="opacity:${n ? 1 : .55}"><div class="em">${n ? wtFish(k).em : '❔'}</div><div class="tx"><b>${x.n}</b><small>${ISLN[k]} · ${n ? n + '번 잡음' : '아직 못 잡았어요'}</small></div></div>`;
    });
    return h;
  },
  bind(q) { q('[data-wt]').forEach(b => { b.onclick = () => { if (curIsl !== wtIsl()) openPanel('Travel'); else closeAll(); }; }); }
});

/* =====================================================================
   🏆 대어 전시대: 무스우드 섬 모닥불 옆에 자랑스러운 물고기를 세워 둬요
   - 전시한 물고기의 등급만큼 행운이 조금 올라요
   ===================================================================== */
function dpData() { return xs('dp', { slot: {} }); }
const dpCount = () => Object.keys(S.dex).length;
const dpFish = i => { const id = dpData().slot[i]; return id >= 0 && S.dex[id] ? FISH[id] : null; };
function dpLuck() { return DP_SLOTS.reduce((a, s, i) => a + (dpFish(i) ? .02 + dpFish(i).rar * .02 : 0), 0); }
const dpStands = DP_SLOTS.map((s, i) => {
  const g = new THREE.Group();
  g.position.set(ISL[0].x - 9 + i * 3.4, .4, ISL[0].z + 8.5);
  scene.add(g);
  mesh(CYL, mat('#94a3b8'), 1.1, .5, 1.1, 0, .25, 0, g);
  mesh(CYL, mat('#fbbf24'), .12, 1, .12, 0, 1, 0, g);
  return { g, model: null, id: -1 };
});
function dpSync() {
  dpStands.forEach((st, i) => {
    const f = dpFish(i), id = f ? f.id : -1;
    st.g.visible = dpCount() >= DP_SLOTS[i].need;
    if (id === st.id) return;
    st.id = id;
    if (st.model) st.g.remove(st.model);
    st.model = null;
    if (!f) return;
    st.model = fmModel(f, -1);
    st.model.scale.setScalar(2);
    st.model.position.y = 2;
    st.g.add(st.model);
  });
}
XH.tick.push(dpSync);
XH.frame.push(() => {
  if (curIsl !== 0) return;
  dpStands.forEach((st, i) => { if (st.model) { st.model.rotation.y = P.t * .5 + i; fmAnim(st.model, P.t + i, .5); } });
});
const _dpStats = stats;
stats = function () {
  const s = _dpStats();
  s.L += dpLuck();
  return s;
};
let dpPick = -1;
function dpSet(i, id) {
  const slot = dpData().slot;
  if (dpCount() < DP_SLOTS[i].need || !S.dex[id]) return false;
  for (const k in slot) if (slot[k] === id) delete slot[k];
  slot[i] = id;
  dpPick = -1;
  dpSync();
  saveNow();
  sfx(1100, .12);
  return true;
}
MORE.push({
  id: 'dp', em: '🗿', n: '대어 전시대', d: '마을에 세우고 행운 얻기',
  html() {
    let h = `<div class="say">무스우드 섬 모닥불 근처에 고른 물고기 조각상이 서요. 귀한 물고기일수록 행운이 올라요.<br><b>지금 행운 +${Math.round(dpLuck() * 100)}%</b></div>`;
    DP_SLOTS.forEach((s, i) => {
      const f = dpFish(i), open = dpCount() >= s.need;
      h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${f ? f.em : (open ? '➕' : '🔒')}</div><div class="tx"><b>받침대 ${i + 1}${f ? ' · ' + f.name : ''}</b><small>${open ? (f ? RAR[f.rar].n + ' · 최대 ' + fmtKg(S.dex[f.id].best) : '비어 있어요') : '도감 ' + s.need + '종이면 열려요 (' + dpCount() + '종)'}</small></div><button data-dpp="${i}" class="${open ? '' : 'dis'}">${dpPick === i ? '고르는 중' : '고르기'}</button></div>`;
    });
    if (dpPick >= 0) {
      const list = FISH.filter(f => S.dex[f.id]).sort((a, b) => b.rar - a.rar || S.dex[b.id].best - S.dex[a.id].best).slice(0, 24);
      h += '<h3>전시할 물고기</h3><div class="pgrid">' + list.map(f => `<div class="pc" data-dpf="${f.id}"><div class="e">${f.em}</div><b style="color:${RAR[f.rar].c}">${f.name}</b></div>`).join('') + '</div>';
    }
    return h;
  },
  bind(q) {
    q('[data-dpp]').forEach(b => { b.onclick = () => { const i = +b.dataset.dpp; if (dpCount() >= DP_SLOTS[i].need) dpPick = i; moreRender(); }; });
    q('[data-dpf]').forEach(b => { b.onclick = () => { dpSet(dpPick, +b.dataset.dpf); moreRender(); }; });
  }
});

/* =====================================================================
   🗂️ 더보기 분류: 많은 메뉴를 갈래별로 나눠서 보여 줘요
   ===================================================================== */
const MORE_CATS = [
  ['today', '📅 오늘', ['today', 'want', 'gl', 'bt', 'od', 'wk', 'qz', 'cal', 'deal', 'event', 'fs', 'fc', 'mk', 'pig', 'mm', 'tn', 'ss']],
  ['grow', '🌱 성장', ['adv', 'gd', 'sk', 'sh', 'tal', 'ms', 'ck', 'bl', 'am', 'pt', 'vl', 'aq', 'ws', 'rs', 'bd', 'dk']],
  ['sea', '⛵ 모험', ['nv', 'lg', 'sb', 'rc', 'ex', 'tm', 'xb', 'ph', 'ps', 'im']],
  ['book', '📖 도감·기록', ['fv', 'dp', 'dx', 'md', 'set', 'bg', 'wiki', 'gs', 'ach', 'ttl', 'hl', 'tr', 'jn', 'db', 'gr', 'ch', 'nt', 'ld']],
  ['etc', '⚙️ 설정', ['opt', 'stk', 'help']]
];
let moreCat = '';
const moreCatOf = id => (MORE_CATS.find(c => c[2].includes(id)) || MORE_CATS[4])[0];
function moreFilter() {
  const body = $('moreBody');
  const cards = [...body.querySelectorAll('.pc[data-ms]')];
  if (moreSub || !cards.length) return;
  const dots = optOn('dots');
  const ready2 = dots ? MORE.filter(m => m.badge && safeBadge(m)).map(m => m.id) : [];
  if (!moreCat || (moreCat === 'ready' && !ready2.length)) moreCat = ready2.length ? 'ready' : 'today';
  cards.forEach(c => {
    const id = c.dataset.ms;
    c.style.display = (moreCat === 'ready' ? ready2.includes(id) : moreCatOf(id) === moreCat) ? '' : 'none';
  });
  const tabs = document.createElement('div');
  tabs.className = 'mtabs';
  const list = (ready2.length ? [['ready', '🔴 받을 것 ' + ready2.length]] : []).concat(MORE_CATS);
  list.forEach(c => {
    const b = document.createElement('button');
    const n = c[0] === 'ready' ? 0 : ready2.filter(id => moreCatOf(id) === c[0]).length;
    b.textContent = c[1] + (n ? ' •' : '');
    b.dataset.mc = c[0];
    b.className = moreCat === c[0] ? 'on' : '';
    b.onclick = () => { moreCat = c[0]; moreRender(); $('moreBody').parentNode.scrollTop = 0; };
    tabs.appendChild(b);
  });
  body.insertBefore(tabs, body.firstChild);
}
const _mcRender = moreRender;
moreRender = function () {
  _mcRender();
  if ($('ovMore').classList.contains('on')) moreFilter();
};

window.__fisch3 = {
  wtSpawn, wtIsl, wtData, dpSet, dpStands, dpLuck, shadows, shSpawn, shClaim, shData, schoolStart, fmModel, fmShape, fvShow, skUse, skData, skUpgrade, skToggle, tkOpen, tkNear, goalPick, npcAt, leap: () => leap, cardPending: () => !!leapWait, occluders
};

window.__fisch2 = {
  nvStart, nvStep, nvFire, nvEnd, nvLeave, nvPick, nvSpawn, nvHurt, nvRepair, nvBoost, nvCycleAmmo, nvBuyMod, nvCrew, nvBuyAmmo, nvData, nvStats, nvWanted, nvWantedClaim, nvSink, nvBossSkill, NVD,
  nv: () => nvb, lgData, lgStartHunt, lgPing, lgAddClue, lgStep, lgShock, lgPress, lgFinish, lgBuyGear, lgBuyTip, lgRumor, lgIn, lgFx, LGD, hunt: () => lgHunt, fight: () => lgFight,
  S: () => S, B, P, F, cam, stats, mergeSave, load: sv => { S = mergeSave(sv); setUi(); }
};

requestAnimationFrame(loop);
window.__fisch={RB_ITEMS,rbBuyKey,rbHtml,step:dt=>update(dt),S:()=>S,F,P,B,DV,GL,SP,W,POT,FISH,pickFish,hook,doCast,catchFish,stats,rollCatch,renderShop,setTab:t=>{shopTab=t},openPanel,toggleBoat,toggleDive,toggleSpear,launchGlide,placeCage,collectCage,useTotem,BOSS,startEvent,npcClaim,S2:()=>S,cam,setClock:c=>{clock=c},shoot,endDive,diveChest,openItem,checkTitles,sSet:o=>{S=Object.assign(S,o)}};
{const _ib=catchFish;catchFish=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(1500, S.lv * 600); SBXAD.mount({ game: 'fisch', ib:{gain:m=>{const r=Math.round(adR()*m);S.coins+=r;S.st.earned+=r;saveNow();return '🪙 +'+fmt(r)},lose:m=>{const r=Math.min(S.coins,Math.round(adR()*m));S.coins-=r;saveNow();return r?'🪙 -'+fmt(r):''}}, text: () => '🪙 ' + fmt(adR()) + ' 코인', give: () => { const r = adR(); S.coins += r; S.st.earned += r; saveNow(); toast('🪙 +' + fmt(r)); return '🪙 ' + fmt(r) + ' 코인!'; } }); }
})();
