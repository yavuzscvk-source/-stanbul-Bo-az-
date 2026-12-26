import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import './style.css';

// Core scene
const mobileQuality = matchMedia('(max-width: 700px)').matches;
const canvas = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ca9b0);
scene.fog = new THREE.FogExp2(0x8ca9b0, 0.00022);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 15000);
camera.position.set(0, 17, 40);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width: 700px)').matches ? 1.2 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !mobileQuality;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
scene.add(new THREE.HemisphereLight(0xcce5e6, 0x293d45, 1.65));
const sun = new THREE.DirectionalLight(0xffd4a0, 3);
sun.position.set(-180, 260, -80);
sun.castShadow = true;
sun.castShadow = !mobileQuality;
sun.shadow.mapSize.set(mobileQuality ? 512 : 1024, mobileQuality ? 512 : 1024);
sun.shadow.camera.left = -300; sun.shadow.camera.right = 300;
sun.shadow.camera.top = 300; sun.shadow.camera.bottom = -300;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x8eb9d0, 0.8);
fill.position.set(160, 90, 100); 
scene.add(fill);
// Procedural Bosphorus sunset sky: layered horizon haze, soft cloud bands and a warm sun bloom.
const skyMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uTime: { value: 0 } },
  vertexShader: `varying vec3 vDirection; void main(){ vec4 world=modelMatrix*vec4(position,1.0); vDirection=world.xyz-cameraPosition; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vDirection; uniform float uTime;
    void main(){
      vec3 d=normalize(vDirection);
      float h=clamp(d.y,0.0,1.0);
      vec3 horizon=vec3(0.72,0.61,0.46);
      vec3 zenith=vec3(0.12,0.27,0.37);
      vec3 sky=mix(horizon,zenith,smoothstep(0.02,0.72,h));
      float band=sin(d.x*34.0+sin(d.z*13.0+uTime*.012)*2.4)*sin(d.z*25.0-d.x*5.0);
      float clouds=smoothstep(.48,.78,band)*smoothstep(.03,.34,d.y)*.22;
      sky=mix(sky,vec3(.83,.79,.70),clouds);
      vec3 sunDir=normalize(vec3(-.55,.34,-.76));
      float glow=pow(max(dot(d,sunDir),0.0),22.0)*.34+pow(max(dot(d,sunDir),0.0),240.0)*1.4;
      sky+=vec3(1.0,.66,.36)*glow;
      float haze=exp(-abs(d.y)*12.0);
      sky=mix(sky,vec3(.75,.66,.54),haze*.12);
      gl_FragColor=vec4(sky,1.0);
    }`
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(12000, 40, 24), skyMaterial);
skyDome.frustumCulled = false; skyDome.renderOrder = -1000; scene.add(skyDome);

const mat = (c, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
const ktx2Loader = new KTX2Loader()
  .setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.183.0/examples/jsm/libs/basis/')
  .detectSupport(renderer);
gltfLoader.setKTX2Loader(ktx2Loader);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

function configurePbr(material, urls, repeatX = 2, repeatY = 2) {
  const color = textureLoader.load(urls[0]); color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = color.wrapT = THREE.RepeatWrapping; color.repeat.set(repeatX, repeatY);
  const normal = textureLoader.load(urls[1]);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping; normal.repeat.set(repeatX, repeatY);
  const rough = textureLoader.load(urls[2]);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(repeatX, repeatY);
  material.map = color; material.normalMap = normal; material.normalScale.set(0.55, 0.55);
  material.roughnessMap = rough; material.roughness = 0.9; material.needsUpdate = true;
}
const brickFacade = mat(0xc2ad91, 0.92), concreteFacade = mat(0xb8b4a9, 0.95), tiledRoof = mat(0x8d5140, 0.88);
configurePbr(brickFacade, [
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_001/brick_wall_001_diffuse_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_001/brick_wall_001_nor_gl_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_001/brick_wall_001_rough_1k.jpg']);
configurePbr(concreteFacade, [
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_wall_001/concrete_wall_001_diff_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_wall_001/concrete_wall_001_nor_gl_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/concrete_wall_001/concrete_wall_001_rough_1k.jpg']);
configurePbr(tiledRoof, [
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/clay_roof_tiles/clay_roof_tiles_diff_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/clay_roof_tiles/clay_roof_tiles_nor_gl_1k.jpg',
'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/clay_roof_tiles/clay_roof_tiles_rough_1k.jpg']);
const hdrResolution = matchMedia('(max-width: 700px)').matches ? '1k' : '2k';
new HDRLoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/' + hdrResolution + '/belfast_sunset_' + hdrResolution + '.hdr', texture => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
  scene.environmentIntensity = 0.42;
});


// Water surface: reduced tessellation keeps mobile browsers responsive.
const waterGeo = new THREE.PlaneGeometry(1050, 12000, mobileQuality ? 48 : 72, mobileQuality ? 120 : 180);
waterGeo.rotateX(-Math.PI / 2);
const rippleSize = 128, rippleData = new Uint8Array(rippleSize * rippleSize * 4);
for (let y = 0; y < rippleSize; y++) for (let x = 0; x < rippleSize; x++) {
  const i = (y * rippleSize + x) * 4;
  const a = Math.sin(x * 0.24 + Math.sin(y * 0.11) * 2.1) * 0.18 + Math.sin(y * 0.19 + x * 0.035) * 0.12;
  const b = Math.cos(y * 0.2 + Math.sin(x * 0.09) * 1.8) * 0.17 + Math.cos(x * 0.16 - y * 0.05) * 0.1;
  rippleData[i] = 128 + a * 255; rippleData[i + 1] = 128 + b * 255;
  rippleData[i + 2] = 250; rippleData[i + 3] = 255;
}
const waterNormal = new THREE.DataTexture(rippleData, rippleSize, rippleSize, THREE.RGBAFormat);
waterNormal.wrapS = waterNormal.wrapT = THREE.RepeatWrapping;
waterNormal.repeat.set(14, 85); waterNormal.needsUpdate = true;
const waterMaterial = mobileQuality
  ? new THREE.MeshStandardMaterial({ color:0x16495a, metalness:.12, roughness:.24, envMapIntensity:.32, normalMap:waterNormal, normalScale:new THREE.Vector2(.12,.12) })
  : new THREE.MeshPhysicalMaterial({ color:0x16495a, metalness:.24, roughness:.13, clearcoat:1, clearcoatRoughness:.08, envMapIntensity:.85, normalMap:waterNormal, normalScale:new THREE.Vector2(.22,.22) });
const water = new THREE.Mesh(waterGeo, waterMaterial);
water.position.y = -0.8; water.receiveShadow = true; scene.add(water);
const pos = waterGeo.attributes.position;
const base = Float32Array.from(pos.array);
function shore(side) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1650, 11200), mat(0x536052, 1));
  ground.rotation.x = -Math.PI / 2; ground.position.set(side * 1375, 4.6, 0);
  ground.receiveShadow = true; scene.add(ground);
  const wall = new THREE.InstancedMesh(new THREE.BoxGeometry(24,7,42),mat(0x777c79,.95),270);
  const walk = new THREE.InstancedMesh(new THREE.BoxGeometry(54,1.4,42),mat(0xb5aa94,.9),270);
  const o=new THREE.Object3D();let n=0;
  for(let z=-5380;z<=5380;z+=40){
    const bend=45*Math.sin(z/900)+25*Math.sin(z/300);
    const slope=side*(45/900*Math.cos(z/900)+25/300*Math.cos(z/300));
    o.rotation.set(0,Math.atan(slope),0);
    o.position.set(side*(515+bend),1.7,z);o.scale.set(1,1,1);o.updateMatrix();wall.setMatrixAt(n,o.matrix);
    o.position.set(side*(550+bend),4.8,z);o.updateMatrix();walk.setMatrixAt(n++,o.matrix);
  }
  wall.count=n;walk.count=n;wall.instanceMatrix.needsUpdate=true;walk.instanceMatrix.needsUpdate=true;
  wall.receiveShadow=true;walk.receiveShadow=true;scene.add(wall,walk);
}
shore(-1); shore(1);
function addShoreInfrastructure() {
  const roadMat=mat(0x303a3c,.96), lineMat=mat(0xc9c5b6,.8), wood=mat(0x75604b,.9);
  const poleGeo=new THREE.CylinderGeometry(.14,.22,8,8), lampGeo=new THREE.BoxGeometry(1.8,.35,.8);
  const treeTrunk=new THREE.CylinderGeometry(.55,.8,4,7), treeCanopy=new THREE.IcosahedronGeometry(5.2,1);
  for(const side of [-1,1]){
    const road=new THREE.Mesh(new THREE.BoxGeometry(22,.3,10800),roadMat);
    road.position.set(side*760,4.95,0);scene.add(road);
    const infraStep=mobileQuality?120:75, poleCapacity=mobileQuality?52:82, treeCapacity=mobileQuality?28:54;
    const poles=new THREE.InstancedMesh(poleGeo,mat(0x596265,.42,.65),poleCapacity);
    const lamps=new THREE.InstancedMesh(lampGeo,new THREE.MeshStandardMaterial({color:0xf3d5a0,emissive:0xffbd70,emissiveIntensity:.65}),poleCapacity);
    const trees=new THREE.InstancedMesh(treeTrunk,mat(0x65513d),treeCapacity);
    const crowns=new THREE.InstancedMesh(treeCanopy,mat(0x526c55,.95),treeCapacity);
    const o=new THREE.Object3D();let pi=0,ti=0;
    for(let z=-3000;z<=3000;z+=infraStep){
      const bend=45*Math.sin(z/900)+25*Math.sin(z/300);
      o.position.set(side*(600+bend),9,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();poles.setMatrixAt(pi,o.matrix);
      o.position.set(side*(600+bend),13.1,z);o.scale.set(1,1,1);o.updateMatrix();lamps.setMatrixAt(pi++,o.matrix);
      if(Math.round((z+3000)/infraStep)%2===0&&ti<treeCapacity){
        o.position.set(side*(690+bend+(Math.sin(z*.01)*18)),7,z+24);o.scale.set(1,1,1);o.updateMatrix();trees.setMatrixAt(ti,o.matrix);
        o.position.set(side*(690+bend+(Math.sin(z*.01)*18)),13,z+24);o.scale.set(1,1,1);o.updateMatrix();crowns.setMatrixAt(ti++,o.matrix);
      }
    }
    poles.count=pi;lamps.count=pi;trees.count=ti;crowns.count=ti;
    for(const m of [poles,lamps,trees,crowns]){m.instanceMatrix.needsUpdate=true;m.castShadow=true;scene.add(m);}
    const pierMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(120,1.3,14),wood,6);pierMesh.count=0;
    const postMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.55,.7,3.2,8),mat(0x4b4137),24);
    const pierDummy=new THREE.Object3D();let postIndex=0;
    for(const z of [-2450,-1650,-850,350,1250,2200]){
      const bend=45*Math.sin(z/900)+25*Math.sin(z/300);
      pierDummy.position.set(side*(465+bend),1.2,z);pierDummy.rotation.set(0,Math.atan(side*(45/900*Math.cos(z/900)+25/300*Math.cos(z/300))),0);pierDummy.scale.set(1,1,1);pierDummy.updateMatrix();pierMesh.setMatrixAt(pierMesh.count++,pierDummy.matrix);
      for(const end of [-1,1])for(const edge of [-1,1]){
        pierDummy.position.set(side*(465+bend)+end*52,2.5,z+edge*5.3);pierDummy.rotation.set(0,0,0);pierDummy.updateMatrix();postMesh.setMatrixAt(postIndex++,pierDummy.matrix);
      }
    }
    postMesh.count=postIndex;pierMesh.instanceMatrix.needsUpdate=true;postMesh.instanceMatrix.needsUpdate=true;scene.add(pierMesh,postMesh);
  }
}
addShoreInfrastructure();


async function loadRealCity() {
  try {
    const response = await fetch('/data/bosphorus-buildings.bin');
    if (!response.ok) throw new Error('Building dataset unavailable');
    const compressed = await response.arrayBuffer();
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const city = JSON.parse(await new Response(stream).text()), allRows = city.b || [];
    const rows = mobileQuality ? allRows.slice(0, 1250) : allRows;
    const box = new THREE.BoxGeometry(1, 1, 1), roofGeo = new THREE.BoxGeometry(1.025, 0.35, 1.025);
    const windowGeo = new THREE.BoxGeometry(1.15, 1.25, 0.12);
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x233c49, roughness: 0.24, metalness: 0.35, emissive: 0x172a32, emissiveIntensity: 0.18 });
    const facades = [brickFacade, concreteFacade, mat(0xbcae98, 0.92), mat(0x9d9c91, 0.95)];
    const meshes = facades.map(m => { const mesh = new THREE.InstancedMesh(box, m, rows.length); mesh.count = 0; return mesh; });
    const roofs = new THREE.InstancedMesh(roofGeo, tiledRoof, rows.length); roofs.count = 0;
    const windowCapacity = mobileQuality ? 10500 : 26000;
    const windows = new THREE.InstancedMesh(windowGeo, windowMat, windowCapacity);
    const o = new THREE.Object3D(); let wc = 0;
    rows.forEach((r, i) => {
      const [x0,z,w0,d0,h0,a0,type] = r;
      let x=x0/10, w=Math.max(5,Math.min(90,w0/10)), d=Math.max(5,Math.min(90,d0/10));
      const h=Math.max(4,Math.min(95,h0/10)), a=a0/1000, side=x<0?-1:1;
      if(Math.abs(x)<535) x=side*(535+Math.abs(x)*0.18);
      x += side*(45*Math.sin(z/900)+25*Math.sin(z/300));
      const mi=[5,6,8].includes(type)?1:[2,3,7].includes(type)?2:i%7===0?3:0;
      o.position.set(x,h/2+5,z); o.rotation.set(0,a,0); o.scale.set(w,h,d); o.updateMatrix(); meshes[mi].setMatrixAt(meshes[mi].count++,o.matrix);
      o.position.set(x,h+5.22,z); o.scale.set(w,1,d); o.updateMatrix(); roofs.setMatrixAt(roofs.count++,o.matrix);
      const floors=Math.min(12,Math.max(1,Math.floor(h/3.2))), panes=Math.min(12,Math.max(1,Math.floor(w/6.5)));
      for(const sign of [-1,1]) for(let f=0;f<floors;f++) for(let n=0;n<panes&&wc<windowCapacity;n++){
        const lx=-w/2+(n+0.5)*w/panes, lz=sign*(d/2+0.055);
        o.position.set(x+lx*Math.cos(a)+lz*Math.sin(a),7.3+f*3.15,z-lx*Math.sin(a)+lz*Math.cos(a));
        o.rotation.set(0,a,0); o.scale.set(1,1,1); o.updateMatrix(); windows.setMatrixAt(wc++,o.matrix);
      }
    });
    meshes.forEach(m=>{m.instanceMatrix.needsUpdate=true;m.castShadow=false;m.receiveShadow=!mobileQuality;scene.add(m);});
    roofs.instanceMatrix.needsUpdate=true;roofs.castShadow=false;scene.add(roofs);
    windows.count=wc;windows.instanceMatrix.needsUpdate=true;windows.castShadow=false;scene.add(windows);
    console.info('OpenStreetMap waterfront buildings loaded:',rows.length);
  } catch(e) { console.warn('Real city data unavailable; procedural city fallback active.',e); }
}

loadRealCity();
async function loadRealCoastline() {
  try {
    const response=await fetch('/data/bosphorus-coastline.bin');
    if(!response.ok)throw new Error('OSM coastline unavailable');
    const bytes=await response.arrayBuffer();
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=JSON.parse(await new Response(stream).text());
    const stone=new THREE.MeshStandardMaterial({color:0x8b8a7e,roughness:.95});
    const edge=new THREE.MeshStandardMaterial({color:0xc1b39a,roughness:.82});
    const walls=[],lips=[];let count=0;
    for(const line of data.lines){
      const points=line.map(([x,z])=>new THREE.Vector3(x/10,5.35,z/10));
      if(points.length<3)continue;
      const meanX=points.reduce((a,p)=>a+p.x,0)/points.length;
      const meanZ=points.reduce((a,p)=>a+p.z,0)/points.length;
      if(Math.abs(meanX)>1450||Math.abs(meanZ)>5200)continue;
      const curve=new THREE.CatmullRomCurve3(points);
      walls.push(new THREE.TubeGeometry(curve,Math.max(24,points.length*2),1.7,5,false));
      const lipCurve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p.x,6.6,p.z)));
      lips.push(new THREE.TubeGeometry(lipCurve,Math.max(24,points.length*2),.34,5,false));
      count++;
    }
    const wallGeometry=mergeGeometries(walls,false),lipGeometry=mergeGeometries(lips,false);
    walls.forEach(g=>g.dispose());lips.forEach(g=>g.dispose());
    if(wallGeometry)scene.add(new THREE.Mesh(wallGeometry,stone));
    if(lipGeometry)scene.add(new THREE.Mesh(lipGeometry,edge));
    console.info('OpenStreetMap coastline segments loaded:',count);
  } catch(error) { console.warn('Using curved procedural shoreline fallback.',error); }
}
loadRealCoastline();


function block(x, z, w, h, d, c = 0xc7b79d) {
  const group = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  body.position.y = h / 2; body.castShadow = true; group.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, 1.5, d * 1.08), tiledRoof);
  roof.position.y = h + 0.7; group.add(roof); group.position.set(x, 0, z); scene.add(group);
}
// Landmark silhouettes: Ortakoy Mosque, Dolmabahce Palace, Maiden's Tower and Rumeli Fortress.
function put(geometry, material, x, y, z, parent=scene) {
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y+5,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function addOrtakoy(x,z) {
  const stone=mat(0xe7dfcc,.82), trim=mat(0xc6b99f,.7), glass=mat(0x344d59,.22,.25);
  put(new THREE.BoxGeometry(38,13,25),stone,x,6.5,z);
  put(new THREE.BoxGeometry(27,8,20),stone,x,16,z);
  const dome=put(new THREE.SphereGeometry(10,28,18,0,Math.PI*2,0,Math.PI/2),mat(0x9b9589,.5,.25),x,20,z);dome.scale.y=.78;
  for(const side of [-1,1]){const mx=x+side*16;put(new THREE.CylinderGeometry(1.05,1.5,37,12),stone,mx,18.5,z-4);put(new THREE.CylinderGeometry(2,1.8,1.2,12),trim,mx,29,z-4);put(new THREE.ConeGeometry(1.5,9,12),mat(0x665e53),mx,41,z-4);}
  for(let i=-2;i<=2;i++){put(new THREE.BoxGeometry(2.4,4.2,.3),glass,x+i*5.3,9,z+12.7);put(new THREE.TorusGeometry(1.2,.22,6,16,Math.PI),trim,x+i*5.3,11.1,z+12.75);}
}
function addDolmabahce(x,z){
 const stone=mat(0xe0d4bd,.82),roof=mat(0x5c5550,.8),glass=mat(0x263d4b,.22,.2);
 put(new THREE.BoxGeometry(176,20,34),stone,x,10,z);put(new THREE.BoxGeometry(62,31,42),stone,x,15.5,z);
 put(new THREE.BoxGeometry(184,2.2,40),roof,x,21.2,z);put(new THREE.BoxGeometry(68,2.2,48),roof,x,32,z);
 const columns=new THREE.InstancedMesh(new THREE.CylinderGeometry(.65,.85,13,10),stone,31);
 const windows=new THREE.InstancedMesh(new THREE.BoxGeometry(2.5,4,.25),glass,93);
 const dummy=new THREE.Object3D();let ci=0,wi=0;
 for(let i=-15;i<=15;i++){
   dummy.position.set(x+i*5.2,11.5,z+18);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();columns.setMatrixAt(ci++,dummy.matrix);
   for(const y of [7,15,25]){dummy.position.set(x+i*5.2,y+5,z+21.3);dummy.updateMatrix();windows.setMatrixAt(wi++,dummy.matrix);}
 }
 columns.count=ci;windows.count=wi;columns.instanceMatrix.needsUpdate=true;windows.instanceMatrix.needsUpdate=true;
 columns.castShadow=!mobileQuality;windows.castShadow=false;scene.add(columns,windows);
 for(const dx of [-66,-34,34,66])put(new THREE.BoxGeometry(17,5,22),stone,x+dx,24,z);
}
function addMaiden(x,z){
 const stone=mat(0xe0d5c1,.86),dark=mat(0x46565a,.6,.3);
 put(new THREE.CylinderGeometry(26,31,5,48),mat(0x77766e,.95),x,-.5,z);
 put(new THREE.CylinderGeometry(14,18,9,12),mat(0xc9c1b1),x,6,z);
 put(new THREE.CylinderGeometry(10,13,23,16),stone,x,22,z);
 put(new THREE.CylinderGeometry(13,12,2,16),mat(0x9b8e7b),x,34,z);
 put(new THREE.CylinderGeometry(8,10,15,16),mat(0xe8dfcf),x,42.5,z);
 put(new THREE.ConeGeometry(9,13,16),dark,x,56,z);
 const light=new THREE.PointLight(0xffd49a,38,170);light.position.set(x,52,z);scene.add(light);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const win=put(new THREE.BoxGeometry(1.5,4,.25),mat(0x263b43,.25,.2),x+Math.sin(a)*10.1,24,z+Math.cos(a)*10.1);win.rotation.y=a;}
}
function addFort(x,z){
 const stone=mat(0x77786d,.98),dark=mat(0x5e625b,.98);put(new THREE.BoxGeometry(210,24,18),stone,x,12,z);
 for(const [dx,dz,h] of [[-92,-30,42],[0,0,52],[92,30,38],[-55,48,32],[60,-48,35]]){put(new THREE.CylinderGeometry(12,15,h,12),dark,x+dx,h/2,z+dz);put(new THREE.CylinderGeometry(15,12,3,12),stone,x+dx,h+1,z+dz);}
}
addOrtakoy(565,-340);addDolmabahce(-1030,-1250);addMaiden(-500,-2800);addFort(1180,2850);
const missionMarker = new THREE.Group();
const markerRing = new THREE.Mesh(new THREE.TorusGeometry(22,1.25,8,48),new THREE.MeshBasicMaterial({color:0xffd18a,transparent:true,opacity:.88}));
markerRing.rotation.x=Math.PI/2;markerRing.position.y=1.5;missionMarker.add(markerRing);
const markerBeam = new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,38,12),new THREE.MeshBasicMaterial({color:0xffd18a,transparent:true,opacity:.18}));
markerBeam.position.y=20;missionMarker.add(markerBeam);
missionMarker.visible=false;scene.add(missionMarker);


function bridge(z, scale = 1) {
  const group = new THREE.Group(), steel = mat(0x777f82, 0.45, 0.55);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(920 * scale, 3 * scale, 18 * scale), steel);
  deck.position.y = 53 * scale; group.add(deck);
  const asphalt = new THREE.Mesh(new THREE.BoxGeometry(920*scale,.45*scale,18*scale),mat(0x30383b,.95));
  asphalt.position.y = 54.7*scale; group.add(asphalt);
  for(const side of [-1,1]){
    const rail = new THREE.Mesh(new THREE.BoxGeometry(920*scale,1.25*scale,.35*scale),mat(0x9ba5a5,.45,.55));
    rail.position.set(0,56*scale,side*8.8*scale);group.add(rail);
  }
  const laneMarks = new THREE.InstancedMesh(new THREE.BoxGeometry(7*scale,.08*scale,.28*scale),mat(0xe3d8bd,.8),65);
  const laneDummy=new THREE.Object3D();
  for(let i=0;i<65;i++){laneDummy.position.set((-416+i*13)*scale,55.0*scale,0);laneDummy.scale.set(1,1,1);laneDummy.updateMatrix();laneMarks.setMatrixAt(i,laneDummy.matrix);}
  laneMarks.instanceMatrix.needsUpdate=true;group.add(laneMarks);
  for (const x of [-385, 385]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7 * scale, 105 * scale, 8 * scale), steel);
    tower.position.set(x * scale, 53 * scale, 0); group.add(tower);
  }
  for (const side of [-1, 1]) {
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const x = (-460 + i * 23) * scale;
      const y = (53 + 58 * (1 - (x / (460 * scale)) ** 2)) * scale;
      points.push(new THREE.Vector3(x, y, side * 4 * scale));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 100, 0.7 * scale, 6, false), steel));
    const hangers = group.userData.hangers || (group.userData.hangers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25*scale,0.25*scale,1,5),steel,36));
    const hangerIndex = group.userData.hangerIndex || 0;
    for (let i = 3; i < 38; i += 2) {
      const x = (-460 + i * 23) * scale;
      const y = (53 + 58 * (1 - (x / (460 * scale)) ** 2)) * scale;
      const dummy = new THREE.Object3D();
      dummy.position.set(x,(y+53*scale)/2,side*4*scale);
      dummy.scale.set(1,y-53*scale,1);dummy.updateMatrix();
      hangers.setMatrixAt(hangerIndex+(i-3)/2,dummy.matrix);
    }
    group.userData.hangerIndex = hangerIndex + 18;
    if(side===1){hangers.count=36;hangers.instanceMatrix.needsUpdate=true;group.add(hangers);}
  }
  group.position.z = z; scene.add(group);
}
bridge(-450, 0.95); bridge(2700, 0.82);

// Player yacht. Its bow points along local +Z; heading and velocity now use the same axis.
const boat = new THREE.Group(); scene.add(boat);
const hullMat = new THREE.MeshPhysicalMaterial({ color: 0xe7e8e3, metalness: 0.35, roughness: 0.22, clearcoat: 1 });
// Sculpted hull: a pointed bow, wider midsection and tapered stern.
const hullShape = new THREE.Shape();
hullShape.moveTo(0, 10.5);
hullShape.quadraticCurveTo(2.1, 7.2, 2.65, 2.5);
hullShape.lineTo(2.9, -5.8);
hullShape.quadraticCurveTo(2.8, -8.8, 0, -9.5);
hullShape.quadraticCurveTo(-2.8, -8.8, -2.9, -5.8);
hullShape.lineTo(-2.65, 2.5);
hullShape.quadraticCurveTo(-2.1, 7.2, 0, 10.5);
const hullGeometry = new THREE.ExtrudeGeometry(hullShape, { depth: 1.35, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.28, bevelThickness: 0.22, curveSegments: 10 });
hullGeometry.translate(0, 0, -0.675);
hullGeometry.rotateX(Math.PI / 2);
const hull = new THREE.Mesh(hullGeometry, hullMat);
hull.position.y = 0.95; hull.castShadow = true; hull.receiveShadow = true; boat.add(hull);
const deck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1, 12), mat(0xf0e7d7, 0.35));
deck.position.y = 2.3; boat.add(deck);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 5.2),
  new THREE.MeshPhysicalMaterial({ color: 0x29434d, metalness: 0.5, roughness: 0.15, transparent: true, opacity: 0.9 }));
cabin.position.set(0, 3.7, -1); boat.add(cabin);
const windshield = new THREE.Mesh(new THREE.BoxGeometry(3.45,1.05,.16),new THREE.MeshPhysicalMaterial({color:0x102b38,roughness:.12,metalness:.5,clearcoat:1}));
windshield.position.set(0,4.05,1.66);boat.add(windshield);
for(const side of [-1,1]){
 const sideGlass=new THREE.Mesh(new THREE.BoxGeometry(.12,1,3.1),new THREE.MeshPhysicalMaterial({color:0x173b48,roughness:.12,metalness:.4,clearcoat:1}));
 sideGlass.position.set(side*2.13,4,-1);boat.add(sideGlass);
 const cleat=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.32,8),mat(0xb4a27e,.25,.8));cleat.position.set(side*2.25,2.9,5.5);boat.add(cleat);
}
const sternDeck=new THREE.Mesh(new THREE.BoxGeometry(5,.25,2.4),mat(0x8c7d69,.7));sternDeck.position.set(0,1.8,-7.1);boat.add(sternDeck);
const boatCatalog = {
  speedboat: { name: 'Sport Speedboat', url: 'speedboat', desktop: 'lod0.glb', mobile: 'lod1.glb', length: 13, maxSpeed: 28, turn: 0.65, price: 0 },
  jetski: { name: 'Personal Watercraft', url: 'personal-watercraft', desktop: 'lod0.glb', mobile: 'lod1.glb', length: 4.8, maxSpeed: 34, turn: 0.95, price: 900 },
  tug: { name: 'Harbour Tug', url: 'tugboat', desktop: 'lod1.glb', mobile: 'lod2.glb', length: 25, maxSpeed: 14, turn: 0.32, price: 4500 }
};
let playerBoatLoad = 0;
function loadPlayerBoat(id, onReady = null) {
  const spec = boatCatalog[id] || boatCatalog.speedboat, token = ++playerBoatLoad;
  const lod = matchMedia('(max-width: 700px)').matches ? spec.mobile : spec.desktop;
  const url = 'https://tevy.dev/models/' + spec.url + '/v1/' + lod;
  gltfLoader.load(url, gltf => {
    if (token !== playerBoatLoad) return;
    const model = gltf.scene;
    model.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(model);
    let size = bounds.getSize(new THREE.Vector3());
    if (size.x > size.z) model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const factor = spec.length / Math.max(size.x, size.z);
    model.scale.setScalar(factor);
    model.position.set(-center.x * factor, -bounds.min.y * factor + 0.15, -center.z * factor);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    boat.traverse(o => {
      if (!o.isMesh) return;
      o.geometry?.dispose();
      const materials = Array.isArray(o.material) ? o.material : [o.material];
      materials.forEach(m => {
        for (const key of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap']) m?.[key]?.dispose();
        m?.dispose();
      });
    });
    boat.clear(); boat.add(model);
    console.info('CC0 boat model loaded:', spec.name);
    if(onReady)onReady();
  }, undefined, error => { console.warn('Keeping previous boat model; load failed:', spec.name, error); if(onReady)onReady(); });
}

const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 5.7), mat(0xf2eee5, 0.25));
roof.position.set(0, 5, -1); boat.add(roof);
const bow = new THREE.Mesh(new THREE.ConeGeometry(2.7, 4, 4), hullMat);
bow.rotation.x = Math.PI / 2; bow.position.set(0, 1.3, 8); boat.add(bow);
for (const side of [-1, 1]) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 10), mat(0xc5c9c4, 0.3, 0.7));
  rail.position.set(side * 2.6, 2.8, 1); boat.add(rail);
}
function ship(x, z, scale, color) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(13 * scale, 5 * scale, 42 * scale), mat(color, 0.35, 0.3));
  body.position.y = 2.5 * scale; group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(10 * scale, 12 * scale, 9 * scale), mat(0xe4e0d5));
  cabin.position.set(0, 10 * scale, -10 * scale); group.add(cabin);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.4 * scale, 1.8 * scale, 8 * scale, 8), mat(0xc65e3f));
  stack.position.set(0, 19 * scale, -10 * scale); group.add(stack);
  group.position.set(x, 0, z); scene.add(group); return group;
}
const ships = [ship(-65, -250, 1.1, 0xe6e1d4), ship(75, 320, 0.8, 0x344f60),
  ship(-110, 560, 1.5, 0x8b4c3d), ship(120, -720, 0.9, 0xe1dfd4),
  ship(115, 1750, 0.9, 0x344f60), ship(-130, -1800, 0.75, 0xe6e1d4)];
// Detailed, licensed Poly Haven ships replace two distant traffic blockouts.
// Procedural ships remain visible if a model fails to load.
const polyShipRoot = 'https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/dutch_ship_large_01/';
let detailedShipPromise;
function loadDetailedShip(group, targetLength, heading = 0) {
  if (!detailedShipPromise) {
    detailedShipPromise = fetch(polyShipRoot + 'dutch_ship_large_01_1k.gltf')
      .then(r => { if (!r.ok) throw new Error('Poly Haven ship download failed'); return r.json(); })
      .then(data => {
        data.buffers.forEach(b => { b.uri = 'https://dl.polyhaven.org/file/ph-assets/Models/gltf/4k/dutch_ship_large_01/dutch_ship_large_01.bin'; });
        data.images.forEach(i => { i.uri = 'https://dl.polyhaven.org/file/ph-assets/Models/jpg/1k/dutch_ship_large_01/' + i.uri.split('/').pop(); });
        return gltfLoader.parseAsync(JSON.stringify(data), polyShipRoot);
      });
  }
  detailedShipPromise.then(gltf => {
    const model = gltf.scene.clone(true);
    model.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(model);
    let size = bounds.getSize(new THREE.Vector3());
    if (size.x > size.z) model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
    bounds = new THREE.Box3().setFromObject(model);
    size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const factor = targetLength / Math.max(size.x, size.z);
    model.scale.setScalar(factor);
    model.position.set(-center.x * factor, -bounds.min.y * factor, -center.z * factor);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    group.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); if (Array.isArray(o.material)) o.material.forEach(m => m.dispose()); else o.material?.dispose(); } });
    group.clear(); group.add(model); group.rotation.y = heading; console.info('Poly Haven sailing ship loaded');
  }).catch(error => console.warn('Using fallback traffic ship; Poly Haven model unavailable.', error));
}

function loadTrafficModel(group, slug, length, heading = 0, desktopLod = 'lod1.glb', mobileLod = 'lod2.glb') {
  const lod = matchMedia('(max-width: 700px)').matches ? mobileLod : desktopLod;
  gltfLoader.load('https://tevy.dev/models/' + slug + '/v1/' + lod, gltf => {
    const model = gltf.scene; model.updateMatrixWorld(true);
    let bounds = new THREE.Box3().setFromObject(model), size = bounds.getSize(new THREE.Vector3());
    if (size.x > size.z) model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true); bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3()), factor = length / Math.max(size.x, size.z);
    model.scale.setScalar(factor);
    model.position.set(-center.x * factor, -bounds.min.y * factor, -center.z * factor);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    group.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{m?.map?.dispose();m?.normalMap?.dispose();m?.roughnessMap?.dispose();m?.dispose();}); } });
    group.clear(); group.add(model); group.rotation.y = heading; console.info('Traffic vessel loaded:',slug);
  }, undefined, error => console.warn('Traffic vessel fallback active:', slug, error));
}
function startTrafficModels() {
  loadDetailedShip(ships[1], 62, 0);
  loadDetailedShip(ships[3], 48, Math.PI);
  loadTrafficModel(ships[0], 'car-ferry', 82, 0, 'lod1.glb', 'lod2.glb');
  loadTrafficModel(ships[2], 'sailing-yacht', 16, Math.PI, 'lod0.glb', 'lod1.glb');
  loadTrafficModel(ships[4], 'tugboat', 25, 0, 'lod1.glb', 'lod2.glb');
  loadTrafficModel(ships[5], 'rigid-inflatable-boat', 10, Math.PI, 'lod1.glb', 'lod2.glb');
}
const trafficSpeeds = [5, -4, -6, 5, 3, -7];
ships.forEach((v,i) => { v.userData.speed = trafficSpeeds[i]; v.rotation.y = trafficSpeeds[i] < 0 ? Math.PI : 0; });

const birds = [];
for (let i = 0; i < 16; i++) {
  const bird = new THREE.Group(), wingMat = new THREE.MeshBasicMaterial({ color: 0xe9e4d8 });
  const left = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3, 4), wingMat), right = left.clone();
  left.rotation.z = 1; right.rotation.z = -1; left.position.x = -1; right.position.x = 1;
  bird.add(left, right); bird.position.set((Math.random() - 0.5) * 400, 45 + Math.random() * 65, -800 + Math.random() * 1500);
  scene.add(bird); birds.push(bird);
}
// The old flat white wake plane sat above the animated water and looked like
// a white slab following underneath the yacht. Removed until foam is simulated
// directly on the water surface.

// Keyboard + touch input share one control state.
const keys = Object.create(null), touch = { throttle: 0, steer: 0 };
addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  keys[key] = true;
});
addEventListener('keyup', event => { keys[event.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const key in keys) keys[key] = false; touch.throttle = 0; touch.steer = 0; });
let audioContext = null, engineOscillator = null, engineGain = null, engineFilter = null, soundEnabled = true;
function initializeEngineAudio() {
  if (audioContext) { audioContext.resume?.(); return; }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext = new AudioCtx();
    engineOscillator = audioContext.createOscillator();
    engineFilter = audioContext.createBiquadFilter();
    engineGain = audioContext.createGain();
    engineOscillator.type = 'sawtooth';
    engineOscillator.frequency.value = 48;
    engineFilter.type = 'lowpass'; engineFilter.frequency.value = 180;
    engineGain.gain.value = 0;
    engineOscillator.connect(engineFilter).connect(engineGain).connect(audioContext.destination);
    engineOscillator.start();
  } catch (error) { console.warn('Engine audio unavailable on this device.', error); }
}
addEventListener('pointerdown', initializeEngineAudio, { once: true });
addEventListener('keydown', initializeEngineAudio, { once: true });
document.querySelector('#sound').onclick = () => {
  initializeEngineAudio(); soundEnabled = !soundEnabled;
  document.querySelector('#sound').classList.toggle('muted', !soundEnabled);
};

document.querySelectorAll('[data-control]').forEach(button => {
  const control = button.dataset.control;
  const press = event => { event.preventDefault(); try { button.setPointerCapture?.(event.pointerId); } catch {} touch[control] = Number(button.dataset.value); button.classList.add('pressed'); };
  const release = event => { event.preventDefault(); touch[control] = 0; button.classList.remove('pressed'); };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

// Camera orbit is mouse-only so touch drags remain available to the driving controls.
let cameraMode = 0, paused = false, dragging = false, lastX = 0, orbit = 0;
canvas.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse') { dragging = true; lastX = event.clientX; } });
addEventListener('pointerup', () => dragging = false);
addEventListener('pointermove', event => {
  if (dragging) { orbit += (event.clientX - lastX) * 0.004; lastX = event.clientX; }
});
document.querySelector('#camera').onclick = () => cameraMode = (cameraMode + 1) % 3;
document.querySelector('#map').onclick = () => document.querySelector('#mapPanel').classList.add('open');
document.querySelector('#closeMap').onclick = () => document.querySelector('#mapPanel').classList.remove('open');
document.querySelector('#pause').onclick = () => { paused = true; document.querySelector('#pausePanel').classList.add('open'); };
document.querySelector('#resume').onclick = () => { paused = false; document.querySelector('#pausePanel').classList.remove('open'); };

const SAVE_KEY = 'istanbul-bosphorus-save-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch {}
let credits = Math.max(0, Number(saved.credits ?? 750));
let engineLevel = Math.min(3, Math.max(0, Number(saved.engineLevel ?? 0)));
const completedMissions = new Set(saved.completedMissions || []);
const ownedBoats = new Set(saved.ownedBoats || ['speedboat']);
ownedBoats.add('speedboat');
let activeBoatId = ownedBoats.has(saved.activeBoatId) ? saved.activeBoatId : 'speedboat';
loadPlayerBoat(activeBoatId, startTrafficModels);
const missions = {
  tower: { title: 'KIZ KULESİNE ULAŞ', target: new THREE.Vector3(-500, 0, -2800), reward: 300, radius: 48 },
  bridge: { title: 'KÖPRÜ ALTINDAN GEÇ', target: new THREE.Vector3(0, 0, -450), reward: 450, radius: 62 }
};
let activeMission = null, activeRace = null;
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ credits, engineLevel, completedMissions: [...completedMissions], ownedBoats: [...ownedBoats], activeBoatId })); } catch {}
}
function refreshGameUi() {
  document.querySelector('#credits').textContent = credits.toLocaleString('tr-TR');
  document.querySelector('#engineLevel').textContent = (engineLevel + 1) + ' / 4';
  document.querySelector('#engineSpeed').textContent = Math.round((boatCatalog[activeBoatId].maxSpeed + engineLevel * 5) * 1.85) + ' km/sa';
  document.querySelector('#activeBoatName').textContent = boatCatalog[activeBoatId].name;
  const buyJetski = document.querySelector('#buyJetski'), selectJetski = document.querySelector('#selectJetski');
  buyJetski.disabled = ownedBoats.has('jetski') || credits < boatCatalog.jetski.price;
  buyJetski.textContent = ownedBoats.has('jetski') ? 'SATIN ALINDI' : 'SATIN AL · ₺900';
  selectJetski.disabled = !ownedBoats.has('jetski') || activeBoatId === 'jetski';
  const buyTug = document.querySelector('#buyTug'), selectTug = document.querySelector('#selectTug');
  buyTug.disabled = ownedBoats.has('tug') || credits < boatCatalog.tug.price;
  buyTug.textContent = ownedBoats.has('tug') ? 'SATIN ALINDI' : 'SATIN AL · ₺4.500';
  selectTug.disabled = !ownedBoats.has('tug') || activeBoatId === 'tug';
  document.querySelector('#selectSpeedboat').disabled = activeBoatId === 'speedboat';
  const buy = document.querySelector('#buyEngine');
  buy.disabled = engineLevel >= 3 || credits < 500;
  buy.textContent = engineLevel >= 3 ? 'MAKSİMUM SEVİYE' : 'MOTORU YÜKSELT · ₺500';
  document.querySelector('#missionHud').textContent = activeRace ? 'BOĞAZ SPRINT YARIŞI' : activeMission ? activeMission.title : 'SERBEST SEYİR';
  document.querySelector('#startTowerMission').disabled = completedMissions.has('tower');
  document.querySelector('#startBridgeMission').disabled = completedMissions.has('bridge');
}
function startMission(id) {
  if (completedMissions.has(id)) return;
  activeRace = null;
  activeMission = { id, ...missions[id] };
  missionMarker.position.copy(activeMission.target); missionMarker.visible = true;
  document.querySelector('#missionStatus').textContent = 'HEDEF: ' + activeMission.title;
  document.querySelector('#missionPanel').classList.remove('open'); refreshGameUi();
}
function startRace() {
  activeMission = null;
  activeRace = { checkpoints: [new THREE.Vector3(-120,0,850), new THREE.Vector3(220,0,1750), new THREE.Vector3(0,0,2700)], index: 0, startedAt: clock.getElapsed(), limit: 150, reward: 650 };
  missionMarker.position.copy(activeRace.checkpoints[0]); missionMarker.visible = true;
  document.querySelector('#missionStatus').textContent = 'YARIŞ BAŞLADI · İLK KONTROL NOKTASINA İLERLE';
  document.querySelector('#missionPanel').classList.remove('open'); refreshGameUi();
}
function finishRace(success) {
  if (!activeRace) return;
  const reward = success ? activeRace.reward : 0;
  activeRace = null; missionMarker.visible = false; credits += reward;
  document.querySelector('#missionStatus').textContent = success ? 'YARIŞ TAMAMLANDI · ₺' + reward + ' KAZANDIN!' : 'SÜRE DOLDU · YARIŞI TAMAMLAYAMADIN';
  saveGame(); refreshGameUi();
}
function finishMission() {
  if (!activeMission) return;
  const { id, title, reward } = activeMission;
  completedMissions.add(id); credits += reward; activeMission = null; missionMarker.visible = false;
  document.querySelector('#missionStatus').textContent = title + ' TAMAMLANDI · ₺' + reward + ' KAZANDIN!';
  saveGame(); refreshGameUi();
}
document.querySelector('#missions').onclick = () => { document.querySelector('#garagePanel').classList.remove('open'); document.querySelector('#missionPanel').classList.toggle('open'); };
document.querySelector('#garage').onclick = () => { document.querySelector('#missionPanel').classList.remove('open'); document.querySelector('#garagePanel').classList.toggle('open'); };
document.querySelector('#closeMissions').onclick = () => document.querySelector('#missionPanel').classList.remove('open');
document.querySelector('#closeGarage').onclick = () => document.querySelector('#garagePanel').classList.remove('open');
document.querySelector('#startTowerMission').onclick = () => startMission('tower');
document.querySelector('#startBridgeMission').onclick = () => startMission('bridge');
document.querySelector('#startRace').onclick = startRace;
document.querySelector('#buyEngine').onclick = () => { if (engineLevel < 3 && credits >= 500) { credits -= 500; engineLevel++; saveGame(); refreshGameUi(); } };
function selectBoat(id) {
  if (!ownedBoats.has(id) || !boatCatalog[id]) return;
  activeBoatId = id; loadPlayerBoat(id); saveGame(); refreshGameUi();
}
function purchaseBoat(id) {
  const spec = boatCatalog[id];
  if (!spec || ownedBoats.has(id) || credits < spec.price) return;
  credits -= spec.price; ownedBoats.add(id); activeBoatId = id;
  loadPlayerBoat(id); saveGame(); refreshGameUi();
}
document.querySelector('#buyJetski').onclick = () => purchaseBoat('jetski');
document.querySelector('#buyTug').onclick = () => purchaseBoat('tug');
document.querySelector('#selectJetski').onclick = () => selectBoat('jetski');
document.querySelector('#selectTug').onclick = () => selectBoat('tug');
document.querySelector('#selectSpeedboat').onclick = () => selectBoat('speedboat');

refreshGameUi();
const clock = new THREE.Timer();
let speed = 0, heading = 0, rudder = 0, frame = 0;
function animate() {
  requestAnimationFrame(animate);
  clock.update();
  const dt = Math.min(clock.getDelta(), 0.04), t = clock.getElapsed();
  skyDome.position.copy(camera.position); skyMaterial.uniforms.uTime.value = t;
  if (!paused) {
    const throttle = Math.max(-1, Math.min(1,
      (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) + touch.throttle));
    const steerInput = Math.max(-1, Math.min(1,
      (keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0) + touch.steer));
    const targetSpeed = throttle > 0 ? (boatCatalog[activeBoatId].maxSpeed + engineLevel * 5) * throttle : throttle < 0 ? 10 * throttle : 0;
    speed = THREE.MathUtils.damp(speed, targetSpeed, throttle === 0 ? 0.75 : 1.35, dt);
    rudder = THREE.MathUtils.damp(rudder, steerInput, 5, dt);
    // Reverse steering is intentionally weaker; at zero speed the boat does not spin in place.
    const steeringAuthority = Math.min(1, Math.abs(speed) / 5) * (speed >= 0 ? 1 : -0.55);
    heading += rudder * steeringAuthority * dt * (boatCatalog[activeBoatId].turn + Math.abs(speed) * 0.025);
    boat.rotation.y = heading;
    boat.position.x += Math.sin(heading) * speed * dt;
    boat.position.z += Math.cos(heading) * speed * dt;
    boat.position.x = THREE.MathUtils.clamp(boat.position.x, -500, 500);
    boat.position.y = Math.sin(t * 1.35) * 0.2 + Math.cos(t * 2.1) * 0.06;
    boat.rotation.z = THREE.MathUtils.damp(boat.rotation.z, -rudder * Math.min(0.16, Math.abs(speed) * 0.006), 2.2, dt);
    boat.rotation.x = THREE.MathUtils.damp(boat.rotation.x, throttle * 0.035 + Math.sin(t * 1.7) * 0.012, 2.0, dt);

    waterNormal.offset.set(t * 0.0018, t * 0.006);
    // Wave geometry updates every few frames to reduce mobile GPU/CPU load.
    if (++frame % (mobileQuality ? 8 : 4) === 0) {
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], z = base[i * 3 + 2];
        pos.array[i * 3 + 1] = base[i * 3 + 1]
          + Math.sin(x * 0.035 + t * 1.3) * 0.24
          + Math.cos(z * 0.027 + t) * 0.2
          + Math.sin((x + z) * 0.018 + t * 0.7) * 0.15;
      }
      pos.needsUpdate = true; waterGeo.computeVertexNormals();
    }
    ships.forEach(shipMesh => { shipMesh.position.z += shipMesh.userData.speed * dt; if (shipMesh.position.z > 3500) shipMesh.position.z = -3500; if (shipMesh.position.z < -3500) shipMesh.position.z = 3500; });
    birds.forEach((bird, i) => { bird.position.x += Math.sin(t * 0.3 + i) * 0.05; bird.position.z += Math.cos(t * 0.2 + i) * 0.08; });
  }

  if (activeRace && paused) activeRace.startedAt += dt;
  if (activeRace && !paused) {
    missionMarker.rotation.y += dt * 0.7;
    const elapsed = t - activeRace.startedAt;
    const remainingTime = Math.max(0, Math.ceil(activeRace.limit - elapsed));
    const checkpoint = activeRace.checkpoints[activeRace.index];
    if (boat.position.distanceTo(checkpoint) <= 75) {
      activeRace.index++;
      if (activeRace.index >= activeRace.checkpoints.length) finishRace(true);
      else {
        missionMarker.position.copy(activeRace.checkpoints[activeRace.index]);
        document.querySelector('#missionStatus').textContent = 'KONTROL NOKTASI ' + activeRace.index + ' / 3 · ' + remainingTime + ' SN';
      }
    } else {
      document.querySelector('#missionStatus').textContent = 'KONTROL NOKTASI ' + (activeRace.index + 1) + ' / 3 · ' + remainingTime + ' SN';
    }
    if (activeRace && remainingTime <= 0) finishRace(false);
  }
  if (activeMission) {
    const remaining = boat.position.distanceTo(activeMission.target);
    document.querySelector('#missionStatus').textContent = 'HEDEFE KALAN: ' + Math.round(remaining) + ' m';
    missionMarker.rotation.y += dt * 0.45;
    if (remaining <= activeMission.radius) finishMission();
  }
  const distance = cameraMode === 2 ? 12 : cameraMode === 1 ? 55 : 34;
  const height = cameraMode === 2 ? 5 : cameraMode === 1 ? 24 : 13;
  const angle = heading + orbit;
  const desired = new THREE.Vector3(
    boat.position.x - Math.sin(angle) * distance,
    boat.position.y + height,
    boat.position.z - Math.cos(angle) * distance
  );
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(boat.position.x, boat.position.y + 4, boat.position.z + Math.cos(heading) * 18);
  if (audioContext && engineOscillator && engineGain) {
    const level = soundEnabled && !paused ? Math.min(0.055, 0.004 + Math.abs(speed) * 0.0014) : 0;
    engineGain.gain.setTargetAtTime(level, audioContext.currentTime, 0.12);
    engineOscillator.frequency.setTargetAtTime(42 + Math.abs(speed) * 3.1, audioContext.currentTime, 0.1);
    engineFilter.frequency.setTargetAtTime(150 + Math.abs(speed) * 18, audioContext.currentTime, 0.15);
  }
  document.querySelector('#speed').textContent = Math.round(Math.abs(speed) * 1.85);
  document.querySelector('#gear').textContent = speed > 0.5 ? 'İLERİ' : speed < -0.5 ? 'GERİ' : 'BOŞ';
  const z = boat.position.z;
  document.querySelector('#location').textContent = z < -2450 ? 'KIZ KULESİ AÇIKLARI' : z < -850 ? 'DOLMABAHÇE SAHİLİ' : z < -250 ? 'ORTAKÖY AÇIKLARI' : z < 800 ? '15 TEMMUZ KÖPRÜSÜ' : 'RUMELİ HİSARI ROTASI';
  const mapPlayer = document.querySelector('#mapPlayer');
  mapPlayer.setAttribute('cx', ((boat.position.x + 1300) / 2600 * 320).toFixed(1));
  mapPlayer.setAttribute('cy', ((3200 - boat.position.z) / 6400 * 500).toFixed(1));
  renderer.render(scene, camera);
}
animate();
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width: 700px)').matches ? 1.2 : 1.75));
}
addEventListener('resize', resize);
document.querySelector('#time').textContent = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
setTimeout(() => {
  const loading = document.querySelector('#loading');
  loading.style.opacity = 0; setTimeout(() => loading.remove(), 850);
}, 900);
