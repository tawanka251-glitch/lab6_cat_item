const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const doorTarget = document.querySelector('#door-target');
const catMotion = document.querySelector('#cat-motion');
const catModelEntity = document.querySelector('#cat-model-entity');
const catExplosion = document.querySelector('#cat-explosion');
const boomCore = document.querySelector('#boom-core');
const boomWave = document.querySelector('#boom-wave');
const boomPieces = document.querySelectorAll('.boom-piece');
const fishMotion = document.querySelector('#fish-motion');
const powerRing = document.querySelector('#power-ring');
const fishPowerRing = document.querySelector('#fish-power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const doorStatus = document.querySelector('#door-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดแยกกัน: แมว ปลา และประตู
const state = { catSeen: false, itemSeen: false, doorSeen: false };
let powered = false;
let explosionTimer = null;

function shouldPowerCat() {
  return state.doorSeen;
}

function setAscendMotion(el, enabled) {
  if (!el) return;
  if (enabled) {
    el.setAttribute('animation__power', {
      property: 'position', from: '0 0 0', to: '0 0.18 0',
      dur: 650, dir: 'alternate', loop: true, easing: 'easeInOutSine'
    });
  } else {
    el.removeAttribute('animation__power');
    el.setAttribute('position', '0 0 0');
  }
}

function clearExplosionTimers() {
  if (explosionTimer !== null) {
    clearTimeout(explosionTimer);
    explosionTimer = null;
  }
}

function resetExplosionVisuals() {
  boomCore.removeAttribute('animation__scale');
  boomCore.removeAttribute('animation__fade');
  boomWave.removeAttribute('animation__scale');
  boomWave.removeAttribute('animation__fade');
  catModelEntity.removeAttribute('animation__pop');
  catModelEntity.setAttribute('scale', '0.5 0.5 0.5');
  catModelEntity.setAttribute('visible', true);
  catExplosion.setAttribute('visible', false);
  boomPieces.forEach((piece) => {
    piece.removeAttribute('animation__pos');
    piece.removeAttribute('animation__rot');
    piece.removeAttribute('animation__shrink');
    piece.setAttribute('position', '0 0 0');
    piece.setAttribute('scale', '1 1 1');
  });
}

function playExplodePhase() {
  if (!powered) return;
  catModelEntity.removeAttribute('animation__pop');
  catModelEntity.setAttribute('visible', false);
  catExplosion.setAttribute('visible', true);

  boomCore.setAttribute('animation__scale', {
    property: 'scale', from: '0.4 0.4 0.4', to: '2.4 2.4 2.4',
    dur: 650, easing: 'easeOutQuad'
  });
  boomCore.setAttribute('animation__fade', {
    property: 'material.opacity', from: 0.95, to: 0.0,
    dur: 750, easing: 'easeOutQuad'
  });
  boomWave.setAttribute('animation__scale', {
    property: 'scale', from: '0.5 0.5 0.5', to: '3.2 3.2 3.2',
    dur: 700, easing: 'easeOutQuad'
  });
  boomWave.setAttribute('animation__fade', {
    property: 'material.opacity', from: 0.9, to: 0.0,
    dur: 700, easing: 'easeOutQuad'
  });
  boomPieces.forEach((piece) => {
    const toPos = piece.getAttribute('data-to');
    piece.setAttribute('position', '0 0 0');
    piece.setAttribute('scale', '1 1 1');
    piece.setAttribute('animation__pos', {
      property: 'position', from: '0 0 0', to: toPos,
      dur: 750, easing: 'easeOutCubic'
    });
    piece.setAttribute('animation__rot', {
      property: 'rotation', from: '0 0 0', to: '360 540 180',
      dur: 750, easing: 'linear'
    });
    piece.setAttribute('animation__shrink', {
      property: 'scale', from: '1.1 1.1 1.1', to: '0.25 0.25 0.25',
      dur: 750, easing: 'easeInQuad'
    });
  });

  explosionTimer = setTimeout(playReassemblePhase, 850);
}

function playReassemblePhase() {
  if (!powered) return;
  boomPieces.forEach((piece) => {
    const toPos = piece.getAttribute('data-to');
    piece.setAttribute('animation__pos', {
      property: 'position', from: toPos, to: '0 0 0',
      dur: 700, easing: 'easeInOutCubic'
    });
    piece.setAttribute('animation__rot', {
      property: 'rotation', from: '360 540 180', to: '0 0 0',
      dur: 700, easing: 'linear'
    });
    piece.setAttribute('animation__shrink', {
      property: 'scale', from: '0.25 0.25 0.25', to: '1 1 1',
      dur: 700, easing: 'easeOutQuad'
    });
  });

  explosionTimer = setTimeout(() => {
    if (!powered) return;
    catExplosion.setAttribute('visible', false);
    catModelEntity.setAttribute('visible', true);
    catModelEntity.setAttribute('animation__pop', {
      property: 'scale', from: '0.1 0.1 0.1', to: '0.5 0.5 0.5',
      dur: 320, easing: 'easeOutBack'
    });
    explosionTimer = setTimeout(playExplodePhase, 950);
  }, 720);
}

function triggerCatExplosion(explode) {
  clearExplosionTimers();
  if (explode) {
    playExplodePhase();
  } else {
    resetExplosionVisuals();
  }
}

function render() {
  const nextPowered = demoMode ? state.doorSeen : shouldPowerCat();
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  doorStatus.textContent = state.doorSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', false);
    fishPowerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    triggerCatExplosion(powered);
    setAscendMotion(fishMotion, powered);
  }

  if (powered) {
    message.textContent = 'สแกนประตูสวรรค์แล้ว! แมวตัวระเบิดตูม!';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบทั้งแมวและปลาแล้ว · ส่องการ์ดประตูสวรรค์';
  } else if (state.catSeen) {
    message.textContent = 'พบแมว · ส่องการ์ดปลาหรือประตูสวรรค์';
  } else if (state.itemSeen) {
    message.textContent = 'พบปลา · ส่องการ์ดแมวหรือประตูสวรรค์';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดปลา หรือประตูสวรรค์';
  }
}

// key ระบุว่าจะอัปเดต catSeen หรือ itemSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขทั้งคู่อีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและพลังของแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(doorTarget, 'doorSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
