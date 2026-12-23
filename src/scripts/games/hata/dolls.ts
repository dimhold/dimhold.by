/* The people, and the cat. Turned like wooden dolls and dressed in painted
 * cloth: a bell of a skirt, a long shirt, a round head with two berries for
 * eyes. The same hand that would carve a батлейка puppet.
 */
import * as THREE from 'three';
import { apronCloth, crust, face, plaid, shirtCloth, sleeveCloth } from './tex';

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

function mat(map: THREE.Texture | null, color = 0xffffff, rough = 0.9): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  if (map) m.map = map;
  return m;
}

function shadowed<T extends THREE.Object3D>(o: T): T {
  o.traverse((m) => {
    if ((m as THREE.Mesh).isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return o;
}

export interface DollOpts {
  kind: 'woman' | 'man' | 'child';
  seed: number;
  skirt?: string;
  scarf?: number;
  hair?: number;
  hat?: boolean;
  beard?: string;
  vest?: number;
  /** each arm: [forward swing, sideways lift], radians */
  armL?: [number, number];
  armR?: [number, number];
  scale?: number;
}

export interface Doll {
  root: THREE.Group;
  head: THREE.Object3D;
  armL: THREE.Group;
  armR: THREE.Group;
}

function arm(side: number, y: number, x: number, len: number, sleeve: THREE.Material, skin: THREE.Material, pose: [number, number]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(side * x, y, 0);
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, len, 6, 12), sleeve);
  upper.position.y = -len / 2 - 0.02;
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.05, 12), mat(null, 0xa51d27, 0.8));
  cuff.position.y = -len - 0.03;
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), skin);
  hand.position.y = -len - 0.085;
  g.add(upper, cuff, hand);
  g.rotation.set(-pose[0], 0, side * (0.14 + pose[1]));
  return g;
}

export function doll(o: DollOpts): Doll {
  const root = new THREE.Group();
  const skinMat = mat(face(o.seed, '#e3b792', o.beard || ''), 0xffffff, 0.7);
  const plainSkin = mat(null, 0xe3b792, 0.7);
  const shirt = mat(shirtCloth(o.seed + 1));
  const sleeve = mat(sleeveCloth(o.seed + 2));
  const woman = o.kind === 'woman';
  const waist = woman ? 0.86 : 0.9;

  if (woman) {
    const skirt = new THREE.Mesh(
      new THREE.LatheGeometry([V2(0.001, 0.03), V2(0.33, 0.03), V2(0.335, 0.07), V2(0.29, 0.3), V2(0.2, 0.62), V2(0.135, waist)], 40),
      mat(plaid(o.seed + 3, o.skirt || '#9d2329')),
    );
    const apron = new THREE.Mesh(
      new THREE.LatheGeometry([V2(0.33, 0.13), V2(0.3, 0.3), V2(0.208, 0.62), V2(0.142, waist)], 16, -0.62, 1.24),
      new THREE.MeshStandardMaterial({ map: apronCloth(o.seed + 4), roughness: 0.9, side: THREE.DoubleSide }),
    );
    const boots = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 20), mat(null, 0x1c1410));
    boots.position.y = 0.025;
    root.add(skirt, apron, boots);
  } else {
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.62, 14), mat(null, 0x8b8472));
      leg.position.set(s * 0.085, 0.5, 0);
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.085, 0.3, 14), mat(null, 0x1c1410, 0.5));
      boot.position.set(s * 0.085, 0.15, 0);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), mat(null, 0x1c1410, 0.5));
      toe.scale.set(1, 0.55, 1.5);
      toe.position.set(s * 0.085, 0.045, 0.05);
      root.add(leg, boot, toe);
    }
  }

  /* the shirt: out over the trousers on a man, tucked on a woman */
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(
      woman
        ? [V2(0.135, waist), V2(0.165, waist + 0.12), V2(0.17, waist + 0.3), V2(0.12, waist + 0.44), V2(0.055, waist + 0.5)]
        : [V2(0.2, 0.62), V2(0.185, 0.74), V2(0.15, waist), V2(0.175, waist + 0.14), V2(0.178, waist + 0.28), V2(0.12, waist + 0.42), V2(0.055, waist + 0.48)],
      36,
    ),
    shirt,
  );
  root.add(body);

  if (woman) {
    const vest = new THREE.Mesh(
      new THREE.LatheGeometry([V2(0.141, waist), V2(0.172, waist + 0.12), V2(0.177, waist + 0.3), V2(0.15, waist + 0.37)], 30, 0.34, Math.PI * 2 - 0.68),
      new THREE.MeshStandardMaterial({ color: o.vest ?? 0x2b1b1e, roughness: 0.85, side: THREE.DoubleSide }),
    );
    root.add(vest);
  }
  const belt = new THREE.Mesh(new THREE.TorusGeometry(woman ? 0.14 : 0.155, 0.018, 8, 30), mat(null, 0xa51d27, 0.7));
  belt.rotation.x = Math.PI / 2;
  belt.position.y = waist + 0.005;
  root.add(belt);
  if (!woman) {
    const end = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.012), mat(null, 0xa51d27, 0.7));
    end.position.set(0.09, waist - 0.1, 0.15);
    root.add(end);
  }

  const shoulder = waist + 0.36;
  const armL = arm(-1, shoulder, 0.165, 0.46, sleeve, plainSkin, o.armL || [0, 0]);
  const armR = arm(1, shoulder, 0.165, 0.46, sleeve, plainSkin, o.armR || [0, 0]);
  root.add(armL, armR);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.08, 12), plainSkin);
  neck.position.y = waist + 0.5;
  root.add(neck);

  const head = new THREE.Group();
  head.position.y = waist + 0.65;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), skinMat);
  skull.scale.set(1, 1.06, 1);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), plainSkin);
  nose.position.set(0, -0.012, 0.128);
  head.add(skull, nose);

  if (woman) {
    /* the хустка: over the crown, down behind, knotted under the chin */
    const scarfM = new THREE.MeshStandardMaterial({ color: o.scarf ?? 0xb0242c, roughness: 0.85, side: THREE.DoubleSide });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.142, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), scarfM);
    cap.rotation.x = -0.52;
    cap.scale.set(1.02, 1.08, 1.04);
    const tailpiece = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4, 1), scarfM);
    tailpiece.position.set(0, -0.14, -0.1);
    tailpiece.rotation.x = 0.35;
    tailpiece.scale.set(1.1, 1, 0.45);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), scarfM);
    knot.position.set(0, -0.135, 0.085);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.02, 8, 24, Math.PI * 1.25), scarfM);
    band.rotation.set(0, 0, -Math.PI * 0.125 - Math.PI / 2 + Math.PI);
    band.scale.set(1, 1.08, 1);
    head.add(cap, tailpiece, knot, band);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.137, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.47), mat(null, o.hair ?? 0x3a2416, 0.95));
    hair.rotation.x = -0.34;
    hair.scale.set(1.02, 1.08, 1.03);
    head.add(hair);
    if (o.hat) {
      const straw = mat(null, 0xc9a45a, 0.95);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.015, 28), straw);
      brim.position.y = 0.09;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.11, 24), straw);
      crown.position.y = 0.15;
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.025, 24), mat(null, 0x2a1d1a));
      ribbon.position.y = 0.108;
      head.add(brim, crown, ribbon);
    }
  }
  root.add(head);

  const k = o.scale ?? (o.kind === 'child' ? 0.68 : 1);
  root.scale.setScalar(k);
  if (o.kind === 'child') head.scale.setScalar(1.22);
  return { root: shadowed(root), head, armL, armR };
}

/* ---------------------------------------------------------------- the cat -- */

export function breadCat(seed: number): THREE.Group {
  const cat = new THREE.Group();
  const bread = mat(crust(seed), 0xffffff, 0.72);
  const stick = mat(null, 0xd9c08c, 0.8);
  const sala = new THREE.MeshStandardMaterial({ color: 0xf6ece4, roughness: 0.45 });
  const berry = new THREE.MeshStandardMaterial({ color: 0x181425, roughness: 0.25 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), bread);
  body.scale.set(0.3, 0.185, 0.19);

  const head = new THREE.Group();
  head.position.set(-0.335, 0.035, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 24), bread);
  skull.scale.set(1, 0.94, 0.98);
  head.add(skull);
  /* вушкі з сала */
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.11, 3, 1), sala);
    ear.position.set(-0.015, 0.145, s * 0.075);
    ear.rotation.set(s * 0.32, Math.PI / 6, 0);
    ear.scale.set(1.35, 1.4, 0.5);
    head.add(ear);
    /* вочкі з сушаных чарніц */
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), berry);
    eye.position.set(-0.118, 0.03, s * 0.055);
    eye.scale.set(0.7, 1, 1);
    head.add(eye);
    /* вусы: thin sticks, three a side */
    for (let i = -1; i <= 1; i++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.19, 5), stick);
      w.position.set(-0.13, -0.035 + i * 0.012, s * 0.1);
      w.rotation.set(Math.PI / 2 + i * 0.16 * s, 0, 0.25);
      head.add(w);
    }
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), berry);
  nose.position.set(-0.142, -0.012, 0);
  head.add(nose);

  /* paws: four loaves on skewers, hanging */
  const paws = new THREE.Group();
  for (const [x, z] of [
    [-0.17, 0.085],
    [-0.15, -0.085],
    [0.15, 0.085],
    [0.17, -0.085],
  ]) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 14), bread);
    paw.scale.set(1, 1.25, 1);
    paw.position.set(x, -0.215, z);
    const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 5), stick);
    skewer.position.set(x, -0.15, z);
    paws.add(paw, skewer);
  }

  /* хвост са свойскай каўбасы */
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.27, 0.02, 0),
    new THREE.Vector3(0.38, 0.07, 0.01),
    new THREE.Vector3(0.45, 0.2, 0.02),
    new THREE.Vector3(0.42, 0.33, 0.02),
    new THREE.Vector3(0.33, 0.37, 0.01),
  ]);
  const sausage = new THREE.MeshStandardMaterial({ color: 0x6b2416, roughness: 0.32 });
  const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.034, 14, false), sausage);
  for (const t of [0, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), sausage);
    cap.position.copy(curve.getPoint(t));
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.03, 6), stick);
    tie.position.copy(curve.getPoint(t)).add(new THREE.Vector3(t ? -0.03 : -0.02, t ? 0.012 : -0.01, 0));
    tie.rotation.z = Math.PI / 2;
    tail.add(cap, tie);
  }
  tail.name = 'tail';

  cat.add(body, head, paws, tail);
  return shadowed(cat);
}
