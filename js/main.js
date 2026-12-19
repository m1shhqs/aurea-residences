import * as THREE from 'three';
import { createEnvironment } from './environment.js';
import { createVilla } from './villa.js';
import { createYardAndCar } from './yard-and-car.js';
import { loadAllAssets } from './assets.js';
import {
  TOUR_STOPS,
  NAV_CHAPTER_INDEX,
  CameraTourController,
  AmbientAudio,
} from './tour.js';

// =========================================================================
// 1. THREE.JS RENDERER & SCENE SETUP
// =========================================================================
const canvas = document.getElementById('scene-canvas');
const stageSection = document.getElementById('stage-section');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(stageSection.clientWidth, stageSection.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  46,
  stageSection.clientWidth / stageSection.clientHeight,
  0.15,
  450
);

const tour = new CameraTourController(camera, canvas);
const ambientAudio = new AmbientAudio();

// Async world assembly after Blender GLBs load
let env = null;
let villa = null;
let yardAndCar = null;
let activeStage = '';
let stageBuildProgress = 1.0;

// =========================================================================
// 2. HUD & UI ELEMENTS
// =========================================================================
const elWatermark = document.getElementById('hero-watermark');
const elKicker = document.getElementById('story-kicker');
const elTitle = document.getElementById('story-title');
const elDesc = document.getElementById('story-desc');
const elNextPill = document.getElementById('btn-next-pill');
const elNextPillLabel = document.getElementById('next-pill-label');
const elTimelineDots = document.getElementById('timeline-dots');
const elTimelineFill = document.getElementById('timeline-fill');
const elDragHint = document.getElementById('drag-hint');
const chapterButtons = Array.from(document.querySelectorAll('.chapter-btn'));

// Build clickable timeline dots
TOUR_STOPS.forEach((stop, idx) => {
  const dot = document.createElement('button');
  dot.className = 't-dot';
  dot.title = stop.title;
  dot.setAttribute('aria-label', stop.title);
  dot.addEventListener('click', () => {
    stopAutoplay();
    applyStop(tour.goToIndex(idx));
  });
  elTimelineDots.appendChild(dot);
});

const timelineDots = Array.from(elTimelineDots.querySelectorAll('.t-dot'));

function applyStop(stop) {
  if (stop.stage !== activeStage) {
    activeStage = stop.stage;
    stageBuildProgress = ['excavation', 'frame', 'shell'].includes(stop.stage) ? 0.0 : 1.0;
  }

  elKicker.textContent = stop.kicker;
  elTitle.textContent = stop.title;
  elDesc.textContent = stop.desc;
  elNextPillLabel.textContent = stop.nextPill;

  elWatermark.classList.toggle('visible', Boolean(stop.showWatermark));
  elDragHint.style.opacity = stop.interior ? '0.96' : '0.72';

  // Active chapter tab
  chapterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === stop.nav);
  });

  // Timeline dots & progress bar
  const idx = tour.currentIndex;
  timelineDots.forEach((d, i) => d.classList.toggle('active', i === idx));
  const pct = ((idx + 1) / TOUR_STOPS.length) * 100;
  elTimelineFill.style.width = `${pct}%`;

  updateGalleryHighlight();
}

// Chapter top-nav buttons
chapterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    stopAutoplay();
    const targetIdx = NAV_CHAPTER_INDEX[btn.dataset.nav] ?? 4;
    applyStop(tour.goToIndex(targetIdx));
  });
});

document.getElementById('brand-home').addEventListener('click', (e) => {
  e.preventDefault();
  stopAutoplay();
  applyStop(tour.goToId('hero'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.querySelector('.back-top')?.addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Prev / Continue / Next-scene pill buttons
document.getElementById('btn-prev').addEventListener('click', () => {
  stopAutoplay();
  applyStop(tour.prev());
});

document.getElementById('btn-continue').addEventListener('click', () => {
  stopAutoplay();
  applyStop(tour.next());
});

elNextPill.addEventListener('click', () => {
  stopAutoplay();
  if (tour.getCurrentStop().id === 'evening') {
    document.getElementById('about-house').scrollIntoView({ behavior: 'smooth' });
  } else {
    applyStop(tour.next());
  }
});

// Keyboard arrow navigation when viewing top stage
window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.key === 'ArrowRight') {
    stopAutoplay();
    applyStop(tour.next());
  } else if (e.key === 'ArrowLeft') {
    stopAutoplay();
    applyStop(tour.prev());
  } else if (e.key === 'Escape') {
    closeGallery();
  }
});

// Autoplay Cinematic Tour
let autoplayTimer = null;
const btnAutoplay = document.getElementById('btn-autoplay');
const labelAutoplay = document.getElementById('autoplay-label');

function stopAutoplay() {
  if (autoplayTimer) {
    clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
  btnAutoplay.classList.remove('running');
  labelAutoplay.textContent = 'Автотур';
}

btnAutoplay.addEventListener('click', () => {
  if (autoplayTimer) {
    stopAutoplay();
  } else {
    btnAutoplay.classList.add('running');
    labelAutoplay.textContent = 'Пауза';
    // Start smoothly from step 0 if currently at end, else advance immediately
    if (tour.currentIndex === TOUR_STOPS.length - 1) {
      applyStop(tour.goToIndex(0));
    } else {
      applyStop(tour.next());
    }
    autoplayTimer = setInterval(() => {
      applyStop(tour.next());
    }, 4600);
  }
});

// Sound toggle (procedural Web Audio alpine ambience)
const btnSound = document.getElementById('btn-sound');
const labelSound = document.getElementById('sound-label');
const soundWave = document.getElementById('sound-wave');
btnSound.addEventListener('click', () => {
  const on = ambientAudio.toggle();
  labelSound.textContent = on ? 'Звук вкл.' : 'Звук выкл.';
  soundWave.setAttribute('opacity', on ? '1' : '0.35');
});

// Fullscreen toggle
document.getElementById('btn-fullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    stageSection.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// =========================================================================
// 3. GALLERY / TELEPORT MODAL
// =========================================================================
const galleryModal = document.getElementById('gallery-modal');
const galleryGrid = document.getElementById('gallery-grid');

TOUR_STOPS.forEach((stop, idx) => {
  const card = document.createElement('button');
  card.className = 'gallery-card';
  card.dataset.index = String(idx);
  card.innerHTML = `
    <div class="gallery-card-num">${String(idx + 1).padStart(2, '0')} · ${stop.kicker.split('·')[0].trim()}</div>
    <div class="gallery-card-title">${stop.title}</div>
    <div class="gallery-card-desc">${stop.desc}</div>
  `;
  card.addEventListener('click', () => {
    stopAutoplay();
    applyStop(tour.goToIndex(idx));
    closeGallery();
    stageSection.scrollIntoView({ behavior: 'smooth' });
  });
  galleryGrid.appendChild(card);
});

function updateGalleryHighlight() {
  galleryGrid.querySelectorAll('.gallery-card').forEach((card) => {
    card.classList.toggle('current', Number(card.dataset.index) === tour.currentIndex);
  });
}

function openGallery() {
  updateGalleryHighlight();
  galleryModal.classList.add('open');
  galleryModal.setAttribute('aria-hidden', 'false');
}

function closeGallery() {
  galleryModal.classList.remove('open');
  galleryModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('btn-gallery').addEventListener('click', openGallery);
document.getElementById('btn-close-gallery').addEventListener('click', closeGallery);
galleryModal.addEventListener('click', (e) => {
  if (e.target === galleryModal) closeGallery();
});

// =========================================================================
// 4. INTERACTIVE 2D ELEVATION BLUEPRINT HOTSPOTS ("ВТОРОЙ СВЕТ")
// =========================================================================
const BLUEPRINT_NOTES = {
  living: {
    title: 'Двусветная гостиная 6.8 м',
    desc: 'Панорамное остекление от пола до плоской кровли, двусторонний камин из травертина и выход на террасу.',
    stop: 'living',
  },
  billiards: {
    title: 'Бильярдная на 2-м этаже',
    desc: 'Светлая галерея второго этажа с профессиональным столом, изумрудным сукном, медными светильниками и кедровыми ламелями.',
    stop: 'billiards',
  },
  pool: {
    title: 'Бассейн с подогревом 10 × 5 м',
    desc: 'Инфинити-чаша в облицовке из бирюзовой мозаики и травертина с подводной вечерней подсветкой и шезлонгами.',
    stop: 'pool',
  },
  grill: {
    title: 'Гриль-зона под кедровой перголой',
    desc: 'Встроенный стальной BBQ-гриль с раскалёнными углями, поленница, летняя мойка, гирлянды и дубовый обеденный стол.',
    stop: 'grill',
  },
  garage: {
    title: 'Гараж и белая Opel Zafira A',
    desc: 'Архитектурный гараж на два автомобиля с секционными воротами из ореха и базальтовым подъездом, где припаркована белая Opel Zafira A.',
    stop: 'garage',
  },
};

const bpHotspots = document.querySelectorAll('.bp-hotspot');
const bpNoteTitle = document.getElementById('bp-note-title');
const bpNoteDesc = document.getElementById('bp-note-desc');
const bpJumpBtn = document.getElementById('bp-jump-btn');

bpHotspots.forEach((hs) => {
  hs.addEventListener('click', () => {
    const key = hs.dataset.bp;
    const info = BLUEPRINT_NOTES[key];
    if (!info) return;
    bpHotspots.forEach((n) => n.classList.toggle('active', n === hs));
    bpNoteTitle.textContent = info.title;
    bpNoteDesc.textContent = info.desc;
    bpJumpBtn.dataset.stop = info.stop;
  });
});

bpJumpBtn.addEventListener('click', () => {
  stopAutoplay();
  applyStop(tour.goToId(bpJumpBtn.dataset.stop));
  stageSection.scrollIntoView({ behavior: 'smooth' });
});

// =========================================================================
// 5. INTERACTIVE 2D FLOOR PLAN SWITCHER ("ВНУТРИ ВИЛЛЫ")
// =========================================================================
const ROOM_DETAILS = {
  living: {
    floorBadge: '1 ЭТАЖ · ОСНОВНОЕ КРЫЛО',
    title: 'Гостиная',
    area: '68 м²',
    ceiling: 'Потолок 6.8 м',
    desc: 'Просторная двусветная гостиная с панорамным остеклением от пола до потолка, модульным диваном, креслом из терракотовой кожи и двусторонним камином из травертина.',
    features: [
      'Двусторонний дровяной камин в травертине',
      'Раздвижные стеклянные порталы на террасу к бассейну',
      'Массив дуба, тёплая штукатурка и скрытая вечерняя подсветка',
    ],
    stop: 'living',
  },
  kitchen: {
    floorBadge: '1 ЭТАЖ · ПРАВОЕ КРЫЛО',
    title: 'Кухня и лестница',
    area: '46 м²',
    ceiling: 'Потолок 3.4 м',
    desc: 'Монолитный кухонный остров из травертина с тремя терракотовыми барными стульями, стеновые шкафы из ореха и парящая дубовая лестница на второй этаж.',
    features: [
      'Остров из натурального травертина с индукционной варочной панелью',
      'Открытая дубовая лестница с тёплой подсветкой каждой ступени',
      'Прямой выход к обеденной зоне в гриль-перголе',
    ],
    stop: 'kitchen',
  },
  pool: {
    floorBadge: 'УЧАСТОК · ЮЖНАЯ ТЕРРАСА',
    title: 'Бассейн и терраса',
    area: '10 × 5 м',
    ceiling: 'Подогрев 29°C',
    desc: 'Подогреваемый бассейн, врезанный в травертиновую палубу перед гостиной: бирюзовая мозаика, шезлонги из тика и отражение живого огня камина.',
    features: [
      'Переливная кромка с видом на хвойный лес Смолевичского Кристалла',
      'Подводные LED-прожекторы для вечернего купания',
      'Травертиновые ступени и декоративные злаки',
    ],
    stop: 'pool',
  },
  grill: {
    floorBadge: 'УЧАСТОК · ГРИЛЬ-ТЕРРАСА',
    title: 'Гриль-зона',
    area: '54 м²',
    ceiling: 'Кедровая пергола',
    desc: 'Полноценная архитектурная летняя кухня под реечной перголой с тёплыми гирляндами: встроенный стальной BBQ-гриль на углях, поленница, мойка и дубовый стол.',
    features: [
      'Встроенный нержавеющий гриль с откидной крышкой и жаркими углями',
      'Ниша для берёзовых дров и разделочный остров с мойкой',
      'Массивный дубовый стол на 6–8 гостей с вечерней подсветкой',
    ],
    stop: 'grill',
  },
  garage: {
    floorBadge: 'УЧАСТОК · ПОДЪЕЗДНАЯ ЗОНА',
    title: 'Гараж и Opel Zafira A',
    area: '58 м²',
    ceiling: 'На 2 автомобиля',
    desc: 'Современный гараж в едином стиле с виллой: плоская кровля, кедровая отделка, широкие ореховые ворота и базальтовый подъезд, на котором стоит белая Opel Zafira A.',
    features: [
      'Секционные ворота с панорамной фрамугой и фасадными бра',
      'Базальтовое мощение и низкие архитектурные болларды с подсветкой',
      'Белая Opel Zafira A на открытой площадке перед гаражом',
    ],
    stop: 'garage',
  },
  billiards: {
    floorBadge: '2 ЭТАЖ · ГАЛЕРЕЯ',
    title: 'Бильярдная',
    area: '52 м²',
    ceiling: 'Потолок 3.2 м',
    desc: 'Бильярдный зал на втором этаже с видом на двусветную гостиную и хвойный лес: стол с изумрудным сукном на цилиндрических опорах, медные светильники и киевница.',
    features: [
      'Профессиональный бильярдный стол с изумрудным сукном и шарами',
      'Три подвесных медных светильника с направленным тёплым светом',
      'Настенная киевница, лаунж-кресло и стеклянное ограждение галереи',
    ],
    stop: 'billiards',
  },
  bathroom: {
    floorBadge: '2 ЭТАЖ · ПРИВАТНОЕ КРЫЛО',
    title: 'Ванная SPA',
    area: '24 м²',
    ceiling: 'Вид на сосновый лес',
    desc: 'Спокойная SPA-ванная с отдельностоящей овальной чашей у панорамного окна, подвесной ореховой тумбой на две раковины и круглыми зеркалами с контурной подсветкой.',
    features: [
      'Отдельностоящая овальная ванна у витражного окна',
      'Две накладные раковины на столешнице из травертина',
      'Круглые зеркала с мягкой тёплой LED-подсветкой',
    ],
    stop: 'bathroom',
  },
  bedroom: {
    floorBadge: '2 ЭТАЖ · ПРИВАТНОЕ КРЫЛО',
    title: 'Мастер-спальня',
    area: '38 м²',
    ceiling: 'Угловое остекление',
    desc: 'Уютная панорамная спальня с изголовьем из вертикальных кедровых реек, низкой дубовой кроватью и видом на бассейн, гриль-террасу и сосновый бор Смолевичского Кристалла.',
    features: [
      'Двустороннее панорамное остекление в чёрном алюминиевом профиле',
      'Акустическая отделка стен тёплыми кедровыми ламелями',
      'Сферические прикроватные светильники с диммированием',
    ],
    stop: 'bedroom',
  },
};

const floorTabs = document.querySelectorAll('.floor-tab');
const planSvgs = {
  '1': document.getElementById('plan-floor-1'),
  '2': document.getElementById('plan-floor-2'),
};

const roomCardFloor = document.getElementById('room-card-floor');
const roomCardTitle = document.getElementById('room-card-title');
const roomCardArea = document.getElementById('room-card-area');
const roomCardCeiling = document.getElementById('room-card-ceiling');
const roomCardDesc = document.getElementById('room-card-desc');
const roomCardFeatures = document.getElementById('room-card-features');
const roomJumpBtn = document.getElementById('room-jump-3d');

function selectRoom(roomKey) {
  const data = ROOM_DETAILS[roomKey];
  if (!data) return;

  document.querySelectorAll('.plan-room').forEach((g) => {
    g.classList.toggle('active', g.dataset.room === roomKey);
  });

  roomCardFloor.textContent = data.floorBadge;
  roomCardTitle.textContent = data.title;
  roomCardArea.textContent = data.area;
  roomCardCeiling.textContent = data.ceiling;
  roomCardDesc.textContent = data.desc;
  roomCardFeatures.innerHTML = data.features.map((f) => `<li>${f}</li>`).join('');
  roomJumpBtn.dataset.stop = data.stop;
}

floorTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const floor = tab.dataset.floor;
    floorTabs.forEach((t) => t.classList.toggle('active', t === tab));
    Object.entries(planSvgs).forEach(([k, svg]) => svg.classList.toggle('active', k === floor));
    selectRoom(floor === '1' ? 'living' : 'billiards');
  });
});

document.querySelectorAll('.plan-room').forEach((roomEl) => {
  roomEl.addEventListener('click', () => selectRoom(roomEl.dataset.room));
});

roomJumpBtn.addEventListener('click', () => {
  stopAutoplay();
  applyStop(tour.goToId(roomJumpBtn.dataset.stop));
  stageSection.scrollIntoView({ behavior: 'smooth' });
});

// =========================================================================
// 6. BOOKING FORM ("ВСТРЕЧА В AUREA")
// =========================================================================
const bookingForm = document.getElementById('booking-form');
const bookingFeedback = document.getElementById('booking-feedback');
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(bookingForm);
  const name = String(fd.get('name') || '').trim();
  bookingFeedback.textContent = `Спасибо, ${name || 'гость'}! Заявка на индивидуальный показ в Aurea принята — архитектор свяжется с вами в ближайшее время.`;
  bookingForm.reset();
});

// =========================================================================
// 7. RESPONSIVE RESIZE & SILKY 60 FPS RENDER LOOP
// =========================================================================
window.addEventListener('resize', () => {
  const w = stageSection.clientWidth;
  const h = stageSection.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// Initialize initial stop state & boot Blender GLB world
applyStop(tour.getCurrentStop());

const clock = new THREE.Clock();
let firstFrameRendered = false;

async function initScene() {
  const loaderSub = document.querySelector('.loader-sub');
  try {
    if (loaderSub) loaderSub.textContent = 'Загрузка 3D-моделей Blender (дом, Opel Zafira A, стройка, лес)…';
    const assets = await loadAllAssets();

    env = createEnvironment(scene, renderer, assets.nature);
    villa = createVilla(scene, assets.furniture);
    yardAndCar = createYardAndCar(scene, assets);
  } catch (err) {
    console.error('Ошибка загрузки 3D-ассетов Blender:', err);
    env = createEnvironment(scene, renderer, {});
    villa = createVilla(scene, {});
    yardAndCar = createYardAndCar(scene, {});
  }

  animate();
}

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  tour.update(dt, elapsed);
  const stop = tour.getCurrentStop();

  // Smooth stage build progress animation (0 -> 1 over ~1.2s)
  if (stageBuildProgress < 1.0) {
    stageBuildProgress = Math.min(1.0, stageBuildProgress + dt * 0.85);
  }

  if (env) env.updateEnvironment(elapsed, tour.eveningFactor);
  if (villa) villa.updateVilla(elapsed, tour.eveningFactor, stop.stage, stageBuildProgress);
  if (yardAndCar) yardAndCar.updateYardAndCar(elapsed, tour.eveningFactor, stop.stage, stageBuildProgress);

  renderer.render(scene, camera);

  if (!firstFrameRendered) {
    firstFrameRendered = true;
    const loader = document.getElementById('loader');
    if (loader) {
      setTimeout(() => loader.classList.add('hidden'), 220);
    }
  }
}

initScene();
