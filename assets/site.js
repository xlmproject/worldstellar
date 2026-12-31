/* ============================================================
   World (WORLD) — Stellar Token site scripts
   Part 1: Three.js rotating Kryptonian crystal globe (real-time)
   Part 2: crypto-themed constellation background (2D canvas)
   ============================================================ */
import * as THREE from 'three';

/* ---------------- Rotating Kryptonian crystal globe ---------------- */
const canvas = document.getElementById('globe');
const stage = canvas.parentElement;
const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 0, 4.6);

const globe = new THREE.Group();
scene.add(globe);

// Crystalline planet: faceted icosahedron with jagged Kryptonian displacement
const geo = new THREE.IcosahedronGeometry(1.32, 2);
{
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const bump = (x,y,z) =>
      0.07*Math.sin(x*3.1+1.7)*Math.cos(y*2.3)
    + 0.05*Math.sin(y*4.3+0.6)*Math.cos(z*3.7)
    + 0.04*Math.sin(z*5.1+2.4)*Math.cos(x*4.9)
    + 0.03*Math.sin((x+y+z)*6.3);
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).normalize();
    const d = bump(v.x,v.y,v.z);
    v.multiplyScalar(1.32*(1+d));
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();
}
const mat = new THREE.MeshPhongMaterial({
  color:0x8fc7ff, emissive:0x0a2a4a,
  specular:0xdff3ff, shininess:70,
  flatShading:true, transparent:true, opacity:0.96
});
const krypton = new THREE.Mesh(geo, mat);
globe.add(krypton);

// Glowing crystal lattice veins across the facets
const veins = new THREE.Mesh(
  geo,
  new THREE.MeshBasicMaterial({ color:0xbfe9ff, wireframe:true, transparent:true, opacity:0.16, blending:THREE.AdditiveBlending, depthWrite:false })
);
veins.scale.setScalar(1.004);
globe.add(veins);

// Kryptonian core halo
function makeGlowTexture(){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128,128,10,128,128,128);
  g.addColorStop(0,'rgba(255,255,255,0.9)');
  g.addColorStop(0.25,'rgba(140,215,255,0.45)');
  g.addColorStop(1,'rgba(80,160,255,0)');
  x.fillStyle = g; x.fillRect(0,0,256,256);
  return new THREE.CanvasTexture(c);
}
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: makeGlowTexture(), color:0x9fdcff, transparent:true, opacity:0.32,
  blending:THREE.AdditiveBlending, depthWrite:false
}));
halo.scale.set(3.8,3.8,1);
globe.add(halo);

// Icy atmosphere rim
const atm = new THREE.Mesh(
  new THREE.SphereGeometry(1.62, 48, 48),
  new THREE.MeshBasicMaterial({ color:0x7fd0ff, transparent:true, opacity:0.12, side:THREE.BackSide })
);
globe.add(atm);

// Orbiting crystal shards
const shards = [];
const shardGroup = new THREE.Group();
globe.add(shardGroup);
for(let i=0;i<16;i++){
  const shard = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.05+Math.random()*0.13, 0),
    mat
  );
  const pivot = new THREE.Group();
  pivot.rotation.x = (Math.random()-0.5)*1.1;
  pivot.rotation.z = (Math.random()-0.5)*0.8;
  shard.position.set(1.8+Math.random()*0.7, 0, 0);
  shard.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
  pivot.add(shard);
  shardGroup.add(pivot);
  shards.push({ pivot, shard, orbit:0.0015+Math.random()*0.0035, spin:0.004+Math.random()*0.01 });
}

// Lights: cool key light + icy rim
scene.add(new THREE.AmbientLight(0x88aaff, 0.5));
const dir = new THREE.DirectionalLight(0xffffff, 1.15);
dir.position.set(3, 2, 2);
scene.add(dir);
const rim = new THREE.PointLight(0x66ccff, 1.0);
rim.position.set(-4, -2, -3);
scene.add(rim);

// Starfield
const starGeo = new THREE.BufferGeometry();
const N = 1200, pos = new Float32Array(N*3);
for(let i=0;i<N;i++){
  const r = 12 + Math.random()*30;
  const t = Math.random()*Math.PI*2, p = Math.acos(2*Math.random()-1);
  pos[i*3]   = r*Math.sin(p)*Math.cos(t);
  pos[i*3+1] = r*Math.sin(p)*Math.sin(t);
  pos[i*3+2] = r*Math.cos(p);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xcfe8ff, size:0.06, transparent:true, opacity:0.85 })));

function resize(){
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

let mx=0, my=0;
stage.addEventListener('pointermove', (e)=>{
  const r = stage.getBoundingClientRect();
  mx = ((e.clientX-r.left)/r.width - 0.5);
  my = ((e.clientY-r.top)/r.height - 0.5);
});

function animate(){
  requestAnimationFrame(animate);
  krypton.rotation.y += 0.0026;          // real-time rotation
  veins.rotation.y = krypton.rotation.y; // lattice turns with the planet
  for(const o of shards){
    o.pivot.rotation.y += o.orbit;
    o.shard.rotation.x += o.spin;
    o.shard.rotation.z += o.spin*0.6;
  }
  globe.rotation.y += (mx*0.4 - globe.rotation.y)*0.05;
  globe.rotation.x += (-my*0.3 - globe.rotation.x)*0.05;
  renderer.render(scene, camera);
}
animate();

/* ---------------- Crypto-themed animated background ---------------- */
(function(){
  const c = document.getElementById('bg');
  const ctx = c.getContext('2d');
  let W, H, dpr;
  const symbols = ['\u20BF','\u039E','\u25C8','\u2726','\u25C6','\u25C7','\u2B21','\u2605','\u229A'];
  let nodes = [], glyphs = [];

  function resize(){
    dpr = Math.min(window.devicePixelRatio, 2);
    W = c.width = innerWidth * dpr;
    H = c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px';
    c.style.height = innerHeight + 'px';
    build();
  }
  function build(){
    const area = (W*H)/(dpr*dpr);
    const nNodes = Math.min(120, Math.floor(area/14000));
    const nGlyph = Math.min(34, Math.floor(area/9000));
    nodes = Array.from({length:nNodes}, ()=>({
      x:Math.random()*W, y:Math.random()*H,
      vx:(Math.random()-.5)*0.25*dpr, vy:(Math.random()-.5)*0.25*dpr,
      r:(1+Math.random()*1.6)*dpr
    }));
    glyphs = Array.from({length:nGlyph}, ()=>({
      x:Math.random()*W, y:Math.random()*H,
      vy:(0.15+Math.random()*0.4)*dpr,
      s:(14+Math.random()*22)*dpr,
      a:0.10+Math.random()*0.22,
      sym:symbols[(Math.random()*symbols.length)|0],
      rot:(Math.random()-.5)*0.01
    }));
  }
  const LINK = 130;
  function frame(){
    ctx.clearRect(0,0,W,H);
    // constellation lines
    ctx.lineWidth = dpr*0.6;
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i];
      for(let j=i+1;j<nodes.length;j++){
        const b=nodes[j];
        const dx=a.x-b.x, dy=a.y-b.y, d=Math.hypot(dx,dy);
        if(d < LINK*dpr){
          ctx.strokeStyle = 'rgba(58,160,255,'+(0.12*(1-d/(LINK*dpr)))+')';
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    // nodes
    for(const n of nodes){
      n.x+=n.vx; n.y+=n.vy;
      if(n.x<0||n.x>W) n.vx*=-1;
      if(n.y<0||n.y>H) n.vy*=-1;
      ctx.fillStyle='rgba(245,196,81,0.55)';
      ctx.beginPath(); ctx.arc(n.x,n.y,n.r,0,7); ctx.fill();
    }
    // floating crypto glyphs
    ctx.textAlign='center'; ctx.textBaseline='middle';
    for(const g of glyphs){
      g.y+=g.vy; g.rot+=0.002;
      if(g.y > H+g.s){ g.y = -g.s; g.x=Math.random()*W; }
      ctx.save();
      ctx.translate(g.x,g.y); ctx.rotate(g.rot);
      ctx.font = g.s+'px serif';
      ctx.fillStyle = 'rgba(120,200,255,'+g.a+')';
      ctx.fillText(g.sym,0,0);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', resize);
  resize(); frame();
})();
