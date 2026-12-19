import * as THREE from 'three';
import {
  createTravertineTexture,
  createTravertineBumpTexture,
  createBasaltPaverTexture,
  createPoolTileTexture,
  createDirtTexture,
  createConcreteTexture,
  createCedarSlatsTexture,
  createOakFloorTexture,
} from './textures.js';
import { cloneAsset } from './assets.js';

export function createYardAndCar(scene, assets = {}) {
  const { construction = {}, furniture = {}, nature = {}, opelZafiraA: zafiraTemplate } = assets;

  const root = new THREE.Group();
  root.name = 'YardAndCarRoot';
  scene.add(root);

  const excavationGroup = new THREE.Group();
  const framePropsGroup = new THREE.Group();
  const shellPropsGroup = new THREE.Group();
  const gardenPropsGroup = new THREE.Group();
  const terraceBaseGroup = new THREE.Group();
  const poolWaterGroup = new THREE.Group();
  const grillZoneGroup = new THREE.Group();
  const garageAndCarGroup = new THREE.Group();

  root.add(
    excavationGroup,
    framePropsGroup,
    shellPropsGroup,
    gardenPropsGroup,
    terraceBaseGroup,
    poolWaterGroup,
    grillZoneGroup,
    garageAndCarGroup
  );

  // --- Shared PBR Materials with Procedural Bump Relief ---
  const matTravertine = new THREE.MeshStandardMaterial({
    map: createTravertineTexture(6, 4),
    bumpMap: createTravertineBumpTexture(6, 4),
    bumpScale: 0.028,
    roughness: 0.72,
    metalness: 0.04,
  });
  const matBasalt = new THREE.MeshStandardMaterial({
    map: createBasaltPaverTexture(5, 7),
    roughness: 0.78,
    metalness: 0.08,
  });
  const matPoolTile = new THREE.MeshStandardMaterial({
    map: createPoolTileTexture(8, 4),
    roughness: 0.32,
    metalness: 0.06,
  });
  const matDirt = new THREE.MeshStandardMaterial({
    map: createDirtTexture(5, 5),
    roughness: 0.96,
  });
  const matGravel = new THREE.MeshStandardMaterial({
    color: 0x8f8c86,
    roughness: 0.94,
  });
  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    roughness: 0.36,
    metalness: 0.78,
  });
  const matStainless = new THREE.MeshStandardMaterial({
    color: 0xd5dade,
    roughness: 0.22,
    metalness: 0.90,
  });
  const matCedar = new THREE.MeshStandardMaterial({
    color: 0x9b6b42,
    roughness: 0.62,
  });
  const matCedarSlats = new THREE.MeshStandardMaterial({
    map: createCedarSlatsTexture(3, 1),
    roughness: 0.62,
  });
  const matOak = new THREE.MeshStandardMaterial({
    map: createOakFloorTexture(2, 2),
    roughness: 0.55,
  });
  const matWalnut = new THREE.MeshStandardMaterial({
    color: 0x453020,
    roughness: 0.48,
  });
  const matConcrete = new THREE.MeshStandardMaterial({
    map: createConcreteTexture(3, 3),
    roughness: 0.85,
  });
  const matCream = new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.9 });

  const eveningLights = [];
  const eveningEmissives = [];

  function addBox(parent, w, h, d, mat, x, y, z, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // =========================================================================
  // 1. STAGE 1 — EXCAVATION (Blender Excavator, Surveyor, Foreman, Mixer, Shoring)
  // =========================================================================
  // Wide graded dirt pad + gravel drainage sub-base inside building footprint
  addBox(excavationGroup, 28, 0.08, 18, matDirt, 0, 0.01, 1.5, false, true);
  addBox(excavationGroup, 20.6, 0.08, 10.6, matGravel, 0, 0.055, -1.0, false, true);

  // Dug-out dirt mounds framing pit
  const moundGeo = new THREE.ConeGeometry(2.8, 1.25, 11);
  [[-12.8, 5.2], [12.4, 5.4], [-9.8, -7.8], [10.5, -7.2]].forEach(([mx, mz], i) => {
    const m = new THREE.Mesh(moundGeo, matDirt);
    m.position.set(mx, 0.5, mz);
    m.scale.set(1.35 + (i % 2) * 0.2, 0.9, 0.95);
    m.receiveShadow = true;
    excavationGroup.add(m);
  });

  // Batter-board stakes + taut laser/layout orange string grid
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0xb68b58, roughness: 0.85 });
  const stakeCorners = [
    [-11.2, -6.8], [11.2, -6.8], [11.2, 5.2], [-11.2, 5.2],
  ];
  stakeCorners.forEach(([sx, sz]) => {
    addBox(excavationGroup, 0.1, 1.05, 0.1, stakeMat, sx, 0.52, sz);
  });
  const stringPts = [...stakeCorners, stakeCorners[0]].map(([x, z]) => new THREE.Vector3(x, 0.78, z));
  excavationGroup.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(stringPts),
      new THREE.LineBasicMaterial({ color: 0xf25224 })
    )
  );

  // Timber pool pit shoring perimeter frame + recessed dirt pit floor/walls (no sky hole in Stage 1!)
  addBox(excavationGroup, 11.8, 0.16, 6.6, matDirt, -3.35, -1.03, 8.5, false, true);
  addBox(excavationGroup, 11.8, 1.15, 0.24, matDirt, -3.35, -0.45, 5.28, false, true);
  addBox(excavationGroup, 11.8, 1.15, 0.24, matDirt, -3.35, -0.45, 11.72, false, true);
  addBox(excavationGroup, 0.24, 1.15, 6.6, matDirt, -9.28, -0.45, 8.5, false, true);
  addBox(excavationGroup, 0.24, 1.15, 6.6, matDirt, 2.58, -0.45, 8.5, false, true);

  addBox(excavationGroup, 10.6, 0.45, 0.16, matCedar, -3.35, 0.22, 6.0, true, true);
  addBox(excavationGroup, 10.6, 0.45, 0.16, matCedar, -3.35, 0.22, 11.2, true, true);
  addBox(excavationGroup, 0.16, 0.45, 5.2, matCedar, -8.65, 0.22, 8.6, true, true);
  addBox(excavationGroup, 0.16, 0.45, 5.2, matCedar, 1.95, 0.22, 8.6, true, true);

  // Blender Articulated Excavator (slews turret & booms smoothly!)
  let excTurret = null;
  let excBoom = null;
  if (construction.Excavator) {
    const exc = cloneAsset(construction.Excavator);
    exc.position.set(-4.2, 0.04, 6.2);
    exc.rotation.y = 0.72;
    excavationGroup.add(exc);
    excTurret = exc.getObjectByName('Excavator_Turret');
    excBoom = exc.getObjectByName('Excavator_Boom');
  }

  // Blender Foreman holding blueprints + Surveyor with optical Total Station on tripod
  if (construction.WorkerForeman) {
    const wf = cloneAsset(construction.WorkerForeman);
    wf.position.set(3.2, 0.04, 6.4);
    wf.rotation.y = -0.65;
    excavationGroup.add(wf);
  }
  if (construction.WorkerSurveyor) {
    const ws = cloneAsset(construction.WorkerSurveyor);
    ws.position.set(7.4, 0.04, 7.6);
    ws.rotation.y = -2.1;
    excavationGroup.add(ws);
  }

  // Blender Concrete Mixer & EUR-Pallets of Travertine
  if (construction.ConcreteMixer) {
    const cm = cloneAsset(construction.ConcreteMixer);
    cm.position.set(10.8, 0.04, 8.4);
    cm.rotation.y = 0.9;
    excavationGroup.add(cm);
  }
  if (construction.PalletStone) {
    [
      [8.2, 10.6, 0.15],
      [9.8, 10.8, -0.18],
    ].forEach(([px, pz, pr]) => {
      const pal = cloneAsset(construction.PalletStone);
      pal.position.set(px, 0.04, pz);
      pal.rotation.y = pr;
      excavationGroup.add(pal);
    });
  }

  // Stacked timber lumber bundle
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      addBox(excavationGroup, 3.6, 0.14, 0.16, matCedar, -10.8, 0.12 + row * 0.15, 7.6 + col * 0.18);
    }
  }

  // =========================================================================
  // 2. STAGE 2 — STEEL FRAME (Blender Mobile Crane w/ Outriggers + Scaffolding!)
  // =========================================================================
  let craneHook = null;
  if (construction.MobileCrane) {
    const crane = cloneAsset(construction.MobileCrane);
    crane.position.set(16.2, 0.04, 7.6);
    crane.rotation.y = 0.36;
    framePropsGroup.add(crane);
    craneHook = crane.getObjectByName('MobileCrane_SuspendedBeam');
  }

  // Two modular steel scaffolding towers flanking the facade
  if (construction.ScaffoldingBay) {
    const sc1 = cloneAsset(construction.ScaffoldingBay);
    sc1.position.set(-5.8, 0.04, 5.1);
    framePropsGroup.add(sc1);

    const sc2 = cloneAsset(construction.ScaffoldingBay);
    sc2.position.set(4.6, 0.04, 5.1);
    framePropsGroup.add(sc2);
  }
  if (construction.WorkerForeman) {
    const wf2 = cloneAsset(construction.WorkerForeman);
    wf2.position.set(2.8, 0.04, 7.6);
    wf2.rotation.y = 2.6;
    framePropsGroup.add(wf2);
  }
  if (construction.PalletStone) {
    const pal2 = cloneAsset(construction.PalletStone);
    pal2.position.set(-9.6, 0.04, 8.2);
    pal2.rotation.y = 0.25;
    framePropsGroup.add(pal2);
  }

  // Raw concrete pool shuttering pit sealing the terrain hole during frame stage
  addBox(framePropsGroup, 11.8, 0.14, 6.4, matConcrete, -3.35, -1.03, 8.5);
  addBox(framePropsGroup, 11.8, 1.25, 0.22, matConcrete, -3.35, -0.35, 5.38);
  addBox(framePropsGroup, 11.8, 1.25, 0.22, matConcrete, -3.35, -0.35, 11.62);
  addBox(framePropsGroup, 0.22, 1.25, 6.4, matConcrete, -9.22, -0.35, 8.5);
  addBox(framePropsGroup, 0.22, 1.25, 6.4, matConcrete, 2.52, -0.35, 8.5);
  addBox(framePropsGroup, 10.6, 0.36, 0.22, matConcrete, -3.35, 0.18, 6.0);
  addBox(framePropsGroup, 10.6, 0.36, 0.22, matConcrete, -3.35, 0.18, 11.2);
  addBox(framePropsGroup, 0.22, 0.36, 5.2, matConcrete, -8.65, 0.18, 8.6);
  addBox(framePropsGroup, 0.22, 0.36, 5.2, matConcrete, 1.95, 0.18, 8.6);

  // =========================================================================
  // 3. STAGE 3 — SHELL (Scaffolding by Chimney + Glass A-Frame Rack + Stone Pallets)
  // =========================================================================
  if (construction.ScaffoldingBay) {
    const sc3 = cloneAsset(construction.ScaffoldingBay);
    sc3.position.set(0.1, 0.04, 5.2);
    shellPropsGroup.add(sc3);
  }
  if (construction.GlassRack) {
    const gr = cloneAsset(construction.GlassRack);
    gr.position.set(6.8, 0.04, 8.6);
    gr.rotation.y = -0.35;
    shellPropsGroup.add(gr);
  }
  if (construction.PalletStone) {
    const pal3 = cloneAsset(construction.PalletStone);
    pal3.position.set(-6.5, 0.04, 9.2);
    shellPropsGroup.add(pal3);
  }
  if (construction.WorkerSurveyor) {
    const ws3 = cloneAsset(construction.WorkerSurveyor);
    ws3.position.set(2.8, 0.04, 7.6);
    ws3.rotation.y = 2.8;
    shellPropsGroup.add(ws3);
  }

  // Also seal pool cutout cleanly during shell stage
  addBox(shellPropsGroup, 11.8, 0.14, 6.4, matConcrete, -3.35, -1.03, 8.5, false, true);
  addBox(shellPropsGroup, 11.8, 1.15, 0.22, matConcrete, -3.35, -0.45, 5.38, false, true);
  addBox(shellPropsGroup, 11.8, 1.15, 0.22, matConcrete, -3.35, -0.45, 11.62, false, true);
  addBox(shellPropsGroup, 0.22, 1.15, 6.4, matConcrete, -9.22, -0.45, 8.5, false, true);
  addBox(shellPropsGroup, 0.22, 1.15, 6.4, matConcrete, 2.52, -0.45, 8.5, false, true);

  // =========================================================================
  // 4. STAGE 4 — GARDEN & TERRACE (Landscaping prep before water fills)
  // =========================================================================
  if (construction.PalletStone) {
    const pal4 = cloneAsset(construction.PalletStone);
    pal4.position.set(11.4, 0.32, 9.6);
    pal4.rotation.y = 0.2;
    gardenPropsGroup.add(pal4);
  }

  // =========================================================================
  // 5. WATERTIGHT TRAVERTINE TERRACE, POOL COPING & GLSL WATER SHADER
  //    All slabs extend solidly down to Y = -0.10 with zero gaps/overlaps!
  // =========================================================================
  // Upper facade terrace (Z: 3.80..5.60, X: -11.20..+15.40, Y: -0.10..0.44)
  addBox(terraceBaseGroup, 26.6, 0.54, 1.80, matTravertine, 2.10, 0.17, 4.70, false, true);
  // Intermediate step down to pool deck (Z: 5.60..6.00, X: -11.20..+15.40, Y: -0.10..0.32)
  addBox(terraceBaseGroup, 26.6, 0.42, 0.40, matTravertine, 2.10, 0.11, 5.80, false, true);
  // Left lounger deck (X: -11.20..-8.50, Z: 6.00..12.25, Y: -0.10..0.32)
  addBox(terraceBaseGroup, 2.70, 0.42, 6.25, matTravertine, -9.85, 0.11, 9.125, false, true);
  // Front pool terrace border (X: -8.50..+15.40, Z: 11.20..12.25, Y: -0.10..0.32)
  addBox(terraceBaseGroup, 23.90, 0.42, 1.05, matTravertine, 3.45, 0.11, 11.725, false, true);
  // Right grill & dining terrace (X: +1.80..+15.40, Z: 6.00..11.20, Y: -0.10..0.32)
  addBox(terraceBaseGroup, 13.60, 0.42, 5.20, matTravertine, 8.60, 0.11, 8.60, false, true);

  // 4 Crisp Bullnose Travertine Pool Coping Borders (Y = 0.32..0.36)
  addBox(terraceBaseGroup, 11.02, 0.04, 0.36, matTravertine, -3.35, 0.34, 5.82, false, true);
  addBox(terraceBaseGroup, 11.02, 0.04, 0.36, matTravertine, -3.35, 0.34, 11.38, false, true);
  addBox(terraceBaseGroup, 0.36, 0.04, 5.20, matTravertine, -8.68, 0.34, 8.60, false, true);
  addBox(terraceBaseGroup, 0.36, 0.04, 5.20, matTravertine, 1.98, 0.34, 8.60, false, true);

  // Watertight recessed mosaic-tiled pool basin (10.30m x 5.20m inner opening, Y: -1.02..+0.32)
  addBox(terraceBaseGroup, 10.66, 0.14, 5.56, matPoolTile, -3.35, -1.02, 8.60, false, true);
  addBox(terraceBaseGroup, 10.66, 1.34, 0.18, matPoolTile, -3.35, -0.35, 5.91, false, true);
  addBox(terraceBaseGroup, 10.66, 1.34, 0.18, matPoolTile, -3.35, -0.35, 11.29, false, true);
  addBox(terraceBaseGroup, 0.18, 1.34, 5.20, matPoolTile, -8.59, -0.35, 8.60, false, true);
  addBox(terraceBaseGroup, 0.18, 1.34, 5.20, matPoolTile, 1.89, -0.35, 8.60, false, true);

  const poolLight1 = new THREE.PointLight(0x28d6e8, 0.0, 12, 1.4);
  poolLight1.position.set(-5.8, -0.15, 8.6);
  const poolLight2 = new THREE.PointLight(0x28d6e8, 0.0, 12, 1.4);
  poolLight2.position.set(-0.8, -0.15, 8.6);
  poolWaterGroup.add(poolLight1, poolLight2);
  eveningLights.push({ light: poolLight1, day: 0.0, eve: 4.8 });
  eveningLights.push({ light: poolLight2, day: 0.0, eve: 4.8 });

  const waterUniforms = {
    uTime: { value: 0 },
    uEvening: { value: 0 },
  };
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: waterUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 2.4 + uTime * 2.1) * 0.018;
        float w2 = cos(pos.y * 3.1 - uTime * 1.7) * 0.014;
        float w3 = sin((pos.x + pos.y) * 4.2 + uTime * 2.8) * 0.008;
        pos.z += w1 + w2 + w3;
        vWave = w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uEvening;
      varying vec2 vUv;
      varying float vWave;
      varying vec3 vWorldPos;

      float causticPattern(vec2 p, float t) {
        vec2 a = p * 5.0 + vec2(t * 0.45, -t * 0.35);
        vec2 b = p * 7.2 - vec2(t * 0.32, t * 0.51);
        float c1 = sin(a.x) * cos(a.y);
        float c2 = sin(b.x + c1 * 1.3) * cos(b.y - c1 * 1.1);
        return pow(clamp(0.5 + 0.5 * c2, 0.0, 1.0), 3.0);
      }

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
        float caustics = causticPattern(vUv * vec2(2.2, 1.2), uTime);

        vec3 dayDeep = vec3(0.08, 0.50, 0.60);
        vec3 dayShallow = vec3(0.24, 0.72, 0.79);
        vec3 daySkyRefl = vec3(0.76, 0.85, 0.90);

        vec3 eveDeep = vec3(0.06, 0.46, 0.62);
        vec3 eveGlow = vec3(0.22, 0.82, 0.92);
        vec3 eveSkyRefl = vec3(0.18, 0.24, 0.36);

        vec3 baseDay = mix(dayDeep, dayShallow, clamp(0.45 + vWave * 14.0 + caustics * 0.45, 0.0, 1.0));
        vec3 baseEve = mix(eveDeep, eveGlow, clamp(0.38 + caustics * 0.62 + vWave * 12.0, 0.0, 1.0));
        vec3 waterCol = mix(baseDay, baseEve, uEvening);
        vec3 skyRefl = mix(daySkyRefl, eveSkyRefl, uEvening);

        vec3 col = mix(waterCol, skyRefl, fresnel * mix(0.62, 0.36, uEvening));
        float sparkle = smoothstep(0.022, 0.038, vWave) * mix(0.55, 0.32, uEvening);
        col += vec3(0.95, 0.99, 1.0) * sparkle;

        float fireProx = exp(-length(vWorldPos.xz - vec2(0.1, 6.2)) * 0.32);
        col += vec3(1.0, 0.58, 0.24) * fireProx * mix(0.14, 0.45, uEvening);

        gl_FragColor = vec4(col, mix(0.84, 0.9, uEvening));
      }
    `,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(10.28, 5.18, 48, 28), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(-3.35, 0.20, 8.60);
  poolWaterGroup.add(waterMesh);

  // Stainless steel pool ladder
  [0.0, 0.55].forEach((oz) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 8, 16, Math.PI), matStainless);
    rail.position.set(1.82, 0.46, 6.8 + oz);
    poolWaterGroup.add(rail);
  });

  // Blender GLB Sun Loungers
  if (furniture.SunLounger) {
    const l1 = cloneAsset(furniture.SunLounger);
    l1.position.set(-9.8, 0.32, 7.4);
    l1.rotation.y = 0.12;
    poolWaterGroup.add(l1);
    const l2 = cloneAsset(furniture.SunLounger);
    l2.position.set(-9.8, 0.32, 10.2);
    l2.rotation.y = 0.08;
    poolWaterGroup.add(l2);
  }

  // Blender GLB Ornamental Feathery Grass Clumps framing the terrace edge!
  if (nature.OrnamentalGrass) {
    [
      [-8.7, 12.6, 1.0], [-7.4, 12.8, 1.15], [-5.2, 12.5, 0.95],
      [1.8, 12.6, 1.1], [3.2, 12.7, 1.25], [4.6, 12.5, 0.95],
      [14.2, 12.3, 1.1], [15.5, 10.4, 1.2], [15.8, 7.6, 1.0],
    ].forEach(([gx, gz, gs], idx) => {
      const tuft = cloneAsset(nature.OrnamentalGrass);
      tuft.position.set(gx, 0.02, gz);
      tuft.rotation.y = idx * 0.9;
      tuft.scale.setScalar(gs);
      terraceBaseGroup.add(tuft);
    });
  }

  // =========================================================================
  // 6. ГРИЛЬ-ЗОНА (Pergola, Travertine BBQ Kitchen, Blender BBQ Grill & Chairs)
  // =========================================================================
  const deckY = 0.32;
  const pergX1 = 4.9, pergX2 = 13.8, pergZ1 = 5.5, pergZ2 = 11.2, pergH = 3.25;
  const pergTopY = deckY + pergH;

  [[pergX1, pergZ1], [pergX2, pergZ1], [pergX1, pergZ2], [pergX2, pergZ2]].forEach(([px, pz]) => {
    addBox(grillZoneGroup, 0.18, pergH, 0.18, matSteel, px, deckY + pergH * 0.5, pz);
  });
  addBox(grillZoneGroup, pergX2 - pergX1 + 0.3, 0.22, 0.18, matSteel, (pergX1 + pergX2) * 0.5, pergTopY, pergZ1);
  addBox(grillZoneGroup, pergX2 - pergX1 + 0.3, 0.22, 0.18, matSteel, (pergX1 + pergX2) * 0.5, pergTopY, pergZ2);
  addBox(grillZoneGroup, 0.18, 0.22, pergZ2 - pergZ1 + 0.3, matSteel, pergX1, pergTopY, (pergZ1 + pergZ2) * 0.5);
  addBox(grillZoneGroup, 0.18, 0.22, pergZ2 - pergZ1 + 0.3, matSteel, pergX2, pergTopY, (pergZ1 + pergZ2) * 0.5);

  for (let rx = pergX1 + 0.45; rx <= pergX2 - 0.35; rx += 0.55) {
    addBox(grillZoneGroup, 0.08, 0.14, pergZ2 - pergZ1 - 0.16, matCedar, rx, pergTopY - 0.02, (pergZ1 + pergZ2) * 0.5);
  }
  for (let sz = pergZ1 + 0.25; sz <= pergZ2 - 0.25; sz += 0.24) {
    addBox(grillZoneGroup, 0.07, pergH - 0.15, 0.12, matCedar, pergX2 + 0.08, deckY + pergH * 0.5, sz);
  }

  const festoonBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: 0xffae4a,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  eveningEmissives.push(festoonBulbMat);
  [6.5, 8.4, 10.2].forEach((fz) => {
    for (let fx = 5.6; fx <= 13.0; fx += 1.48) {
      const sag = Math.sin(((fx - 5.6) / 7.4) * Math.PI) * 0.18;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), festoonBulbMat);
      bulb.position.set(fx, pergTopY - 0.22 - sag, fz);
      grillZoneGroup.add(bulb);
    }
  });

  // L-shaped travertine counter + firewood niche
  addBox(grillZoneGroup, 1.12, 0.94, 4.4, matTravertine, 12.85, deckY + 0.47, 8.25);
  addBox(grillZoneGroup, 1.2, 0.07, 4.5, matSteel, 12.85, deckY + 0.97, 8.25);
  addBox(grillZoneGroup, 2.2, 0.94, 0.92, matTravertine, 11.2, deckY + 0.47, 6.45);
  addBox(grillZoneGroup, 2.28, 0.07, 0.98, matSteel, 11.2, deckY + 0.97, 6.45);

  addBox(grillZoneGroup, 0.85, 0.56, 1.05, new THREE.MeshStandardMaterial({ color: 0x1a1918 }), 12.68, deckY + 0.34, 9.65);
  const logMat = new THREE.MeshStandardMaterial({ color: 0x8f6644, roughness: 0.9 });
  const logEndMat = new THREE.MeshStandardMaterial({ color: 0xd9be99, roughness: 0.85 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.65, 8), [logMat, logEndMat, logEndMat]);
      log.rotation.z = Math.PI / 2;
      log.position.set(12.56, deckY + 0.14 + row * 0.145, 9.25 + col * 0.18 + (row % 2) * 0.05);
      grillZoneGroup.add(log);
    }
  }

  // Blender GLB Stainless Built-in BBQ Grill
  if (furniture.BBQGrill) {
    const grill = cloneAsset(furniture.BBQGrill);
    grill.position.set(12.82, deckY + 1.01, 8.15);
    grillZoneGroup.add(grill);
  }

  // Prep sink & wooden cutting board
  addBox(grillZoneGroup, 0.62, 0.04, 0.48, matStainless, 11.45, deckY + 1.01, 6.45, false, false);
  const outdoorTap = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 16, Math.PI), matSteel);
  outdoorTap.position.set(11.45, deckY + 1.24, 6.22);
  grillZoneGroup.add(outdoorTap);
  addBox(grillZoneGroup, 0.52, 0.04, 0.36, matOak, 10.55, deckY + 1.03, 6.48);
  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: 0x1d3b22, roughness: 0.15 })
  );
  bottle.position.set(10.82, deckY + 1.17, 6.26);
  grillZoneGroup.add(bottle);

  // Soft Wispy BBQ Smoke Sprites
  const smokeCanvas = document.createElement('canvas');
  smokeCanvas.width = 64;
  smokeCanvas.height = 64;
  const sctx = smokeCanvas.getContext('2d');
  const sgrad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  sgrad.addColorStop(0, 'rgba(244, 246, 250, 0.52)');
  sgrad.addColorStop(0.5, 'rgba(232, 236, 242, 0.22)');
  sgrad.addColorStop(1, 'rgba(232, 236, 242, 0.0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 64, 64);
  const smokeTex = new THREE.CanvasTexture(smokeCanvas);

  const smokeParticles = [];
  for (let i = 0; i < 14; i++) {
    const puff = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.3, depthWrite: false })
    );
    puff.userData = {
      offset: i / 14,
      driftX: Math.sin(i * 2.1) * 0.28,
      driftZ: Math.cos(i * 1.7) * 0.38,
    };
    grillZoneGroup.add(puff);
    smokeParticles.push(puff);
  }

  // Oak Dining Table + Hurricane Glass Lantern + Serving Platter + 6 Blender Dining Chairs
  const diningX = 8.0, diningZ = 8.45;
  addBox(grillZoneGroup, 2.95, 0.1, 1.24, matOak, diningX, deckY + 0.78, diningZ);
  addBox(grillZoneGroup, 0.14, 0.76, 0.96, matSteel, diningX - 1.12, deckY + 0.38, diningZ);
  addBox(grillZoneGroup, 0.14, 0.76, 0.96, matSteel, diningX + 1.12, deckY + 0.38, diningZ);

  const lanternBase = new THREE.Group();
  lanternBase.position.set(diningX, deckY + 0.84, diningZ);
  addBox(lanternBase, 0.24, 0.03, 0.24, matSteel, 0, 0.015, 0);
  addBox(lanternBase, 0.24, 0.03, 0.24, matSteel, 0, 0.32, 0);
  [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].forEach(([cx, cz]) => {
    addBox(lanternBase, 0.018, 0.31, 0.018, matSteel, cx, 0.165, cz);
  });
  const lanternGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.28, 0.19),
    new THREE.MeshPhysicalMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.25, roughness: 0.05 })
  );
  lanternGlass.position.y = 0.165;
  lanternBase.add(lanternGlass);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12), matCream);
  candle.position.y = 0.1;
  lanternBase.add(candle);
  const candleFlame = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), festoonBulbMat);
  candleFlame.position.y = 0.205;
  lanternBase.add(candleFlame);
  grillZoneGroup.add(lanternBase);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.04, 18), matCream);
  platter.position.set(diningX + 0.65, deckY + 0.85, diningZ - 0.1);
  grillZoneGroup.add(platter);
  const carafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.07, 0.26, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xdff2fa, transparent: true, opacity: 0.55, roughness: 0.08 })
  );
  carafe.position.set(diningX - 0.55, deckY + 0.96, diningZ + 0.12);
  grillZoneGroup.add(carafe);

  if (furniture.DiningChair) {
    [-0.95, 0, 0.95].forEach((ox) => {
      const c1 = cloneAsset(furniture.DiningChair);
      c1.position.set(diningX + ox, deckY, diningZ - 0.85);
      c1.rotation.y = Math.PI;
      grillZoneGroup.add(c1);

      const c2 = cloneAsset(furniture.DiningChair);
      c2.position.set(diningX + ox, deckY, diningZ + 0.85);
      grillZoneGroup.add(c2);
    });
  }

  const grillGlowLight = new THREE.PointLight(0xff7828, 1.5, 9, 1.5);
  grillGlowLight.position.set(12.6, deckY + 1.55, 8.15);
  const pergolaLight = new THREE.PointLight(0xffcf88, 0.4, 14, 1.4);
  pergolaLight.position.set(8.2, pergTopY - 0.45, 8.4);
  grillZoneGroup.add(grillGlowLight, pergolaLight);
  eveningLights.push({ light: grillGlowLight, day: 1.2, eve: 3.4 });
  eveningLights.push({ light: pergolaLight, day: 0.25, eve: 3.8 });

  // =========================================================================
  // 7. ГАРАЖ И BLENDER GLB БЕЛАЯ OPEL ZAFIRA A (BY 5048 MC-7)
  // =========================================================================
  addBox(garageAndCarGroup, 10.6, 0.1, 14.5, matBasalt, -16.0, 0.05, 8.6, false, true);
  addBox(garageAndCarGroup, 0.22, 0.16, 14.6, matConcrete, -21.35, 0.08, 8.6);
  addBox(garageAndCarGroup, 0.22, 0.16, 14.6, matConcrete, -10.75, 0.08, 8.6);
  for (let wx = -11.4; wx <= -9.8; wx += 0.8) {
    addBox(garageAndCarGroup, 0.62, 0.12, 1.55, matTravertine, wx, 0.07, 4.6, false, true);
  }

  const garageX = -16.0, garageZ = -1.8;
  addBox(garageAndCarGroup, 8.4, 3.75, 7.2, new THREE.MeshStandardMaterial({ color: 0x2d3036, roughness: 0.78 }), garageX, 1.88, garageZ);
  addBox(garageAndCarGroup, 1.35, 3.65, 0.18, matCedarSlats, -19.52, 1.86, 1.84);
  addBox(garageAndCarGroup, 1.35, 3.65, 0.18, matCedarSlats, -12.48, 1.86, 1.84);
  addBox(garageAndCarGroup, 8.45, 0.92, 0.18, matCedarSlats, garageX, 3.24, 1.84);
  addBox(garageAndCarGroup, 9.6, 0.36, 8.6, matSteel, garageX, 3.92, garageZ + 0.35);
  addBox(garageAndCarGroup, 9.2, 0.07, 8.2, matCedar, garageX, 3.72, garageZ + 0.35);
  addBox(garageAndCarGroup, 2.5, 0.24, 3.2, matSteel, -11.0, 3.85, -1.6);

  addBox(garageAndCarGroup, 5.5, 2.58, 0.14, matWalnut, garageX, 1.35, 1.82);
  for (let py = 0.38; py <= 2.48; py += 0.35) {
    addBox(garageAndCarGroup, 5.44, 0.03, 0.16, matSteel, garageX, py, 1.84, false, false);
  }
  addBox(garageAndCarGroup, 5.1, 0.26, 0.17, new THREE.MeshStandardMaterial({ color: 0xbdd1de, roughness: 0.2 }), garageX, 2.32, 1.84);

  const sconceMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffba64,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  eveningEmissives.push(sconceMat);
  [-19.2, -12.8].forEach((sx) => {
    addBox(garageAndCarGroup, 0.12, 0.65, 0.12, matSteel, sx, 2.1, 1.98);
    addBox(garageAndCarGroup, 0.08, 0.56, 0.06, sconceMat, sx, 2.1, 2.04, false, false);
  });
  [3.8, 7.6, 11.4].forEach((bz) => {
    [-21.0, -11.1].forEach((bx) => {
      addBox(garageAndCarGroup, 0.14, 0.72, 0.14, matSteel, bx, 0.36, bz);
      addBox(garageAndCarGroup, 0.12, 0.12, 0.12, sconceMat, bx, 0.62, bz, false, false);
    });
  });

  const garageLight = new THREE.PointLight(0xffd295, 0.5, 16, 1.4);
  garageLight.position.set(-16.0, 3.4, 3.8);
  const drivewayLight = new THREE.PointLight(0xffdca8, 0.3, 14, 1.4);
  drivewayLight.position.set(-15.6, 2.6, 8.6);
  garageAndCarGroup.add(garageLight, drivewayLight);
  eveningLights.push({ light: garageLight, day: 0.35, eve: 3.4 });
  eveningLights.push({ light: drivewayLight, day: 0.15, eve: 2.2 });

  // Place Blender-sculpted White Opel Zafira A with Belarusian plate 5048 MC-7!
  const opelZafiraA = zafiraTemplate ? cloneAsset(zafiraTemplate) : new THREE.Group();
  opelZafiraA.name = 'WhiteOpelZafiraA';
  opelZafiraA.position.set(-15.4, 0.1, 7.2);
  opelZafiraA.rotation.y = 0.28;
  garageAndCarGroup.add(opelZafiraA);

  const headLightPool = new THREE.PointLight(0xfff1cc, 0.0, 12, 1.4);
  headLightPool.position.set(0, 0.72, 2.95);
  opelZafiraA.add(headLightPool);
  eveningLights.push({ light: headLightPool, day: 0.0, eve: 3.4 });

  // =========================================================================
  // ANIMATION & STAGE VISIBILITY
  // =========================================================================
  function updateYardAndCar(time, eveningFactor, stage = 'complete', buildProgress = 1.0) {
    excavationGroup.visible = stage === 'excavation';
    framePropsGroup.visible = stage === 'frame';
    shellPropsGroup.visible = stage === 'shell';
    gardenPropsGroup.visible = stage === 'garden';

    terraceBaseGroup.visible = stage === 'garden' || stage === 'complete';
    poolWaterGroup.visible = stage === 'complete';
    grillZoneGroup.visible = stage === 'complete';
    garageAndCarGroup.visible = stage === 'shell' || stage === 'garden' || stage === 'complete';
    opelZafiraA.visible = stage === 'complete';

    // Animate Excavator digging cycle smoothly in Stage 1
    if (excavationGroup.visible && excTurret) {
      excTurret.rotation.y = Math.sin(time * 0.55) * 0.34;
      if (excBoom) {
        excBoom.rotation.x = Math.sin(time * 0.9) * 0.08;
      }
    }

    // Animate Mobile Crane lowering & gently swaying steel H-beam in Stage 2
    if (framePropsGroup.visible && craneHook) {
      craneHook.position.y = 10.0 + Math.sin(time * 0.65) * 0.48;
      craneHook.rotation.y = Math.sin(time * 0.42) * 0.14;
    }

    // Animated GLSL pool water
    waterUniforms.uTime.value = time;
    waterUniforms.uEvening.value = eveningFactor;

    // Animated BBQ wispy smoke sprites
    if (grillZoneGroup.visible) {
      smokeParticles.forEach((p) => {
        const life = (time * 0.24 + p.userData.offset) % 1.0;
        p.position.set(
          12.82 + p.userData.driftX * life + Math.sin(time * 1.4 + p.userData.offset * 10) * 0.14 * life,
          deckY + 1.38 + life * 2.1,
          8.15 + p.userData.driftZ * life
        );
        const s = 0.38 + life * 1.15;
        p.scale.set(s, s * 0.9, 1);
        p.material.opacity = Math.sin(life * Math.PI) * 0.32;
      });
    }

    eveningLights.forEach((entry) => {
      entry.light.intensity = THREE.MathUtils.lerp(entry.day, entry.eve, eveningFactor);
    });
    const emVal = THREE.MathUtils.lerp(0.35, 2.25, eveningFactor);
    eveningEmissives.forEach((m) => {
      m.emissiveIntensity = emVal;
    });
  }

  return {
    root,
    opelZafiraA,
    updateYardAndCar,
  };
}
