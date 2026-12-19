import * as THREE from 'three';

export const TOUR_STOPS = [
  {
    id: 'excavation',
    nav: 'construction',
    kicker: 'СМОЛЕВИЧСКИЙ КРИСТАЛЛ · СТРОИТЕЛЬСТВО',
    title: 'С первого камня',
    desc: 'Выравнивание участка в Смолевичском Кристалле среди елей и берёз. Экскаватор разрабатывает котлован, геодезист с тахеометром размечает оси фундамента и бассейна.',
    cam: [18.2, 10.6, 21.8],
    look: [0.5, 1.2, 3.2],
    stage: 'excavation',
    evening: 0.0,
    nextPill: 'Каркас',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'frame',
    nav: 'construction',
    kicker: 'СТРОИТЕЛЬСТВО · ЭТАП 02',
    title: 'Каркас',
    desc: 'Мобильный автокран на выносных опорах опускает стальной двутавр. Вдоль фасада установлены строительные леса, из бетонной плиты выходят арматурные выпуски.',
    cam: [21.5, 11.2, 34.5],
    look: [5.0, 4.2, 2.2],
    stage: 'frame',
    evening: 0.0,
    nextPill: 'Второй этаж',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'shell',
    nav: 'construction',
    kicker: 'СТРОИТЕЛЬСТВО · ЭТАП 03',
    title: 'Второй этаж',
    desc: 'Парящая плоская кровля объединяет два крыла виллы и архитектурный гараж. Пирамиды с фасадным стеклом и поддоны травертина готовы к финальному монтажу.',
    cam: [-14.2, 7.6, 28.5],
    look: [0.5, 3.6, 2.0],
    stage: 'shell',
    evening: 0.0,
    nextPill: 'Сад и терраса',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'garden',
    nav: 'construction',
    kicker: 'СТРОИТЕЛЬСТВО · ЭТАП 04',
    title: 'Сад и терраса',
    desc: 'Вокруг участка высаживают ели, сосны, берёзы и декоративные злаки. За ступенями из натурального травертина скоро появится бирюзовая вода бассейна.',
    cam: [10.8, 4.8, 22.0],
    look: [-1.5, 2.2, 4.5],
    stage: 'garden',
    evening: 0.0,
    nextPill: 'Резиденция',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'hero',
    nav: 'residence',
    kicker: 'ЧАСТНАЯ РЕЗИДЕНЦИЯ · СМОЛЕВИЧСКИЙ КРИСТАЛЛ',
    title: 'Резиденция Aurea',
    desc: 'Стекло, тёплый кедр и травертин среди хвойного леса и горных вершин: подогреваемый бассейн, гриль-терраса, бильярдная на 2-м этаже и гараж с белой Opel Zafira A.',
    cam: [-2.4, 5.2, 36.2],
    look: [-2.2, 3.5, 1.5],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Фасад',
    interior: false,
    showWatermark: true,
  },
  {
    id: 'facade',
    nav: 'residence',
    kicker: 'РЕЗИДЕНЦИЯ · ФАСАД',
    title: 'Фасад',
    desc: 'Центральный камин из травертина разделяет два крыла виллы. Слева за панорамным стеклом — гостиная, справа над террасой — бильярдная и спальня.',
    cam: [-1.0, 3.15, 19.6],
    look: [0.0, 3.65, 2.5],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Гараж и Zafira A',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'garage',
    nav: 'residence',
    kicker: 'ПОДЪЕЗД И ГАРАЖ',
    title: 'Гараж и Opel Zafira A',
    desc: 'На мощёном базальтом подъезде перед архитектурным гаражом с секционными воротами припаркована белая Opel Zafira A.',
    cam: [-12.0, 1.56, 11.75],
    look: [-15.35, 0.92, 7.15],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Бассейн',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'pool',
    nav: 'architecture',
    kicker: 'АРХИТЕКТУРА · ВОДА И КАМЕНЬ',
    title: 'Бассейн и терраса',
    desc: 'Подогреваемый бассейн 10 × 5 метров в обрамлении травертина с шезлонгами из тика и отражением живого огня уличного камина.',
    cam: [-10.4, 2.55, 13.8],
    look: [1.2, 1.65, 7.0],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Гриль-зона',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'grill',
    nav: 'architecture',
    kicker: 'АРХИТЕКТУРА · ГРИЛЬ-ЗОНА',
    title: 'Гриль-зона',
    desc: 'Летняя кухня из травертина под перголой из кедра: встроенный стальной гриль с раскалёнными углями, поленница, мойка и дубовый стол на шесть персон.',
    cam: [5.1, 2.25, 13.6],
    look: [10.8, 1.35, 8.15],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'С террасы в дом',
    interior: false,
    showWatermark: false,
  },
  {
    id: 'terrace_entry',
    nav: 'interiors',
    kicker: 'ИНТЕРЬЕРЫ · ПЕРВЫЙ ЭТАЖ',
    title: 'С террасы в дом',
    desc: 'Раздвижные стеклянные порталы полностью стирают границу между травертиновой террасой у бассейна и двусветной гостиной.',
    cam: [-4.5, 1.85, 6.2],
    look: [-5.2, 1.9, -1.5],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Гостиная',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'living',
    nav: 'interiors',
    kicker: 'ИНТЕРЬЕРЫ · ГОСТИНАЯ',
    title: 'Гостиная',
    desc: 'Из глубины комнаты с семиметровым потолком край бассейна и пламя двустороннего камина открываются к сосновому бору Смолевичского Кристалла.',
    cam: [-8.1, 2.05, -3.5],
    look: [-1.6, 1.75, 2.8],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Кухня',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'kitchen',
    nav: 'interiors',
    kicker: 'ИНТЕРЬЕРЫ · КУХНЯ',
    title: 'Кухня',
    desc: 'Монолитный остров из травертина с терракотовыми барными стульями отделяет рабочую зону из ореха от пространства гостиной.',
    cam: [1.55, 2.0, 1.55],
    look: [4.2, 1.48, -3.2],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Лестница',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'stairs',
    nav: 'interiors',
    kicker: 'ИНТЕРЬЕРЫ · ГАЛЕРЕЯ',
    title: 'Лестница',
    desc: 'Парящие дубовые ступени со скрытой тёплой подсветкой и стеклянным ограждением ведут в открытый проём на галерею второго этажа.',
    cam: [7.55, 2.05, 3.45],
    look: [8.86, 4.35, -2.85],
    stage: 'complete',
    evening: 0.0,
    nextPill: 'Бильярдная',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'billiards',
    nav: 'floor2',
    kicker: 'ВТОРОЙ ЭТАЖ · БИЛЬЯРДНАЯ',
    title: 'Бильярдная',
    desc: 'Просторный бильярдный зал на втором этаже: стол с изумрудным сукном на тёмных цилиндрических опорах, три медных светильника, киевница и вид на сосновый лес и горы.',
    cam: [0.85, 5.95, 3.15],
    look: [1.35, 5.15, -2.2],
    stage: 'complete',
    evening: 0.14,
    nextPill: 'Ванная',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'bathroom',
    nav: 'floor2',
    kicker: 'ВТОРОЙ ЭТАЖ · SPA',
    title: 'Ванная',
    desc: 'Отдельностоящая овальная ванна у панорамного окна, тумба из ореха на две раковины и круглые зеркала с мягкой контурной подсветкой.',
    cam: [7.42, 5.82, -1.35],
    look: [4.85, 5.05, -3.75],
    stage: 'complete',
    evening: 0.16,
    nextPill: 'Спальня',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'bedroom',
    nav: 'floor2',
    kicker: 'ВТОРОЙ ЭТАЖ · МАСТЕР-СПАЛЬНЯ',
    title: 'Спальня',
    desc: 'Угловая панорамная спальня с отделкой из вертикальных кедровых реек, низкой дубовой кроватью и видом на хвойный лес и бассейн.',
    cam: [4.15, 5.80, 3.25],
    look: [5.95, 5.10, 0.35],
    stage: 'complete',
    evening: 0.28,
    nextPill: 'Вечер в Кристалле',
    interior: true,
    showWatermark: false,
  },
  {
    id: 'evening',
    nav: 'evening',
    kicker: 'СМОЛЕВИЧСКИЙ КРИСТАЛЛ · ВЕЧЕР',
    title: 'Вечер в Кристалле',
    desc: 'В сумерках резиденция светится изнутри: пылает камин, переливается бирюзовый бассейн, горят гирлянды в гриль-зоне и габариты белой Opel Zafira A у гаража.',
    cam: [-4.6, 5.15, 39.2],
    look: [-3.4, 3.2, 1.5],
    stage: 'complete',
    evening: 1.0,
    nextPill: 'О доме ↓',
    interior: false,
    showWatermark: false,
  },
];

// Map top-nav chapter tabs to their starting tour index
export const NAV_CHAPTER_INDEX = {
  construction: 0,
  residence: 4,
  architecture: 7,
  interiors: 9,
  floor2: 13,
  evening: 16,
};

export class CameraTourController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.currentIndex = 4; // Start on the breathtaking AUREA Hero view (user can click Строительство or Продолжить!)
    this.targetPos = new THREE.Vector3(...TOUR_STOPS[this.currentIndex].cam);
    this.targetLook = new THREE.Vector3(...TOUR_STOPS[this.currentIndex].look);
    this.currentPos = this.targetPos.clone();
    this.currentLook = this.targetLook.clone();

    this.eveningFactor = TOUR_STOPS[this.currentIndex].evening;
    this.targetEvening = this.eveningFactor;

    // 360° drag-to-look + subtle mouse parallax offsets
    this.dragYaw = 0;
    this.dragPitch = 0;
    this.targetDragYaw = 0;
    this.targetDragPitch = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.mouseNorm = { x: 0, y: 0 };

    this.bindPointerEvents();
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  bindPointerEvents() {
    const el = this.domElement;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.isDragging = true;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
      el.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      this.mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNorm.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      this.targetDragYaw -= dx * 0.0042;
      this.targetDragPitch = THREE.MathUtils.clamp(this.targetDragPitch - dy * 0.0032, -0.45, 0.55);
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
      el.style.cursor = 'grab';
    });
  }

  goToIndex(idx) {
    const clamped = ((idx % TOUR_STOPS.length) + TOUR_STOPS.length) % TOUR_STOPS.length;
    this.currentIndex = clamped;
    const stop = TOUR_STOPS[clamped];
    this.targetPos.set(...stop.cam);
    this.targetLook.set(...stop.look);
    this.targetEvening = stop.evening;
    // Gently reset manual look offset on scene transition
    this.targetDragYaw = 0;
    this.targetDragPitch = 0;
    return stop;
  }

  goToId(id) {
    const idx = TOUR_STOPS.findIndex((s) => s.id === id);
    if (idx >= 0) return this.goToIndex(idx);
    return TOUR_STOPS[this.currentIndex];
  }

  next() {
    return this.goToIndex(this.currentIndex + 1);
  }

  prev() {
    return this.goToIndex(this.currentIndex - 1);
  }

  getCurrentStop() {
    return TOUR_STOPS[this.currentIndex];
  }

  update(dt, time) {
    const smoothPos = 1 - Math.exp(-3.1 * dt);
    const smoothDrag = 1 - Math.exp(-6.5 * dt);
    const smoothEve = 1 - Math.exp(-2.2 * dt);

    this.currentPos.lerp(this.targetPos, smoothPos);
    this.currentLook.lerp(this.targetLook, smoothPos);
    this.eveningFactor = THREE.MathUtils.lerp(this.eveningFactor, this.targetEvening, smoothEve);

    this.dragYaw = THREE.MathUtils.lerp(this.dragYaw, this.targetDragYaw, smoothDrag);
    this.dragPitch = THREE.MathUtils.lerp(this.dragPitch, this.targetDragPitch, smoothDrag);

    const stop = TOUR_STOPS[this.currentIndex];

    // Gentle cinematic breathing + subtle mouse parallax
    const breathX = Math.sin(time * 0.35) * (stop.interior ? 0.04 : 0.14);
    const breathY = Math.cos(time * 0.48) * (stop.interior ? 0.02 : 0.08);

    const finalPos = this.currentPos.clone();
    const finalLook = this.currentLook.clone();

    if (stop.interior) {
      // Inside rooms: rotate look direction smoothly around camera eye (true 360° room look!)
      const dir = finalLook.clone().sub(finalPos);
      const len = dir.length();
      const sph = new THREE.Spherical().setFromVector3(dir);
      sph.theta += this.dragYaw - this.mouseNorm.x * 0.05;
      sph.phi = THREE.MathUtils.clamp(sph.phi + this.dragPitch + this.mouseNorm.y * 0.03, 0.45, Math.PI - 0.45);
      dir.setFromSpherical(sph).setLength(len);
      finalPos.x += breathX;
      finalPos.y += breathY;
      finalLook.copy(finalPos).add(dir);
    } else {
      // Exterior: gently orbit camera around the look target so user can inspect Opel Zafira A, grill, pool & villa!
      const offset = finalPos.clone().sub(finalLook);
      const sph = new THREE.Spherical().setFromVector3(offset);
      sph.theta += this.dragYaw + this.mouseNorm.x * 0.045;
      sph.phi = THREE.MathUtils.clamp(sph.phi + this.dragPitch + this.mouseNorm.y * 0.025, 0.32, Math.PI * 0.485);
      offset.setFromSpherical(sph);
      finalPos.copy(finalLook).add(offset);
      finalPos.x += breathX;
      finalPos.y += breathY;
    }

    this.camera.position.copy(finalPos);
    this.camera.lookAt(finalLook);
  }
}

// --- Zero-dependency Web Audio API Procedural Alpine Wind & Fireplace Soundscape ---
export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = false;
  }

  toggle() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);

      // Soft pink-ish noise buffer for gentle alpine breeze
      const bufSize = this.ctx.sampleRate * 3;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.25;
      }

      const wind = this.ctx.createBufferSource();
      wind.buffer = noiseBuf;
      wind.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 120;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      wind.connect(filter);
      filter.connect(this.masterGain);
      wind.start();

      // Warm subtle harmonic drone chord (Dmaj7 architectural ambience)
      [146.83, 220.0, 277.18].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = this.ctx.createGain();
        g.gain.value = 0.015;
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start();
      });
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(this.enabled ? 0.35 : 0.0, now + 0.6);
    return this.enabled;
  }
}
