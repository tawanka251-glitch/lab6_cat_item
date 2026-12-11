const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const doorTarget = document.querySelector('#door-target');
const catMotion = document.querySelector('#cat-motion');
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

function render() {
  const nextPowered = demoMode ? state.doorSeen : shouldPowerCat();
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  doorStatus.textContent = state.doorSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    fishPowerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    setAscendMotion(catMotion, powered);
    setAscendMotion(fishMotion, powered);
  }

  if (powered) {
    message.textContent = 'สแกนประตูแล้ว! ทั้งแมวและปลามีวงแหวนขึ้นสวรรค์!';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบทั้งแมวและปลาแล้ว · ส่องการ์ดประตูเพื่อขึ้นสวรรค์';
  } else if (state.catSeen) {
    message.textContent = 'พบแมว · ส่องการ์ดปลาหรือการ์ดประตู';
  } else if (state.itemSeen) {
    message.textContent = 'พบปลา · ส่องการ์ดแมวหรือการ์ดประตู';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดปลา หรือการ์ดประตู';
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
