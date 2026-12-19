import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random for crisp repeatable procedural grain
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createTravertineTexture(repeatX = 3, repeatY = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(101);

  ctx.fillStyle = '#ddd2bf';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal sedimentary veining
  for (let y = 0; y < 512; y += 2) {
    const shade = 212 + Math.sin(y * 0.055) * 9 + (rnd() - 0.5) * 14;
    ctx.fillStyle = `rgba(${Math.round(shade + 8)}, ${Math.round(shade)}, ${Math.round(shade - 16)}, 0.42)`;
    ctx.fillRect(0, y, 512, 2);
  }

  // Fine mineral pores
  for (let i = 0; i < 1600; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const w = 2 + rnd() * 14;
    const h = 1 + rnd() * 2;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(135, 118, 96, 0.16)' : 'rgba(248, 243, 232, 0.22)';
    ctx.fillRect(x, y, w, h);
  }

  // Large architectural stone slab joints
  ctx.strokeStyle = 'rgba(110, 98, 82, 0.32)';
  ctx.lineWidth = 2;
  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = (r % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createOakFloorTexture(repeatX = 4, repeatY = 4) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(202);

  ctx.fillStyle = '#a87d52';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * plankH;
    const tone = (rnd() - 0.5) * 24;
    const r = Math.min(255, Math.max(0, 168 + tone));
    const g = Math.min(255, Math.max(0, 125 + tone * 0.8));
    const b = Math.min(255, Math.max(0, 82 + tone * 0.6));
    ctx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    ctx.fillRect(0, y, 512, plankH);

    // Wood grain streaks
    for (let k = 0; k < 28; k++) {
      const gy = y + rnd() * plankH;
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(92, 62, 34, 0.16)' : 'rgba(220, 186, 140, 0.12)';
      ctx.lineWidth = 0.8 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (rnd() - 0.5) * 6, 340, gy + (rnd() - 0.5) * 6, 512, gy);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(58, 38, 22, 0.45)';
    ctx.fillRect(0, y, 512, 1.5);

    const endJoint = Math.floor(rnd() * 400) + 56;
    ctx.fillRect(endJoint, y, 1.5, plankH);
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createCedarSlatsTexture(repeatX = 3, repeatY = 1) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(303);

  ctx.fillStyle = '#251b14';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 16;
  const slatW = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * slatW;
    const tone = (rnd() - 0.5) * 26;
    const grad = ctx.createLinearGradient(x, 0, x + slatW - 5, 0);
    grad.addColorStop(0, `rgb(${Math.round(145 + tone)}, ${Math.round(96 + tone * 0.7)}, ${Math.round(58 + tone * 0.5)})`);
    grad.addColorStop(0.55, `rgb(${Math.round(176 + tone)}, ${Math.round(121 + tone * 0.7)}, ${Math.round(74 + tone * 0.5)})`);
    grad.addColorStop(1, `rgb(${Math.round(115 + tone)}, ${Math.round(74 + tone * 0.7)}, ${Math.round(44 + tone * 0.5)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, 0, slatW - 6, 512);
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createBasaltPaverTexture(repeatX = 4, repeatY = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(404);

  ctx.fillStyle = '#383b40';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 8;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const v = 76 + Math.round((rnd() - 0.5) * 22);
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);

      // Stone speckle
      for (let s = 0; s < 22; s++) {
        const sx = x + 4 + rnd() * (cw - 8);
        const sy = y + 4 + rnd() * (rh - 8);
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createPoolTileTexture(repeatX = 8, repeatY = 5) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(505);

  ctx.fillStyle = '#1b6d7c';
  ctx.fillRect(0, 0, 256, 256);

  const cells = 8;
  const step = 256 / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const d = (rnd() - 0.5) * 20;
      ctx.fillStyle = `rgb(${Math.round(28 + d * 0.6)}, ${Math.round(134 + d)}, ${Math.round(152 + d)})`;
      ctx.fillRect(x * step + 1.5, y * step + 1.5, step - 3, step - 3);
    }
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createGrassTexture(repeatX = 24, repeatY = 24) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(606);

  ctx.fillStyle = '#475c38';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const h = 4 + rnd() * 10;
    const g = Math.round(78 + rnd() * 44);
    const r = Math.round(58 + rnd() * 34);
    const b = Math.round(38 + rnd() * 24);
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.55)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 4, y - h);
    ctx.stroke();
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createBilliardBaizeTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(707);

  ctx.fillStyle = '#15623d';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4000; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(34, 130, 82, 0.18)' : 'rgba(10, 56, 32, 0.22)';
    ctx.fillRect(x, y, 2, 1);
  }

  // Subtle white baulk line
  ctx.strokeStyle = 'rgba(235, 245, 238, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 256);
  ctx.stroke();

  return finalizeTexture(c, 1, 1, true);
}

export function createAlpinePaintingTexture(variant = 'sunset') {
  const c = makeCanvas(512, 340);
  const ctx = c.getContext('2d');

  if (variant === 'sunset') {
    const sky = ctx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#2a384c');
    sky.addColorStop(0.55, '#c47b5a');
    sky.addColorStop(1, '#f2c38f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    // Sun glow
    const sun = ctx.createRadialGradient(256, 170, 8, 256, 170, 120);
    sun.addColorStop(0, 'rgba(255, 242, 210, 0.95)');
    sun.addColorStop(1, 'rgba(255, 190, 130, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 512, 340);

    // Mountain silhouettes
    ctx.fillStyle = '#47363e';
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(95, 155);
    ctx.lineTo(185, 210);
    ctx.lineTo(310, 120);
    ctx.lineTo(420, 195);
    ctx.lineTo(512, 145);
    ctx.lineTo(512, 340);
    ctx.lineTo(0, 340);
    ctx.fill();

    ctx.fillStyle = '#241e26';
    ctx.beginPath();
    ctx.moveTo(0, 275);
    ctx.lineTo(140, 215);
    ctx.lineTo(270, 260);
    ctx.lineTo(390, 200);
    ctx.lineTo(512, 245);
    ctx.lineTo(512, 340);
    ctx.lineTo(0, 340);
    ctx.fill();
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#4f6d8a');
    sky.addColorStop(0.7, '#b9cad6');
    sky.addColorStop(1, '#e6ecee');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    ctx.fillStyle = '#536270';
    ctx.beginPath();
    ctx.moveTo(0, 255);
    ctx.lineTo(120, 125);
    ctx.lineTo(220, 205);
    ctx.lineTo(340, 95);
    ctx.lineTo(455, 185);
    ctx.lineTo(512, 155);
    ctx.lineTo(512, 340);
    ctx.lineTo(0, 340);
    ctx.fill();

    // Snow highlight ridge
    ctx.fillStyle = 'rgba(244, 248, 252, 0.72)';
    ctx.beginPath();
    ctx.moveTo(340, 95);
    ctx.lineTo(385, 152);
    ctx.lineTo(348, 148);
    ctx.lineTo(312, 158);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#25312c';
    ctx.fillRect(0, 262, 512, 78);
  }

  return finalizeTexture(c, 1, 1, true);
}

export function createDirtTexture(repeatX = 5, repeatY = 5) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(808);
  ctx.fillStyle = '#735a43';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const sz = 1 + rnd() * 4;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(92, 70, 50, 0.4)' : 'rgba(148, 121, 93, 0.35)';
    ctx.fillRect(x, y, sz, sz);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createConcreteTexture(repeatX = 3, repeatY = 3) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(909);
  ctx.fillStyle = '#8b8e91';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const v = 120 + Math.round((rnd() - 0.5) * 34);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(x, y, 2 + rnd() * 4, 2 + rnd() * 4);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createLicensePlateTexture(text = '5048 MC-7') {
  const c = makeCanvas(512, 112);
  const ctx = c.getContext('2d');

  // Crisp reflective white plate surface
  ctx.fillStyle = '#f7f8fa';
  ctx.fillRect(0, 0, 512, 112);

  // Subtle horizontal metallic sheen
  const bg = ctx.createLinearGradient(0, 0, 0, 112);
  bg.addColorStop(0, 'rgba(255,255,255,0.6)');
  bg.addColorStop(0.5, 'rgba(240,243,246,0.1)');
  bg.addColorStop(1, 'rgba(218,223,228,0.45)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 112);

  // Official dark border
  ctx.strokeStyle = '#181b20';
  ctx.lineWidth = 7;
  ctx.strokeRect(3.5, 3.5, 505, 105);

  // Left vertical divider for Flag of Belarus + BY code
  const stripX = 12;
  const stripW = 58;

  // --- Flag of Belarus (top: y 12..60) ---
  const fy = 12;
  const fh = 48;
  // Red upper 2/3 band
  ctx.fillStyle = '#c8313e';
  ctx.fillRect(stripX, fy, stripW, fh * (2 / 3));
  // Green lower 1/3 band
  ctx.fillStyle = '#4aa657';
  ctx.fillRect(stripX, fy + fh * (2 / 3), stripW, fh * (1 / 3));
  // Traditional vertical red-on-white Belarusian ornament along hoist
  const ornW = 11;
  ctx.fillStyle = '#f7f8fa';
  ctx.fillRect(stripX, fy, ornW, fh);
  ctx.fillStyle = '#c8313e';
  for (let d = 0; d < 4; d++) {
    const cy = fy + 6 + d * 12;
    ctx.beginPath();
    ctx.moveTo(stripX + ornW * 0.5, cy - 4.5);
    ctx.lineTo(stripX + ornW - 1.5, cy);
    ctx.lineTo(stripX + ornW * 0.5, cy + 4.5);
    ctx.lineTo(stripX + 1.5, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(24,27,32,0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(stripX, fy, stripW, fh);

  // --- "BY" country code (bottom: y 66..100) ---
  ctx.fillStyle = '#111418';
  ctx.font = 'bold 28px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BY', stripX + stripW * 0.5, 84);

  // --- Main Registration Number: "5048 MC-7" ---
  ctx.fillStyle = '#101216';
  ctx.font = 'bold 74px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 288, 59);

  const tex = finalizeTexture(c, 1, 1, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createTravertineBumpTexture(repeatX = 3, repeatY = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(1212);

  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const v = 128 + Math.round(Math.sin(y * 0.055) * 14 + (rnd() - 0.5) * 18);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(40,40,40,0.35)' : 'rgba(220,220,220,0.22)';
    ctx.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 14, 1 + rnd() * 2);
  }
  // Recessed slab joints
  ctx.strokeStyle = '#202020';
  ctx.lineWidth = 3;
  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (r % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, repeatX, repeatY, false);
}

export function createWoodBumpTexture(repeatX = 4, repeatY = 4) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(1313);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * plankH;
    for (let k = 0; k < 34; k++) {
      const gy = y + rnd() * plankH;
      const g = rnd() > 0.5 ? 102 : 164;
      ctx.strokeStyle = `rgba(${g},${g},${g},0.35)`;
      ctx.lineWidth = 1 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (rnd() - 0.5) * 6, 340, gy + (rnd() - 0.5) * 6, 512, gy);
      ctx.stroke();
    }
    ctx.fillStyle = '#1d1d1d';
    ctx.fillRect(0, y, 512, 2);
    const endJoint = Math.floor(rnd() * 400) + 56;
    ctx.fillRect(endJoint, y, 2, plankH);
  }
  return finalizeTexture(c, repeatX, repeatY, false);
}
