import * as THREE from 'three';
import {
  createTravertineTexture,
  createTravertineBumpTexture,
  createOakFloorTexture,
  createWoodBumpTexture,
  createCedarSlatsTexture,
  createAlpinePaintingTexture,
  createConcreteTexture,
} from './textures.js';
import { cloneAsset } from './assets.js';

export function createVilla(scene, furnitureAssets = {}) {
  const villaRoot = new THREE.Group();
  villaRoot.name = 'VillaRoot';
  scene.add(villaRoot);

  // Layer groups for animated construction choreography
  const foundationGroup = new THREE.Group();
  const rebarGroup = new THREE.Group();
  const frameGroup = new THREE.Group();
  const shellGroup = new THREE.Group();
  const interiorGroup = new THREE.Group();

  villaRoot.add(foundationGroup, rebarGroup, frameGroup, shellGroup, interiorGroup);

  // --- Shared PBR Materials with Procedural Bump Relief ---
  const travertineTex = createTravertineTexture(3, 3);
  const travertineBump = createTravertineBumpTexture(3, 3);
  const oakTex = createOakFloorTexture(5, 4);
  const oakBump = createWoodBumpTexture(5, 4);
  const cedarSlatsTex = createCedarSlatsTexture(3, 1);
  const concreteTex = createConcreteTexture(4, 2);

  const matTravertine = new THREE.MeshStandardMaterial({
    map: travertineTex,
    bumpMap: travertineBump,
    bumpScale: 0.032,
    roughness: 0.72,
    metalness: 0.04,
  });
  const matOak = new THREE.MeshStandardMaterial({
    map: oakTex,
    bumpMap: oakBump,
    bumpScale: 0.018,
    roughness: 0.54,
    metalness: 0.04,
  });
  const matWalnut = new THREE.MeshStandardMaterial({
    color: 0x452d1d,
    roughness: 0.46,
    metalness: 0.05,
  });
  const matCedar = new THREE.MeshStandardMaterial({
    color: 0x9b6b42,
    roughness: 0.62,
    metalness: 0.03,
  });
  const matCedarSlats = new THREE.MeshStandardMaterial({
    map: cedarSlatsTex,
    roughness: 0.62,
    metalness: 0.04,
  });
  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    roughness: 0.34,
    metalness: 0.78,
    envMapIntensity: 1.25,
  });
  const matRebar = new THREE.MeshStandardMaterial({
    color: 0x624432,
    roughness: 0.78,
    metalness: 0.55,
  });
  const matConcrete = new THREE.MeshStandardMaterial({
    map: concreteTex,
    roughness: 0.86,
    metalness: 0.05,
  });
  const matPlaster = new THREE.MeshStandardMaterial({
    color: 0xe8e2d7,
    roughness: 0.84,
    metalness: 0.02,
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xc2dceb,
    transparent: true,
    opacity: 0.28,
    roughness: 0.05,
    metalness: 0.14,
    ior: 1.52,
    reflectivity: 0.95,
    envMapIntensity: 1.45,
    depthWrite: false,
  });
  const matCopper = new THREE.MeshStandardMaterial({
    color: 0xc97b4b,
    roughness: 0.26,
    metalness: 0.88,
  });

  const interiorLights = [];
  const emissiveBulbs = [];

  function addBox(parent, w, h, d, mat, x, y, z, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // True H-beam Structural Steel Column (web + flanges + bolted baseplate)
  function addHColumn(parent, height, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0.45, z);
    addBox(g, 0.34, 0.04, 0.34, matSteel, 0, 0.02, 0); // bolted baseplate
    addBox(g, 0.04, height, 0.22, matSteel, 0, height * 0.5, 0); // web
    addBox(g, 0.24, height, 0.035, matSteel, 0, height * 0.5, 0.105); // front flange
    addBox(g, 0.24, height, 0.035, matSteel, 0, height * 0.5, -0.105); // rear flange
    parent.add(g);
    return g;
  }

  // True H-beam Horizontal Roof / Deck Girder
  function addHGirder(parent, length, x, y, z, alongX = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (!alongX) g.rotation.y = Math.PI * 0.5;
    addBox(g, length, 0.28, 0.035, matSteel, 0, 0, 0); // web
    addBox(g, length, 0.035, 0.22, matSteel, 0, 0.145, 0); // top flange
    addBox(g, length, 0.035, 0.22, matSteel, 0, -0.145, 0); // bottom flange
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 1. FOUNDATION SLAB & EXPOSED REBAR DOWELS (for realistic stage 2!)
  // =========================================================================
  addBox(foundationGroup, 20.8, 0.46, 10.8, matConcrete, 0, 0.23, -1.0, false, true);
  // Warm oak interior floor (only visible once enclosed in shell/complete!)
  const f1OakFloor = addBox(foundationGroup, 19.8, 0.06, 9.8, matOak, 0, 0.48, -1.0, false, true);

  const colPositions = [
    [-9.9, -5.9], [-5.2, -5.9], [-0.9, -5.9], [4.8, -5.9], [9.9, -5.9],
    [-9.9, 3.9], [-5.2, 3.9], [-0.9, 3.9], [4.8, 3.9], [9.9, 3.9],
    [-9.9, -1.0], [9.9, -1.0],
  ];

  // Exposed steel rebar dowel bundles around perimeter slab edges during frame stage
  colPositions.forEach(([cx, cz]) => {
    for (let r = -1; r <= 1; r += 2) {
      addBox(rebarGroup, 0.025, 0.95, 0.025, matRebar, cx + r * 0.14, 0.85, cz + 0.16);
      addBox(rebarGroup, 0.025, 0.95, 0.025, matRebar, cx + r * 0.14, 0.85, cz - 0.16);
    }
  });
  // Perimeter rebar mesh strips
  for (let rx = -9.6; rx <= 9.6; rx += 0.85) {
    addBox(rebarGroup, 0.022, 0.52, 0.022, matRebar, rx, 0.68, -6.22);
    addBox(rebarGroup, 0.022, 0.52, 0.022, matRebar, rx, 0.68, 4.22);
  }

  // =========================================================================
  // 2. TRUE H-BEAM STRUCTURAL STEEL FRAME (Каркас)
  // =========================================================================
  colPositions.forEach(([cx, cz]) => {
    addHColumn(frameGroup, 6.85, cx, cz);
  });

  // Floor 2 structural deck slab WITH TRUE OPEN STAIRWELL CUTOUT (void at X: +7.80..+9.92, Z: -2.85..+3.95)
  // Main 2nd-Floor Wing Slab (X: -0.95..+7.80, Z: -5.95..+3.95)
  addBox(frameGroup, 8.75, 0.34, 9.90, matConcrete, 3.425, 3.98, -1.0);
  const f2OakMain = addBox(frameGroup, 8.65, 0.06, 9.80, matOak, 3.425, 4.18, -1.0, false, true);

  // 2nd-Floor Stair Top Landing Slab (X: +7.80..+9.92, Z: -5.95..-2.85)
  addBox(frameGroup, 2.12, 0.34, 3.10, matConcrete, 8.86, 3.98, -4.40);
  const f2OakLanding = addBox(frameGroup, 2.10, 0.06, 3.08, matOak, 8.86, 4.18, -4.40, false, true);
  // Steel landing header trim beam facing open stairwell
  addBox(frameGroup, 2.16, 0.36, 0.10, matSteel, 8.86, 3.99, -2.85);

  // Primary steel H-beam roof girders
  for (let x = -9.9; x <= 10.0; x += 4.95) {
    addHGirder(frameGroup, 10.6, x, 7.22, -1.0, false);
  }
  addHGirder(frameGroup, 20.6, 0, 7.22, 3.95, true);
  addHGirder(frameGroup, 20.6, 0, 7.22, -5.95, true);

  // Cross diagonal tension braces visible ONLY during steel frame erection
  const frameBraceGroup = new THREE.Group();
  const braceGeo = new THREE.BoxGeometry(0.08, 7.8, 0.08);
  [[-7.55, -5.9, 0.55], [7.35, -5.9, -0.55]].forEach(([bx, bz, ang]) => {
    const brace = new THREE.Mesh(braceGeo, matSteel);
    brace.position.set(bx, 3.85, bz);
    brace.rotation.z = ang;
    frameBraceGroup.add(brace);
  });
  frameGroup.add(frameBraceGroup);

  // =========================================================================
  // 3. ARCHITECTURAL SHELL (Chimney, Walls, Curtain Glass, Louvers, Roof)
  // =========================================================================
  // Central Travertine Chimney & Fireplace Monolith (cleanly proud of fascia!)
  addBox(shellGroup, 2.4, 0.42, 2.08, matTravertine, 0.1, 0.66, 3.45);
  addBox(shellGroup, 0.48, 1.25, 2.08, matTravertine, -0.86, 1.48, 3.45);
  addBox(shellGroup, 0.48, 1.25, 2.08, matTravertine, 1.06, 1.48, 3.45);
  addBox(shellGroup, 2.4, 6.45, 2.08, matTravertine, 0.1, 5.32, 3.45);
  addBox(shellGroup, 2.54, 0.16, 2.20, matSteel, 0.1, 8.6, 3.45);

  // Dark firebrick lining inside open double-sided hearth
  addBox(shellGroup, 1.44, 0.08, 1.25, new THREE.MeshStandardMaterial({ color: 0x201c1a, roughness: 0.92 }), 0.1, 0.88, 3.45);

  // Rear solid architectural walls + panoramic forest windows behind Billiard Room & SPA Bathroom
  addBox(shellGroup, 9.2, 6.85, 0.32, matPlaster, -5.4, 3.9, -5.95);
  addBox(shellGroup, 10.9, 3.4, 0.32, matPlaster, 4.55, 2.15, -5.95);
  // Floor 2 rear wall: narrow pier for billiard cue rack + panoramic windows behind Billiard Room, Bathroom & Stair Landing
  addBox(shellGroup, 1.75, 3.2, 0.32, matPlaster, -0.05, 5.75, -5.95);
  addBox(shellGroup, 2.85, 3.05, 0.06, matGlass, 2.25, 5.75, -5.9, false, false);
  addBox(shellGroup, 0.12, 3.2, 0.14, matSteel, 3.68, 5.75, -5.9);
  addBox(shellGroup, 6.2, 3.05, 0.06, matGlass, 6.80, 5.75, -5.9, false, false);
  addBox(shellGroup, 0.12, 3.2, 0.14, matSteel, 7.74, 5.75, -5.9);

  // Side walls
  addBox(shellGroup, 0.32, 6.85, 4.4, matTravertine, -9.95, 3.9, -3.8);
  addBox(shellGroup, 0.06, 6.85, 5.5, matGlass, -9.95, 3.9, 1.2, false, false);
  addBox(shellGroup, 0.14, 6.85, 0.14, matSteel, -9.95, 3.9, 1.2);

  addBox(shellGroup, 0.06, 6.85, 9.8, matGlass, 9.95, 3.9, -1.0, false, false);
  for (let z = -3.4; z <= 1.5; z += 2.45) {
    addBox(shellGroup, 0.12, 6.85, 0.12, matSteel, 9.95, 3.9, z);
  }

  // Front Curtain Wall Glass & Recessed Dark Aluminum Mullions (Z = 3.95)
  addBox(shellGroup, 3.4, 6.8, 0.05, matGlass, -8.2, 3.85, 3.95, false, false);
  addBox(shellGroup, 1.4, 6.8, 0.05, matGlass, -1.8, 3.85, 3.95, false, false);
  addBox(shellGroup, 3.8, 3.3, 0.05, matGlass, -4.5, 5.6, 3.95, false, false);
  [-8.2, -6.5, -2.55, -1.15].forEach((mx) => {
    addBox(shellGroup, 0.11, 6.85, 0.16, matSteel, mx, 3.9, 3.95);
  });
  addBox(shellGroup, 8.9, 0.15, 0.18, matSteel, -5.5, 3.95, 3.95);
  // Subtle tall sliding terrace portal handles
  addBox(shellGroup, 0.035, 0.65, 0.06, matSteel, -6.38, 1.65, 4.02);
  addBox(shellGroup, 0.035, 0.65, 0.06, matSteel, -2.67, 1.65, 4.02);

  // Right Wing Floor 1 & 2 Curtain Glass
  addBox(shellGroup, 8.5, 3.35, 0.05, matGlass, 5.65, 2.18, 3.95, false, false);
  [3.4, 6.6, 9.9].forEach((mx) => {
    addBox(shellGroup, 0.11, 3.4, 0.16, matSteel, mx, 2.18, 3.95);
  });

  addBox(shellGroup, 8.5, 3.15, 0.05, matGlass, 5.65, 5.75, 3.95, false, false);
  [4.85, 7.45, 9.9].forEach((mx) => {
    addBox(shellGroup, 0.11, 3.2, 0.16, matSteel, mx, 5.75, 3.95);
  });

  // Vertical Cedar Slats Screen across central-right 2nd floor facade
  for (let sx = 1.48; sx <= 4.72; sx += 0.24) {
    addBox(shellGroup, 0.075, 3.1, 0.14, matCedar, sx, 5.72, 4.06);
  }

  // Cantilevered Flat Roof + Cedar Soffit + Recessed Downlight Bezels
  addBox(shellGroup, 22.8, 0.44, 12.6, matSteel, 0, 7.62, -0.75);
  addBox(shellGroup, 22.3, 0.08, 12.1, matCedar, 0, 7.38, -0.75, false, true);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffb766,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  for (let lx = -9.5; lx <= 9.5; lx += 3.8) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14), matSteel);
    bezel.position.set(lx, 7.34, 4.75);
    shellGroup.add(bezel);
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.05, 12), bulbMat.clone());
    spot.position.set(lx, 7.33, 4.75);
    shellGroup.add(spot);
    emissiveBulbs.push(spot.material);
  }

  // =========================================================================
  // 4. INTERIORS — FLOOR 1 (Fireplace + Blender GLB Furniture)
  // =========================================================================
  const fireGroup = new THREE.Group();
  fireGroup.position.set(0.1, 0.92, 3.45);
  interiorGroup.add(fireGroup);

  const charredWoodMat = new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.95 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff4d12,
    emissive: 0xff5a18,
    emissiveIntensity: 2.5,
    roughness: 0.7,
  });
  fireGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.78), emberMat));
  // Steel fire grate bars
  for (let gx = -0.42; gx <= 0.42; gx += 0.21) {
    addBox(fireGroup, 0.025, 0.10, 0.66, matSteel, gx, 0.08, 0, false, false);
  }
  [
    { p: [-0.15, 0.15, 0.05], r: [0.15, 0.35, 0.12] },
    { p: [0.18, 0.16, -0.06], r: [-0.12, -0.45, -0.1] },
    { p: [0.0, 0.21, 0.02], r: [0.1, 0.08, 0.18] },
  ].forEach((l) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.74, 8), charredWoodMat);
    log.rotation.set(Math.PI / 2 + l.r[0], l.r[1], l.r[2]);
    log.position.set(...l.p);
    fireGroup.add(log);
  });

  const flames = [];
  const flameColors = [0xff6b1a, 0xffaa2b, 0xffe484];
  for (let i = 0; i < 10; i++) {
    const fMat = new THREE.MeshBasicMaterial({
      color: flameColors[i % flameColors.length],
      transparent: true,
      opacity: 0.88,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085 + (i % 3) * 0.028, 0.44 + (i % 4) * 0.11, 7), fMat);
    cone.position.set((i - 4.5) * 0.10, 0.32, ((i % 3) - 1) * 0.1);
    cone.userData = { baseY: cone.position.y, phase: i * 1.17 };
    fireGroup.add(cone);
    flames.push(cone);
  }

  const hearthLight = new THREE.PointLight(0xff8433, 2.6, 15, 1.45);
  hearthLight.position.set(0.1, 1.50, 3.45);
  interiorGroup.add(hearthLight);

  // --- Living Room (Blender GLB Sofa, Armchair & Coffee Table) ---
  addBox(interiorGroup, 5.4, 0.03, 4.2, new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.96 }), -5.6, 0.525, 0.1, false, true);

  if (furnitureAssets.LivingSofa) {
    const sofa = cloneAsset(furnitureAssets.LivingSofa);
    sofa.position.set(-6.05, 0.51, -1.25);
    sofa.rotation.y = Math.PI; // Facing +Z toward pool & forest view
    interiorGroup.add(sofa);
  }
  if (furnitureAssets.LoungeChair) {
    const chair = cloneAsset(furnitureAssets.LoungeChair);
    chair.position.set(-3.25, 0.51, 1.15);
    chair.rotation.y = -0.68;
    interiorGroup.add(chair);
  }
  if (furnitureAssets.CoffeeTable) {
    const ct = cloneAsset(furnitureAssets.CoffeeTable);
    ct.position.set(-5.35, 0.51, 0.55);
    interiorGroup.add(ct);
  }

  // Framed sunset artwork on rear double-height wall
  const sunsetTex = createAlpinePaintingTexture('sunset');
  addBox(interiorGroup, 3.25, 2.2, 0.08, matWalnut, -5.6, 3.1, -5.75);
  const sunsetCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(3.05, 2.0),
    new THREE.MeshStandardMaterial({ map: sunsetTex, roughness: 0.55 })
  );
  sunsetCanvas.position.set(-5.6, 3.1, -5.7);
  interiorGroup.add(sunsetCanvas);

  // Tall Floor Lamp
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.85, 8), matSteel);
  lampPole.position.set(-8.6, 1.45, -1.6);
  interiorGroup.add(lampPole);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.36, 16), bulbMat.clone());
  lampShade.position.set(-8.6, 2.38, -1.6);
  interiorGroup.add(lampShade);
  emissiveBulbs.push(lampShade.material);

  const livingLight = new THREE.PointLight(0xffdca8, 1.25, 17, 1.38);
  livingLight.position.set(-5.4, 5.6, 0.2);
  interiorGroup.add(livingLight);
  interiorLights.push({ light: livingLight, day: 0.72, eve: 3.6 });

  // --- Kitchen Island & Walnut Cabinetry + Blender GLB Barstools ---
  addBox(interiorGroup, 4.9, 2.85, 0.72, matWalnut, 3.85, 1.92, -5.42);
  addBox(interiorGroup, 3.2, 0.75, 0.14, matTravertine, 3.85, 1.82, -5.06);
  addBox(interiorGroup, 3.2, 0.08, 0.74, matTravertine, 3.85, 1.42, -5.36);
  const kitchenStrip = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.03, 0.05), bulbMat.clone());
  kitchenStrip.position.set(3.85, 2.18, -5.05);
  interiorGroup.add(kitchenStrip);
  emissiveBulbs.push(kitchenStrip.material);

  addBox(interiorGroup, 3.5, 0.94, 1.12, matTravertine, 3.85, 0.98, -2.35);
  addBox(interiorGroup, 0.85, 0.02, 0.56, matSteel, 2.95, 1.46, -2.35);
  const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 16, Math.PI), matSteel);
  faucet.position.set(4.65, 1.66, -2.55);
  interiorGroup.add(faucet);

  [2.75, 3.85, 4.95].forEach((bx) => {
    if (furnitureAssets.Barstool) {
      const stool = cloneAsset(furnitureAssets.Barstool);
      stool.position.set(bx, 0.51, -1.38);
      interiorGroup.add(stool);
    }
  });

  const kitchenLight = new THREE.PointLight(0xffe0b2, 1.0, 12, 1.5);
  kitchenLight.position.set(3.85, 3.45, -2.35);
  interiorGroup.add(kitchenLight);
  interiorLights.push({ light: kitchenLight, day: 0.75, eve: 3.1 });

  // --- Floating Open-Riser Oak Staircase Aligned Exactly to 2nd-Floor Stairwell Cutout ---
  const stepsCount = 16;
  const stairStartZ = 2.85;
  const stairEndZ = -2.75;
  const stairStartY = 0.68;
  const stairEndY = 4.16;
  const stairX = 8.86;
  const stairLen = Math.hypot(stairEndZ - stairStartZ, stairEndY - stairStartY);
  const stairPitch = Math.atan2(stairEndY - stairStartY, stairStartZ - stairEndZ);

  [-0.54, 0.54].forEach((ox) => {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, stairLen + 0.12), matSteel);
    stringer.position.set(stairX + ox, (stairStartY + stairEndY) * 0.5 - 0.13, (stairStartZ + stairEndZ) * 0.5 - 0.02);
    stringer.rotation.x = stairPitch;
    stringer.castShadow = true;
    interiorGroup.add(stringer);
  });

  for (let i = 0; i < stepsCount; i++) {
    const t = i / (stepsCount - 1);
    const sy = THREE.MathUtils.lerp(stairStartY, stairEndY, t);
    const sz = THREE.MathUtils.lerp(stairStartZ, stairEndZ, t);
    addBox(interiorGroup, 1.82, 0.085, 0.36, matOak, stairX, sy, sz);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.02, 0.038), bulbMat.clone());
    led.position.set(stairX, sy - 0.052, sz + 0.14);
    interiorGroup.add(led);
    emissiveBulbs.push(led.material);
  }

  // Diagonal frameless glass balustrade & oak handrail terminating CLEANLY at the landing post (Z = -2.85)
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.96, stairLen), matGlass);
  stairRail.position.set(7.92, (stairStartY + stairEndY) * 0.5 + 0.54, (stairStartZ + stairEndZ) * 0.5);
  stairRail.rotation.x = stairPitch;
  interiorGroup.add(stairRail);
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.065, stairLen + 0.08), matOak);
  handrail.position.set(7.92, (stairStartY + stairEndY) * 0.5 + 1.04, (stairStartZ + stairEndZ) * 0.5);
  handrail.rotation.x = stairPitch;
  interiorGroup.add(handrail);
  // Crisp vertical steel landing newel post anchoring the top of the handrail cleanly at Z = -2.85
  addBox(interiorGroup, 0.075, 1.12, 0.075, matSteel, 7.92, 4.74, -2.85);

  // Framed mountain painting positioned cleanly on the Floor 1 landing rear wall (below Floor 2 glass!)
  const peakTex = createAlpinePaintingTexture('peaks');
  addBox(interiorGroup, 1.85, 1.25, 0.07, matWalnut, 8.4, 2.55, -5.68);
  const peakCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.1),
    new THREE.MeshStandardMaterial({ map: peakTex, roughness: 0.5 })
  );
  peakCanvas.position.set(8.4, 2.55, -5.63);
  interiorGroup.add(peakCanvas);

  // =========================================================================
  // 5. INTERIORS — FLOOR 2 (Properly Separated Rooms + Open Stairwell Gallery)
  // =========================================================================
  const f2Y = 4.21;

  // Mezzanine glass railing overlooking double-height living room (X = -0.88)
  addBox(interiorGroup, 0.05, 1.05, 8.0, matGlass, -0.88, f2Y + 0.525, -1.6, false, false);
  addBox(interiorGroup, 0.08, 0.05, 8.0, matOak, -0.88, f2Y + 1.06, -1.6);

  // Partition between Billiard Room (X: -0.88..3.65) and Bath/Bedroom (X: 3.78..7.66) at X = 3.70
  // Leave wide open gallery portal Z: -2.4..-1.1
  addBox(interiorGroup, 0.18, 3.12, 3.45, matPlaster, 3.70, f2Y + 1.56, -4.15);
  addBox(interiorGroup, 0.18, 3.12, 4.95, matPlaster, 3.70, f2Y + 1.56, 1.40);
  // Cedar divider between SPA Bathroom (Z: -5.85..-1.05) and Master Bedroom (Z: -0.90..+3.85)
  addBox(interiorGroup, 3.92, 3.12, 0.18, matCedarSlats, 5.72, f2Y + 1.56, -0.98);

  // Stairwell separation wall & gallery balustrade at X = 7.74 (ZERO stair clipping into Bathroom/Bedroom!)
  // Solid wall along Master Bedroom (Z: -0.95..+3.90)
  addBox(interiorGroup, 0.16, 3.14, 4.88, matPlaster, 7.74, f2Y + 1.57, 1.48);
  // Open stairwell glass safety balustrade along slab edge overlooking flight (Z: -2.85..-0.95)
  addBox(interiorGroup, 0.05, 1.05, 1.90, matGlass, 7.82, f2Y + 0.525, -1.90, false, false);
  addBox(interiorGroup, 0.08, 0.055, 1.90, matOak, 7.82, f2Y + 1.06, -1.90);
  // Landing partition wall at Z: -5.85..-2.85 with open doorway (Z: -4.95..-3.95) + walnut frame
  addBox(interiorGroup, 0.16, 3.14, 0.90, matPlaster, 7.74, f2Y + 1.57, -5.40);
  addBox(interiorGroup, 0.16, 3.14, 1.10, matPlaster, 7.74, f2Y + 1.57, -3.40);
  addBox(interiorGroup, 0.16, 0.78, 1.04, matPlaster, 7.74, f2Y + 2.75, -4.45);
  addBox(interiorGroup, 0.20, 2.36, 0.06, matWalnut, 7.74, f2Y + 1.18, -4.95);
  addBox(interiorGroup, 0.20, 2.36, 0.06, matWalnut, 7.74, f2Y + 1.18, -3.95);
  addBox(interiorGroup, 0.20, 0.06, 1.06, matWalnut, 7.74, f2Y + 2.36, -4.45);

  // --- E. 2ND FLOOR BILLIARD ROOM (Blender GLB Championship Table, Rack & Copper Pendants!) ---
  const billiardGroup = new THREE.Group();
  billiardGroup.position.set(1.45, f2Y, -0.85);
  interiorGroup.add(billiardGroup);

  addBox(billiardGroup, 4.1, 0.025, 3.0, new THREE.MeshStandardMaterial({ color: 0xc8beb0, roughness: 0.96 }), 0, 0.015, 0, false, true);

  if (furnitureAssets.BilliardTable) {
    billiardGroup.add(cloneAsset(furnitureAssets.BilliardTable));
  }
  if (furnitureAssets.CopperPendants) {
    const pend = cloneAsset(furnitureAssets.CopperPendants);
    pend.position.set(0, 1.72, 0);
    billiardGroup.add(pend);
  }
  if (furnitureAssets.CueRack) {
    const rack = cloneAsset(furnitureAssets.CueRack);
    rack.position.set(-1.50, 0.72, -4.85);
    billiardGroup.add(rack);
  }
  if (furnitureAssets.LoungeChair) {
    const bChair = cloneAsset(furnitureAssets.LoungeChair);
    bChair.position.set(-1.60, 0.0, 1.95);
    bChair.rotation.y = 2.4;
    billiardGroup.add(bChair);
  }
  const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.56, 16), matWalnut);
  sideTable.position.set(-0.95, 0.29, 2.35);
  billiardGroup.add(sideTable);

  const billiardLight = new THREE.PointLight(0xffcb78, 2.4, 16, 1.3);
  billiardLight.position.set(1.45, f2Y + 1.85, -0.85);
  const billiardFacadeLight = new THREE.PointLight(0xffbe66, 0.5, 16, 1.35);
  billiardFacadeLight.position.set(2.0, f2Y + 2.2, 2.6);
  interiorGroup.add(billiardLight, billiardFacadeLight);
  interiorLights.push({ light: billiardLight, day: 2.3, eve: 5.8 });
  interiorLights.push({ light: billiardFacadeLight, day: 0.45, eve: 5.2 });

  // --- F. 2ND FLOOR SPA BATHROOM (100% Enclosed, Tub by Window + Vanity on Left Wall!) ---
  const bathGroup = new THREE.Group();
  bathGroup.position.set(5.75, f2Y, -3.55);
  interiorGroup.add(bathGroup);

  if (furnitureAssets.SpaBathtub) {
    const tub = cloneAsset(furnitureAssets.SpaBathtub);
    tub.position.set(0.0, 0.0, -1.05);
    bathGroup.add(tub);
  }

  // Twin-sink floating walnut vanity mounted cleanly on LEFT wall (X = 3.85 local -1.62, facing +X!)
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(-1.64, 0.0, 0.30);
  vanityGroup.rotation.y = Math.PI * 0.5;
  bathGroup.add(vanityGroup);

  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.14, metalness: 0.05 });
  addBox(vanityGroup, 2.20, 0.46, 0.56, matWalnut, 0, 0.78, 0);
  addBox(vanityGroup, 2.24, 0.06, 0.60, matTravertine, 0, 1.04, 0);

  [-0.55, 0.55].forEach((sx) => {
    const sink = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.14, 20), porcelainMat);
    sink.position.set(sx, 1.12, 0.0);
    vanityGroup.add(sink);

    const halo = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.41, 28), bulbMat.clone());
    halo.position.set(sx, 1.88, -0.26);
    vanityGroup.add(halo);
    emissiveBulbs.push(halo.material);

    const mirror = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 28),
      new THREE.MeshStandardMaterial({ color: 0xd8e4ea, roughness: 0.06, metalness: 0.92 })
    );
    mirror.position.set(sx, 1.88, -0.24);
    vanityGroup.add(mirror);
  });

  const bathLight = new THREE.PointLight(0xffe7c6, 1.15, 11, 1.45);
  bathLight.position.set(5.75, f2Y + 2.55, -3.45);
  interiorGroup.add(bathLight);
  interiorLights.push({ light: bathLight, day: 0.95, eve: 3.1 });

  // --- G. 2ND FLOOR MASTER BEDROOM (Centered at X = 5.72, Z = 1.35) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(5.72, f2Y, 1.35);
  interiorGroup.add(bedGroup);

  if (furnitureAssets.MasterBed) {
    const bed = cloneAsset(furnitureAssets.MasterBed);
    bed.position.set(0, 0, -0.50);
    bedGroup.add(bed);
  }
  [-1.42, 1.42].forEach((nx) => {
    addBox(bedGroup, 0.54, 0.26, 0.46, matWalnut, nx, 0.38, -1.35);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), bulbMat.clone());
    globe.position.set(nx, 0.64, -1.35);
    bedGroup.add(globe);
    emissiveBulbs.push(globe.material);
  });

  const bedLight = new THREE.PointLight(0xffd7a4, 1.1, 11, 1.5);
  bedLight.position.set(5.72, f2Y + 2.5, 1.25);
  interiorGroup.add(bedLight);
  interiorLights.push({ light: bedLight, day: 0.72, eve: 3.1 });

  // =========================================================================
  // ANIMATION & STAGE ASSEMBLY CHOREOGRAPHY
  // =========================================================================
  function updateVilla(time, eveningFactor, stage = 'complete', buildProgress = 1.0) {
    const ease = 1 - Math.pow(1 - Math.min(1, Math.max(0, buildProgress)), 3);

    foundationGroup.visible = stage !== 'excavation';
    rebarGroup.visible = stage === 'frame';
    frameBraceGroup.visible = stage === 'frame';
    frameGroup.visible = stage === 'frame' || stage === 'shell' || stage === 'garden' || stage === 'complete';
    shellGroup.visible = stage === 'shell' || stage === 'garden' || stage === 'complete';
    interiorGroup.visible = stage === 'complete';

    // Show raw concrete slab during construction, oak flooring once finished
    f1OakFloor.visible = stage === 'shell' || stage === 'garden' || stage === 'complete';
    f2OakMain.visible = stage === 'shell' || stage === 'garden' || stage === 'complete';
    f2OakLanding.visible = stage === 'shell' || stage === 'garden' || stage === 'complete';

    // Smooth vertical steel frame assembly animation when entering "Каркас" stage
    if (stage === 'frame') {
      frameGroup.scale.y = 0.08 + 0.92 * ease;
      foundationGroup.position.y = -0.35 * (1 - ease);
    } else {
      frameGroup.scale.y = 1.0;
      foundationGroup.position.y = 0.0;
    }

    if (stage === 'shell') {
      shellGroup.position.y = 1.6 * (1 - ease);
    } else {
      shellGroup.position.y = 0.0;
    }

    if (interiorGroup.visible) {
      flames.forEach((f) => {
        const flick = 0.8 + 0.35 * Math.sin(time * 9.5 + f.userData.phase) + 0.15 * Math.cos(time * 16.0 + f.userData.phase * 1.7);
        f.scale.set(0.92 + 0.1 * Math.sin(time * 7 + f.userData.phase), flick, 0.92);
        f.position.y = f.userData.baseY + (flick - 1) * 0.12;
      });
      hearthLight.intensity =
        THREE.MathUtils.lerp(2.0, 4.5, eveningFactor) +
        Math.sin(time * 11.2) * 0.35 +
        Math.cos(time * 17.5) * 0.2;
    }

    interiorLights.forEach((entry) => {
      entry.light.intensity = THREE.MathUtils.lerp(entry.day, entry.eve, eveningFactor);
    });
    const emissiveVal = THREE.MathUtils.lerp(0.35, 2.45, eveningFactor);
    emissiveBulbs.forEach((m) => {
      m.emissiveIntensity = emissiveVal;
    });
  }

  return {
    villaRoot,
    foundationGroup,
    frameGroup,
    shellGroup,
    interiorGroup,
    updateVilla,
  };
}
