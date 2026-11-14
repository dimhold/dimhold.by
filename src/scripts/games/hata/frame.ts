/* One frame of the хата: the evening of 27 November, the печ lit, the cat on
 * its belt under the beam, the guests looking up at it. A trial of the look,
 * with nothing to play yet.
 *
 * Metres throughout. x runs across the room, y up, z toward whoever is
 * standing on the threshold — which is where the camera is.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { breadCat, doll } from './dolls';
import { crust, icon, limewash, linen, logWood, night, planks, rugCloth, rushnikCloth } from './tex';

const HALF_W = 3.2;
const BACK = -2.6;
const FRONT = 2.9;
const CEIL = 2.5;
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

function std(map: THREE.Texture | null, color = 0xffffff, rough = 0.9): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough });
  if (map) m.map = map;
  return m;
}

function box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------------------------------------------------------------- the room -- */

function room(scene: THREE.Scene): void {
  const wood = std(logWood(11), 0xffffff, 0.86);
  const r = 0.135;
  const step = 0.25;
  for (let i = 0; i < 10; i++) {
    const y = r + i * step;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, HALF_W * 2 + 0.5, 14), wood);
    back.rotation.z = Math.PI / 2;
    back.rotation.x = i * 1.7;
    back.position.set(0, y, BACK - 0.02);
    back.receiveShadow = true;
    scene.add(back);
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, FRONT - BACK + 0.6, 14), wood);
      side.rotation.x = Math.PI / 2;
      side.rotation.y = i * 2.3 + s;
      side.position.set(s * (HALF_W + 0.02), y - step / 2 + 0.01, (FRONT + BACK) / 2);
      side.receiveShadow = true;
      scene.add(side);
    }
  }
  /* what is behind the logs, so no light leaks between them */
  const dark = new THREE.MeshBasicMaterial({ color: 0x050302 });
  scene.add(box(HALF_W * 2 + 1, CEIL + 0.4, 0.1, dark, 0, CEIL / 2, BACK - 0.14));
  for (const s of [-1, 1]) scene.add(box(0.1, CEIL + 0.4, FRONT - BACK + 1, dark, s * (HALF_W + 0.15), CEIL / 2, 0));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF_W * 2 + 0.4, FRONT - BACK + 0.4), std(planks(21, [150, 104, 60]), 0xffffff, 0.78));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (FRONT + BACK) / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceilTex = planks(31, [112, 76, 44], 10);
  ceilTex.rotation = Math.PI / 2;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALF_W * 2 + 0.4, FRONT - BACK + 0.4), std(ceilTex, 0xffffff, 0.9));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, CEIL, (FRONT + BACK) / 2);
  ceil.receiveShadow = true;
  scene.add(ceil);

  /* бэлька: the one beam the cat is hung from */
  const beam = box(HALF_W * 2 + 0.3, 0.2, 0.24, std(logWood(41), 0xb9997a, 0.85), 0, CEIL - 0.1, -0.3);
  (beam.material as THREE.MeshStandardMaterial).map!.rotation = Math.PI / 2;
  scene.add(beam);

  /* the rug laid from the threshold to the corner */
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 4.6), std(rugCloth(51), 0xffffff, 0.95));
  rug.rotation.x = -Math.PI / 2;
  rug.rotation.z = -0.52;
  rug.position.set(0.55, 0.006, 0.45);
  rug.receiveShadow = true;
  scene.add(rug);
}

/* ---------------------------------------------------------------- the печ --- */

function stove(scene: THREE.Scene): { flames: THREE.Mesh[]; light: THREE.PointLight; coals: THREE.Mesh } {
  const g = new THREE.Group();
  const lime = std(limewash(61), 0xffffff, 0.95);
  const W = 1.7;
  const X = -HALF_W + 0.1 + W / 2;
  const faceZ = -0.55;
  const depth = 0.95;

  /* the front, with the mouth cut through it */
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, 0);
  shape.lineTo(W / 2, 0);
  shape.lineTo(W / 2, 1.9);
  shape.lineTo(-W / 2, 1.9);
  shape.closePath();
  const hole = new THREE.Path();
  const hw = 0.37;
  const hb = 0.8;
  const hs = 1.05;
  hole.moveTo(-hw, hb);
  hole.lineTo(-hw, hs);
  hole.absarc(0, hs, hw, Math.PI, 0, true);
  hole.lineTo(hw, hb);
  hole.closePath();
  shape.holes.push(hole);
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 }), lime);
  front.position.set(X, 0, faceZ - depth);
  front.castShadow = true;
  front.receiveShadow = true;
  g.add(front);
  /* the rest of the mass, back to the wall */
  g.add(box(W, 1.9, BACK + 0.05 - (faceZ - depth), lime, X, 0.95, (BACK + 0.05 + faceZ - depth) / 2 - 0.0));
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 1 }));
  soot.position.set(X, 1.05, faceZ - depth + 0.005);
  g.add(soot);

  /* прыпечак: the shelf the pots are drawn out onto */
  g.add(box(W + 0.06, 0.78, 0.36, lime, X, 0.39, faceZ + 0.18));
  g.add(box(W + 0.1, 0.05, 0.42, std(null, 0xd9cdb6, 0.9), X, 0.795, faceZ + 0.19));
  /* падпечча: the dark arch under it where the firewood is kept */
  const niche = new THREE.Shape();
  niche.moveTo(-0.3, 0);
  niche.lineTo(-0.3, 0.26);
  niche.absarc(0, 0.26, 0.3, Math.PI, 0, true);
  niche.lineTo(0.3, 0);
  niche.closePath();
  const nicheMesh = new THREE.Mesh(new THREE.ShapeGeometry(niche, 16), new THREE.MeshBasicMaterial({ color: 0x0c0705 }));
  nicheMesh.position.set(X, 0.02, faceZ + 0.362);
  g.add(nicheMesh);
  const logM = std(logWood(71), 0xa27a52, 0.9);
  for (let i = 0; i < 5; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 10), logM);
    log.rotation.x = Math.PI / 2;
    log.position.set(X - 0.17 + (i % 3) * 0.14 + (i > 2 ? 0.07 : 0), 0.075 + (i > 2 ? 0.1 : 0), faceZ + 0.3);
    g.add(log);
  }

  /* the cornice, and the chimney on up through the ceiling */
  g.add(box(W + 0.08, 0.07, depth + 0.1, std(null, 0xdacfb9, 0.92), X, 1.93, faceZ - depth / 2 + 0.03));
  g.add(box(0.62, CEIL - 1.9, 0.62, lime, X - 0.3, (CEIL + 1.9) / 2, BACK + 0.5));

  /* the fire */
  const flames: THREE.Mesh[] = [];
  const hearth = new THREE.Group();
  hearth.position.set(X, hb + 0.01, faceZ - 0.42);
  const ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.7, 0.12) });
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 8), ember);
  coals.scale.set(1.15, 0.2, 0.8);
  hearth.add(coals);
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x1a0d06, roughness: 1, emissive: 0x7a2408, emissiveIntensity: 0.9 }));
    log.rotation.set(0.2 * (i - 1), 0.5 * (i - 1), Math.PI / 2 + 0.25 * (i - 1));
    log.position.set(0, 0.07 + i * 0.03, (i - 1) * 0.07);
    hearth.add(log);
  }
  const cols = [new THREE.Color(3.2, 0.75, 0.1), new THREE.Color(3.6, 1.5, 0.25), new THREE.Color(4, 2.6, 0.8)];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.075 - (i % 3) * 0.014, 0.4, 7, 3), m);
    f.position.set(-0.2 + (i % 5) * 0.1 + (i > 4 ? 0.05 : 0), 0.24, (i > 4 ? 0.07 : -0.03));
    f.userData.phase = i * 1.37;
    f.userData.h = 0.75 + (i % 3) * 0.22;
    hearth.add(f);
    flames.push(f);
  }
  g.add(hearth);

  /* a чыгун drawn out onto the shelf, and the вілкі that drew it */
  const iron = new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: 0.55, metalness: 0.5 });
  const pot = new THREE.Mesh(new THREE.LatheGeometry([V2(0.001, 0), V2(0.085, 0), V2(0.15, 0.13), V2(0.145, 0.2), V2(0.11, 0.25), V2(0.125, 0.275)], 24), iron);
  pot.position.set(X + 0.58, 0.82, faceZ + 0.2);
  pot.castShadow = true;
  g.add(pot);

  const vilki = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 1.75, 10), std(logWood(81), 0xc7a274, 0.8));
  pole.position.y = 0.875;
  const horn = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 20, Math.PI * 1.15), iron);
  horn.position.y = 1.86;
  horn.rotation.z = -Math.PI * 0.075 + Math.PI;
  horn.rotation.z = Math.PI * 1.425;
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 8), iron);
  socket.position.y = 1.74;
  vilki.add(pole, horn, socket);
  vilki.position.set(X + W / 2 + 0.16, 0, faceZ + 0.5);
  vilki.rotation.z = 0.2;
  vilki.rotation.x = -0.06;
  vilki.traverse((m) => (m.castShadow = true));
  g.add(vilki);

  scene.add(g);

  const light = new THREE.PointLight(0xff8a3a, 9, 16, 1.7);
  light.position.set(X + 0.1, 1.12, faceZ + 0.62);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.003;
  light.shadow.normalBias = 0.035;
  light.shadow.radius = 5;
  scene.add(light);
  /* inside the mouth, so the vault itself glows */
  const inner = new THREE.PointLight(0xff6a1e, 1.3, 1.6, 2);
  inner.position.set(X, hb + 0.3, faceZ - 0.45);
  scene.add(inner);
  light.userData.inner = inner;
  return { flames, light, coals };
}

/* ------------------------------------------------------- the red corner ---- */

function redCorner(scene: THREE.Scene): { candle: THREE.PointLight; flame: THREE.Mesh } {
  const woodM = std(logWood(91), 0xb48a5c, 0.8);
  const cloth = std(linen(101), 0xffffff, 0.95);

  /* the icon on its shelf, across the corner, with a rushnik over it */
  const kut = new THREE.Group();
  kut.position.set(HALF_W - 0.42, 0, BACK + 0.42);
  kut.rotation.y = -Math.PI / 4;
  kut.add(box(0.62, 0.03, 0.2, woodM, 0, 1.78, 0));
  const ik = box(0.34, 0.43, 0.03, std(icon(111), 0xffffff, 0.45), 0, 2.02, -0.02);
  ik.rotation.x = 0.16;
  kut.add(ik);
  const rush = std(rushnikCloth(121), 0xffffff, 0.95);
  rush.side = THREE.DoubleSide;
  for (const s of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.86, 1, 8), rush);
    strip.position.set(s * 0.27, 1.86, 0.05);
    strip.rotation.z = s * 0.1;
    strip.castShadow = true;
    kut.add(strip);
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.16), std(linen(131), 0xffffff, 0.95));
  top.position.set(0, 2.27, 0.03);
  top.rotation.x = 0.25;
  kut.add(top);
  /* the лампадка */
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.5, 0.25) }));
  lamp.position.set(0, 1.72, 0.2);
  kut.add(lamp);
  scene.add(kut);
  const lampLight = new THREE.PointLight(0xff7a4a, 1.6, 3, 2);
  lampLight.position.set(HALF_W - 0.62, 1.72, BACK + 0.62);
  scene.add(lampLight);

  /* the table under it, laid for the last supper before the fast */
  const tx = 1.95;
  const tz = -1.5;
  for (const [dx, dz] of [
    [-0.66, -0.32],
    [0.66, -0.32],
    [-0.66, 0.32],
    [0.66, 0.32],
  ])
    scene.add(box(0.07, 0.74, 0.07, woodM, tx + dx, 0.37, tz + dz));
  scene.add(box(1.56, 0.04, 0.86, cloth, tx, 0.76, tz));
  const drape = std(rushnikCloth(141), 0xffffff, 0.95);
  drape.map!.repeat.set(4, 0.32);
  drape.map!.offset.set(0, 0);
  scene.add(box(1.57, 0.26, 0.87, cloth, tx, 0.63, tz));
  scene.add(box(1.575, 0.07, 0.875, std(null, 0xa51d27, 0.9), tx, 0.53, tz));

  /* benches along the two walls */
  scene.add(box(2.6, 0.05, 0.3, woodM, 1.75, 0.46, BACK + 0.34));
  scene.add(box(0.3, 0.05, 2.6, woodM, HALF_W - 0.34, 0.46, -1.2));
  for (const x of [0.6, 2.9]) scene.add(box(0.06, 0.44, 0.26, woodM, x, 0.22, BACK + 0.34));
  for (const z of [-0.05, -2.2]) scene.add(box(0.26, 0.44, 0.06, woodM, HALF_W - 0.34, 0.22, z));

  /* what is on the table */
  const clay = new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.5 });
  const bowl = (x: number, z: number, s: number) => {
    const b = new THREE.Mesh(new THREE.LatheGeometry([V2(0.001, 0), V2(0.06, 0), V2(0.11, 0.06), V2(0.12, 0.075), V2(0.105, 0.07), V2(0.05, 0.02)], 22), clay);
    b.position.set(x, 0.78, z);
    b.scale.setScalar(s);
    b.castShadow = true;
    scene.add(b);
    return b;
  };
  bowl(tx - 0.42, tz + 0.12, 1.1);
  bowl(tx + 0.5, tz - 0.14, 0.9);
  const jug = new THREE.Mesh(new THREE.LatheGeometry([V2(0.001, 0), V2(0.07, 0), V2(0.1, 0.1), V2(0.085, 0.2), V2(0.05, 0.26), V2(0.062, 0.31)], 22), new THREE.MeshStandardMaterial({ color: 0x5b2f1a, roughness: 0.35 }));
  jug.position.set(tx + 0.2, 0.78, tz - 0.22);
  jug.castShadow = true;
  scene.add(jug);
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), std(crust(151), 0xffffff, 0.75));
  loaf.scale.set(1, 0.5, 1);
  loaf.position.set(tx - 0.05, 0.86, tz + 0.02);
  loaf.castShadow = true;
  scene.add(loaf);
  const board = box(0.42, 0.02, 0.42, woodM, tx - 0.05, 0.79, tz + 0.02);
  scene.add(board);
  /* sausage coiled on a plate: what the fast will take away tomorrow */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 10, 26), new THREE.MeshStandardMaterial({ color: 0x6b2416, roughness: 0.32 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(tx + 0.5, 0.86, tz - 0.14);
  scene.add(ring);

  /* the candle */
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.17, 10), new THREE.MeshStandardMaterial({ color: 0xf1e3c0, roughness: 0.4, emissive: 0x7a4a18, emissiveIntensity: 0.5 }));
  wax.position.set(tx - 0.5, 0.94, tz - 0.2);
  scene.add(wax);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.03, 14), clay);
  holder.position.set(tx - 0.5, 0.795, tz - 0.2);
  scene.add(holder);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1) }));
  flame.scale.set(1, 2.3, 1);
  flame.position.set(tx - 0.5, 1.06, tz - 0.2);
  scene.add(flame);
  const candle = new THREE.PointLight(0xffb062, 3.4, 5, 2);
  candle.position.set(tx - 0.5, 1.1, tz - 0.2);
  scene.add(candle);
  return { candle, flame };
}

/* ------------------------------------------------------------ the window --- */

function windowAndWall(scene: THREE.Scene): void {
  const woodM = std(logWood(161), 0x6f4a2c, 0.8);
  const wx = -0.35;
  const wy = 1.4;
  const z = BACK + 0.13;
  scene.add(box(1.02, 0.86, 0.08, new THREE.MeshBasicMaterial({ color: 0x06080d }), wx, wy, z - 0.02));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.74), new THREE.MeshBasicMaterial({ map: night(171), color: 0xb8c4dc }));
  pane.position.set(wx, wy, z + 0.025);
  scene.add(pane);
  for (const [w, h, dx, dy] of [
    [1.06, 0.07, 0, 0.4],
    [1.06, 0.07, 0, -0.4],
    [0.07, 0.86, -0.49, 0],
    [0.07, 0.86, 0.49, 0],
    [0.04, 0.8, 0, 0],
    [0.98, 0.04, 0, 0.08],
  ])
    scene.add(box(w, h, 0.07, woodM, wx + dx, wy + dy, z + 0.05));
  scene.add(box(1.2, 0.04, 0.16, woodM, wx, wy - 0.45, z + 0.08));
  /* the rushnik over the window, ends hanging */
  const rush = std(rushnikCloth(181), 0xffffff, 0.95);
  rush.side = THREE.DoubleSide;
  for (const s of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.8), rush);
    strip.position.set(wx + s * 0.64, wy + 0.08, z + 0.1);
    strip.rotation.z = s * 0.06;
    strip.castShadow = true;
    scene.add(strip);
  }
  scene.add(box(1.5, 0.14, 0.03, std(linen(191), 0xffffff, 0.95), wx, wy + 0.5, z + 0.1));

  /* the cold the window lets in */
  const cold = new THREE.PointLight(0x6f8fd0, 2.4, 5, 2);
  cold.position.set(wx, wy, BACK + 0.7);
  scene.add(cold);

  /* a shelf of crockery, and onions plaited and hung to keep */
  scene.add(box(1.0, 0.03, 0.2, woodM, 1.55, 1.72, BACK + 0.24));
  const clay = new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const j = new THREE.Mesh(new THREE.LatheGeometry([V2(0.001, 0), V2(0.05, 0), V2(0.075, 0.07), V2(0.06, 0.15), V2(0.04, 0.18), V2(0.05, 0.2)], 18), i % 2 ? clay : new THREE.MeshStandardMaterial({ color: 0x3f2a1c, roughness: 0.4 }));
    j.position.set(1.2 + i * 0.23, 1.735, BACK + 0.24);
    j.scale.setScalar(0.85 + (i % 3) * 0.12);
    j.castShadow = true;
    scene.add(j);
  }
  const onion = new THREE.MeshStandardMaterial({ color: 0xb8742c, roughness: 0.4 });
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 7; i++) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), onion);
      o.position.set(-1.25 + k * 0.22 + (i % 2) * 0.04, 1.95 - i * 0.065, BACK + 0.2);
      o.castShadow = true;
      scene.add(o);
    }
}

/* ------------------------------------------------------------------ mount -- */

export function mountHata(host: HTMLElement): void {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050302);
  scene.fog = new THREE.FogExp2(0x1a0e06, 0.035);

  const camera = new THREE.PerspectiveCamera(36, 1.6, 0.1, 40);
  const eye = new THREE.Vector3(0.7, 1.5, 6.0);
  const aim = new THREE.Vector3(0.1, 1.2, -0.8);

  room(scene);
  const fire = stove(scene);
  const corner = redCorner(scene);
  windowAndWall(scene);

  scene.add(new THREE.HemisphereLight(0x6a4628, 0x120a06, 0.75));
  /* the lamp by the door, behind whoever is looking: it is what lets the faces
     and the cat be seen from the threshold at all */
  const lamp = new THREE.PointLight(0xffc27a, 7, 12, 1.8);
  lamp.position.set(1.3, 2.05, 2.7);
  scene.add(lamp);

  /* the cat, on a woven belt from a nail in the beam */
  const swing = new THREE.Group();
  swing.position.set(0, CEIL - 0.2, -0.3);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 0.008), std(rugCloth(201), 0xffffff, 0.9));
  belt.position.y = -0.26;
  belt.castShadow = true;
  const girth = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.012, 8, 30), std(null, 0xa51d27, 0.8));
  girth.rotation.y = Math.PI / 2;
  girth.scale.set(1, 1, 0.5);
  girth.position.y = -0.7;
  const cat = breadCat(211);
  cat.position.y = -0.7;
  cat.rotation.y = 0.5;
  girth.rotation.y = Math.PI / 2 + 0.5;
  swing.add(belt, girth, cat);
  swing.scale.setScalar(1.3);
  scene.add(swing);

  /* the guests */
  const place = (d: ReturnType<typeof doll>, x: number, z: number, lookX = 0.3, lookZ = -0.3) => {
    d.root.position.set(x, 0, z);
    d.root.rotation.y = Math.atan2(lookX - x, lookZ - z);
    void lookZ;
    scene.add(d.root);
    return d;
  };
  const hanna = place(doll({ kind: 'woman', seed: 301, armL: [0.25, 0.05], armR: [0.7, 0.35] }), -1.25, -0.15, 0, 1.6);
  const host2 = place(doll({ kind: 'man', seed: 311, beard: '#4a3626', hair: 0x4a3626, armL: [0.2, 0.45], armR: [2.3, 0.35] }), 1.45, -0.2, 0.3, 1.9);
  const boy = place(doll({ kind: 'child', seed: 321, hair: 0xb98a4a, armL: [0.1, 0.1], armR: [2.6, 0.2] }), -0.62, 0.25, 0, 1.2);
  const granny = place(doll({ kind: 'woman', seed: 331, skirt: '#3d4a66', scarf: 0xe9e2d2, vest: 0x5a1d22, armL: [0.9, 0.1], armR: [0.9, 0.1] }), 2.55, -0.55, 0.3, 1.0);
  const fiddler = place(doll({ kind: 'man', seed: 341, hat: true, beard: '#b9b2a6', hair: 0xb9b2a6, armL: [1.1, 0.3], armR: [1.2, 0.3] }), 1.0, -1.9, 0.6, 3);
  /* the гармонік in his hands */
  const garmon = new THREE.Group();
  garmon.add(box(0.1, 0.24, 0.16, std(null, 0x5a1d22, 0.4), -0.17, 0, 0), box(0.1, 0.24, 0.16, std(null, 0x5a1d22, 0.4), 0.17, 0, 0), box(0.24, 0.21, 0.14, std(linen(351), 0xd9cdb6, 0.9), 0, 0, 0));
  garmon.position.set(0, 1.02, 0.25);
  fiddler.root.add(garmon);
  host2.head.rotation.x = -0.35;
  hanna.head.rotation.x = -0.3;
  boy.head.rotation.x = -0.5;

  /* dust in the firelight */
  const N = 260;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 5.6;
    pos[i * 3 + 1] = 0.3 + Math.random() * 2;
    pos[i * 3 + 2] = -2 + Math.random() * 4.4;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffc98a, size: 0.014, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  /* the frame */
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.32, 0.6, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize(): void {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w < 2 || h < 2) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  const noise = (t: number) => 0.55 * Math.sin(t * 7.3) + 0.3 * Math.sin(t * 13.1 + 1.3) + 0.15 * Math.sin(t * 29.7 + 4.1);
  const t0 = performance.now();

  function frame(): void {
    requestAnimationFrame(frame);
    const t = (performance.now() - t0) / 1000;

    const f = noise(t);
    fire.light.intensity = 9 + f * 1.8;
    fire.light.position.y = 1.12 + Math.sin(t * 11.3) * 0.012;
    (fire.light.userData.inner as THREE.PointLight).intensity = 1.3 + f * 0.4;
    for (const fl of fire.flames) {
      const p = fl.userData.phase as number;
      const h = (fl.userData.h as number) * (0.8 + 0.3 * Math.sin(t * 9 + p) + 0.2 * Math.sin(t * 17 + p * 2));
      fl.scale.set(1, h, 1);
      fl.position.y = 0.04 + 0.2 * h;
      fl.rotation.z = Math.sin(t * 5 + p) * 0.14;
    }
    corner.candle.intensity = 3.4 + noise(t * 0.7 + 3) * 0.5;
    corner.flame.scale.y = 2.3 + noise(t * 0.9 + 1) * 0.35;

    swing.rotation.z = Math.sin(t * 1.25) * 0.09;
    swing.rotation.x = Math.sin(t * 0.8 + 1) * 0.02;
    hanna.root.position.y = Math.abs(Math.sin(t * 1.1)) * 0.004;
    boy.root.position.y = Math.abs(Math.sin(t * 3.1)) * 0.03;
    fiddler.root.rotation.z = Math.sin(t * 2.2) * 0.03;
    garmon.scale.x = 1 + Math.sin(t * 2.2) * 0.14;
    granny.head.rotation.z = Math.sin(t * 2.2) * 0.06;

    const p = dustGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      let y = p.getY(i) + 0.0006 + Math.sin(t + i) * 0.0003;
      if (y > 2.4) y = 0.3;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.3 + i * 1.7) * 0.0004);
    }
    p.needsUpdate = true;

    mouse.sx += (mouse.x - mouse.sx) * 0.04;
    mouse.sy += (mouse.y - mouse.sy) * 0.04;
    camera.position.set(eye.x + mouse.sx * 0.35, eye.y - mouse.sy * 0.12, eye.z);
    camera.lookAt(aim);

    composer.render();
  }
  frame();

  (window as unknown as { __hata: unknown }).__hata = { scene, camera, renderer, eye, aim, fire, bloom };
}
