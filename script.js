const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');

const liveClock = document.getElementById('live-clock');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const stepBadge = document.getElementById('step-badge');
const instructionText = document.getElementById('instruction-text');
const hbdRainLayer = document.getElementById('hbd-rain-layer');

const surpriseCard = document.getElementById('surprise-card');
const singleMediaWrap = document.getElementById('single-media-wrap');
const displayPhoto = document.getElementById('display-photo');
const displayVideo = document.getElementById('display-video');
const photoTimestamp = document.getElementById('photo-timestamp');
const photoCounter = document.getElementById('photo-counter');
const cardTitle = document.getElementById('card-title');
const cardMessage = document.getElementById('card-message');
const nextHint = document.getElementById('next-hint');

const downloadBtn = document.getElementById('download-btn');
const continueBtn = document.getElementById('continue-btn');
const restartBtn = document.getElementById('restart-btn');

const bgMusic = document.getElementById('bg-music');

const STEPS = [
  {
    stepNumber: 1,
    expectedGesture: 'HEART',
    symbol: '🫶',
    prompt: 'Coba bentuk tangan 🫶 di depan kamera kayak gini ya sayangggg',
    title: 'Selamat Ulang Tahun My Sweetie!',
    message: 'Takkk terasaaa yahhh aaakkkk, tahun inii sudah menginjak dua puluh tahunn. Maaciii yahhh sayangggg sudahh tumbuh jadii pribadii sebaik inii dan selaluuu bikin hari-hari adeeee terasaa hangattt. Tetapp jadii aaakkkk yg adeeee kenall yahhh sayangggg. Semogaa dengan bertambah usianya, aaakkkk dibanyakin rezekinya, dipermudahkan segala urusannya, dan doaa terbaik adeeee selalu menyertai aaakkkk sayangggg.',
    mode: 'video',
    video: 'vidio1.mp4',
    counterText: '🎈 20 🎂',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh! Angkat dua jari ✌️ buat buka kejutan berikutnya.'
  },
  {
    stepNumber: 2,
    expectedGesture: 'PEACE',
    symbol: '✌️',
    prompt: 'Sekarang angkat dua jari ✌️ ya sayangggg buat buka kejutan pertama',
    title: 'buattt sayangggg adeeee',
    message: 'Tatapan aaakkkk di foto ini bikin kangennya adeeee langsung naik. Makasih sudah hadir dan jadi tempat paling nyaman buat adeeee pulang.',
    mode: 'photo',
    photo: 'foto1.jpeg',
    counterText: 'Foto 1 dari 4 • ✌️',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh! Arahkan satu jari telunjuk ke atas ☝️ buat kejutan berikutnya.'
  },
  {
    stepNumber: 3,
    expectedGesture: 'POINT_UP',
    symbol: '☝️',
    prompt: 'Arahkan satu jari telunjuk ke atas ☝️ ya sayangggg buat lanjut',
    title: 'buattt sayangggg adeeee',
    message: 'Senyum aaakkkk di foto ini selalu bawa hawa adem buat adeeee. Senang banget rasanya bisa jalan bareng aaakkkk sampai sejauh ini.',
    mode: 'photo',
    photo: 'foto2.jpeg',
    counterText: 'Foto 2 dari 4 • ☝️',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh! Buka telapak tangan 🖐️ di depan kamera ya.'
  },
  {
    stepNumber: 4,
    expectedGesture: 'OPEN_PALM',
    symbol: '🖐️',
    prompt: 'Buka telapak tangan 🖐️ di depan kamera ya sayangggg buat kejutan berikutnya',
    title: 'buattt sayangggg adeeee',
    message: 'Adeeee takkk pernah bosan liat sisi manis aaakkkk kayak gini. Tiap momen bareng aaakkkk selalu punya cerita yang bikin adeeee senyum-senyum sendiri.',
    mode: 'photo',
    photo: 'foto3.jpeg',
    counterText: 'Foto 3 dari 4 • 🖐️',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh! Satukan jempol sama telunjuk 🤏 buat foto terakhir.'
  },
  {
    stepNumber: 5,
    expectedGesture: 'PINCH',
    symbol: '🤏',
    prompt: 'Satukan jempol sama telunjuk 🤏 ya sayangggg buat buka kejutan terakhir',
    title: 'buattt sayangggg adeeee',
    message: 'Dua puluh tahun buat my sweetie! Semoga makin banyak hal manis, tawa, dan kebahagiaan yang nyamperin aaakkkk ke depannya.',
    mode: 'photo',
    photo: 'foto4.jpeg',
    counterText: 'Foto 4 dari 4 • 🤏',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh! Acungkan jempol 👍 buat buka kejutan penutup.'
  },
  {
    stepNumber: 6,
    expectedGesture: 'THUMB',
    symbol: '👍',
    prompt: 'Terakhir acungkan jempol 👍 ya sayangggg buat kejutan HBD sayangggg',
    title: 'HBD Sayangggg!',
    message: 'Selamat ulang tahun ya sayangggg, adeeee sayang banget sama aaakkkk! Semoga hari-hari aaakkkk ke depan makin penuh cinta dan senyuman.',
    mode: 'rain-hbd',
    counterText: '🎂 20 • 👍',
    nextPrompt: 'Okeyyyy aaakkkk, kita nextt yahhh kalau mau ulang dari awal.'
  }
];

let currentStepIndex = 0;
let isCardVisible = false;
let holdFrames = 0;
let rainInterval = null;
let hasTriedAutoplay = false;

function getFormattedTime() {
  return new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

setInterval(() => {
  liveClock.textContent = getFormattedTime();
}, 1000);
liveClock.textContent = getFormattedTime();

function syncMusicVolume() {
  if (!bgMusic) return;
  const isPlayingVideo = isCardVisible && STEPS[currentStepIndex]?.mode === 'video';
  bgMusic.volume = isPlayingVideo ? 0.2 : 1.0;
}

function playBgMusic(resetTime = false) {
  if (!bgMusic) return;
  if (resetTime) {
    bgMusic.currentTime = 0;
  }
  bgMusic.muted = false;
  syncMusicVolume();
  const req = bgMusic.play();
  if (req && typeof req.then === 'function') {
    req.then(() => {
      musicToggleBtn.textContent = '♪ Lagu: On';
    }).catch(() => {
      musicToggleBtn.textContent = '♪ Putar Lagu';
    });
  }
}

function tryStartMusicOnLoad() {
  if (!bgMusic) return;
  playBgMusic(false);
}

window.addEventListener('DOMContentLoaded', () => {
  if (!hasTriedAutoplay) {
    hasTriedAutoplay = true;
    tryStartMusicOnLoad();
  }
});

window.addEventListener('load', () => {
  if (bgMusic && bgMusic.paused) {
    tryStartMusicOnLoad();
  }
});

['pointerdown', 'click', 'touchstart', 'keydown'].forEach((evtName) => {
  document.addEventListener(evtName, () => {
    if (bgMusic && bgMusic.paused) {
      playBgMusic(false);
    }
  }, { passive: true });
});

musicToggleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!bgMusic) return;
  if (bgMusic.paused) {
    playBgMusic(false);
  } else {
    bgMusic.pause();
    musicToggleBtn.textContent = '♪ Lagu: Off';
  }
});

function createRainDrop() {
  const drop = document.createElement('span');
  drop.className = 'rain-word';
  drop.textContent = 'HBD sayangggg 🎈🎂';
  drop.style.left = `${Math.random() * 80}vw`;
  drop.style.fontSize = `${1.25 + Math.random() * 0.65}rem`;
  drop.style.animationDuration = `${2.6 + Math.random() * 1.8}s`;
  hbdRainLayer.appendChild(drop);
  setTimeout(() => drop.remove(), 4600);
}

function startHbdRain() {
  stopHbdRain();
  for (let i = 0; i < 10; i++) {
    setTimeout(createRainDrop, i * 160);
  }
  rainInterval = setInterval(createRainDrop, 320);
}

function stopHbdRain() {
  if (rainInterval) {
    clearInterval(rainInterval);
    rainInterval = null;
  }
  hbdRainLayer.innerHTML = '';
}

function updateInstructionUI() {
  const step = STEPS[currentStepIndex];
  stepBadge.textContent = `Kejutan ${step.stepNumber} dari ${STEPS.length}`;
  instructionText.textContent = step.prompt;
}

function stopVideoMedia() {
  displayVideo.pause();
  displayVideo.currentTime = 0;
  displayVideo.classList.add('hidden');
  displayPhoto.classList.remove('hidden');
  syncMusicVolume();
}

function captureWebcamWithTime() {
  const snapCanvas = document.createElement('canvas');
  snapCanvas.width = videoElement.videoWidth || 640;
  snapCanvas.height = videoElement.videoHeight || 480;
  const ctx = snapCanvas.getContext('2d');

  ctx.translate(snapCanvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(videoElement, 0, 0, snapCanvas.width, snapCanvas.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const timeNow = getFormattedTime();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fillRect(16, snapCanvas.height - 46, 265, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(timeNow, 24, snapCanvas.height - 26);

  return snapCanvas.toDataURL('image/png');
}

function showStepResult() {
  if (isCardVisible) return;
  isCardVisible = true;
  stopVideoMedia();

  const step = STEPS[currentStepIndex];
  photoTimestamp.textContent = getFormattedTime();
  cardTitle.textContent = step.title;
  cardMessage.textContent = step.message;
  nextHint.textContent = step.nextPrompt;

  if (step.counterText) {
    photoCounter.classList.remove('hidden');
    photoCounter.textContent = step.counterText;
  } else {
    photoCounter.classList.add('hidden');
  }

  downloadBtn.classList.add('hidden');
  continueBtn.classList.add('hidden');
  restartBtn.classList.add('hidden');

  if (step.mode === 'video') {
    singleMediaWrap.classList.remove('hidden');
    displayPhoto.classList.add('hidden');
    displayVideo.classList.remove('hidden');
    displayVideo.src = step.video;
    playBgMusic(false);
    displayVideo.play().catch(() => {});
    continueBtn.classList.remove('hidden');
  } else if (step.mode === 'photo') {
    singleMediaWrap.classList.remove('hidden');
    displayPhoto.src = step.photo;
    playBgMusic(false);
    continueBtn.classList.remove('hidden');
  } else if (step.mode === 'rain-hbd') {
    singleMediaWrap.classList.remove('hidden');
    const capturedPhoto = captureWebcamWithTime();
    displayPhoto.src = capturedPhoto;
    startHbdRain();
    playBgMusic(false);
    downloadBtn.classList.remove('hidden');
    restartBtn.classList.remove('hidden');

    downloadBtn.onclick = () => {
      const link = document.createElement('a');
      link.download = `HBD-Sayangggg-${Date.now()}.png`;
      link.href = capturedPhoto;
      link.click();
    };
  }

  surpriseCard.classList.remove('hidden');
}

continueBtn.addEventListener('click', () => {
  stopVideoMedia();
  stopHbdRain();
  isCardVisible = false;
  holdFrames = 0;
  surpriseCard.classList.add('hidden');

  if (currentStepIndex < STEPS.length - 1) {
    currentStepIndex++;
  }
  updateInstructionUI();
  syncMusicVolume();
});

restartBtn.addEventListener('click', () => {
  stopVideoMedia();
  stopHbdRain();
  if (bgMusic) {
    bgMusic.pause();
    bgMusic.currentTime = 0;
    musicToggleBtn.textContent = '♪ Putar Lagu';
  }
  isCardVisible = false;
  holdFrames = 0;
  currentStepIndex = 0;
  surpriseCard.classList.add('hidden');
  updateInstructionUI();
});

function getDistance(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function detectGesture(multiLandmarks) {
  if (multiLandmarks.length === 2) {
    const h1 = multiLandmarks[0];
    const h2 = multiLandmarks[1];
    if (getDistance(h1[8], h2[8]) < 0.2 && getDistance(h1[4], h2[4]) < 0.2) {
      return 'HEART';
    }
  }

  const lm = multiLandmarks[0];
  const thumbUp = lm[4].y < lm[3].y - 0.015;
  const indexUp = lm[8].y < lm[6].y - 0.02;
  const middleUp = lm[12].y < lm[10].y - 0.02;
  const ringUp = lm[16].y < lm[14].y - 0.02;
  const pinkyUp = lm[20].y < lm[18].y - 0.02;

  const pinchDist = getDistance(lm[4], lm[8]);

  if (pinchDist < 0.085 && (!middleUp || !ringUp || !pinkyUp)) {
    return 'PINCH';
  }

  if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    return 'THUMB';
  }

  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'PEACE';
  }

  if (indexUp && lm[8].y < lm[12].y - 0.03 && !middleUp && !ringUp) {
    return 'POINT_UP';
  }

  if (indexUp && middleUp && ringUp && pinkyUp) {
    return 'OPEN_PALM';
  }

  if (pinchDist < 0.095 && middleUp && ringUp) {
    return 'HEART';
  }

  return '';
}

function onResults(results) {
  canvasElement.width = videoElement.videoWidth;
  canvasElement.height = videoElement.videoHeight;

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    if (bgMusic && bgMusic.paused) {
      playBgMusic(false);
    }

    for (const landmarks of results.multiHandLandmarks) {
      drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#ff8fa3', lineWidth: 2.5 });
      drawLandmarks(canvasCtx, landmarks, { color: '#c9184a', lineWidth: 1, radius: 3.5 });
    }

    if (!isCardVisible) {
      const currentStep = STEPS[currentStepIndex];
      const detected = detectGesture(results.multiHandLandmarks);

      if (detected === currentStep.expectedGesture) {
        holdFrames++;
        instructionText.textContent = `Tahan bentar gaya ${currentStep.symbol} nya ya sayangggg...`;
        if (holdFrames > 6) {
          showStepResult();
        }
      } else {
        holdFrames = 0;
        if (detected) {
          instructionText.textContent = `Bukan gaya itu sayangggg — ${currentStep.prompt}`;
        } else {
          instructionText.textContent = currentStep.prompt;
        }
      }
    }
  } else if (!isCardVisible) {
    holdFrames = 0;
    updateInstructionUI();
  }

  canvasCtx.restore();
}

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 2,
  modelComplexity: 1,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6
});

hands.onResults(onResults);

const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({ image: videoElement });
  },
  width: 640,
  height: 480
});

updateInstructionUI();

camera.start().catch(() => {
  instructionText.textContent = 'Kameranya belum kebuka sayangggg, cek izin kameranya ya.';
});