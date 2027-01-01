import * as THREE from 'three';
import {
  createAircraftTextures,
  createBalloonTextures,
  createCruiseTextures,
  createParachuteTextures,
  createRaftTextures,
  createRockTextures,
  createSoftGlowTexture,
  createWickerTextures,
} from './textures';

export interface SceneDimensions {
  halfW: number;
  halfH: number;
  isMobile: boolean;
}

export interface AdventureState {
  // 1. Jet (right -> left)
  jetAlpha: number;
  jetProgress: number;
  jetBeacon: number;
  jetSpin: number;

  // 2. Bungee (outer right edge)
  bungeeAlpha: number;
  bungeeEnter: number;
  bungeeLean: number;
  bungeeDrop: number;
  bungeeSway: number;

  // 3. Skydiver
  skyAlpha: number;
  skyDrop: number;
  skyDrift: number;
  skyChute: number;
  skySwing: number;
  skySpin: number;

  // 4. River Rafting
  raftAlpha: number;
  raftProgress: number;
  raftBob: number;
  raftPaddle: number;

  // 5. Hot Air Balloon
  balloonAlpha: number;
  balloonProgress: number;
  balloonBurner: number;
  balloonSway: number;

  // 6. Cruise Liner
  cruiseAlpha: number;
  cruiseProgress: number;
  cruiseBob: number;
  cruiseSmoke: number;

  // 7. Himalayan Cable Car / Gondola
  gondolaAlpha: number;
  gondolaProgress: number;
  gondolaSway: number;
}

export function createInitialAdventureState(): AdventureState {
  return {
    jetAlpha: 0,
    jetProgress: 0,
    jetBeacon: 0,
    jetSpin: 0,

    bungeeAlpha: 0,
    bungeeEnter: 0,
    bungeeLean: 0,
    bungeeDrop: 0,
    bungeeSway: 0,

    skyAlpha: 0,
    skyDrop: 0,
    skyDrift: 0,
    skyChute: 0,
    skySwing: 0,
    skySpin: 0,

    raftAlpha: 0,
    raftProgress: 0,
    raftBob: 0,
    raftPaddle: 0,

    balloonAlpha: 0,
    balloonProgress: 0,
    balloonBurner: 0,
    balloonSway: 0,

    cruiseAlpha: 0,
    cruiseProgress: 0,
    cruiseBob: 0,
    cruiseSmoke: 0,

    gondolaAlpha: 0,
    gondolaProgress: 0,
    gondolaSway: 0,
  };
}

function setGroupOpacity(group: THREE.Object3D, alpha: number) {
  const visible = alpha > 0.01;
  group.visible = visible;
  if (!visible) {
    group.userData.lastAlpha = 0;
    return;
  }
  // Skip expensive recursive traverse when opacity hasn't meaningfully changed
  const prev = (group.userData.lastAlpha as number | undefined) ?? -1;
  if (Math.abs(prev - alpha) < 0.006) return;
  group.userData.lastAlpha = alpha;

  group.traverse((child) => {
    const mesh = child as THREE.Mesh | THREE.Sprite | THREE.Line;
    const mat = mesh.material as THREE.Material & {
      opacity?: number;
      userData: { baseOpacity?: number };
    };
    if (!mat) return;
    if (mat.userData.baseOpacity === undefined) {
      mat.userData.baseOpacity = mat.opacity ?? 1;
    }
    if (typeof mat.opacity === 'number') {
      mat.opacity = mat.userData.baseOpacity * alpha;
    }
  });
}

export interface AdventureWorldOptions {
  lowEnd?: boolean;
}

export interface AdventureWorld {
  root: THREE.Group;
  update: (s: AdventureState, d: SceneDimensions, elapsed: number) => void;
  dispose: () => void;
}

export function buildAdventureWorld(opts?: AdventureWorldOptions): AdventureWorld {
  const lowEnd = Boolean(opts?.lowEnd);
  const texOpts = { lowEnd };
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const glowTex = trackTex(createSoftGlowTexture(texOpts));

  // ════════════════════════════════════════════════════════════════
  // 1. PASSENGER TOURING PROP PLANE (High-wing light charter / holiday plane)
  // ════════════════════════════════════════════════════════════════
  const jetGroup = new THREE.Group();
  const jetTex = createAircraftTextures(texOpts);
  trackTex(jetTex.map);
  trackTex(jetTex.emissiveMap);
  trackTex(jetTex.bumpMap);

  const fuselagePts = [
    new THREE.Vector2(0.0, 2.85), // nose tip
    new THREE.Vector2(0.32, 2.65),
    new THREE.Vector2(0.54, 2.1),
    new THREE.Vector2(0.68, 1.35), // wide passenger cabin
    new THREE.Vector2(0.68, -0.55),
    new THREE.Vector2(0.52, -1.65),
    new THREE.Vector2(0.28, -2.75),
    new THREE.Vector2(0.12, -3.2), // tail cone
  ];
  const fuselageGeo = new THREE.LatheGeometry(fuselagePts, 28);
  fuselageGeo.rotateZ(Math.PI / 2); // nose faces -X (left)
  const fuselageMat = new THREE.MeshStandardMaterial({
    map: jetTex.map,
    bumpMap: jetTex.bumpMap,
    bumpScale: 0.04,
    emissive: new THREE.Color('#ffbd59'),
    emissiveMap: jetTex.emissiveMap,
    emissiveIntensity: 1.25,
    metalness: 0.35,
    roughness: 0.3,
    transparent: true,
    opacity: 1,
  });
  const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselage.scale.set(1, 1.06, 0.92);
  jetGroup.add(fuselage);

  // Panoramic curved cockpit windshield
  const cockpitGeo = new THREE.SphereGeometry(0.52, 20, 14);
  cockpitGeo.scale(1.1, 0.62, 0.88);
  const cockpitMat = new THREE.MeshPhysicalMaterial({
    color: '#062628',
    metalness: 0.85,
    roughness: 0.08,
    clearcoat: 1,
    transparent: true,
    opacity: 0.94,
  });
  const cockpit = new THREE.Mesh(cockpitGeo, cockpitMat);
  cockpit.position.set(-1.35, 0.42, 0);
  jetGroup.add(cockpit);

  // High-mounted sightseeing straight wing (classic passenger prop plane)
  const wingGeo = new THREE.BoxGeometry(1.45, 0.14, 7.6);
  const wingMat = new THREE.MeshStandardMaterial({
    color: '#f2f6f6',
    metalness: 0.32,
    roughness: 0.32,
    transparent: true,
    opacity: 1,
  });
  const highWing = new THREE.Mesh(wingGeo, wingMat);
  highWing.position.set(-0.2, 0.72, 0);
  jetGroup.add(highWing);

  // Teal/amber wingtip fairings
  const amberMat = new THREE.MeshStandardMaterial({
    color: '#f08a00',
    metalness: 0.25,
    roughness: 0.32,
    transparent: true,
    opacity: 1,
  });
  const tipGeo = new THREE.BoxGeometry(1.42, 0.18, 0.32);
  const rTip = new THREE.Mesh(tipGeo, amberMat);
  rTip.position.set(-0.2, 0.73, 3.85);
  jetGroup.add(rTip);
  const lTip = rTip.clone();
  lTip.position.z = -3.85;
  jetGroup.add(lTip);

  // Diagonal wing struts (signature light passenger plane silhouette)
  const strutGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.95, 8);
  const strutMat = new THREE.MeshStandardMaterial({
    color: '#067779',
    metalness: 0.55,
    roughness: 0.3,
    transparent: true,
    opacity: 1,
  });
  [1, -1].forEach((side) => {
    const strut = new THREE.Mesh(strutGeo, strutMat.clone());
    strut.position.set(-0.22, 0.18, side * 1.15);
    strut.rotation.x = side * 0.92;
    jetGroup.add(strut);
  });

  // Vertical tail fin (amber accent)
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(0.85, 1.55);
  tailShape.lineTo(1.55, 1.5);
  tailShape.lineTo(1.3, 0);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  const tailFin = new THREE.Mesh(tailGeo, amberMat.clone());
  tailFin.position.set(1.85, 0.18, -0.055);
  jetGroup.add(tailFin);

  // Straight horizontal stabilizer
  const stabGeo = new THREE.BoxGeometry(0.8, 0.08, 3.1);
  const stab = new THREE.Mesh(stabGeo, wingMat.clone());
  stab.position.set(2.75, 0.16, 0);
  jetGroup.add(stab);

  // Fixed landing gear legs & wheels
  const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14);
  wheelGeo.rotateX(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: '#182426',
    roughness: 0.85,
    metalness: 0.1,
    transparent: true,
    opacity: 1,
  });
  const gearLegGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.72, 8);
  [0.72, -0.72].forEach((zOff) => {
    const leg = new THREE.Mesh(gearLegGeo, strutMat.clone());
    leg.position.set(-0.35, -0.62, zOff * 0.82);
    leg.rotation.x = zOff > 0 ? -0.35 : 0.35;
    jetGroup.add(leg);
    const wheel = new THREE.Mesh(wheelGeo, tireMat.clone());
    wheel.position.set(-0.35, -0.92, zOff);
    jetGroup.add(wheel);
  });

  // Nose spinner cone + spinning 3-blade propeller + blur disc
  const propPivot = new THREE.Group();
  propPivot.position.set(-2.96, 0.0, 0);

  const spinnerGeo = new THREE.ConeGeometry(0.24, 0.52, 16);
  spinnerGeo.rotateZ(Math.PI / 2);
  const spinner = new THREE.Mesh(spinnerGeo, amberMat.clone());
  spinner.position.x = -0.1;
  propPivot.add(spinner);

  const bladeGeo = new THREE.BoxGeometry(0.06, 1.32, 0.16);
  const bladeMat = new THREE.MeshStandardMaterial({
    color: '#132022',
    metalness: 0.65,
    roughness: 0.28,
    transparent: true,
    opacity: 1,
  });
  for (let i = 0; i < 3; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.x = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(bladeGeo, bladeMat.clone());
    blade.position.y = 0.66;
    blade.rotation.y = 0.22;
    bladeWrap.add(blade);
    propPivot.add(bladeWrap);
  }
  const propDiscGeo = new THREE.CircleGeometry(1.32, 28);
  propDiscGeo.rotateY(-Math.PI / 2);
  const propDisc = new THREE.Mesh(
    propDiscGeo,
    new THREE.MeshBasicMaterial({
      color: '#faf9f6',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  propPivot.add(propDisc);
  jetGroup.add(propPivot);
  const jetFans: THREE.Object3D[] = [propPivot];

  // Blinking amber strobe + nav light sprites
  const strobeMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: '#ffb347',
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const strobeSprite = new THREE.Sprite(strobeMat);
  strobeSprite.position.set(3.05, 1.72, 0);
  strobeSprite.scale.set(1.3, 1.3, 1);
  jetGroup.add(strobeSprite);

  const navRed = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: '#ff4757', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  navRed.position.set(-0.2, 0.74, 3.96);
  navRed.scale.set(0.75, 0.75, 1);
  jetGroup.add(navRed);

  const navGreen = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: '#2ed573', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  navGreen.position.set(-0.2, 0.74, -3.96);
  navGreen.scale.set(0.75, 0.75, 1);
  jetGroup.add(navGreen);

  // Soft breeze/vapor trail puff stream trailing behind the passenger plane
  const contrailGroup = new THREE.Group();
  const contrailPuffs: THREE.Sprite[] = [];
  const puffCount = lowEnd ? 12 : 20;
  for (let i = 0; i < puffCount; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 5 === 0 ? '#ffe7c2' : '#f4f9f9',
      transparent: true,
      opacity: 0.34 * (1 - i / puffCount),
      depthWrite: false,
    });
    const puff = new THREE.Sprite(mat);
    contrailPuffs.push(puff);
    contrailGroup.add(puff);
  }
  root.add(contrailGroup);
  root.add(jetGroup);

  // ════════════════════════════════════════════════════════════════
  // 2. BUNGEE JUMP (Striated 3D rock cliff + steel truss + articulated jumper)
  // ════════════════════════════════════════════════════════════════
  const bungeeGroup = new THREE.Group();
  const rockTex = createRockTextures(texOpts);
  trackTex(rockTex.map);
  trackTex(rockTex.bumpMap);

  const rockGeo = new THREE.DodecahedronGeometry(3.4, 2);
  rockGeo.scale(1.15, 2.35, 0.9);
  const rockMat = new THREE.MeshStandardMaterial({
    map: rockTex.map,
    bumpMap: rockTex.bumpMap,
    bumpScale: 0.25,
    roughness: 0.92,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
  const cliff = new THREE.Mesh(rockGeo, rockMat);
  cliff.position.set(3.2, -2.5, -0.8);
  bungeeGroup.add(cliff);

  // Steel truss jump platform extending leftward from cliff
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#d8e3e4',
    metalness: 0.72,
    roughness: 0.28,
    transparent: true,
    opacity: 1,
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 1.35), steelMat);
  deck.position.set(0.3, 4.1, 0);
  bungeeGroup.add(deck);

  // Amber safety tip on jump deck
  const deckTip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 1.4), amberMat.clone());
  deckTip.position.set(-1.65, 4.1, 0);
  bungeeGroup.add(deckTip);

  // Diagonal truss beams & tower upright
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 12), steelMat.clone());
  pillar.position.set(1.6, 1.8, 0.45);
  bungeeGroup.add(pillar);
  const pillarBack = pillar.clone();
  pillarBack.position.z = -0.45;
  bungeeGroup.add(pillarBack);

  const braceGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8);
  const brace = new THREE.Mesh(braceGeo, steelMat.clone());
  brace.position.set(-0.05, 2.75, 0.45);
  brace.rotation.z = -0.78;
  bungeeGroup.add(brace);
  const braceBack = brace.clone();
  braceBack.position.z = -0.45;
  bungeeGroup.add(braceBack);

  // Beacon atop crane pole
  const cranePole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 8), steelMat.clone());
  cranePole.position.set(1.6, 5.05, 0);
  bungeeGroup.add(cranePole);
  const craneBeacon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: '#ffaa33', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  craneBeacon.position.set(1.6, 6.0, 0);
  craneBeacon.scale.set(1.3, 1.3, 1);
  bungeeGroup.add(craneBeacon);

  // Dynamic 3D elastic bungee cord (cylinder scaled live between anchor & jumper)
  const cordGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 10);
  const cordMat = new THREE.MeshStandardMaterial({
    color: '#f6a030',
    emissive: '#d96f00',
    emissiveIntensity: 0.4,
    roughness: 0.45,
    transparent: true,
    opacity: 1,
  });
  const bungeeCord = new THREE.Mesh(cordGeo, cordMat);
  bungeeGroup.add(bungeeCord);

  // Articulated 3D jumper figure
  const jumper = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: '#f08a00', roughness: 0.5, metalness: 0.1, transparent: true, opacity: 1 });
  const gearMat = new THREE.MeshStandardMaterial({ color: '#faf9f6', roughness: 0.35, metalness: 0.25, transparent: true, opacity: 1 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.65, 8, 14), suitMat);
  jumper.add(torso);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), gearMat);
  helmet.position.set(0, 0.72, 0);
  jumper.add(helmet);
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#042022', metalness: 0.9, roughness: 0.1, transparent: true, opacity: 1 })
  );
  visor.position.set(-0.14, 0.72, 0);
  jumper.add(visor);

  const armGeo = new THREE.CapsuleGeometry(0.11, 0.58, 6, 10);
  const leftArm = new THREE.Mesh(armGeo, gearMat.clone());
  leftArm.position.set(0, 0.22, -0.44);
  leftArm.rotation.x = -0.85;
  jumper.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, gearMat.clone());
  rightArm.position.set(0, 0.22, 0.44);
  rightArm.rotation.x = 0.85;
  jumper.add(rightArm);

  const legGeo = new THREE.CapsuleGeometry(0.12, 0.62, 6, 10);
  const leftLeg = new THREE.Mesh(legGeo, suitMat.clone());
  leftLeg.position.set(0, -0.78, -0.15);
  jumper.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, suitMat.clone());
  rightLeg.position.set(0, -0.78, 0.15);
  jumper.add(rightLeg);

  bungeeGroup.add(jumper);
  root.add(bungeeGroup);

  // ════════════════════════════════════════════════════════════════
  // 3. SKYDIVING (3D ram-air / dome canopy + suspension lines + diver)
  // ════════════════════════════════════════════════════════════════
  const skyGroup = new THREE.Group();
  const chuteGroup = new THREE.Group();
  const chuteTex = createParachuteTextures(texOpts);
  trackTex(chuteTex.map);
  trackTex(chuteTex.bumpMap);

  const canopyGeo = new THREE.SphereGeometry(2.85, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.46);
  canopyGeo.scale(1.18, 0.82, 0.88);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: chuteTex.map,
    bumpMap: chuteTex.bumpMap,
    bumpScale: 0.08,
    emissive: new THREE.Color('#ffaa44'),
    emissiveMap: chuteTex.map,
    emissiveIntensity: 0.28,
    roughness: 0.58,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.set(0, 3.0, 0);
  chuteGroup.add(canopy);

  // 8 taut suspension lines
  const linePositions: number[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const rx = Math.cos(angle) * 3.15;
    const rz = Math.sin(angle) * 2.25;
    linePositions.push(rx, 3.15, rz, i < 4 ? -0.18 : 0.18, 0.35, i % 2 === 0 ? -0.15 : 0.15);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: '#faf9f6', transparent: true, opacity: 0.72 });
  chuteGroup.add(new THREE.LineSegments(lineGeo, lineMat));
  skyGroup.add(chuteGroup);

  // Skydiver figure + backpack rig
  const diver = new THREE.Group();
  const diverTorso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.68, 8, 12),
    new THREE.MeshStandardMaterial({ color: '#067779', roughness: 0.45, metalness: 0.1, transparent: true, opacity: 1 })
  );
  diver.add(diverTorso);
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.65, 0.28),
    new THREE.MeshStandardMaterial({ color: '#f08a00', roughness: 0.5, transparent: true, opacity: 1 })
  );
  pack.position.set(0, 0.08, -0.26);
  diver.add(pack);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), gearMat.clone());
  dHead.position.set(0, 0.74, 0);
  diver.add(dHead);
  const dLeftArm = new THREE.Mesh(armGeo, amberMat.clone());
  dLeftArm.position.set(-0.42, 0.35, 0);
  diver.add(dLeftArm);
  const dRightArm = new THREE.Mesh(armGeo, amberMat.clone());
  dRightArm.position.set(0.42, 0.35, 0);
  diver.add(dRightArm);
  const dLeftLeg = new THREE.Mesh(legGeo, gearMat.clone());
  dLeftLeg.position.set(-0.18, -0.78, 0);
  dLeftLeg.rotation.z = -0.18;
  diver.add(dLeftLeg);
  const dRightLeg = new THREE.Mesh(legGeo, gearMat.clone());
  dRightLeg.position.set(0.18, -0.78, 0);
  dRightLeg.rotation.z = 0.18;
  diver.add(dRightLeg);
  skyGroup.add(diver);
  root.add(skyGroup);

  // ════════════════════════════════════════════════════════════════
  // 4. WHITE-WATER RIVER RAFTING (Big ribbed 3D raft + 4 paddlers + splash wake)
  // ════════════════════════════════════════════════════════════════
  const raftGroup = new THREE.Group();
  const raftTex = createRaftTextures(texOpts);
  trackTex(raftTex.map);
  trackTex(raftTex.bumpMap);

  const hullGeo = new THREE.TorusGeometry(2.1, 0.54, 18, 40);
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.scale(1.52, 0.88, 0.82);
  const hullMat = new THREE.MeshStandardMaterial({
    map: raftTex.map,
    bumpMap: raftTex.bumpMap,
    bumpScale: 0.1,
    roughness: 0.36,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
  const raftHull = new THREE.Mesh(hullGeo, hullMat);
  raftGroup.add(raftHull);

  // Raft floor & inner teal thwarts
  const floorGeo = new THREE.CylinderGeometry(1.75, 1.75, 0.18, 28);
  floorGeo.scale(1.5, 1, 0.78);
  const floorMat = new THREE.MeshStandardMaterial({ color: '#073c3f', roughness: 0.72, transparent: true, opacity: 1 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.22;
  raftGroup.add(floor);

  const raftPaddles: THREE.Group[] = [];
  const paddlerOffsets: Array<[number, number, string]> = [
    [-1.4, 0.95, '#faf9f6'],
    [-0.1, 1.05, '#7ac7c9'],
    [1.15, 0.95, '#faf9f6'],
    [0.55, -0.95, '#7ac7c9'],
  ];
  const paddleBladeGeo = new THREE.BoxGeometry(0.14, 0.65, 0.28);
  const paddleShaftGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8);
  const woodMat = new THREE.MeshStandardMaterial({ color: '#deb075', roughness: 0.55, transparent: true, opacity: 1 });

  paddlerOffsets.forEach(([px, pz, vestHex], i) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.55, pz);
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 0.45, 6, 10),
      new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.5, transparent: true, opacity: 1 })
    );
    pGroup.add(body);
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), amberMat.clone());
    pHead.position.y = 0.52;
    pGroup.add(pHead);

    const oarPivot = new THREE.Group();
    oarPivot.position.set(0.15, 0.05, pz > 0 ? 0.35 : -0.35);
    const shaft = new THREE.Mesh(paddleShaftGeo, woodMat.clone());
    shaft.position.y = -0.55;
    shaft.rotation.x = pz > 0 ? 0.55 : -0.55;
    oarPivot.add(shaft);
    const blade = new THREE.Mesh(paddleBladeGeo, amberMat.clone());
    blade.position.set(0, -1.4, pz > 0 ? 0.5 : -0.5);
    blade.rotation.x = pz > 0 ? 0.55 : -0.55;
    oarPivot.add(blade);
    pGroup.add(oarPivot);
    raftPaddles.push(oarPivot);
    raftGroup.add(pGroup);
    // Tiny alternating offset
    oarPivot.userData.phaseOffset = i * 0.9;
  });

  // Trailing water splash & foam spray sprites
  const wakeSprites: THREE.Sprite[] = [];
  const wakeCount = lowEnd ? 10 : 16;
  for (let i = 0; i < wakeCount; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 3 === 0 ? '#7ac7c9' : '#ffffff',
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(sMat);
    wakeSprites.push(sp);
    raftGroup.add(sp);
  }
  root.add(raftGroup);

  // ════════════════════════════════════════════════════════════════
  // 5. HOT AIR BALLOON (Massive ribbed glowing envelope + wicker basket)
  // ════════════════════════════════════════════════════════════════
  const balloonGroup = new THREE.Group();
  const balloonTex = createBalloonTextures(texOpts);
  trackTex(balloonTex.map);
  trackTex(balloonTex.emissiveMap);
  trackTex(balloonTex.bumpMap);

  const bPts = [
    new THREE.Vector2(0.0, 5.2),
    new THREE.Vector2(1.4, 5.05),
    new THREE.Vector2(2.6, 4.3),
    new THREE.Vector2(3.35, 3.0),
    new THREE.Vector2(3.38, 1.8),
    new THREE.Vector2(2.85, 0.6),
    new THREE.Vector2(1.85, -0.55),
    new THREE.Vector2(0.95, -1.45),
    new THREE.Vector2(0.75, -1.8),
  ];
  const envGeo = new THREE.LatheGeometry(bPts, 36);
  const envMat = new THREE.MeshStandardMaterial({
    map: balloonTex.map,
    bumpMap: balloonTex.bumpMap,
    bumpScale: 0.14,
    emissive: new THREE.Color('#ffaa38'),
    emissiveMap: balloonTex.emissiveMap,
    emissiveIntensity: 0.8,
    roughness: 0.62,
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });
  const envelope = new THREE.Mesh(envGeo, envMat);
  envelope.position.y = 0.8;
  balloonGroup.add(envelope);

  // Burner glow sprite + real PointLight illuminating the basket!
  const burnerSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffbe4f',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  burnerSprite.position.set(0, -1.25, 0);
  burnerSprite.scale.set(2.4, 2.4, 1);
  balloonGroup.add(burnerSprite);

  const burnerLight = new THREE.PointLight('#ff9d2e', 6, 12, 1.6);
  burnerLight.position.set(0, -1.35, 0.6);
  balloonGroup.add(burnerLight);

  // Woven wicker basket
  const wickerTex = createWickerTextures(texOpts);
  trackTex(wickerTex.map);
  trackTex(wickerTex.bumpMap);
  const basketMat = new THREE.MeshStandardMaterial({
    map: wickerTex.map,
    bumpMap: wickerTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.88,
    transparent: true,
    opacity: 1,
  });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.08, 1.15), basketMat);
  basket.position.y = -2.7;
  balloonGroup.add(basket);

  // 4 cables connecting skirt to basket
  const cabPositions = [
    -0.62, -1.0, -0.5, -0.62, -2.18, -0.5,
    0.62, -1.0, -0.5, 0.62, -2.18, -0.5,
    -0.62, -1.0, 0.5, -0.62, -2.18, 0.5,
    0.62, -1.0, 0.5, 0.62, -2.18, 0.5,
  ];
  const cabGeo = new THREE.BufferGeometry();
  cabGeo.setAttribute('position', new THREE.Float32BufferAttribute(cabPositions, 3));
  balloonGroup.add(new THREE.LineSegments(cabGeo, new THREE.LineBasicMaterial({ color: '#c4b8a6', transparent: true, opacity: 0.85 })));
  root.add(balloonGroup);

  // ════════════════════════════════════════════════════════════════
  // 6. LUXURY CRUISE LINER (Multi-deck illuminated ship on horizon)
  // ════════════════════════════════════════════════════════════════
  const cruiseGroup = new THREE.Group();
  const cruiseTex = createCruiseTextures(texOpts);
  trackTex(cruiseTex.map);
  trackTex(cruiseTex.emissiveMap);

  // Lower dark teal hull facing left (-X)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-5.8, 0.35);
  hullShape.quadraticCurveTo(-5.1, -0.65, -3.5, -0.85);
  hullShape.lineTo(4.9, -0.85);
  hullShape.lineTo(5.3, 0.55);
  hullShape.lineTo(-4.8, 0.55);
  hullShape.closePath();
  const shipHullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 2 });
  shipHullGeo.translate(0, 0, -0.95);
  const shipHull = new THREE.Mesh(
    shipHullGeo,
    new THREE.MeshStandardMaterial({ color: '#053a3d', roughness: 0.38, metalness: 0.45, transparent: true, opacity: 1 })
  );
  cruiseGroup.add(shipHull);

  // Glowing terraced upper cabin decks
  const deckMat = new THREE.MeshStandardMaterial({
    map: cruiseTex.map,
    emissive: new THREE.Color('#ffcb72'),
    emissiveMap: cruiseTex.emissiveMap,
    emissiveIntensity: 1.35,
    roughness: 0.32,
    metalness: 0.18,
    transparent: true,
    opacity: 1,
  });
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.3, 1.75), deckMat);
  deck1.position.set(0.35, 1.15, 0);
  cruiseGroup.add(deck1);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.85, 1.55), deckMat.clone());
  deck2.position.set(0.65, 2.2, 0);
  cruiseGroup.add(deck2);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.6, 1.95), gearMat.clone());
  bridge.position.set(-2.35, 2.35, 0);
  cruiseGroup.add(bridge);

  // Amber & teal funnel
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.35, 14), amberMat.clone());
  funnel.position.set(2.3, 3.1, 0);
  funnel.rotation.z = -0.22;
  cruiseGroup.add(funnel);
  const funnelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.45, 0.35, 14), new THREE.MeshStandardMaterial({ color: '#042022', roughness: 0.4, transparent: true, opacity: 1 }));
  funnelCap.position.set(2.44, 3.7, 0);
  funnelCap.rotation.z = -0.22;
  cruiseGroup.add(funnelCap);

  // Funnel smoke wisps + bow water shimmer
  const shipSmoke: THREE.Sprite[] = [];
  const smokeCount = lowEnd ? 5 : 8;
  for (let i = 0; i < smokeCount; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#e2eeee', transparent: true, opacity: 0.24, depthWrite: false }));
    shipSmoke.push(sp);
    cruiseGroup.add(sp);
  }
  const shipWake = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: '#ffe0a3', transparent: true, opacity: 0.35, depthWrite: false })
  );
  shipWake.position.set(-4.2, -0.78, 0);
  shipWake.scale.set(4.5, 0.9, 1);
  cruiseGroup.add(shipWake);
  root.add(cruiseGroup);

  // ════════════════════════════════════════════════════════════════
  // 7. HIMALAYAN CABLE CAR / GONDOLA (Shimla / Manali tribute)
  // ════════════════════════════════════════════════════════════════
  const gondolaGroup = new THREE.Group();
  // Diagonal haul cable spanning full scene
  const cableGeo = new THREE.CylinderGeometry(0.045, 0.045, 42, 8);
  cableGeo.rotateZ(-(Math.PI / 2 - 0.14));
  const cable = new THREE.Mesh(
    cableGeo,
    new THREE.MeshStandardMaterial({ color: '#d6e3e3', metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.72 })
  );
  cable.position.set(0, 1.5, 0);
  gondolaGroup.add(cable);

  const cabinPivot = new THREE.Group();
  // Pulley carriage & curved hanger arm
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.42), steelMat.clone());
  bogie.position.set(0, 0.18, 0);
  cabinPivot.add(bogie);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 10), steelMat.clone());
  arm.position.set(0, -1.0, 0);
  cabinPivot.add(arm);

  // Cabin shell (amber roof + teal base + warm lit panoramic glass)
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 1.85), amberMat.clone());
  cabRoof.position.set(0, -2.15, 0);
  cabinPivot.add(cabRoof);
  const cabBase = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.72, 1.78), new THREE.MeshStandardMaterial({ color: '#067779', roughness: 0.34, metalness: 0.35, transparent: true, opacity: 1 }));
  cabBase.position.set(0, -3.55, 0);
  cabinPivot.add(cabBase);
  const cabGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 1.05, 1.65),
    new THREE.MeshStandardMaterial({
      color: '#ffe5aa',
      emissive: '#ffb84d',
      emissiveIntensity: 1.1,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.82,
    })
  );
  cabGlass.position.set(0, -2.75, 0);
  cabinPivot.add(cabGlass);

  // Warm interior glow halo
  const cabGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: '#ffc25c', transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  cabGlow.position.set(0, -2.75, 0.9);
  cabGlow.scale.set(4.2, 2.6, 1);
  cabinPivot.add(cabGlow);

  gondolaGroup.add(cabinPivot);
  root.add(gondolaGroup);

  // ════════════════════════════════════════════════════════════════
  // FRAME UPDATE
  // ════════════════════════════════════════════════════════════════
  const update = (s: AdventureState, d: SceneDimensions, elapsed: number) => {
    const scaleBase = d.isMobile ? 0.44 : Math.min(0.92, Math.max(0.68, d.halfW / 15.8));

    // 1. Light Passenger Prop Plane (Right -> Left)
    const jVisible = s.jetAlpha > 0.01;
    setGroupOpacity(jetGroup, s.jetAlpha);
    contrailGroup.visible = jVisible;
    if (jVisible) {
      const startX = d.halfW + 6.0 * scaleBase;
      const endX = -d.halfW - 6.0 * scaleBase;
      const jx = startX + (endX - startX) * s.jetProgress;
      const jy = (d.isMobile ? d.halfH * 0.62 : d.halfH * 0.56) + Math.sin(s.jetProgress * Math.PI) * 0.9;
      jetGroup.position.set(jx, jy, 0);
      jetGroup.scale.setScalar(scaleBase * 0.92);
      jetGroup.rotation.set(0.24, -0.06, -0.04 + s.jetProgress * 0.07);
      jetFans.forEach((f) => {
        f.rotation.x = s.jetSpin * 28 + elapsed * 18;
      });
      strobeSprite.scale.setScalar(0.85 + s.jetBeacon * 1.1);
      (strobeSprite.material as THREE.SpriteMaterial).opacity = s.jetAlpha * (0.25 + s.jetBeacon * 0.75);

      // Trail puffs behind passenger plane tail
      contrailPuffs.forEach((puff, i) => {
        const back = i * 0.48 * scaleBase;
        puff.position.set(jx + 2.9 * scaleBase + back, jy - i * 0.04 * scaleBase + Math.sin(elapsed * 2 + i) * 0.035, -0.2);
        const sz = (0.62 + i * 0.12) * scaleBase;
        puff.scale.set(sz, sz * 0.68, 1);
        (puff.material as THREE.SpriteMaterial).opacity = s.jetAlpha * 0.34 * Math.pow(1 - i / contrailPuffs.length, 1.35);
      });
    }

    // 2. Bungee Jump (Outer right edge)
    setGroupOpacity(bungeeGroup, s.bungeeAlpha);
    if (s.bungeeAlpha > 0.01) {
      const bScale = scaleBase * (d.isMobile ? 0.92 : 1.12);
      const slideIn = (1 - s.bungeeEnter) * 5.5;
      bungeeGroup.position.set(d.halfW - 1.45 * bScale + slideIn, d.isMobile ? 0.5 : 0.2, 0);
      bungeeGroup.scale.setScalar(bScale);

      const anchorX = -1.65;
      const anchorY = 3.95;
      const maxDrop = 7.4;
      const jx = anchorX - s.bungeeLean * 0.55 * (1 - Math.min(1, s.bungeeDrop * 6)) + s.bungeeSway * 0.95 * Math.min(1, s.bungeeDrop * 1.3);
      const jy = anchorY + 0.8 - s.bungeeDrop * maxDrop;
      jumper.position.set(jx, jy, 0);
      jumper.rotation.set(0, 0, s.bungeeDrop < 0.04 ? s.bungeeLean * 0.45 : Math.PI * Math.min(1, s.bungeeDrop * 2.1) + s.bungeeSway * 0.35);

      // Update elastic cord between anchor and jumper
      const dx = jx - anchorX;
      const dy = jy - anchorY;
      const len = Math.max(0.05, Math.hypot(dx, dy));
      bungeeCord.visible = s.bungeeDrop > 0.02;
      bungeeCord.position.set((anchorX + jx) / 2, (anchorY + jy) / 2, 0);
      bungeeCord.scale.set(Math.max(0.6, 1.1 - s.bungeeDrop * 0.35), len, Math.max(0.6, 1.1 - s.bungeeDrop * 0.35));
      bungeeCord.rotation.set(0, 0, Math.atan2(dx, -dy));
      (craneBeacon.material as THREE.SpriteMaterial).opacity = s.bungeeAlpha * (0.45 + 0.55 * Math.abs(Math.sin(elapsed * 4.5)));
    }

    // 3. Skydiver (Freefall -> Canopy opens -> Sweeping glide)
    setGroupOpacity(skyGroup, s.skyAlpha);
    if (s.skyAlpha > 0.01) {
      const skScale = scaleBase * 1.12;
      const sx = -d.halfW * 0.52 + s.skyDrift * (d.halfW * 0.92);
      const sy = d.halfH + 3.5 - s.skyDrop * (d.halfH * 1.72 + 2.5);
      skyGroup.position.set(sx, sy, 0.5);
      skyGroup.scale.setScalar(skScale);
      skyGroup.rotation.set(0.08, s.skySpin, s.skySwing);

      chuteGroup.visible = s.skyChute > 0.02;
      chuteGroup.scale.set(s.skyChute, s.skyChute, s.skyChute);
      // Arms spread wide in freefall, raise to risers once open
      dLeftArm.rotation.z = s.skyChute > 0.3 ? -2.4 : -1.25;
      dRightArm.rotation.z = s.skyChute > 0.3 ? 2.4 : 1.25;
    }

    // 4. River Rafting (Lower waterline, left -> right)
    setGroupOpacity(raftGroup, s.raftAlpha);
    if (s.raftAlpha > 0.01) {
      const rScale = scaleBase * 1.05;
      const rx = -d.halfW - 5.5 * rScale + s.raftProgress * (d.halfW * 2 + 11 * rScale);
      const ry = (d.isMobile ? -d.halfH * 0.62 : -d.halfH * 0.48) + Math.sin(s.raftBob * Math.PI * 2) * 0.28;
      raftGroup.position.set(rx, ry, 0.8);
      raftGroup.scale.setScalar(rScale);
      raftGroup.rotation.set(0.28 + Math.sin(s.raftBob * Math.PI * 2) * 0.05, 0.14, Math.cos(s.raftBob * Math.PI * 2) * 0.065);

      raftPaddles.forEach((oar) => {
        const ph = s.raftPaddle * Math.PI * 2 + (oar.userData.phaseOffset ?? 0);
        oar.rotation.z = Math.sin(ph) * 0.42;
      });

      wakeSprites.forEach((sp, i) => {
        const back = 2.6 + i * 0.48;
        const spread = Math.sin(elapsed * 5 + i * 1.3) * 0.25;
        sp.position.set(-back, -0.3 + Math.abs(Math.sin(elapsed * 4 + i)) * 0.22, spread + (i % 2 === 0 ? 0.8 : -0.8));
        const sz = 0.85 + (i % 4) * 0.32;
        sp.scale.set(sz * 1.4, sz * 0.65, 1);
        (sp.material as THREE.SpriteMaterial).opacity = s.raftAlpha * 0.55 * (1 - i / wakeSprites.length);
      });
    }

    // 5. Hot Air Balloon (Diagonal drift with pulsing burner glow!)
    setGroupOpacity(balloonGroup, s.balloonAlpha);
    if (s.balloonAlpha > 0.01) {
      const blScale = scaleBase * 1.08;
      const bx = -d.halfW * 0.62 + s.balloonProgress * (d.halfW * 1.18);
      const by = -d.halfH * 0.5 + s.balloonProgress * (d.halfH * 1.15);
      balloonGroup.position.set(bx, by, -0.5);
      balloonGroup.scale.setScalar(blScale);
      balloonGroup.rotation.set(0.05, elapsed * 0.22, s.balloonSway);

      const pulse = 0.65 + s.balloonBurner * 1.15;
      envMat.emissiveIntensity = pulse;
      burnerLight.intensity = 3.5 + s.balloonBurner * 10;
      burnerSprite.scale.setScalar(1.6 + s.balloonBurner * 2.1);
      (burnerSprite.material as THREE.SpriteMaterial).opacity = s.balloonAlpha * (0.28 + s.balloonBurner * 0.68);
    }

    // 6. Luxury Cruise Liner (Right -> Left across horizon)
    setGroupOpacity(cruiseGroup, s.cruiseAlpha);
    if (s.cruiseAlpha > 0.01) {
      const cScale = scaleBase * 1.05;
      const cx = d.halfW + 7.5 * cScale - s.cruiseProgress * (d.halfW * 2 + 15 * cScale);
      const cy = (d.isMobile ? -d.halfH * 0.56 : -d.halfH * 0.44) + Math.sin(s.cruiseBob * Math.PI * 2) * 0.14;
      cruiseGroup.position.set(cx, cy, -1.2);
      cruiseGroup.scale.setScalar(cScale);
      cruiseGroup.rotation.set(0.18 + Math.sin(s.cruiseBob * Math.PI * 2) * 0.02, 0.06, Math.cos(s.cruiseBob * Math.PI * 2) * 0.025);

      shipSmoke.forEach((sp, i) => {
        const drift = (s.cruiseSmoke * 4 + i * 0.55) % 4.4;
        sp.position.set(2.55 + drift * 1.25, 4.1 + drift * 0.6, 0);
        const sz = 0.8 + drift * 0.42;
        sp.scale.set(sz, sz * 0.72, 1);
        (sp.material as THREE.SpriteMaterial).opacity = s.cruiseAlpha * 0.28 * Math.max(0, 1 - drift / 4.4);
      });
    }

    // 7. Himalayan Cable Car / Gondola
    setGroupOpacity(gondolaGroup, s.gondolaAlpha);
    if (s.gondolaAlpha > 0.01) {
      const gScale = scaleBase * 0.96;
      gondolaGroup.position.set(0, d.isMobile ? d.halfH * 0.16 : d.halfH * 0.24, 0.3);
      gondolaGroup.scale.setScalar(gScale);
      const cx = -d.halfW * 1.35 + s.gondolaProgress * (d.halfW * 2.7);
      const cy = 1.5 + Math.tan(0.14) * cx;
      cabinPivot.position.set(cx, cy, 0);
      cabinPivot.rotation.set(0, 0.12, s.gondolaSway);
    }
  };

  const dispose = () => {
    root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material;
      if (Array.isArray(mat)) {
        mat.forEach((x) => x.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });
    textures.forEach((t) => t.dispose());
  };

  return { root, update, dispose };
}
