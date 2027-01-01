import * as THREE from 'three';
import './style.css';

type Enemy = { group: THREE.Group; hp: number; alive: boolean; hitFlash: number };
const root = document.querySelector<HTMLDivElement>('#game')!;
const hpBar = document.querySelector<HTMLElement>('#hp-bar')!;
const hpText = document.querySelector<HTMLElement>('#hp-text')!;
const xpBar = document.querySelector<HTMLElement>('#xp-bar')!;
const levelText = document.querySelector<HTMLElement>('#level-text')!;
const enemyCount = document.querySelector<HTMLElement>('#enemy-count')!;
const toast = document.querySelector<HTMLElement>('#toast')!;
const overlay = document.querySelector<HTMLElement>('#start-overlay')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb6b1);
scene.fog = new THREE.Fog(0x9bb6b1, 24, 75);
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
camera.position.set(0, 8, 12);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power', alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe7f1e9, 0x59634a, 2.0));
const sun = new THREE.DirectionalLight(0xffe1ad, 2.5);
sun.position.set(-8, 16, 9); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
scene.add(sun);

const mat = (color: number, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
const groundMat = mat(0x71845b);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

function box(parent: THREE.Object3D, w:number,h:number,d:number,color:number,x:number,y:number,z:number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(color));
  m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function tree(x:number,z:number,scale=1) {
  const g = new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12*scale,.18*scale,.8*scale,5),mat(0x765038)); trunk.position.y=.4*scale; trunk.castShadow=true; g.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(.75*scale,1.8*scale,5),mat(0x355d3d)); crown.position.y=1.55*scale; crown.castShadow=true; g.add(crown);
  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(.53*scale,1.35*scale,5),mat(0x52734a)); crown2.position.y=2.05*scale; crown2.castShadow=true; g.add(crown2);
}
for(let i=0;i<34;i++){const x=(Math.random()-.5)*44,z=(Math.random()-.5)*42;if(Math.abs(x)>5||Math.abs(z)>5)tree(x,z,.7+Math.random()*.6);}
for(let i=0;i<7;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.45+Math.random()*.5,0),mat(0x777c70));rock.position.set((Math.random()-.5)*35,.25,(Math.random()-.5)*35);rock.castShadow=true;scene.add(rock);}

// Training-yard gate and simple wooden fortifications.
for(let x=-5;x<=5;x+=1.25){box(scene,.16,1.3,.18,0x755238,x,.65,-8);box(scene,.9,.12,.24,0x9c7044,x,.95,-8);}
box(scene,12,.25,.5,0x68452f,0,1.35,-8);
for(let x of [-6,6]){box(scene,.65,2.7,.65,0x795337,x,1.35,-8);const roof=new THREE.Mesh(new THREE.ConeGeometry(.75,.65,4),mat(0x873c2d));roof.position.set(x,3,-8);roof.rotation.y=Math.PI/4;scene.add(roof);}

const player = new THREE.Group(); scene.add(player);
const body = new THREE.Group(); player.add(body);
const tunic = new THREE.Mesh(new THREE.CylinderGeometry(.38,.48,.95,6),mat(0x315c82)); tunic.position.y=1.05; tunic.castShadow=true; body.add(tunic);
const head = new THREE.Mesh(new THREE.SphereGeometry(.28,7,6),mat(0xe5b98d)); head.position.y=1.72; head.castShadow=true; body.add(head);
const helmet = new THREE.Mesh(new THREE.ConeGeometry(.34,.36,5),mat(0x9d4935)); helmet.position.y=2.02; helmet.castShadow=true; body.add(helmet);
const legs: THREE.Mesh[]=[];
for(const x of [-.19,.19]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.2,.55,.22),mat(0x3c4147));leg.position.set(x,.28,0);leg.castShadow=true;body.add(leg);legs.push(leg);}
const arm = new THREE.Mesh(new THREE.BoxGeometry(.17,.7,.18),mat(0xe5b98d));arm.position.set(.43,1.12,0);arm.rotation.z=-.35;arm.castShadow=true;body.add(arm);
const blade = new THREE.Mesh(new THREE.BoxGeometry(.09,.85,.12),mat(0xd7d8d3,.45));blade.position.set(.53,.92,-.25);blade.rotation.z=-.3;blade.castShadow=true;body.add(blade);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.48,12),new THREE.MeshBasicMaterial({color:0x1a2118,transparent:true,opacity:.28}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;player.add(shadow);

const enemies: Enemy[]=[];
function makeBandit(x:number,z:number):Enemy{
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.34,.42,.85,6),mat(0x874537));torso.position.y=.98;torso.castShadow=true;g.add(torso);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.25,7,6),mat(0xd5a77f));h.position.y=1.58;h.castShadow=true;g.add(h);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.3,.28,5),mat(0x3c3932));cap.position.y=1.84;g.add(cap);
  const sword=new THREE.Mesh(new THREE.BoxGeometry(.08,.65,.1),mat(0xc5c7c2));sword.position.set(.38,.85,-.1);sword.rotation.z=-.4;g.add(sword);
  const hpBase=box(g,.8,.08,.08,0x302c28,0,2.12,0);hpBase.scale.x=1;
  const hpFill=box(g,.76,.055,.085,0xc34e3d,0,2.13,.02);
  (g as any).hpFill=hpFill;
  const e={group:g,hp:35,alive:true,hitFlash:0};enemies.push(e);return e;
}
[[-3,-3],[2,-4],[4,1],[-4,3],[0,-6]].forEach(([x,z])=>makeBandit(x,z));

let hp=100,maxHp=100,xp=0,level=1,started=false,attackCooldown=0,dodgeTime=0,toastTimer=0;
const input={x:0,y:0,keys:new Set<string>()};
const clock=new THREE.Clock();
function say(message:string){toast.textContent=message;toast.classList.add('show');toastTimer=1.8;}
function updateHud(){
 hpBar.style.width=(hp/maxHp*100)+'%';hpText.textContent=`${hp} / ${maxHp}`;
 xpBar.style.width=(xp/100*100)+'%';levelText.textContent=`Lv. ${level}`;
 enemyCount.textContent=`남은 적 ${enemies.filter(e=>e.alive).length}`;
}
function attack(){
 if(!started||attackCooldown>0)return;attackCooldown=.48;
 body.rotation.y=-.85;setTimeout(()=>body.rotation.y=0,170);
 let target:Enemy|undefined,best=2.25;
 for(const e of enemies){if(!e.alive)continue;const d=player.position.distanceTo(e.group.position);if(d<best){best=d;target=e;}}
 if(target){target.hp-=20;target.hitFlash=.15;const fill=(target.group as any).hpFill as THREE.Mesh;fill.scale.x=Math.max(0,target.hp/35);fill.position.x=-(1-Math.max(0,target.hp/35))*.38;
  if(target.hp<=0){target.alive=false;target.group.visible=false;xp+=35;say('도적 격퇴! 경험치 +35');if(xp>=100){xp-=100;level++;maxHp+=10;hp=maxHp;say(`레벨 상승! Lv. ${level}`);} }
  else say('명중!');updateHud();
 }else say('사거리 안에 적이 없습니다');
}
function dodge(){if(!started||dodgeTime>0)return;dodgeTime=.32;}
document.querySelector('#attack')!.addEventListener('pointerdown',e=>{e.preventDefault();attack();});
document.querySelector('#dodge')!.addEventListener('pointerdown',e=>{e.preventDefault();dodge();});
window.addEventListener('keydown',e=>{input.keys.add(e.key.toLowerCase());if(e.code==='Space')attack();if(e.key.toLowerCase()==='shift')dodge();});
window.addEventListener('keyup',e=>input.keys.delete(e.key.toLowerCase()));

const joy=document.querySelector<HTMLElement>('#joystick')!,stick=document.querySelector<HTMLElement>('#stick')!;
let joyPointer:number|null=null;
function setJoy(e:PointerEvent){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=38;if(len>max){dx=dx/len*max;dy=dy/len*max;}input.x=dx/max;input.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}
joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);setJoy(e);});
joy.addEventListener('pointermove',e=>{if(joyPointer===e.pointerId)setJoy(e);});
function endJoy(e:PointerEvent){if(joyPointer===e.pointerId){joyPointer=null;input.x=0;input.y=0;stick.style.transform='translate(0,0)';}}
joy.addEventListener('pointerup',endJoy);joy.addEventListener('pointercancel',endJoy);

document.querySelector('#start')!.addEventListener('click',()=>{started=true;overlay.style.display='none';say('전장에 입장했습니다. 도적을 처치하세요!');});
function resize(){const w=root.clientWidth,h=root.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
window.addEventListener('resize',resize);resize();

let saveTimer=0;
function save(){const data={hp,xp,level,player:{x:player.position.x,z:player.position.z},defeated:enemies.filter(e=>!e.alive).length};try{localStorage.setItem('three-heroes-save',JSON.stringify(data));}catch{}}
function load(){try{const raw=localStorage.getItem('three-heroes-save');if(!raw)return;const d=JSON.parse(raw);if(typeof d.level==='number'){level=d.level;xp=d.xp||0;maxHp=100+(level-1)*10;hp=Math.min(d.hp||maxHp,maxHp);player.position.set(d.player?.x||0,0,d.player?.z||0);let count=d.defeated||0;for(let i=0;i<count&&i<enemies.length;i++){enemies[i].alive=false;enemies[i].group.visible=false;}updateHud();}}catch{}}
load();updateHud();
if('serviceWorker' in navigator && import.meta.env.PROD){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}

function frame(){
 const dt=Math.min(clock.getDelta(),.05);attackCooldown=Math.max(0,attackCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);toastTimer=Math.max(0,toastTimer-dt);if(toastTimer===0)toast.classList.remove('show');
 const kx=(input.keys.has('d')||input.keys.has('arrowright')?1:0)-(input.keys.has('a')||input.keys.has('arrowleft')?1:0);
 const ky=(input.keys.has('s')||input.keys.has('arrowdown')?1:0)-(input.keys.has('w')||input.keys.has('arrowup')?1:0);
 let mx=input.x+kx,my=input.y+ky;const mag=Math.hypot(mx,my);if(mag>1){mx/=mag;my/=mag;}
 const speed=dodgeTime>0?11:5.2;
 player.position.x=THREE.MathUtils.clamp(player.position.x+mx*speed*dt,-18,18);
 player.position.z=THREE.MathUtils.clamp(player.position.z+my*speed*dt,-18,15);
 if(mag>.08){body.rotation.y=Math.atan2(mx,my);legs[0].rotation.x=Math.sin(performance.now()*.012)*.55;legs[1].rotation.x=-legs[0].rotation.x;}
 else{legs[0].rotation.x=THREE.MathUtils.damp(legs[0].rotation.x,0,8,dt);legs[1].rotation.x=THREE.MathUtils.damp(legs[1].rotation.x,0,8,dt);}
 for(const e of enemies){if(!e.alive)continue;const delta=player.position.clone().sub(e.group.position);const dist=delta.length();if(dist>1.05&&dist<16){delta.normalize();e.group.position.addScaledVector(delta,dt*1.65);e.group.rotation.y=Math.atan2(delta.x,delta.z);}else if(dist<=1.05){if(Math.random()<dt*.75){hp=Math.max(0,hp-5);updateHud();if(hp===0){hp=maxHp;player.position.set(0,0,5);say('쓰러졌습니다. 훈련장 입구에서 재정비합니다.');updateHud();}}}}
 const desired=new THREE.Vector3(player.position.x,7.2,player.position.z+9.5);camera.position.lerp(desired,1-Math.exp(-4*dt));camera.lookAt(player.position.x,0.8,player.position.z-1.2);
 saveTimer+=dt;if(saveTimer>5){saveTimer=0;save();}
 renderer.render(scene,camera);
}
renderer.setAnimationLoop(frame);
window.addEventListener('pagehide',save);
