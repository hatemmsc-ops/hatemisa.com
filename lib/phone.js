// Interactive phone: drag to spin, buttons change the screen. Loaded only when the visitor reaches it.
import * as THREE from './three.module.js';
import {RoomEnvironment} from './RoomEnvironment.js';
const W=7.19,H=15,T=.875,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mat=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const alu=mat(0x303136,.75,.38),glass=mat(0x3c3d42,.25,.5),black=mat(0x050506,.1,.18),lens=mat(0x10131f,.4,.08),ring=mat(0x55565c,.9,.25),flash=mat(0xe8dfc8,0,.4);
function shape(w,h,r){r=Math.min(r,w/2,h/2);const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s}
// slab from z0 to z1 with softened edges
function slab(w,h,r,z0,z1,m,x=0,y=0,b=0){const g=new THREE.ExtrudeGeometry(shape(w-2*b,h-2*b,r-b),{depth:z1-z0-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:20});const o=new THREE.Mesh(g,m);o.position.set(x,y,z0+b);return o}
function face(w,h,r,z,m){const g=new THREE.ShapeGeometry(shape(w,h,r),20),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const o=new THREE.Mesh(g,m);o.position.z=z;return o}
export function start(box,first){
  const canvas=document.createElement('canvas'),re=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  re.setPixelRatio(Math.min(devicePixelRatio,2));re.toneMapping=THREE.NoToneMapping;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,1,200),pm=new THREE.PMREMGenerator(re);
  scene.environment=pm.fromScene(new RoomEnvironment(re),.04).texture;cam.position.z=46;
  const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(-8,10,14);scene.add(key);
  const back=new THREE.DirectionalLight(0xffffff,1.2);back.position.set(8,8,-14);scene.add(back);
  const p=new THREE.Group();scene.add(p);
  p.add(slab(W,H,1.15,-T/2,T/2,alu,0,0,.2));
  for(const [y,l,x] of [[4.6,.9,-1],[3,1.4,-1],[1.3,1.4,-1],[2.6,2.2,1],[-3.2,1.6,1]])p.add(slab(.16,l,.08,-.18,.18,alu,x*(W/2+.03),y,.03));
  p.add(slab(W-.14,H-.14,1.08,T/2-.02,T/2+.01,black));
  const sm=new THREE.MeshBasicMaterial({color:0xffffff});p.add(face(W-.42,H-.42,.95,T/2+.02,sm));
  const isl=face(1.55,.56,.28,T/2+.03,new THREE.MeshBasicMaterial({color:0x050506}));isl.position.y=H/2-.68;p.add(isl);
  const B=-T/2;p.add(slab(W-.9,8.6,.6,B-.015,B+.02,glass,0,-2.6),slab(W-.3,4.3,1.05,B-.3,B+.05,alu,0,H/2-2.3,.1));
  for(const [x,y] of [[1.95,H/2-1.3],[1.95,H/2-3.3],[.05,H/2-2.3]])p.add(slab(1.78,1.78,.89,B-.55,B-.25,ring,x,y,.05),slab(1.5,1.5,.75,B-.58,B-.5,black,x,y),slab(.78,.78,.39,B-.6,B-.5,lens,x,y));
  p.add(slab(.6,.6,.3,B-.33,B-.25,flash,-2.45,H/2-1.5),slab(.55,.55,.27,B-.33,B-.25,black,-2.45,H/2-3.1));
  const tl=new THREE.TextureLoader(),tex={};
  const get=n=>tex[n]??=new Promise(ok=>tl.load(`lib/screens/${n}.webp`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=re.capabilities.getMaxAnisotropy();ok(t)}));
  tl.load('lib/screens/mark.png',t=>{t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.3),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.rotation.y=Math.PI;m.position.set(0,-1.6,B-.03);p.add(m);dirty=true});
  let yaw=-.45,pit=.12,ty=yaw,tp=pit,vel=0,down=null,used=false,vis=true,dirty=true,t0=performance.now();
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;re.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w/h>1?40:44;cam.updateProjectionMatrix();dirty=true};
  new ResizeObserver(size).observe(box);new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)loop()}).observe(box);
  let raf=0;function loop(){cancelAnimationFrame(raf);if(!vis)return;raf=requestAnimationFrame(loop);
    if(!down&&Math.abs(vel)>.0004){ty+=vel;vel*=.88}
    const idle=!used&&!still?Math.sin((performance.now()-t0)/1400)*.28:0,gy=ty+idle;
    if(Math.abs(gy-yaw)+Math.abs(tp-pit)>.0004||dirty){yaw+=(gy-yaw)*(still?1:.16);pit+=(tp-pit)*(still?1:.16);p.rotation.set(pit,yaw,0);re.render(scene,cam);dirty=false}}
  box.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];used=true;vel=0;box.setPointerCapture(e.pointerId);box.classList.add('used')});
  box.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=[e.clientX,e.clientY];ty+=vel=dx*.011;tp=Math.max(-.6,Math.min(.6,tp+dy*.006))});
  for(const n of ['pointerup','pointercancel'])box.addEventListener(n,()=>down=null);
  box.addEventListener('keydown',e=>{const k={ArrowLeft:-.35,ArrowRight:.35}[e.key];if(k){ty+=k;used=true;box.classList.add('used');e.preventDefault()}});
  const turn=a=>{used=true;vel=0;ty=Math.round((ty-a)/(2*Math.PI))*2*Math.PI+a;tp=.08};
  const api={async screen(n,face=true){sm.map=await get(n);sm.needsUpdate=true;dirty=true;if(face)turn(-.3)},back:()=>turn(Math.PI-.35),get angle(){return p.rotation.y}};
  size();return api.screen(first,false).then(()=>{box.append(canvas);re.render(scene,cam);loop();return api})
}
