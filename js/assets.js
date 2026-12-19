import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { createLicensePlateTexture } from './textures.js';

function configureMeshes(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      // Enhance physical reflections on automotive clearcoat, chrome, copper, stainless, glass
      const n = (m.name || '').toLowerCase();
      if (n.includes('glass') || n.includes('water')) {
        m.envMapIntensity = 1.45;
        m.castShadow = false;
        if (n.includes('zafira_glass')) {
          m.color.setHex(0x16222c);
          m.transparent = true;
          m.opacity = 0.62;
          m.depthWrite = false;
          m.roughness = 0.04;
        } else if (n.includes('zafira_clearlens')) {
          m.transparent = true;
          m.opacity = 0.24;
          m.depthWrite = false;
        }
        obj.castShadow = false;
      } else if (n.includes('chrome') || n.includes('alloy') || n.includes('stainless') || n.includes('copper') || n.includes('brass')) {
        m.envMapIntensity = 1.35;
      } else if (n.includes('paint')) {
        m.envMapIntensity = 1.25;
      } else {
        m.envMapIntensity = 0.85;
      }
    });
  });
}

function extractTemplates(gltfScene, names) {
  const map = {};
  names.forEach((n) => {
    const found = gltfScene.getObjectByName(n);
    if (found) {
      map[n] = found;
    } else {
      console.warn('[assets] Missing node in GLB:', n);
    }
  });
  return map;
}

export async function loadAllAssets() {
  const loader = new GLTFLoader();
  const load = (url) =>
    new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });

  const [zafiraGltf, constrGltf, furnGltf, natGltf] = await Promise.all([
    load('./models/opel_zafira_a.glb?v=4'),
    load('./models/construction_kit.glb'),
    load('./models/furniture_and_billiards.glb'),
    load('./models/nature_trees.glb'),
  ]);

  // Configure shadows & IBL reflection weights
  [zafiraGltf.scene, constrGltf.scene, furnGltf.scene, natGltf.scene].forEach(configureMeshes);

  // Apply crisp Belarusian license plate "5048 MC-7" directly onto Blender UV-mapped Plate_Front & Plate_Rear
  const plateTex = createLicensePlateTexture('5048 MC-7');
  plateTex.flipY = true;
  plateTex.needsUpdate = true;
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex,
    roughness: 0.28,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  ['Plate_Front', 'Plate_Rear'].forEach((name) => {
    const plateMesh = zafiraGltf.scene.getObjectByName(name);
    if (plateMesh) {
      plateMesh.material = plateMat;
      plateMesh.castShadow = false;
      plateMesh.receiveShadow = false;
    } else {
      console.warn('[assets] Plate mesh not found:', name);
    }
  });

  const construction = extractTemplates(constrGltf.scene, [
    'Excavator',
    'MobileCrane',
    'ScaffoldingBay',
    'WorkerForeman',
    'WorkerSurveyor',
    'ConcreteMixer',
    'PalletStone',
    'GlassRack',
  ]);

  const furniture = extractTemplates(furnGltf.scene, [
    'LivingSofa',
    'LoungeChair',
    'CoffeeTable',
    'Barstool',
    'BilliardTable',
    'CueRack',
    'CopperPendants',
    'SpaBathtub',
    'MasterBed',
    'SunLounger',
    'DiningChair',
    'BBQGrill',
  ]);

  const nature = extractTemplates(natGltf.scene, [
    'SpruceTree',
    'PineTree',
    'BirchTree',
    'GlacialBoulder',
    'OrnamentalGrass',
  ]);

  return {
    opelZafiraA: zafiraGltf.scene,
    construction,
    furniture,
    nature,
  };
}

export function cloneAsset(template) {
  if (!template) return new THREE.Group();
  const c = template.clone(true);
  c.position.set(0, 0, 0);
  c.rotation.set(0, 0, 0);
  c.scale.set(1, 1, 1);
  return c;
}
