const scene = document.querySelector('a-scene');
const birdTarget = document.querySelector('#bird-target');
const summerTarget = document.querySelector('#summer-target');
const winterTarget = document.querySelector('#winter-target');
const birdModel = document.querySelector('#bird-model');
const summerOutfit = document.querySelector('#summer-outfit');
const winterOutfit = document.querySelector('#winter-outfit');
const summerSymbol = document.querySelector('#summer-symbol');
const winterSymbol = document.querySelector('#winter-symbol');
const burst = document.querySelector('#burst');
const birdStatus = document.querySelector('#bird-status');
const seasonStatus = document.querySelector('#season-status');
const message = document.querySelector('#message');

const state = { bird: false, summer: false, winter: false };
let lastMode = '';
let explosionTimer;
let arReady = false;
let startupFailed = false;
let startupTimer;

function showStartupError(detail) {
  if (arReady) return;
  startupFailed = true;
  window.clearTimeout(startupTimer);
  if (detail && detail.error === 'VIDEO_FAIL') {
    message.textContent = 'เปิดกล้องไม่ได้ · อนุญาตใช้กล้องในเบราว์เซอร์ แล้วโหลดหน้าใหม่';
    return;
  }

  const reason = detail && detail.message ? ` (${detail.message})` : '';
  message.textContent = `เริ่ม AR ไม่สำเร็จ${reason} · ตรวจสิทธิ์กล้องและอินเทอร์เน็ต แล้วโหลดหน้าใหม่`;
}

function setVisible(entity, visible) {
  entity.setAttribute('visible', visible ? 'true' : 'false');
  entity.object3D.visible = visible;
}

function getMode() {
  if (!state.bird) return 'waiting';
  if (state.winter) return 'winter';
  if (state.summer) return 'summer';
  return 'bird';
}

function showExplosion() {
  window.clearTimeout(explosionTimer);
  setVisible(birdModel, true);
  setVisible(winterOutfit, true);
  setVisible(summerOutfit, false);
  setVisible(burst, false);
  birdModel.removeAttribute('animation__explode');
  birdModel.removeAttribute('animation__shiver');
  birdModel.setAttribute('rotation', '0 0 0');
  birdModel.setAttribute('scale', '1 1 1');
  burst.querySelectorAll('.burst-piece').forEach((piece) => {
    piece.removeAttribute('animation');
    piece.removeAttribute('animation__fade');
    piece.setAttribute('position', '0 0 0.15');
    piece.setAttribute('scale', '1 1 1');
  });

  explosionTimer = window.setTimeout(() => {
    birdModel.setAttribute('animation__shiver', {
      property: 'rotation',
      from: '0 -8 0',
      to: '0 8 0',
      dur: 120,
      dir: 'alternate',
      loop: 6
    });
    setVisible(burst, true);
    burst.querySelectorAll('.burst-piece').forEach((piece) => {
      const end = piece.dataset.endPosition;
      piece.setAttribute('animation', {
        property: 'position',
        from: '0 0 0.15',
        to: end,
        dur: 650,
        easing: 'easeOutCubic'
      });
      piece.setAttribute('animation__fade', {
        property: 'scale',
        from: '1 1 1',
        to: '0.01 0.01 0.01',
        dur: 650,
        easing: 'easeOutCubic'
      });
    });
  }, 900);
}

function render() {
  const mode = getMode();
  birdStatus.textContent = state.bird ? 'พบแล้ว' : 'ยังไม่พบ';
  seasonStatus.textContent = state.winter
    ? 'ฤดูหนาว'
    : state.summer ? 'ฤดูร้อน' : 'ยังไม่พบ';

  setVisible(summerSymbol, state.summer);
  setVisible(winterSymbol, state.winter);

  if (mode !== lastMode) {
    lastMode = mode;
    window.clearTimeout(explosionTimer);
    birdModel.removeAttribute('animation__explode');
    birdModel.removeAttribute('animation__shiver');
    birdModel.setAttribute('rotation', '0 0 0');
    setVisible(burst, false);
    birdModel.setAttribute('scale', '1 1 1');
    setVisible(birdModel, mode !== 'waiting');
    setVisible(summerOutfit, mode === 'summer');
    setVisible(winterOutfit, mode === 'winter');

    if (mode === 'winter') showExplosion();
  }

  if (mode === 'winter') {
    message.textContent = 'อากาศหนาวเกินไป! นกปรับตัวไม่ทัน 💥';
  } else if (mode === 'summer') {
    message.textContent = 'ฤดูร้อนมาแล้ว · นกพร้อมใส่แว่นกันแดด!';
  } else if (mode === 'bird') {
    message.textContent = 'นกกำลังบินอยู่บนการ์ด · สแกนการ์ดฤดูร้อนหรือฤดูหนาว';
  } else {
    message.textContent = 'สแกนการ์ดนกเพื่อเริ่มต้น';
  }
}

function watchTarget(target, key) {
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(birdTarget, 'bird');
watchTarget(summerTarget, 'summer');
watchTarget(winterTarget, 'winter');
scene.addEventListener('arReady', () => {
  arReady = true;
  window.clearTimeout(startupTimer);
  render();
});
scene.addEventListener('arError', (event) => {
  showStartupError(event.detail);
});
window.addEventListener('unhandledrejection', (event) => {
  showStartupError(event.reason);
});

startupTimer = window.setTimeout(() => {
  if (!arReady && !startupFailed) {
    message.textContent = 'เริ่มกล้องนานผิดปกติ · ตรวจสิทธิ์กล้องและการเชื่อมต่อ แล้วโหลดหน้าใหม่';
  }
}, 20000);

if (!window.isSecureContext) {
  showStartupError({ message: 'ต้องเปิดผ่าน HTTPS หรือ localhost' });
} else if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
  showStartupError({ error: 'VIDEO_FAIL' });
}
