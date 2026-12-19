import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/environments/RoomEnvironment.js';
import { createGrassTexture } from './textures.js';
import { cloneAsset } from './assets.js';

export function createEnvironment(scene, renderer, natureAssets = {}) {
  const envGroup = new THREE.Group();
  envGroup.name = 'Environment';
  scene.add(envGroup);

  // --- 0. Photorealistic IBL Reflections via PMREMGenerator ---
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();

  // --- 1. Procedural Sky Dome (Belarusian Golden Daylight -> Starry Twilight) ---
  const skyUniforms = {
    uEvening: { value: 0.0 },
    uTime: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(-0.52, 0.30, -0.78).normalize() },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uEvening;
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Warm golden-blue Belarusian summer sky matching reference video mood
        vec3 dayZenith = vec3(0.34, 0.50, 0.68);
        vec3 dayMid = vec3(0.70, 0.77, 0.82);
        vec3 dayHorizon = vec3(0.96, 0.89, 0.78);
        vec3 dayCol = mix(dayHorizon, dayMid, smoothstep(0.0, 0.25, h));
        dayCol = mix(dayCol, dayZenith, smoothstep(0.22, 0.84, h));

        // Blue-hour twilight over Смолевичский Кристалл
        vec3 eveZenith = vec3(0.035, 0.065, 0.145);
        vec3 eveMid = vec3(0.10, 0.15, 0.27);
        vec3 eveHorizon = vec3(0.45, 0.28, 0.22);
        vec3 eveCol = mix(eveHorizon, eveMid, smoothstep(0.0, 0.22, h));
        eveCol = mix(eveCol, eveZenith, smoothstep(0.18, 0.76, h));

        vec3 col = mix(dayCol, eveCol, uEvening);

        // Soft solar glow
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        vec3 sunGlowColor = mix(vec3(1.0, 0.92, 0.76), vec3(1.0, 0.50, 0.26), uEvening);
        col += sunGlowColor * pow(sunDot, 9.0) * mix(0.46, 0.28, uEvening);
        col += vec3(1.0, 0.97, 0.90) * pow(sunDot, 160.0) * (1.0 - uEvening * 0.88) * 0.85;

        // Soft cirrus clouds drifting overhead
        if (dir.y > 0.025) {
          vec2 uv = dir.xz / (dir.y + 0.18) * 1.15 + vec2(uTime * 0.004, uTime * 0.002);
          float c = fbm(uv * 2.1);
          float cloudMask = smoothstep(0.44, 0.78, c) * smoothstep(0.025, 0.22, dir.y) * smoothstep(0.92, 0.35, dir.y);
          vec3 cloudCol = mix(vec3(0.99, 0.96, 0.92), vec3(0.26, 0.25, 0.34), uEvening);
          col = mix(col, cloudCol, cloudMask * 0.44);
        }

        // Crisp subtle stars at dusk
        if (uEvening > 0.35 && dir.y > 0.12) {
          vec2 starUv = floor(dir.xz / (dir.y + 0.35) * 190.0);
          float s = hash(starUv);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + s * 60.0);
          float star = smoothstep(0.9965, 0.9995, s) * twinkle * smoothstep(0.35, 0.95, uEvening) * smoothstep(0.12, 0.42, dir.y);
          col += vec3(0.92, 0.96, 1.0) * star * 0.92;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 20), skyMat);
  envGroup.add(skyDome);

  // --- 2. Cinematic Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(0xdceaf6, 0x4b5840, 0.98);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffeed6, 2.45);
  sunLight.position.set(-30, 24, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 115;
  const d = 36;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x9fbcd8, 0.58);
  fillLight.position.set(26, 14, -22);
  scene.add(fillLight);

  const dayFogColor = new THREE.Color(0xdee2df);
  const eveFogColor = new THREE.Color(0x151c29);
  scene.fog = new THREE.FogExp2(dayFogColor.getHex(), 0.0046);

  // --- 3. Rolling Terrain with Zero-Distortion Pool Hole & Seamless Estate Apron ---
  const grassTex = createGrassTexture(30, 30);
  const terrainGeo = new THREE.PlaneGeometry(360, 360, 144, 144);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);

    // Keep wide flat estate pad around house, garage, driveway, pool & grill zone
    const dx = Math.max(0, Math.abs(x + 2.0) - 25.0);
    const dz = Math.max(0, Math.abs(z - 4.0) - 18.5);
    const padDist = Math.hypot(dx, dz);
    const blend = Math.min(1, padDist / 32);
    const smooth = blend * blend * (3 - 2 * blend);

    let h =
      Math.sin(x * 0.032) * Math.cos(z * 0.035) * 2.2 +
      Math.sin(x * 0.068 + 1.2) * 0.9 +
      Math.cos(z * 0.062 - 0.6) * 0.85;

    // Gentle glacial foothills behind lake rising smoothly toward the snow-capped mountains
    if (z < -48) {
      h += Math.min(10.0, (-z - 48) * 0.10);
    }
    if (z > 24) {
      h -= Math.min(2.6, (z - 24) * 0.045);
    }

    // Subtle dip for tranquil distant reservoir/lake behind pines
    if (z < -30 && z > -76 && Math.abs(x) < 48) {
      h -= 1.2 * Math.sin(((z + 30) / -46) * Math.PI) * Math.cos((x / 48) * Math.PI * 0.5);
    }

    // Sit slightly lower inside the estate pad where the crisp cutout lawn apron sits flush on top
    const inApron = x > -24.5 && x < 20.5 && z > -12.5 && z < 20.5;
    posAttr.setY(i, inApron ? -0.09 : h * smooth - 0.04);
  }

  // Filter out terrain triangles strictly underneath the pool terrace cutout (zero vertex warping!)
  const oldIdx = terrainGeo.index;
  const newIdx = [];
  for (let i = 0; i < oldIdx.count; i += 3) {
    const a = oldIdx.getX(i);
    const b = oldIdx.getX(i + 1);
    const c = oldIdx.getX(i + 2);
    const cx = (posAttr.getX(a) + posAttr.getX(b) + posAttr.getX(c)) / 3;
    const cz = (posAttr.getZ(a) + posAttr.getZ(b) + posAttr.getZ(c)) / 3;
    // Omit strictly underneath the travertine pool deck core (world X: -10.4..+3.6, Z: 4.6..11.9)
    if (cx > -10.4 && cx < 3.6 && cz > 4.6 && cz < 11.9) continue;
    newIdx.push(a, b, c);
  }
  terrainGeo.setIndex(newIdx);
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.94,
    metalness: 0.0,
    color: 0xaab598,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  envGroup.add(terrain);

  // Seamless Flat Inner Estate Lawn Apron with Exact Pool Opening (ZERO stretched triangles!)
  // Shape 2D coords (sx, sy) -> rotateX(-PI/2) -> world (sx, 0, -sy)
  const apronShape = new THREE.Shape();
  apronShape.moveTo(-24.0, 12.0);  // Z = -12.0
  apronShape.lineTo(20.0, 12.0);
  apronShape.lineTo(20.0, -20.0);  // Z = +20.0
  apronShape.lineTo(-24.0, -20.0);
  apronShape.closePath();

  // Punch exact rectangular pool hole strictly under the solid travertine pool deck (world X: -9.2..2.4, Z: 5.4..11.5)
  const poolHole = new THREE.Path();
  poolHole.moveTo(-9.2, -5.4);
  poolHole.lineTo(2.4, -5.4);
  poolHole.lineTo(2.4, -11.5);
  poolHole.lineTo(-9.2, -11.5);
  poolHole.closePath();
  apronShape.holes.push(poolHole);

  const apronGeo = new THREE.ShapeGeometry(apronShape);
  apronGeo.rotateX(-Math.PI / 2);
  // Overwrite UVs directly from world XZ coordinates for exact 1:1 grass texel density
  const apronPos = apronGeo.attributes.position;
  const apronUV = apronGeo.attributes.uv;
  for (let i = 0; i < apronPos.count; i++) {
    const wx = apronPos.getX(i);
    const wz = apronPos.getZ(i);
    apronUV.setXY(i, (wx + 180) / 360, (180 - wz) / 360);
  }
  apronUV.needsUpdate = true;
  apronGeo.computeVertexNormals();

  const apronMesh = new THREE.Mesh(apronGeo, terrainMat);
  apronMesh.position.y = -0.03;
  apronMesh.receiveShadow = true;
  envGroup.add(apronMesh);

  // --- 4. Tranquil Distant Lake Strip ---
  const lakeUniforms = {
    uTime: { value: 0 },
    uEvening: { value: 0 },
  };
  const lakeMat = new THREE.ShaderMaterial({
    transparent: false,
    uniforms: lakeUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uEvening;
      varying vec2 vUv;
      void main() {
        float ripple = sin(vUv.x * 90.0 + uTime * 1.1) * cos(vUv.y * 55.0 - uTime * 0.8) * 0.03;
        vec3 dayWater = vec3(0.42, 0.58, 0.68) + ripple;
        vec3 eveWater = vec3(0.11, 0.16, 0.28) + ripple * 0.4;
        gl_FragColor = vec4(mix(dayWater, eveWater, uEvening), 1.0);
      }
    `,
  });
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(110, 42), lakeMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.35, -52);
  envGroup.add(lake);

  // --- 5. Restored High-Detail Snow-Capped Alpine Mountain Range ---
  const mountainGroup = new THREE.Group();

  function createAlpineRange(radius, arcStart, arcLen, baseH, maxPeakH, seedOffset, isSnowy = true) {
    const segU = isSnowy ? 180 : 120;
    const segV = isSnowy ? 40 : 16;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const p = geo.attributes.position;
    const colors = [];

    const colForest = new THREE.Color(isSnowy ? 0x2e4236 : 0x31463a);
    const colSlate = new THREE.Color(isSnowy ? 0x4b5b6b : 0x3e4d5c);
    const colGranite = new THREE.Color(isSnowy ? 0x677787 : 0x4e5f6e);
    const colSnow = new THREE.Color(0xeef3f9);

    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5;
      const v = p.getY(i) + 0.5;
      const angle = arcStart + u * arcLen;

      // Multi-octave ridged multifractal skyline for sharp authentic alpine peaks & saddles!
      const r1 = 1.0 - Math.abs(Math.sin(u * Math.PI * 5.2 + seedOffset));
      const r2 = 1.0 - Math.abs(Math.sin(u * Math.PI * 11.4 + seedOffset * 1.9));
      const r3 = 1.0 - Math.abs(Math.sin(u * Math.PI * 23.0 - seedOffset * 0.8));
      const r4 = 0.5 + 0.5 * Math.sin(u * Math.PI * 44.0 + seedOffset * 2.7);
      const ridged = Math.pow(r1, 1.4) * 0.50 + Math.pow(r2, 1.3) * 0.28 + r3 * 0.14 + r4 * 0.08;

      const edgeFade = Math.pow(Math.sin(u * Math.PI), 0.35);
      const peakH = baseH + maxPeakH * (0.20 + ridged * 0.96) * edgeFade;

      // Radial slope & gully relief for realistic mountain facets catching low sun
      const gully = Math.sin(u * 68.0 + v * 7.5 + seedOffset) * 3.8 * v * (1.0 - v * 0.35);
      const crag = Math.cos(u * 112.0 - v * 12.0 + seedOffset * 1.4) * 1.6 * v;
      const slopeDepth = (1.0 - v) * (isSnowy ? 42.0 : 24.0);
      const r = radius - slopeDepth + gully + crag;

      const x = Math.sin(angle) * r;
      const z = -Math.cos(angle) * r;
      const y = -3.0 + Math.pow(v, isSnowy ? 1.08 : 0.95) * peakH + Math.sin(u * 54 + v * 14) * 1.2 * v * (1.0 - v);

      p.setXYZ(i, x, y, z);

      // Slope-aware snowline & granite/forest vertex color blend
      const ridgeNoise = Math.sin(u * 48.0 + seedOffset) * 0.09 + Math.cos(u * 29.0 - v * 10.0) * 0.06;
      const c = new THREE.Color();
      if (isSnowy) {
        const snowStart = 0.54 + ridgeNoise;
        if (v > snowStart) {
          const t = Math.min(1, (v - snowStart) / 0.16);
          // Leave subtle dark granite rock ribs poking through snow ridges
          const rib = Math.max(0, Math.sin(u * 96.0 + v * 16.0 + seedOffset)) * 0.25 * (1.0 - v);
          c.copy(colGranite).lerp(colSnow, Math.max(0, t - rib));
        } else if (v > 0.24) {
          const t = (v - 0.24) / (snowStart - 0.24);
          c.copy(colSlate).lerp(colGranite, t);
        } else {
          c.copy(colForest).lerp(colSlate, v / 0.24);
        }
      } else {
        const t = Math.min(1, v / 0.85);
        c.copy(colForest).lerp(colSlate, t * 0.72);
      }
      colors.push(c.r, c.g, c.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.93,
      metalness: 0.02,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }

  // Layer 1: Grand snow-capped alpine range framing the villa & lake horizon
  mountainGroup.add(createAlpineRange(185, -Math.PI * 0.82, Math.PI * 1.64, 15.0, 56.0, 1.45, true));
  // Layer 2: Mid-distance dark pine-forested foothills grounding the snowy peaks seamlessly
  mountainGroup.add(createAlpineRange(128, -Math.PI * 0.80, Math.PI * 1.60, 7.0, 20.0, 4.10, false));
  envGroup.add(mountainGroup);

  // --- 6. Organic Belarusian Mixed Forest (Blender Spruce, Scots Pine, Silver Birch & Boulders) ---
  const forestGroup = new THREE.Group();
  const hasBlenderTrees = Boolean(natureAssets.SpruceTree && natureAssets.PineTree && natureAssets.BirchTree);

  function spawnTree(kind, x, z, scale = 1, rotY = 0) {
    let t;
    if (hasBlenderTrees) {
      const tpl =
        kind === 'pine'
          ? natureAssets.PineTree
          : kind === 'birch'
          ? natureAssets.BirchTree
          : natureAssets.SpruceTree;
      t = cloneAsset(tpl);
    } else {
      t = new THREE.Mesh(
        new THREE.ConeGeometry(1.4, 6, 7),
        new THREE.MeshStandardMaterial({ color: 0x26402a, roughness: 0.9 })
      );
    }
    t.position.set(x, -0.04, z);
    t.rotation.y = rotY;
    t.scale.setScalar(scale);
    return t;
  }

  let seed = 77;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Hero flanking Belarusian mixed forest (framing left garage, rear lake vista & right grill wing)
  const heroTrees = [
    { kind: 'spruce', x: -24.5, z: -4.0, s: 1.32 },
    { kind: 'birch',  x: -23.0, z: 3.5,  s: 1.15 },
    { kind: 'pine',   x: -25.8, z: -11.0, s: 1.35 },
    { kind: 'spruce', x: -17.0, z: -13.5, s: 1.25 },
    { kind: 'birch',  x: -9.5,  z: -14.0, s: 1.18 },
    { kind: 'pine',   x: -1.5,  z: -16.2, s: 1.35 },
    { kind: 'spruce', x: 6.5,   z: -14.8, s: 1.30 },
    { kind: 'birch',  x: 13.8,  z: -12.5, s: 1.22 },
    { kind: 'spruce', x: 18.2,  z: -4.0,  s: 1.28 },
    { kind: 'pine',   x: 20.5,  z: 2.8,   s: 1.18 },
    { kind: 'birch',  x: 23.8,  z: 10.2,  s: 1.12 },
    { kind: 'spruce', x: 25.0,  z: 17.0,  s: 1.08 },
    { kind: 'birch',  x: -26.5, z: 12.2,  s: 1.05 },
  ];

  heroTrees.forEach((ht, i) => {
    forestGroup.add(spawnTree(ht.kind, ht.x, ht.z, ht.s, i * 1.17));
  });

  // Natural scattered pine/spruce/birch forest surrounding Смолевичский Кристалл plot
  const kinds = ['spruce', 'pine', 'spruce', 'birch', 'pine', 'spruce'];
  for (let i = 0; i < 118; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 24 + rand() * 58;
    const x = Math.cos(angle) * dist - 2.0;
    const z = Math.sin(angle) * dist + 1.0;

    // Exclude main villa, pool, grill, garage, driveway, crane & front camera sightlines
    if (x > -25.5 && x < 24.5 && z > -13 && z < 28) continue;
    if (x > -22 && x < 22 && z >= 12 && z < 44) continue;
    // Leave subtle scenic sightline opening toward the shimmering lake behind the house
    if (x > -8 && x < 14 && z < -28 && z > -65) continue;

    const scale = 0.85 + rand() * 0.65;
    forestGroup.add(spawnTree(kinds[i % kinds.length], x, z, scale, rand() * Math.PI * 2));
  }

  // Glacial mossy granite boulders around property flanks
  if (natureAssets.GlacialBoulder) {
    [
      [-22.2, 6.2, 1.15, 0.4],
      [-21.8, 12.8, 0.85, 1.8],
      [16.2, 12.2, 1.05, 2.3],
      [17.4, 5.4, 0.78, 0.9],
      [13.8, -10.2, 1.25, 1.4],
    ].forEach(([bx, bz, bs, br]) => {
      const b = cloneAsset(natureAssets.GlacialBoulder);
      b.position.set(bx, -0.02, bz);
      b.scale.setScalar(bs);
      b.rotation.y = br;
      forestGroup.add(b);
    });
  }

  envGroup.add(forestGroup);

  // --- 7. Smooth Day <-> Twilight Updater ---
  function updateEnvironment(time, eveningFactor) {
    skyUniforms.uTime.value = time;
    skyUniforms.uEvening.value = eveningFactor;
    lakeUniforms.uTime.value = time;
    lakeUniforms.uEvening.value = eveningFactor;

    // IBL reflection brightness smoothly dims for blue-hour dusk
    scene.environmentIntensity = THREE.MathUtils.lerp(0.76, 0.24, eveningFactor);

    const sunY = THREE.MathUtils.lerp(0.32, 0.05, eveningFactor);
    skyUniforms.uSunDir.value.set(-0.52, sunY, -0.78).normalize();

    const daySun = new THREE.Color(0xffeed6);
    const eveSun = new THREE.Color(0x4b6296);
    sunLight.color.copy(daySun).lerp(eveSun, eveningFactor);
    sunLight.intensity = THREE.MathUtils.lerp(2.45, 0.38, eveningFactor);
    sunLight.position.set(
      THREE.MathUtils.lerp(-30, -34, eveningFactor),
      THREE.MathUtils.lerp(24, 9, eveningFactor),
      THREE.MathUtils.lerp(24, -18, eveningFactor)
    );

    const daySky = new THREE.Color(0xdceaf6);
    const eveSky = new THREE.Color(0x1f2f54);
    const dayGround = new THREE.Color(0x4b5840);
    const eveGround = new THREE.Color(0x14171d);
    hemiLight.color.copy(daySky).lerp(eveSky, eveningFactor);
    hemiLight.groundColor.copy(dayGround).lerp(eveGround, eveningFactor);
    hemiLight.intensity = THREE.MathUtils.lerp(0.98, 0.34, eveningFactor);

    fillLight.intensity = THREE.MathUtils.lerp(0.58, 0.20, eveningFactor);

    scene.fog.color.copy(dayFogColor).lerp(eveFogColor, eveningFactor);
    scene.fog.density = THREE.MathUtils.lerp(0.0044, 0.0066, eveningFactor);
  }

  return {
    envGroup,
    forestGroup,
    sunLight,
    hemiLight,
    updateEnvironment,
  };
}
