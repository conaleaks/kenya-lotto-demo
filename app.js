const state = {
  name: '',
  phone: '',
  prize: 'daily',
  prizeAmount: 'KSh 40m',
  drawName: 'Daily Draw',
  spinCount: 0,
};

const FINAL_WIN_LABEL = 'KSh 40,000';

const steps = {
  age: document.getElementById('step-age'),
  phone: document.getElementById('step-phone'),
  prize: document.getElementById('step-prize'),
  spin: document.getElementById('step-spin'),
  withdraw: document.getElementById('step-withdraw'),
  verify: document.getElementById('step-verify'),
  denied: document.getElementById('step-denied'),
};

const resultModal = document.getElementById('result-modal');
const modalAction = document.getElementById('modal-action');

function showStep(name) {
  if (steps.verify.classList.contains('active')) {
    stopLiveComments();
  }
  Object.values(steps).forEach((el) => el.classList.remove('active'));
  steps[name].classList.add('active');
  window.scrollTo(0, 0);
  hideModal();
}

function showModal() {
  resultModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function hideModal() {
  resultModal.classList.add('hidden');
  document.body.style.overflow = '';
}

document.getElementById('btn-age-yes').addEventListener('click', () => showStep('phone'));
document.getElementById('btn-age-no').addEventListener('click', () => showStep('denied'));

const phoneInput = document.getElementById('phone');
const nameInput = document.getElementById('name');
const phoneError = document.getElementById('phone-error');

function showPhoneError(msg) {
  phoneError.textContent = msg;
  phoneError.classList.add('visible');
}

function clearPhoneError() {
  phoneError.textContent = '';
  phoneError.classList.remove('visible');
}

document.getElementById('form-phone').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const raw = phoneInput.value.replace(/\D/g, '');

  if (name.length < 2) {
    showPhoneError('Please enter your full name.');
    nameInput.focus();
    return;
  }
  if (!/^7\d{8}$/.test(raw)) {
    showPhoneError('Enter a valid Kenyan number: 9 digits starting with 7.');
    phoneInput.focus();
    return;
  }

  clearPhoneError();
  state.name = name;
  state.phone = `+254 ${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6)}`;
  showStep('prize');
});

phoneInput.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 9);
  clearPhoneError();
});

nameInput.addEventListener('input', () => clearPhoneError());

document.getElementById('btn-prize-next').addEventListener('click', () => {
  state.prize = 'daily';
  state.prizeAmount = 'KSh 40m';
  state.drawName = 'Daily Draw';
  updateSummary();
  showStep('spin');
  initWheel();
});

function updateSummary() {
  document.getElementById('sum-name').textContent = state.name;
  document.getElementById('sum-phone').textContent = state.phone;
  document.getElementById('sum-prize').textContent = state.drawName;
  document.querySelector('.wheel-center-label').textContent = state.drawName;
}

function goToWithdraw() {
  hideModal();
  document.getElementById('wd-name').textContent = state.name;
  document.getElementById('wd-phone').textContent = state.phone;
  document.getElementById('wd-amount').textContent = FINAL_WIN_LABEL;
  document.getElementById('withdraw-amount').textContent = FINAL_WIN_LABEL;
  resetWithdrawUI();
  showStep('withdraw');
}

function resetWithdrawUI() {
  document.getElementById('btn-withdraw').disabled = false;
  document.getElementById('btn-withdraw').textContent = 'Withdraw to M-Pesa';
  document.getElementById('btn-withdraw').classList.remove('hidden');
  document.getElementById('withdraw-processing').classList.add('hidden');
  document.getElementById('withdraw-error').classList.add('hidden');
}

const VTURB_PLAYER_ID = 'vid-6a743ef5e8baefe37e6570c8';
const VTURB_SCRIPT_URL = 'https://scripts.converteai.net/95f04be9-a8f6-431d-a9d6-b4e3e7e6b260/players/6a743ef5e8baefe37e6570c8/v4/player.js';

let vturbPlayerMounted = false;

function isVturbPlayerReady() {
  const player = document.getElementById(VTURB_PLAYER_ID);
  if (!player) return false;
  if (player.shadowRoot && player.shadowRoot.childNodes.length > 0) return true;
  if (player.querySelector('video, iframe, .vturb-player-placeholder')) return true;
  return player.children.length > 0;
}

function loadVturbScript() {
  return new Promise((resolve) => {
    const player = document.getElementById(VTURB_PLAYER_ID);
    let existing = document.querySelector(`script[data-vturb-player="${VTURB_PLAYER_ID}"]`);

    if (existing && existing.dataset.loaded === 'true' && isVturbPlayerReady()) {
      resolve();
      return;
    }

    if (existing) existing.remove();

    const script = document.createElement('script');
    script.src = VTURB_SCRIPT_URL;
    script.async = true;
    script.dataset.vturbPlayer = VTURB_PLAYER_ID;
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true';
      resolve();
    }, { once: true });
    script.addEventListener('error', () => resolve(), { once: true });
    document.head.appendChild(script);
  });
}

function resetVerifyVideo() {
  vturbPlayerMounted = false;
  const slot = document.getElementById('verify-video-slot');
  if (slot) slot.innerHTML = '';
  const lock = document.getElementById('verify-video-lock');
  if (lock) {
    lock.classList.remove('hidden');
    lock.querySelector('p').textContent = 'Loading verification video...';
  }
}

function mountVturbPlayer() {
  const slot = document.getElementById('verify-video-slot');
  if (!slot || vturbPlayerMounted) return;

  const player = document.createElement('vturb-smartplayer');
  player.id = VTURB_PLAYER_ID;
  player.className = 'verify-vturb-player';
  player.style.display = 'block';
  player.style.margin = '0 auto';
  player.style.width = '100%';

  const placeholder = document.createElement('div');
  placeholder.className = 'vturb-player-placeholder';
  placeholder.style.cssText = 'position:relative;width:100%;padding:56.25% 0 0;z-index:0;background-color:#000';
  player.appendChild(placeholder);

  slot.appendChild(player);
  vturbPlayerMounted = true;
}

function findVturbVideoElement() {
  const player = document.getElementById(VTURB_PLAYER_ID);
  if (!player) return null;

  if (player.shadowRoot) {
    const shadowVideo = player.shadowRoot.querySelector('video');
    if (shadowVideo) return shadowVideo;
  }

  return player.querySelector('video');
}

function tryPlayVturbVideo() {
  const player = document.getElementById(VTURB_PLAYER_ID);
  if (!player) return;

  if (typeof player.play === 'function') {
    player.play();
    return;
  }

  const video = findVturbVideoElement();
  if (!video) return;

  video.muted = true;
  video.play().catch(() => {});
}

function unlockVerifyVideo() {
  const lock = document.getElementById('verify-video-lock');
  if (lock) lock.classList.add('hidden');
}

function waitForVturbReady(maxMs = 12000) {
  return new Promise((resolve) => {
    const start = Date.now();
    const tick = () => {
      if (isVturbPlayerReady() || Date.now() - start >= maxMs) {
        resolve(isVturbPlayerReady());
        return;
      }
      setTimeout(tick, 150);
    };
    tick();
  });
}

function initVerifyVideo() {
  resetVerifyVideo();
  mountVturbPlayer();

  loadVturbScript()
    .then(() => waitForVturbReady())
    .then(() => {
      unlockVerifyVideo();
      tryPlayVturbVideo();
      setTimeout(tryPlayVturbVideo, 500);
      setTimeout(tryPlayVturbVideo, 1500);
    });
}

function goToVerify() {
  document.getElementById('verify-name').textContent = state.name;
  document.getElementById('verify-phone').textContent = state.phone;
  document.getElementById('verify-amount').textContent = FINAL_WIN_LABEL;
  showStep('verify');
  initVerifyVideo();
  startLiveComments();
}

const LIVE_COMMENTS_INITIAL = [
  { name: 'Wanjiku M.', text: 'Just verified and received my KSh 40,000! 🔥', time: '2 min ago' },
  { name: 'James K.', text: 'Verification took less than 3 minutes for me.', time: '4 min ago' },
  { name: 'Amina O.', text: 'Works perfectly with M-Pesa, very easy!', time: '6 min ago' },
  { name: 'Peter N.', text: 'Daily Draw payout came through after verify ✅', time: '8 min ago' },
];

const LIVE_COMMENTS_QUEUE = [
  { name: 'Grace W.', text: 'Watching now, hope I get verified quick 🙏' },
  { name: 'David M.', text: 'My friend won KSh 40K yesterday, verifying today' },
  { name: 'Faith K.', text: 'M-Pesa verification is straightforward' },
  { name: 'Brian O.', text: 'Just finished the steps, waiting for confirmation' },
  { name: 'Lucy A.', text: 'Got my withdrawal after verifying, legit! 💯' },
  { name: 'Kevin J.', text: 'Anyone else from Nairobi playing Daily Draw?' },
  { name: 'Sarah T.', text: 'Verified in under 5 min, money hit my phone' },
  { name: 'Michael B.', text: 'Follow the video step by step, it works' },
  { name: 'Joyce N.', text: 'Third time playing, first big win! 🎉' },
  { name: 'Daniel R.', text: 'Verification unlocks the full amount, worth it' },
];

let liveCommentsTimer = null;
let liveCommentsIndex = 0;
let liveWatchers = 128;

function renderLiveComment(comment, isNew) {
  const li = document.createElement('li');
  li.className = `live-comment${isNew ? ' live-comment-new' : ''}`;
  li.innerHTML = `
    <div class="live-comment-meta">
      <strong>${comment.name}</strong>
      <span>${comment.time || 'Just now'}</span>
    </div>
    <p>${comment.text}</p>
  `;
  return li;
}

function appendLiveComment(comment, isNew) {
  const list = document.getElementById('live-comments-list');
  if (!list) return;
  const item = renderLiveComment(comment, isNew);
  list.appendChild(item);

  while (list.children.length > 15) {
    list.removeChild(list.firstChild);
  }

  if (isNew) {
    list.scrollTop = list.scrollHeight;
    setTimeout(() => item.classList.remove('live-comment-new'), 600);
  }
}

function updateLiveCount() {
  liveWatchers += Math.floor(Math.random() * 3) + 1;
  const el = document.getElementById('live-count');
  if (el) el.textContent = `${liveWatchers} watching`;
}

function startLiveComments() {
  stopLiveComments();
  const list = document.getElementById('live-comments-list');
  if (!list) return;

  list.innerHTML = '';
  liveCommentsIndex = 0;
  liveWatchers = 128 + Math.floor(Math.random() * 20);

  LIVE_COMMENTS_INITIAL.forEach((c) => appendLiveComment(c, false));

  updateLiveCount();

  liveCommentsTimer = setInterval(() => {
    const comment = LIVE_COMMENTS_QUEUE[liveCommentsIndex % LIVE_COMMENTS_QUEUE.length];
    liveCommentsIndex += 1;
    appendLiveComment(comment, true);
    if (Math.random() > 0.5) updateLiveCount();
  }, 4500 + Math.random() * 2500);
}

function stopLiveComments() {
  if (liveCommentsTimer) {
    clearInterval(liveCommentsTimer);
    liveCommentsTimer = null;
  }
}

const WHEEL_SEGMENTS = [
  { label: 'KSh 10,000', lines: ['KSh', '10,000'], type: 'display', color: '#00245b' },
  { label: 'Try Again', lines: ['Try', 'Again'], type: 'lose', color: '#133ac7' },
  { label: 'KSh 20,000', lines: ['KSh', '20,000'], type: 'display', color: '#00245b' },
  { label: 'One More Chance', lines: ['One More', 'Chance'], type: 'lose', color: '#133ac7' },
  { label: 'KSh 30,000', lines: ['KSh', '30,000'], type: 'display', color: '#00245b' },
  { label: 'KSh 40,000', lines: ['KSh', '40,000'], type: 'win', color: '#00245b' },
  { label: 'KSh 50,000', lines: ['KSh', '50,000'], type: 'display', color: '#00245b' },
  { label: 'Try Again', lines: ['Try', 'Again'], type: 'lose', color: '#133ac7' },
  { label: 'KSh 60,000', lines: ['KSh', '60,000'], type: 'display', color: '#00245b' },
  { label: 'KSh 80,000', lines: ['KSh', '80,000'], type: 'display', color: '#00245b' },
  { label: 'One More Chance', lines: ['One More', 'Chance'], type: 'lose', color: '#133ac7' },
  { label: 'KSh 100,000', lines: ['KSh', '100K'], type: 'display', color: '#00245b' },
];

let wheelRotation = 0;
let isSpinning = false;
let wheelCtx = null;
let wheelCanvas = null;
let wheelDpr = 1;

function sizeWheelCanvas() {
  const ring = document.querySelector('.wheel-ring');
  if (!wheelCanvas || !ring) return;
  const rect = ring.getBoundingClientRect();
  const px = Math.floor(rect.width - 12) || 260;
  wheelDpr = Math.min(window.devicePixelRatio || 1, 2);
  wheelCanvas.width = px * wheelDpr;
  wheelCanvas.height = px * wheelDpr;
  wheelCanvas.style.width = `${px}px`;
  wheelCanvas.style.height = `${px}px`;
  wheelCtx.setTransform(wheelDpr, 0, 0, wheelDpr, 0, 0);
}

function initWheel() {
  wheelCanvas = document.getElementById('wheel-canvas');
  wheelCtx = wheelCanvas.getContext('2d');
  wheelRotation = 0;
  state.spinCount = 0;
  sizeWheelCanvas();
  drawWheel();
  hideModal();
  const btn = document.getElementById('btn-spin');
  btn.disabled = false;
  btn.classList.remove('spinning');
  btn.style.display = '';
  btn.querySelector('.spin-text').textContent = 'SPIN NOW';
}

function normalizeRad(angle) {
  const twoPi = 2 * Math.PI;
  return ((angle % twoPi) + twoPi) % twoPi;
}

function getTargetRotation(index) {
  const sliceAngle = (2 * Math.PI) / WHEEL_SEGMENTS.length;
  return -((index + 0.5) * sliceAngle);
}

function pickLoseIndex(preferredLabel) {
  const matches = WHEEL_SEGMENTS.map((s, i) => (s.type === 'lose' && s.label === preferredLabel ? i : -1)).filter((i) => i >= 0);
  if (matches.length) return matches[Math.floor(Math.random() * matches.length)];
  const fallback = WHEEL_SEGMENTS.map((s, i) => (s.type === 'lose' ? i : -1)).filter((i) => i >= 0);
  return fallback[Math.floor(Math.random() * fallback.length)];
}

function drawSegmentLabel(ctx, seg, radius, fontSize) {
  const lines = seg.lines || [seg.label];
  const lineHeight = fontSize * 1.2;
  const textColor = seg.type === 'lose' ? '#ffffff' : '#ffd00d';
  const textRadius = radius * 0.68;

  lines.forEach((line, i) => {
    const offset = (i - (lines.length - 1) / 2) * lineHeight;
    ctx.fillStyle = textColor;
    ctx.font = `700 ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line, textRadius, offset);
  });
}

function drawWheel() {
  const canvas = wheelCanvas;
  const ctx = wheelCtx;
  const size = canvas.width / wheelDpr;
  const center = size / 2;
  const radius = center - 4;
  const sliceAngle = (2 * Math.PI) / WHEEL_SEGMENTS.length;
  const fontSize = size < 300 ? 9 : 10;
  const hubRadius = size * 0.22;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(wheelRotation);

  WHEEL_SEGMENTS.forEach((seg, i) => {
    const start = i * sliceAngle - Math.PI / 2;
    const end = start + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(start + sliceAngle / 2);
    drawSegmentLabel(ctx, seg, radius, fontSize);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(0, 0, hubRadius, 0, 2 * Math.PI);
  ctx.fillStyle = '#01214a';
  ctx.fill();

  ctx.restore();
}

window.addEventListener('resize', () => {
  if (wheelCanvas && steps.spin.classList.contains('active') && !isSpinning) {
    sizeWheelCanvas();
    drawWheel();
  }
});

function spinWheel() {
  if (isSpinning) return;
  isSpinning = true;
  hideModal();

  const btn = document.getElementById('btn-spin');
  btn.disabled = true;
  btn.classList.add('spinning');

  state.spinCount += 1;
  let targetIndex;

  if (state.spinCount === 1) {
    targetIndex = pickLoseIndex('Try Again');
  } else if (state.spinCount === 2) {
    targetIndex = pickLoseIndex('One More Chance');
  } else {
    targetIndex = WHEEL_SEGMENTS.findIndex((s) => s.type === 'win');
  }

  const targetNorm = normalizeRad(getTargetRotation(targetIndex));
  const startNorm = normalizeRad(wheelRotation);
  let delta = targetNorm - startNorm;
  if (delta <= 0) delta += 2 * Math.PI;
  const extraSpins = 4 + Math.floor(Math.random() * 2);
  delta += extraSpins * 2 * Math.PI;

  const startRotation = wheelRotation;
  const endRotation = startRotation + delta;
  const duration = 5000;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    wheelRotation = startRotation + delta * eased;
    drawWheel();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      wheelRotation = endRotation;
      drawWheel();
      isSpinning = false;
      btn.classList.remove('spinning');
      btn.disabled = false;
      showResult(WHEEL_SEGMENTS[targetIndex]);
    }
  }

  requestAnimationFrame(animate);
}

function showResult(segment) {
  const icon = document.getElementById('result-icon');
  const title = document.getElementById('result-title');
  const message = document.getElementById('result-message');
  const btn = document.getElementById('btn-spin');

  if (segment.type === 'lose' && state.spinCount < 3) {
    icon.textContent = segment.label === 'One More Chance' ? '🎯' : '🔄';
    title.textContent = segment.label;
    message.textContent = segment.label === 'One More Chance'
      ? 'So close! Give it another spin.'
      : 'Not this time! Spin again.';
    modalAction.textContent = 'SPIN AGAIN';
    modalAction.onclick = hideModal;
    btn.querySelector('.spin-text').textContent = 'SPIN AGAIN';
    showModal();
    return;
  }

  if (segment.type === 'win') {
    icon.textContent = '🏆';
    title.textContent = 'You won!';
    message.textContent = `Congratulations! You won ${FINAL_WIN_LABEL}!`;
    modalAction.textContent = 'Withdraw';
    modalAction.onclick = goToWithdraw;
    btn.style.display = 'none';
    showModal();
  }
}

document.getElementById('btn-spin').addEventListener('click', spinWheel);

resultModal.addEventListener('click', (e) => {
  if (e.target === resultModal && state.spinCount < 3) hideModal();
});

document.getElementById('btn-withdraw').addEventListener('click', () => {
  const btn = document.getElementById('btn-withdraw');
  btn.disabled = true;
  btn.classList.add('hidden');
  document.getElementById('withdraw-error').classList.add('hidden');
  document.getElementById('withdraw-processing').classList.remove('hidden');

  setTimeout(() => {
    document.getElementById('withdraw-processing').classList.add('hidden');
    document.getElementById('withdraw-error').classList.remove('hidden');
  }, 2800);
});

document.getElementById('btn-verify').addEventListener('click', goToVerify);
