import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import './style.css';

// Core scene
const canvas = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ca9b0);
scene.fog = new THREE.FogExp2(0x8ca9b0, 0.00062);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 5000);
camera.position.set(0, 17, 40);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
scene.add(new THREE.HemisphereLight(0xcce5e6, 0x293d45, 1.65));const sun = new THREE.DirectionalLight(0xffd4a0, 3);
sun.position.set(-180, 260, -80);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -300; sun.shadow.camera.right = 300;
sun.shadow.camera.top = 300; sun.shadow.camera.bottom = -300;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x8eb9d0, 0.8);
fill.position.set(160, 90, 100); scene.add(fill);
const mat = (c, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
function configurePbr(material, urls, repeatX = 2, repeatY = 2) {
  const color = textureLoader.load(urls[0]); color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = color.wrapT = THREE.RepeatWrapping; color.repeat.set(repeatX, repeatY);
  const normal = textureLoader.load(urls[1]);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping; normal.repeat.set(repeatX, repeatY);
  const rough = textureLoader.load(urls[2]);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(repeatX, repeatY);
  material.map = color; material.normalMap = normal; material.normalScale.set(0.55, 0.55);  material.roughnessMap = rough; material.roughness = 0.9; material.needsUpdate = true;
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
new HDRLoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/belfast_sunset_2k.hdr', texture => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
  scene.environmentIntensity = 0.42;
});

// Water surface: reduced tessellation keeps mobile browsers responsive.
const waterGeo = new THREE.PlaneGeometry(2600, 2600, 72, 72);
waterGeo.rotateX(-Math.PI / 2);
const water = new THREE.Mesh(waterGeo, new THREE.MeshPhysicalMaterial({
  color: 0x16495a, metalness: 0.28, roughness: 0.19, clearcoat: 1,
  clearcoatRoughness: 0.1, envMapIntensity: 0.7
}));
water.position.y = -0.8; water.receiveShadow = true; scene.add(water);
const pos = waterGeo.attributes.position;
const base = Float32Array.from(pos.array);
function shore(side) {
  const group = new THREE.Group(), x = side * 255;
  const land = new THREE.Mesh(new THREE.BoxGeometry(270, 15, 1900), mat(0x73786d));
  land.position.set(x, -1.5, 0); group.add(land);
  for (let i = 0; i < 44; i++) {
    const z = -900 + i * 42 + Math.random() * 20;
    const w = 18 + Math.random() * 26, h = 13 + Math.random() * 48, d = 18 + Math.random() * 26;
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), (i % 4 ? brickFacade : concreteFacade));    building.position.set(x - side * (25 + Math.random() * 75), h / 2 + 5, z);
    building.castShadow = true; group.add(building);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, 1.5, d * 1.06), tiledRoof);
    roof.position.set(building.position.x, h + 6, z); group.add(roof);
    if (i % 3 === 0) {
      const tree = new THREE.Mesh(new THREE.IcosahedronGeometry(5 + Math.random() * 3, 1), mat(0x536d55));
      tree.position.set(x - side * (10 + Math.random() * 95), 8, z + 12); group.add(tree);
    }
  }
  scene.add(group);
}
shore(-1); shore(1);
function block(x, z, w, h, d, c = 0xc7b79d) {
  const group = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  body.position.y = h / 2; body.castShadow = true; group.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, 1.5, d * 1.08), tiledRoof);
  roof.position.y = h + 0.7; group.add(roof); group.position.set(x, 0, z); scene.add(group);
}
block(-190, -115, 48, 25, 24, 0xd6c7ad);
block(205, -330, 75, 44, 38); block(212, -300, 50, 24, 32);block(-205, 360, 68, 52, 42, 0xbda98e);
const island = new THREE.Mesh(new THREE.CylinderGeometry(13, 17, 4, 32), mat(0x766e5d));
island.position.set(4, -0.5, 690); scene.add(island);
const tower = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 22, 16), mat(0xd8c6a4));
tower.position.set(4, 12, 690); scene.add(tower);
const cap = new THREE.Mesh(new THREE.ConeGeometry(6, 9, 16), mat(0x4d514d));
cap.position.set(4, 27, 690); scene.add(cap);
const missionMarker = new THREE.Group();
const markerRing = new THREE.Mesh(new THREE.TorusGeometry(22, 1.25, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffd18a, transparent: true, opacity: 0.88 }));
markerRing.rotation.x = Math.PI / 2; markerRing.position.y = 1; missionMarker.add(markerRing);
const markerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 38, 12), new THREE.MeshBasicMaterial({ color: 0xffd18a, transparent: true, opacity: 0.18 }));
markerBeam.position.y = 20; missionMarker.add(markerBeam);
missionMarker.position.set(4, 0, 690); missionMarker.visible = false; scene.add(missionMarker);

function bridge(z, scale = 1) {
  const group = new THREE.Group(), steel = mat(0x777f82, 0.45, 0.55);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(510 * scale, 3 * scale, 12 * scale), steel);
  deck.position.y = 53 * scale; group.add(deck);
  for (const x of [-205, 205]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7 * scale, 105 * scale, 8 * scale), steel);    tower.position.set(x * scale, 53 * scale, 0); group.add(tower);
  }
  for (const side of [-1, 1]) {
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const x = (-250 + i * 12.5) * scale;
      const y = (53 + 58 * (1 - (x / (250 * scale)) ** 2)) * scale;
      points.push(new THREE.Vector3(x, y, side * 4 * scale));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 100, 0.7 * scale, 6, false), steel));
    for (let i = 3; i < 38; i += 2) {
      const x = (-250 + i * 12.5) * scale;
      const y = (53 + 58 * (1 - (x / (250 * scale)) ** 2)) * scale;
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.25 * scale, y - 53 * scale, 5), steel);
      cable.position.set(x, (y + 53 * scale) / 2, side * 4 * scale); group.add(cable);
    }
  }
  group.position.z = z; scene.add(group);
}
bridge(-450, 0.78); bridge(150, 0.9);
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
deck.position.y = 2.3; boat.add(deck);const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 5.2),
  new THREE.MeshPhysicalMaterial({ color: 0x29434d, metalness: 0.5, roughness: 0.15, transparent: true, opacity: 0.9 }));
cabin.position.set(0, 3.7, -1); boat.add(cabin);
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
  group.position.set(x, 0, z); scene.add(group); return group;}
const ships = [ship(-65, -250, 1.1, 0xe6e1d4), ship(75, 320, 0.8, 0x344f60),
  ship(-110, 560, 1.5, 0x8b4c3d), ship(120, -720, 0.9, 0xe1dfd4)];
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
    model.updateMatrixWorld(true);    let bounds = new THREE.Box3().setFromObject(model);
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
    group.clear(); group.add(model); group.rotation.y = heading;
  }).catch(error => console.warn('Using fallback traffic ship; Poly Haven model unavailable.', error));
}
loadDetailedShip(ships[0], 62, Math.PI * 0.5);
loadDetailedShip(ships[2], 48, -Math.PI * 0.35);

const birds = [];
for (let i = 0; i < 16; i++) {  const bird = new THREE.Group(), wingMat = new THREE.MeshBasicMaterial({ color: 0xe9e4d8 });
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
document.querySelectorAll('[data-control]').forEach(button => {  const control = button.dataset.control;
  const press = event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); touch[control] = Number(button.dataset.value); button.classList.add('pressed'); };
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
document.querySelector('#pause').onclick = () => { paused = true; document.querySelector('#pausePanel').classList.add('open'); };document.querySelector('#resume').onclick = () => { paused = false; document.querySelector('#pausePanel').classList.remove('open'); };

const SAVE_KEY = 'istanbul-bosphorus-save-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch {}
let credits = Math.max(0, Number(saved.credits ?? 750));
let engineLevel = Math.min(3, Math.max(0, Number(saved.engineLevel ?? 0)));
const completedMissions = new Set(saved.completedMissions || []);
const missions = {
  tower: { title: 'KIZ KULESİNE ULAŞ', target: new THREE.Vector3(4, 0, 690), reward: 300, radius: 48 },
  bridge: { title: 'KÖPRÜ ALTINDAN GEÇ', target: new THREE.Vector3(0, 0, -450), reward: 450, radius: 62 }
};
let activeMission = null;
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ credits, engineLevel, completedMissions: [...completedMissions] })); } catch {}
}
function refreshGameUi() {
  document.querySelector('#credits').textContent = credits.toLocaleString('tr-TR');
  document.querySelector('#engineLevel').textContent = (engineLevel + 1) + ' / 4';
  document.querySelector('#engineSpeed').textContent = Math.round((28 + engineLevel * 5) * 1.85) + ' km/sa';  const buy = document.querySelector('#buyEngine');
  buy.disabled = engineLevel >= 3 || credits < 500;
  buy.textContent = engineLevel >= 3 ? 'MAKSİMUM SEVİYE' : 'MOTORU YÜKSELT · ₺500';
  document.querySelector('#missionHud').textContent = activeMission ? activeMission.title : 'SERBEST SEYİR';
  document.querySelector('#startTowerMission').disabled = completedMissions.has('tower');
  document.querySelector('#startBridgeMission').disabled = completedMissions.has('bridge');
}
function startMission(id) {
  if (completedMissions.has(id)) return;
  activeMission = { id, ...missions[id] };
  missionMarker.position.copy(activeMission.target); missionMarker.visible = true;
  document.querySelector('#missionStatus').textContent = 'HEDEF: ' + activeMission.title;
  document.querySelector('#missionPanel').classList.remove('open'); refreshGameUi();
}
function finishMission() {
  if (!activeMission) return;
  const { id, title, reward } = activeMission;
  completedMissions.add(id); credits += reward; activeMission = null; missionMarker.visible = false;
  document.querySelector('#missionStatus').textContent = title + ' TAMAMLANDI · ₺' + reward + ' KAZANDIN!';
  saveGame(); refreshGameUi();}
document.querySelector('#missions').onclick = () => { document.querySelector('#garagePanel').classList.remove('open'); document.querySelector('#missionPanel').classList.toggle('open'); };
document.querySelector('#garage').onclick = () => { document.querySelector('#missionPanel').classList.remove('open'); document.querySelector('#garagePanel').classList.toggle('open'); };
document.querySelector('#closeMissions').onclick = () => document.querySelector('#missionPanel').classList.remove('open');
document.querySelector('#closeGarage').onclick = () => document.querySelector('#garagePanel').classList.remove('open');
document.querySelector('#startTowerMission').onclick = () => startMission('tower');
document.querySelector('#startBridgeMission').onclick = () => startMission('bridge');
document.querySelector('#buyEngine').onclick = () => { if (engineLevel < 3 && credits >= 500) { credits -= 500; engineLevel++; saveGame(); refreshGameUi(); } };
refreshGameUi();
const clock = new THREE.Timer();
let speed = 0, heading = 0, rudder = 0, frame = 0;
function animate() {
  requestAnimationFrame(animate);
  clock.update();
  const dt = Math.min(clock.getDelta(), 0.04), t = clock.getElapsed();
  if (!paused) {
    const throttle = Math.max(-1, Math.min(1,
      (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) + touch.throttle));
    const steerInput = Math.max(-1, Math.min(1,
      (keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0) + touch.steer));    const targetSpeed = throttle > 0 ? (28 + engineLevel * 5) * throttle : throttle < 0 ? 10 * throttle : 0;
    speed = THREE.MathUtils.damp(speed, targetSpeed, throttle === 0 ? 0.75 : 1.35, dt);
    rudder = THREE.MathUtils.damp(rudder, steerInput, 5, dt);
    // Reverse steering is intentionally weaker; at zero speed the boat does not spin in place.
    const steeringAuthority = Math.min(1, Math.abs(speed) / 5) * (speed >= 0 ? 1 : -0.55);
    heading += rudder * steeringAuthority * dt * (0.65 + Math.abs(speed) * 0.025);
    boat.rotation.y = heading;
    boat.position.x += Math.sin(heading) * speed * dt;
    boat.position.z += Math.cos(heading) * speed * dt;
    boat.position.x = THREE.MathUtils.clamp(boat.position.x, -205, 205);
    boat.position.y = Math.sin(t * 2.2) * 0.12;

    // Wave geometry updates every other frame to reduce mobile GPU/CPU load.
    if (++frame % 4 === 0) {
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], z = base[i * 3 + 2];
        pos.array[i * 3 + 1] = base[i * 3 + 1]
          + Math.sin(x * 0.035 + t * 1.3) * 0.24
          + Math.cos(z * 0.027 + t) * 0.2
          + Math.sin((x + z) * 0.018 + t * 0.7) * 0.15;      }
      pos.needsUpdate = true; waterGeo.computeVertexNormals();
    }
    ships.forEach((shipMesh, i) => { shipMesh.position.z += Math.sin(t * 0.12 + i) * 0.02; });
    birds.forEach((bird, i) => { bird.position.x += Math.sin(t * 0.3 + i) * 0.05; bird.position.z += Math.cos(t * 0.2 + i) * 0.08; });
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
    boat.position.z - Math.cos(angle) * distance  );
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(boat.position.x, boat.position.y + 4, boat.position.z + Math.cos(heading) * 18);
  document.querySelector('#speed').textContent = Math.round(Math.abs(speed) * 1.85);
  document.querySelector('#gear').textContent = speed > 0.5 ? 'İLERİ' : speed < -0.5 ? 'GERİ' : 'BOŞ';
  const z = boat.position.z;
  document.querySelector('#location').textContent = z > 450 ? 'KIZ KULESİ AÇIKLARI' : z > 100 ? 'ÜSKÜDAR SAHİLİ' : z > -250 ? 'ORTAKÖY AÇIKLARI' : z > -600 ? '15 TEMMUZ KÖPRÜSÜ' : 'RUMELİ HİSARI ROTASI';
  renderer.render(scene, camera);
}
animate();
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
}
addEventListener('resize', resize);
document.querySelector('#time').textContent = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
setTimeout(() => {
  const loading = document.querySelector('#loading');
  loading.style.opacity = 0; setTimeout(() => loading.remove(), 850);
}, 900);