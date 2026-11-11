import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { makeDie } from './dice.js';
import { numeralInk, diceIconColor } from './dice-material.js';
import { mountTables } from './tables.js';
import { randomOrientation, createPhysicsWorld, createRollingShape, rollingSpawn, rollingDiceScale, rollingDiceRadius, setViewportBounds, physicsTimeStep, maxPhysicsSubSteps, sleepSpeedLimit, sleepTimeLimit, throwSpeedMultiplier } from './physics.js';
const $ = id => document.getElementById(id);
const styles = [
 {sides:4,color:diceIconColor,ink:numeralInk,count:0},
 {sides:6,color:diceIconColor,ink:numeralInk,count:1},
 {sides:8,color:diceIconColor,ink:numeralInk,count:0},
 {sides:10,color:diceIconColor,ink:numeralInk,count:0},
 {sides:12,color:diceIconColor,ink:numeralInk,count:0},
 {sides:20,color:diceIconColor,ink:numeralInk,count:0},
];
let phase='idle',dice=[],sound=false,audio,drag=null,cupAtHome=true;
let loadedPlan=Object.freeze([]),loadedContext=Object.freeze({title:'Custom dice roll'});
let width=innerWidth/60,depth=innerHeight/60;
const gatherDuration=1.4;
const busy=()=>phase==='rolling'||phase==='arranging';
const totalCount=()=>styles.reduce((n,s)=>n+s.count,0);
const emit=(name,detail)=>window.dispatchEvent(new CustomEvent(`dice:${name}`,{detail}));
function renderPicker(){
 $('choices').innerHTML=styles.map((s,i)=>`<div class="choice"><span class="die-icon" style="--color:${s.color};--ink:${s.ink}" title="D${s.sides}">D${s.sides}</span><div class="stepper"><button data-i="${i}" data-d="-1" aria-label="Remove D${s.sides}" ${!s.count||busy()?'disabled':''}>−</button><span>${s.count}</span><button data-i="${i}" data-d="1" aria-label="Add D${s.sides}" ${totalCount()>=12||busy()?'disabled':''}>+</button></div></div>`).join('');
 $('count').textContent=`${totalCount()} ${totalCount()===1?'die':'dice'} selected`;
 $('load').disabled=!totalCount()||busy();$('clear').disabled=busy();
}
function announceState(){renderPicker();emit('state',{phase,busy:busy()});}
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-width/2,width/2,depth/2,-depth/2,.1,100);camera.position.set(0,30,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;$('scene').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xfff8e8,0x7b8270,2));const light=new THREE.DirectionalLight(0xfff7e8,2.8);light.position.set(-6,18,-5);light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.camera.left=-30;light.shadow.camera.right=30;light.shadow.camera.top=30;light.shadow.camera.bottom=-30;light.shadow.normalBias=.015;scene.add(light);
const shadowFloor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.14}));shadowFloor.rotation.x=-Math.PI/2;shadowFloor.receiveShadow=true;scene.add(shadowFloor);
const {world,physicsMaterial,wallMaterial,setBounce}=createPhysicsWorld();
const bounceStorageKey='good-fortune.bounce';
function updateBounce(value,save=false){
 const bounce=setBounce(value);
 $('bounce').value=String(bounce);
 $('bounce-value').textContent=`${Math.round(bounce*100)}%`;
 $('bounce').setAttribute('aria-valuetext',`${Math.round(bounce*100)} percent bounce`);
 if(save)try{localStorage.setItem(bounceStorageKey,String(bounce));}catch{}
}
let savedBounce=.8;
try{const saved=localStorage.getItem(bounceStorageKey);if(saved!==null&&Number.isFinite(Number(saved)))savedBounce=Number(saved);}catch{}
updateBounce(savedBounce);
$('bounce').addEventListener('input',e=>updateBounce(Number(e.target.value),true));
let boundaries=[];
function bounds(){boundaries=setViewportBounds(world,wallMaterial,width,depth,boundaries);}
// An open, tapered leather cup with a real interior and raised stitching.
const cup = new THREE.Group();
const profile=[new THREE.Vector2(0,0),new THREE.Vector2(.73,0),new THREE.Vector2(.81,.1),new THREE.Vector2(1.02,1.95),new THREE.Vector2(.91,1.95),new THREE.Vector2(.70,.17),new THREE.Vector2(0,.17)];
const leather=new THREE.MeshStandardMaterial({color:0x966347,roughness:.83,side:THREE.DoubleSide});
const shell=new THREE.Mesh(new THREE.LatheGeometry(profile,64),leather);shell.castShadow=true;shell.receiveShadow=true;cup.add(shell);
for(const y of [.17,1.83,1.96]){const radius=.8+y*.11;const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.025,8,64),new THREE.MeshStandardMaterial({color:0xc4976c,roughness:.8}));ring.rotation.x=Math.PI/2;ring.position.y=y;cup.add(ring);}
for(let i=0;i<52;i++){const a=i/52*Math.PI*2;const stitch=new THREE.Mesh(new THREE.BoxGeometry(.02,.065,.012),new THREE.MeshStandardMaterial({color:0xe4bc8c}));stitch.position.set(Math.sin(a)*.99,1.73,Math.cos(a)*.99);stitch.rotation.y=a;cup.add(stitch);}
cup.visible=false;scene.add(cup);
function screenPoint(x,y){return new THREE.Vector3((x/innerWidth-.5)*width,0,(y/innerHeight-.5)*depth);}
function findAnchor(){return [...document.querySelectorAll('[data-cup-for]')].find(el=>el.dataset.cupFor===loadedContext.tableId);}
function clampCup(){const margin=1.1*cup.scale.x;cup.position.x=THREE.MathUtils.clamp(cup.position.x,-width/2+margin,width/2-margin);cup.position.z=THREE.MathUtils.clamp(cup.position.z,-depth/2+margin,depth/2-margin);}
function refreshPlacement(){
 const clearance=$('dice-picker').hidden?0:innerHeight-$('dice-picker').getBoundingClientRect().top+12;
 $('workspace').style.setProperty('--picker-clearance',`${clearance}px`);
 if(phase==='ready'&&cupAtHome){
  let rect;
  if(loadedContext.tableId){const anchor=findAnchor();if(anchor)rect=anchor.getBoundingClientRect();}
  else {
   const left=$('workspace').getBoundingClientRect().left;
   const pickerTop=$('dice-picker').hidden?innerHeight:$('dice-picker').getBoundingClientRect().top;
   const size=Math.min(132,(innerWidth-left)-20);
   rect={left:left+(innerWidth-left-size)/2,top:Math.max(170,Math.min(innerHeight*.48,pickerTop-90))-size/2,width:size,height:size};
  }
  if(!rect){cup.visible=false;dice.forEach(d=>d.mesh.visible=false);return;}
  const visible=rect.bottom===undefined||rect.bottom>0&&rect.top<innerHeight;
  cup.visible=visible;const scale=Math.max(.2,Math.min(.9,(rect.width-8)/132,(rect.height-8)/132));cup.scale.setScalar(scale);
  cup.position.copy(screenPoint(rect.left+rect.width/2,rect.top+rect.height/2));cup.position.y=.05;
  dice.forEach((d,i)=>{const a=i*2.4,r=.18*Math.sqrt(i);d.mesh.visible=visible;d.mesh.scale.setScalar(.55*scale);d.mesh.position.set(cup.position.x+Math.cos(a)*r*scale,.05+(.4+i*.075)*scale,cup.position.z+Math.sin(a)*r*scale);});
 }else if(phase==='settled')updateGatherTargets(true);
}
function disposeDice(){
 for(const d of dice){scene.remove(d.mesh);if(d.body)world.removeBody(d.body);d.mesh.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});}
 dice=[];
}
function clearRoll(){if(busy())return false;disposeDice();cup.visible=false;phase='idle';loadedPlan=Object.freeze([]);announceState();emit('cleared',{});return true;}
function loadDice(plan,context){
 if(busy()||!plan.length||plan.length>12)return false;
 disposeDice();phase='ready';cup.rotation.set(0,0,0);cupAtHome=true;
 loadedPlan=Object.freeze(plan.map(item=>Object.freeze({...item,rows:item.rows?Object.freeze(item.rows.map(row=>Object.freeze({...row}))):undefined})));
 loadedContext=Object.freeze({...context});
 dice=loadedPlan.map((assignment,i)=>{const d=makeDie(styles.find(s=>s.sides===assignment.sides));d.assignment=assignment;d.mesh.rotation.set(i*.3,i*.6,i*.8);if(assignment.sides===4)d.mesh.quaternion.copy(randomOrientation());scene.add(d.mesh);return d;});
 emit('loaded',{plan:loadedPlan,context:loadedContext});announceState();refreshPlacement();return true;
}
function loadCustom(){
 const plan=[];
 for(const s of styles)for(let i=0;i<s.count;i++)plan.push(Object.freeze({id:`custom-${plan.length}`,label:`D${s.sides}`,sides:s.sides}));
 if(plan.length)loadDice(plan,{title:'Your dice roll'});else clearRoll();
}
function reload(){
 if(!loadedPlan.length||busy())return;
 loadDice(loadedPlan,loadedContext);
}
function tickSound(speed){if(!sound||!audio||speed<1)return;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=160+Math.random()*220;g.gain.setValueAtTime(Math.min(.04,speed*.003),audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.07);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.08);}
function throwDice(vx=6,vz=-5){
 if(phase!=='ready'||!dice.length)return;
 phase='rolling';cup.visible=false;
 // IDs and lookup rows were fixed at load time, before any physical outcomes exist.
 emit('started',{plan:loadedPlan,context:loadedContext});
 dice.forEach((d,i)=>{
  d.mesh.visible=true;d.mesh.scale.setScalar(rollingDiceScale);
  const spawn=rollingSpawn(i,dice.length,width,depth,cup.position);
  const b=new CANNON.Body({mass:1,sleepSpeedLimit,sleepTimeLimit,shape:createRollingShape(d.model.shape),material:physicsMaterial,position:spawn});
  b.quaternion.copy(randomOrientation());
  b.velocity.set(THREE.MathUtils.clamp(vx,-20,20)*throwSpeedMultiplier+(Math.random()-.5)*3,2+Math.random()*2,THREE.MathUtils.clamp(vz,-20,20)*throwSpeedMultiplier+(Math.random()-.5)*3);
  b.angularVelocity.set((Math.random()-.5)*22,(Math.random()-.5)*22,(Math.random()-.5)*22);
  b.addEventListener('collide',e=>tickSound(Math.abs(e.contact.getImpactVelocityAlongNormal())));world.addBody(b);d.body=b;
 });
 announceState();
}
function settleDie(d){
 const q=new THREE.Quaternion().copy(d.body.quaternion);let best=-Infinity,index=0;
 d.model.faces.forEach((f,i)=>{const up=f.normal.clone().applyQuaternion(q).y;if(up>best){best=up;index=i;}});
 d.value=index+1;d.start=new THREE.Vector3().copy(d.body.position);d.startQ=q;d.mesh.quaternion.copy(q);d.gatherTime=0;
 world.removeBody(d.body);d.body=null;
}
function updateGatherTargets(snap=false){
 const slots=new Map([...document.querySelectorAll('[data-die-slot]')].map(el=>[el.dataset.dieSlot,el]));
 for(const d of dice){
  const slot=slots.get(d.assignment.id);if(!slot){d.mesh.visible=false;continue;}
  d.mesh.visible=true;
  const rect=slot.getBoundingClientRect();
  d.target=screenPoint(rect.left+rect.width/2,rect.top+rect.height/2);d.targetScale=Math.min(.8,Math.min(rect.width,rect.height)/100);d.target.y=.8*d.targetScale;
  if(snap){d.mesh.position.copy(d.target);d.mesh.scale.setScalar(d.targetScale);d.mesh.visible=rect.bottom>0&&rect.bottom<=($('dice-picker').hidden?innerHeight:$('dice-picker').getBoundingClientRect().top-8);}
 }
}
function beginGather(){
 phase='arranging';
 emit('resolved',{dice:dice.map(d=>({assignmentId:d.assignment.id,sides:d.style.sides,value:d.value}))});
 updateGatherTargets();announceState();
}
$('choices').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=styles[+b.dataset.i];s.count=Math.max(0,Math.min(12,s.count+ +b.dataset.d));renderPicker();emit('selection',{});};
$('load').onclick=loadCustom;
$('clear').onclick=()=>{styles.forEach(s=>s.count=0);clearRoll();};
$('sound').onclick=()=>{sound=!sound;if(sound){audio??=new AudioContext();audio.resume();}$('sound').textContent=sound?'Sound on ♪':'Sound off ↗';$('sound').setAttribute('aria-pressed',String(sound));};
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
window.addEventListener('pointerdown',e=>{
 if(phase!=='ready'||!cup.visible||e.target.closest('button,a,input,textarea,select,dialog,[contenteditable]'))return;
 pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);scene.updateMatrixWorld(true);ray.setFromCamera(pointer,camera);if(!ray.intersectObject(cup,true).length)return;
 cupAtHome=false;e.preventDefault();const p=screenPoint(e.clientX,e.clientY);drag={offset:cup.position.clone().sub(p),time:performance.now(),vx:0,vz:0};document.documentElement.setPointerCapture(e.pointerId);document.body.classList.add('holding');
},{passive:false});
window.addEventListener('pointermove',e=>{
 if(!drag)return;const p=screenPoint(e.clientX,e.clientY),old=cup.position.clone(),now=performance.now(),dt=Math.max(.016,(now-drag.time)/1000);
 cup.position.x=p.x+drag.offset.x;cup.position.z=p.z+drag.offset.z;clampCup();drag.vx=.3*drag.vx+.7*(cup.position.x-old.x)/dt;drag.vz=.3*drag.vz+.7*(cup.position.z-old.z)/dt;
 cup.rotation.z=THREE.MathUtils.clamp(-drag.vx*.012,-.25,.25);cup.rotation.x=THREE.MathUtils.clamp(drag.vz*.012,-.25,.25);dice.forEach(d=>d.mesh.position.add(cup.position.clone().sub(old)));drag.time=now;
});
window.addEventListener('pointerup',()=>{if(!drag)return;const {vx,vz,time}=drag;drag=null;document.body.classList.remove('holding');const fresh=performance.now()-time<180;throwDice(fresh?vx:3,fresh?vz:-4);});
window.addEventListener('pointercancel',()=>{drag=null;document.body.classList.remove('holding');cup.rotation.set(0,0,0);});
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!['BUTTON','INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();if(phase==='ready')throwDice();else if(phase==='settled')reload();}});
function resize(){
 width=innerWidth/60;depth=innerHeight/60;camera.left=-width/2;camera.right=width/2;camera.top=depth/2;camera.bottom=-depth/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);bounds();
 if(phase==='rolling')for(const d of dice){if(!d.body)continue;d.body.position.x=THREE.MathUtils.clamp(d.body.position.x,-width/2+rollingDiceRadius,width/2-rollingDiceRadius);d.body.position.z=THREE.MathUtils.clamp(d.body.position.z,-depth/2+rollingDiceRadius,depth/2-rollingDiceRadius);d.body.wakeUp();}
 refreshPlacement();
}
window.addEventListener('resize',resize);window.addEventListener('scroll',refreshPlacement,{passive:true});
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;
 if(phase==='rolling'){
  world.step(physicsTimeStep,dt,maxPhysicsSubSteps);
  for(const d of dice)if(d.body){d.mesh.position.copy(d.body.position);d.mesh.quaternion.copy(d.body.quaternion);if(d.body.sleepState===CANNON.Body.SLEEPING)settleDie(d);}
  if(dice.every(d=>!d.body))beginGather();
 }else if(phase==='arranging'){
  updateGatherTargets();
  for(const d of dice){d.gatherTime+=dt;const t=Math.min(d.gatherTime/gatherDuration,1),ease=t*t*(3-2*t);if(d.target){d.mesh.position.lerpVectors(d.start,d.target,ease);d.mesh.scale.setScalar(THREE.MathUtils.lerp(rollingDiceScale,d.targetScale,ease));}d.mesh.quaternion.copy(d.startQ);}
  if(dice.every(d=>d.gatherTime>=gatherDuration)){phase='settled';announceState();refreshPlacement();emit('complete',{});}
 }else if(phase==='ready'&&cupAtHome)refreshPlacement();
 renderer.render(scene,camera);
}
resize();renderPicker();
mountTables({loadDice,clearRoll,enterCustom:loadCustom,reload,refreshPlacement});
document.fonts.ready.then(refreshPlacement);requestAnimationFrame(animate);
