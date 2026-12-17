// ================= 1. PLAYLIST 5 LAGU FAVORIT (LOCKED) =================
const playlist = [
  { file: 'die for you.mp3', title: 'Die For You' },
  { file: 'limbo.mp3', title: 'Limbo' },
  { file: 'only.mp3', title: 'Only' },
  { file: 'open arms.mp3', title: 'Open Arms' },
  { file: "we can't be friend.mp3", title: "We Can't Be Friends" }
];
let currentTrackIdx = 0;
let musicPausedByVideo = false;
let musicStarted = false;

const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');
const musicText = document.getElementById('musicText');

function playTrack(idx) {
  currentTrackIdx = idx % playlist.length;
  const track = playlist[currentTrackIdx];
  bgMusic.src = track.file;
  musicText.textContent = track.title;
  const cardTitle = document.getElementById('nowPlayingCardTitle');
  if (cardTitle) cardTitle.textContent = 'Now Playing: ' + track.title;

  if (!musicPausedByVideo) {
    bgMusic.play().then(() => {
      musicBtn.classList.add('playing');
    }).catch(() => {});
  }
}

bgMusic.addEventListener('ended', () => {
  playTrack(currentTrackIdx + 1);
});

function startPlaylistOnce() {
  musicBtn.classList.remove('hidden-music');
  if (!musicStarted) {
    musicStarted = true;
    playTrack(0);
  }
}

function pauseMusicForVideo() {
  musicPausedByVideo = true;
  bgMusic.pause();
  musicBtn.classList.remove('playing');
  musicText.textContent = 'Paused (Video)';
}

function resumeMusicAfterVideo() {
  musicPausedByVideo = false;
  musicText.textContent = playlist[currentTrackIdx].title;
  bgMusic.play().then(() => {
    musicBtn.classList.add('playing');
  }).catch(() => {});
}

// ================= 2. DETEKSI EMOSI & STEP NAVIGATION =================
let selectedMoodKey = 'ceria';
let selectedMoodLabel = 'Ceria';

const moodMessages = {
  bahagia_banget: `Hai Sayang, Mi Amor...\n\nAku ikut senyum banget baca kalau hari ini kamu lagi BAHAGIA BANGETT! Rasanya ikut adem lihat kamu seceria itu.\n\nSimpan energi baiknya ya sayang. Kamu pantas banget dapat semua hal manis yang bikin kamu ketawa hari ini. Semoga bahagia kamu nggak pernah habis ya, Mi Amor.`,
  bahagia: `Hai Sayang, Mi Amor...\n\nAlhamdulillah hari ini kamu lagi bahagia! Makasih udah jadi pribadi yang selalu bawa aura positif di sekitar aku.\n\nJangan lupa nikmatin momen bahagianya hari ini ya, dan kalau mau bagi ceritanya ke aku, aku siap dengerin sambil ikut senyum-senyum sendiri.`,
  ceria: `Hai Sayang, Mi Amor...\n\nAsik, mode ceria aktif! Aku paling suka kalau kamu lagi ceria kayak gini, karena senyum dan tawa kamu itu emang paling menular.\n\nTetap jadi Mi Amor yang ceria ya, tapi ingat juga buat istirahat kalau udah mulai capek. I love you always!`,
  biasa: `Hai Sayang, Mi Amor...\n\nNggak apa-apa kalau hari ini rasanya biasa aja. Nggak semua hari harus luar biasa kok—kadang hari yang tenang dan santai juga penting buat istirahat.\n\nBiar hari biasa ini jadi sedikit lebih manis, ingat ya ada aku yang selalu sayang banget sama kamu.`,
  sedih: `Hai Sayang, Mi Amor...\n\nPeluk jauh dulu ya... Aku tahu hari ini mungkin lagi berat dan bikin kamu sedih. Nggak apa-apa kalau mau nangis atau diam sebentar.\n\nKamu nggak harus pura-pura kuat terus. Kapan pun kamu siap cerita, bahu dan telinga aku selalu terbuka buat kamu. Kamu nggak sendirian.`,
  sedih_banget: `Hai Sayang, Mi Amor...\n\nSini peluk paling erat dari aku... Kalau hari ini terasa berat banget sampai bikin kamu sedih banget, kamu boleh banget istirahat dari semuanya sebentar.\n\nAku bangga banget sama kamu yang tetap bertahan sampai detik ini. Apa pun masalahnya, kita hadapi pelan-pelan bareng ya. Aku selalu di sini buat kamu.`
};

function selectMood(key, label, btnEl) {
  selectedMoodKey = key;
  selectedMoodLabel = label;
  if (btnEl) {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('mood-selected'));
    btnEl.classList.add('mood-selected');
  }
  const badge = document.getElementById('moodBadgeLabel');
  if (badge) badge.textContent = 'Mood: ' + label;
  startPlaylistOnce();
  spawnCustomHati(8);
  setTimeout(() => goToStep(1), 420);
}

function goToStep(stepNum) {
  document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
  document.getElementById('step' + stepNum).classList.add('active');

  if (stepNum === 2) initJigsawPuzzle();
  if (stepNum === 3) startCinemaVideoStep();
  if (stepNum === 5) typeWindowsLetter();
  if (stepNum === 6) initDiaryBook();
  if (stepNum === 7) setTimeout(initFreeDrawCanvas, 60);
  if (stepNum === 8) initIpaQuiz();
}

function openEnvelope() {
  const env = document.getElementById('envelope');
  if (env.classList.contains('open')) return;
  env.classList.add('open');
  startPlaylistOnce();
  spawnCustomHati(12);
  setTimeout(() => {
    document.getElementById('bungaPopup').classList.add('show');
    document.getElementById('btnStep1').style.display = 'flex';
  }, 650);
}
function closeBungaPopup() {
  document.getElementById('bungaPopup').classList.remove('show');
}

// ================= 3. PUZZLE SOLID TEMPLATE + HEART PULSE =================
const boardCanvas = document.getElementById('jigsawBoardCanvas');
const boardCtx = boardCanvas.getContext('2d');
const piecesTray = document.getElementById('piecesTray');
const dragGhost = document.getElementById('dragGhostCanvas');
const puzzleFeedback = document.getElementById('puzzleFeedback');
const btnStep2Next = document.getElementById('btnStep2Next');
const puzzleLoseActions = document.getElementById('puzzleLoseActions');
const completedPhotoLayer = document.getElementById('completedPhotoLayer');
const puzzleInlineToast = document.getElementById('puzzleInlineToast');
const puzzleHeartPulse = document.getElementById('puzzleHeartPulse');

const youImg = new Image();
youImg.src = 'you.jpg';

const COLS = 3, ROWS = 3, TOTAL_PIECES = 9;
let placedMap = {}, selectedPieceIdx = null, draggingPieceIdx = null;
let boardW = 296, boardH = 296, tabsH = [], tabsV = [];
let livesLeft = 3, puzzleSolved = false, puzzleFailed = false;

function renderLives() {
  const container = document.getElementById('livesHearts');
  container.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.classList.add('life-heart-icon');
    if (i >= livesLeft) svg.classList.add('lost');
    svg.innerHTML = '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>';
    container.appendChild(svg);
  }
}

function generateJigsawTabs() {
  tabsH = Array.from({ length: ROWS + 1 }, (_, r) =>
    Array.from({ length: COLS }, () => (r === 0 || r === ROWS ? 0 : (Math.random() > 0.5 ? 1 : -1)))
  );
  tabsV = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS + 1 }, (_, c) => (c === 0 || c === COLS ? 0 : (Math.random() > 0.5 ? 1 : -1)))
  );
}

function traceJigsawPath(ctx, x, y, w, h, topTab, rightTab, bottomTab, leftTab) {
  const tabSize = Math.min(w, h) * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  if (topTab === 0) ctx.lineTo(x + w, y);
  else {
    const d = -topTab;
    ctx.lineTo(x + w * 0.35, y);
    ctx.bezierCurveTo(x + w * 0.35, y + d * tabSize, x + w * 0.65, y + d * tabSize, x + w * 0.65, y);
    ctx.lineTo(x + w, y);
  }
  if (rightTab === 0) ctx.lineTo(x + w, y + h);
  else {
    const d = rightTab;
    ctx.lineTo(x + w, y + h * 0.35);
    ctx.bezierCurveTo(x + w + d * tabSize, y + h * 0.35, x + w + d * tabSize, y + h * 0.65, x + w, y + h * 0.65);
    ctx.lineTo(x + w, y + h);
  }
  if (bottomTab === 0) ctx.lineTo(x, y + h);
  else {
    const d = bottomTab;
    ctx.lineTo(x + w * 0.65, y + h);
    ctx.bezierCurveTo(x + w * 0.65, y + h + d * tabSize, x + w * 0.35, y + h + d * tabSize, x + w * 0.35, y + h);
    ctx.lineTo(x, y + h);
  }
  if (leftTab === 0) ctx.lineTo(x, y);
  else {
    const d = -leftTab;
    ctx.lineTo(x, y + h * 0.65);
    ctx.bezierCurveTo(x + d * tabSize, y + h * 0.65, x + d * tabSize, y + h * 0.35, x, y + h * 0.35);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function initJigsawPuzzle() {
  if (!youImg.complete || youImg.naturalWidth === 0) {
    youImg.onload = initJigsawPuzzle;
    return;
  }
  const maxBoardWidth = 296;
  const aspect = youImg.naturalHeight / youImg.naturalWidth;
  boardW = maxBoardWidth;
  boardH = Math.round(maxBoardWidth * aspect);
  if (boardH > 330) { boardH = 330; boardW = Math.round(boardH / aspect); }

  const dpr = window.devicePixelRatio || 1;
  boardCanvas.width = boardW * dpr; boardCanvas.height = boardH * dpr;
  boardCanvas.style.width = boardW + 'px'; boardCanvas.style.height = boardH + 'px';
  boardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  placedMap = {}; selectedPieceIdx = null; puzzleSolved = false; puzzleFailed = false; livesLeft = 3;
  completedPhotoLayer.classList.remove('show');
  btnStep2Next.style.display = 'none';
  puzzleLoseActions.style.display = 'none';
  puzzleFeedback.textContent = 'Ayo susun pelan-pelan, ikutin bayangan fotonya ya!';
  renderLives();
  generateJigsawTabs();
  renderJigsawBoard();
  renderTrayPieces();
}

function renderJigsawBoard() {
  boardCtx.clearRect(0, 0, boardW, boardH);
  boardCtx.save();
  boardCtx.globalAlpha = 0.24;
  boardCtx.drawImage(youImg, 0, 0, boardW, boardH);
  boardCtx.restore();

  const pw = boardW / COLS, ph = boardH / ROWS;
  for (let idx = 0; idx < TOTAL_PIECES; idx++) {
    const r = Math.floor(idx / COLS), c = idx % COLS;
    const x = c * pw, y = r * ph;
    const isPlaced = !!placedMap[idx];

    boardCtx.save();
    traceJigsawPath(boardCtx, x, y, pw, ph, tabsH[r][c], tabsV[r][c + 1], tabsH[r + 1][c], tabsV[r][c]);
    if (!isPlaced) {
      boardCtx.lineWidth = 1.4;
      boardCtx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      boardCtx.stroke();
    } else {
      boardCtx.clip();
      boardCtx.drawImage(youImg, 0, 0, boardW, boardH);
      boardCtx.restore();

      boardCtx.save();
      traceJigsawPath(boardCtx, x, y, pw, ph, tabsH[r][c], tabsV[r][c + 1], tabsH[r + 1][c], tabsV[r][c]);
      boardCtx.lineWidth = 1;
      boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      boardCtx.stroke();
    }
    boardCtx.restore();
  }
}

function drawSinglePieceToCanvas(targetCanvas, idx, scale = 0.72) {
  const pw = boardW / COLS, ph = boardH / ROWS, pad = Math.min(pw, ph) * 0.24;
  const r = Math.floor(idx / COLS), c = idx % COLS;
  const dpr = window.devicePixelRatio || 1;
  const boxW = (pw + pad * 2) * scale, boxH = (ph + pad * 2) * scale;
  targetCanvas.width = boxW * dpr; targetCanvas.height = boxH * dpr;
  targetCanvas.style.width = boxW + 'px'; targetCanvas.style.height = boxH + 'px';

  const ctx = targetCanvas.getContext('2d');
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  ctx.clearRect(0, 0, pw + pad * 2, ph + pad * 2);

  ctx.save();
  traceJigsawPath(ctx, pad, pad, pw, ph, tabsH[r][c], tabsV[r][c + 1], tabsH[r + 1][c], tabsV[r][c]);
  ctx.clip();
  ctx.drawImage(youImg, pad - c * pw, pad - r * ph, boardW, boardH);
  ctx.restore();

  ctx.save();
  traceJigsawPath(ctx, pad, pad, pw, ph, tabsH[r][c], tabsV[r][c + 1], tabsH[r + 1][c], tabsV[r][c]);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#7dd3fc';
  ctx.stroke();
  ctx.restore();
}

function renderTrayPieces() {
  piecesTray.innerHTML = '';
  const remaining = [];
  for (let i = 0; i < TOTAL_PIECES; i++) if (!placedMap[i]) remaining.push(i);
  if (remaining.length === 0 && !puzzleSolved) {
    puzzleSolved = true;
    onPuzzleCompleted();
    return;
  }
  [...remaining].sort(() => Math.random() - 0.5).forEach(idx => {
    const pieceCanvas = document.createElement('canvas');
    pieceCanvas.className = 'tray-piece-canvas';
    drawSinglePieceToCanvas(pieceCanvas, idx, 0.72);
    pieceCanvas.addEventListener('click', () => {
      if (puzzleFailed) return;
      document.querySelectorAll('.tray-piece-canvas').forEach(el => el.classList.remove('selected'));
      selectedPieceIdx = idx;
      pieceCanvas.classList.add('selected');
      puzzleFeedback.textContent = 'Sekarang tap posisi yang sesuai di papan atas!';
    });
    pieceCanvas.addEventListener('pointerdown', (e) => {
      if (puzzleFailed) return;
      e.preventDefault();
      draggingPieceIdx = idx; selectedPieceIdx = idx;
      drawSinglePieceToCanvas(dragGhost, idx, 0.95);
      dragGhost.style.display = 'block';
      dragGhost.style.left = e.clientX + 'px'; dragGhost.style.top = e.clientY + 'px';
    });
    piecesTray.appendChild(pieceCanvas);
  });
}

window.addEventListener('pointermove', (e) => {
  if (draggingPieceIdx === null) return;
  dragGhost.style.left = e.clientX + 'px'; dragGhost.style.top = e.clientY + 'px';
});
window.addEventListener('pointerup', (e) => {
  if (draggingPieceIdx === null) return;
  dragGhost.style.display = 'none';
  const rect = boardCanvas.getBoundingClientRect();
  const relX = e.clientX - rect.left, relY = e.clientY - rect.top;
  if (relX >= 0 && relX <= rect.width && relY >= 0 && relY <= rect.height) {
    const slot = Math.floor((relY / rect.height) * ROWS) * COLS + Math.floor((relX / rect.width) * COLS);
    tryPlacePiece(draggingPieceIdx, slot);
  }
  draggingPieceIdx = null;
});
boardCanvas.addEventListener('click', (e) => {
  if (selectedPieceIdx === null || puzzleSolved || puzzleFailed) return;
  const rect = boardCanvas.getBoundingClientRect();
  const slot = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS) * COLS + Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
  tryPlacePiece(selectedPieceIdx, slot);
});

function showPuzzleSuccessEffects() {
  puzzleInlineToast.classList.add('show');
  puzzleHeartPulse.classList.remove('burst');
  void puzzleHeartPulse.offsetWidth;
  puzzleHeartPulse.classList.add('burst');
  clearTimeout(window._puzzleToastTimer);
  window._puzzleToastTimer = setTimeout(() => {
    puzzleInlineToast.classList.remove('show');
  }, 1300);
}

function tryPlacePiece(pieceIdx, targetSlot) {
  if (placedMap[targetSlot] || puzzleFailed) return;
  if (pieceIdx === targetSlot) {
    placedMap[pieceIdx] = true;
    selectedPieceIdx = null;
    showPuzzleSuccessEffects();
    renderJigsawBoard();
    renderTrayPieces();
    spawnCustomHati(4);
  } else {
    livesLeft--;
    renderLives();
    if (livesLeft <= 0) {
      puzzleFailed = true;
      puzzleFeedback.style.color = '#fda4af';
      puzzleFeedback.textContent = 'Kesempatan 3 hati habis! Kamu bisa coba lagi atau skip puzzle ini.';
      puzzleLoseActions.style.display = 'grid';
    } else {
      puzzleFeedback.style.color = '#fda4af';
      puzzleFeedback.textContent = `Belum pas posisinya sayang! Sisa ${livesLeft} kesempatan lagi.`;
    }
  }
}

function skipPuzzleToVideo() { goToStep(3); }

function onPuzzleCompleted() {
  piecesTray.innerHTML = '<span style="font-size:13px; color:#38bdf8; font-weight:700;">Sempurna! Semua bagian terpasang!</span>';
  completedPhotoLayer.classList.add('show');
  triggerCustomHeartRain();
  const msg = 'Nah kan, kelihatan banget bidadarinya';
  const textEl = document.getElementById('bidadariText');
  textEl.textContent = '';
  let i = 0;
  function typeB() {
    if (i < msg.length) { textEl.textContent += msg.charAt(i++); setTimeout(typeB, 55); }
    else setTimeout(() => { btnStep2Next.style.display = 'flex'; }, 500);
  }
  setTimeout(typeB, 450);
}

// ================= 4. BOX KADO 3D + VIDEO EDIT.MP4 (TERKUNCI) =================
const specialVideo = document.getElementById('specialVideo');
const cinemaOpening = document.getElementById('cinemaOpening');
const btnStep3Next = document.getElementById('btnStep3Next');
const videoLockStatus = document.getElementById('videoLockStatus');
const videoProgressFill = document.getElementById('videoProgressFill');

function startCinemaVideoStep() {
  pauseMusicForVideo();
  document.getElementById('giftStage').style.display = 'flex';
  document.getElementById('giftBox3d').classList.remove('opening');
  document.getElementById('videoCinemaBox').style.display = 'none';
  document.getElementById('videoLockStatus').style.display = 'none';
  document.getElementById('videoStepSubtitle').textContent = 'Ada kado kecil buat kamu. Ketuk kotaknya buat membuka isinya...';
  btnStep3Next.style.display = 'none';
  videoProgressFill.style.width = '0%';
  specialVideo.currentTime = 0;
}

function openGiftBox() {
  const box = document.getElementById('giftBox3d');
  if (box.classList.contains('opening')) return;
  box.classList.add('opening');

  setTimeout(() => {
    document.getElementById('giftStage').style.display = 'none';
    document.getElementById('videoCinemaBox').style.display = 'block';
    document.getElementById('videoLockStatus').style.display = 'block';
    document.getElementById('videoStepSubtitle').textContent = 'Tonton sampai akhir ya sayang, nggak bisa di-skip atau pause...';
    cinemaOpening.classList.remove('fade-out');
    specialVideo.muted = false;
    setTimeout(() => {
      cinemaOpening.classList.add('fade-out');
      specialVideo.play().catch(() => {});
    }, 350);
  }, 850);
}

specialVideo.addEventListener('timeupdate', () => {
  if (specialVideo.duration > 0) {
    videoProgressFill.style.width = ((specialVideo.currentTime / specialVideo.duration) * 100) + '%';
  }
});

specialVideo.addEventListener('ended', () => {
  videoLockStatus.textContent = 'Terima kasih udah nonton sampai akhir!';
  btnStep3Next.style.display = 'flex';
});

function finishVideoStep() {
  resumeMusicAfterVideo();
  goToStep(4);
}

// ================= 5. RUNAWAY BUTTON =================
const noBtn = document.getElementById('noBtn');
const runawayArea = document.getElementById('runawayArea');
const teaseText = document.getElementById('teaseText');
const teases = ['Eits, nggak kena!', 'Tombol Nggak lagi mogok sayang', 'Pencet Iya aja Mi Amor!'];
let teaseCount = 0;
function moveNoButton() {
  const area = runawayArea.getBoundingClientRect(), btn = noBtn.getBoundingClientRect();
  noBtn.style.position = 'absolute';
  noBtn.style.left = Math.max(8, Math.floor(Math.random() * (area.width - btn.width - 16))) + 'px';
  noBtn.style.top = Math.max(8, Math.floor(Math.random() * (area.height - btn.height - 16))) + 'px';
  teaseText.textContent = teases[teaseCount++ % teases.length];
}
noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); moveNoButton(); });
noBtn.addEventListener('click', moveNoButton);

function acceptLove() {
  document.getElementById('hatiPopup').classList.add('show');
  triggerCustomHeartRain();
  setTimeout(() => {
    document.getElementById('hatiPopup').classList.remove('show');
    goToStep(5);
  }, 1800);
}

// ================= 6. WINDOWS CLASSIC TEXT =================
function typeWindowsLetter() {
  const container = document.getElementById('letterText');
  const cameraBox = document.getElementById('cameraRollBox');
  const nextBtn = document.getElementById('btnStep5Next');
  const msgText = moodMessages[selectedMoodKey] || moodMessages.ceria;

  container.innerHTML = '';
  cameraBox.classList.remove('emerge');
  nextBtn.style.display = 'none';
  let i = 0;
  const cursor = document.createElement('span');
  cursor.className = 'cursor';

  function typing() {
    if (i < msgText.length) {
      container.textContent = msgText.slice(0, i + 1);
      container.appendChild(cursor);
      container.scrollTop = container.scrollHeight;
      i++;
      setTimeout(typing, 24);
    } else {
      setTimeout(() => {
        cameraBox.classList.add('emerge');
        spawnCustomHati(12);
        setTimeout(() => { nextBtn.style.display = 'flex'; }, 900);
      }, 350);
    }
  }
  typing();
}

// ================= 7. DIARY =================
function initDiaryBook() {
  document.getElementById('diaryDate').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('diaryIntroText').textContent = 'Tulis cerita hari ini dan apa aja plan tujuan hidup yang mau kamu capai, Mi Amor...';
}
function validateDiary() {
  const m = document.getElementById('moodInput').value.trim();
  const p = document.getElementById('planInput').value.trim();
  if (!m || !p) {
    document.getElementById('diaryValidationMsg').textContent = 'Isi dulu kedua bagian di buku ya sayang!';
    document.getElementById('diaryBookWrap').classList.add('shake-book');
    setTimeout(() => document.getElementById('diaryBookWrap').classList.remove('shake-book'), 400);
    return false;
  }
  return true;
}
function finishDiaryAndGoDraw() { if (validateDiary()) { downloadDiaryImage(); goToStep(7); } }
function downloadDiaryImage() {
  if (!validateDiary()) return;
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071122'; ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(60, 70, 780, 1060);
  ctx.fillStyle = '#0284c7'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('Buku Daily Mi Amor', 100, 140);
  ctx.fillStyle = '#0f172a'; ctx.font = '22px sans-serif';
  ctx.fillText('Cerita: ' + document.getElementById('moodInput').value.trim(), 100, 220);
  ctx.fillText('Plan: ' + document.getElementById('planInput').value.trim(), 100, 420);
  const a = document.createElement('a'); a.download = 'Buku-Daily-Mi-Amor.png'; a.href = c.toDataURL(); a.click();
}

// ================= 8. STUDIO KANVAS =================
const drawCanvas = document.getElementById('freeDrawCanvas');
const drawCtx = drawCanvas.getContext('2d');
let isDrawing = false, currentColor = '#38bdf8', isEraser = false;
let currentCanvasType = 'malam', drawHistory = [], canvasInitialized = false;

const quickColors = ['#38bdf8', '#f43f5e', '#fbbf24', '#34d399', '#a78bfa', '#fb923c', '#ffffff', '#0f172a', '#ec4899', '#22d3ee', '#facc15', '#94a3b8'];
const brushEngines = [
  { id: 'round', label: 'Kuas Halus' },
  { id: 'neon', label: 'Neon Glow' },
  { id: 'spray', label: 'Spray Airbrush' },
  { id: 'crayon', label: 'Crayon Pastel' },
  { id: 'calligraphy', label: 'Kaligrafi' },
  { id: 'star', label: 'Bintang' },
  { id: 'heart', label: 'Love Brush' },
  { id: 'pixel', label: 'Pixel Art' },
  { id: 'dotted', label: 'Titik Putus' },
  { id: 'rainbow', label: 'Pelangi' }
];
const brushPresets = [];
brushEngines.forEach(eng => {
  for (let n = 1; n <= 11; n++) {
    brushPresets.push({
      id: `${eng.id}_${n}`,
      engine: eng.id,
      name: `${eng.label} #${n}`,
      size: Math.min(40, n * 3 + 1),
      alpha: eng.id === 'crayon' ? 0.55 : (eng.id === 'spray' ? 0.45 : 1)
    });
  }
});
let activeBrush = brushPresets[0];
let rainbowHue = 0;

function initFreeDrawCanvas() {
  const box = document.getElementById('drawCanvasBox');
  const rect = box.getBoundingClientRect();
  if (rect.width === 0 || canvasInitialized) return;
  drawCanvas.width = rect.width;
  drawCanvas.height = rect.height;
  renderCanvasBackground(currentCanvasType);
  saveDrawState();
  buildQuickSwatches();
  buildBrushLibrary();
  canvasInitialized = true;
}

function buildQuickSwatches() {
  const wrap = document.getElementById('quickSwatches');
  wrap.innerHTML = '';
  quickColors.forEach((col, i) => {
    const dot = document.createElement('button');
    dot.className = 'swatch-dot' + (i === 0 ? ' active' : '');
    dot.style.background = col;
    dot.onclick = () => {
      document.querySelectorAll('.swatch-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      setCustomColorHex(col);
    };
    wrap.appendChild(dot);
  });
}

function buildBrushLibrary() {
  const lib = document.getElementById('brushLibraryScroll');
  lib.innerHTML = '';
  brushPresets.forEach((bp, i) => {
    const chip = document.createElement('button');
    chip.className = 'brush-chip' + (i === 0 ? ' active' : '');
    chip.textContent = bp.name;
    chip.onclick = () => {
      isEraser = false;
      document.getElementById('btnEraser').classList.remove('active');
      document.querySelectorAll('.brush-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeBrush = bp;
      document.getElementById('activeBrushName').textContent = bp.name;
      document.getElementById('brushSize').value = bp.size;
      document.getElementById('brushSizeVal').textContent = bp.size;
    };
    lib.appendChild(chip);
  });
}

function setCustomColorHex(hex) {
  currentColor = hex;
  isEraser = false;
  document.getElementById('btnEraser').classList.remove('active');
  document.getElementById('currentColorDot').style.background = hex;
  document.getElementById('paletteColorCode').textContent = hex.toUpperCase();
}
function toggleCustomPalette() { document.getElementById('customPalettePanel').classList.toggle('open'); }
function updatePaletteFromSliders() {
  const h = document.getElementById('hueSlider').value;
  const s = document.getElementById('satSlider').value;
  const l = document.getElementById('lightSlider').value;
  const hslStr = `hsl(${h}, ${s}%, ${l}%)`;
  currentColor = hslStr;
  document.getElementById('currentColorDot').style.background = hslStr;
  document.getElementById('paletteColorCode').textContent = `HSL(${h},${s}%,${l}%)`;
}
['hueSlider', 'satSlider', 'lightSlider'].forEach(id => {
  document.getElementById(id).addEventListener('input', updatePaletteFromSliders);
});
document.getElementById('brushSize').addEventListener('input', (e) => {
  document.getElementById('brushSizeVal').textContent = e.target.value;
});
function toggleEraser() {
  isEraser = !isEraser;
  document.getElementById('btnEraser').classList.toggle('active', isEraser);
}
function switchCanvasType(type, btn) {
  document.querySelectorAll('.ctype-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const box = document.getElementById('drawCanvasBox');
  box.classList.add('switching');
  setTimeout(() => {
    currentCanvasType = type;
    renderCanvasBackground(type);
    saveDrawState();
    box.classList.remove('switching');
  }, 240);
}
function renderCanvasBackground(type) {
  const w = drawCanvas.width, h = drawCanvas.height;
  drawCtx.save();
  drawCtx.shadowBlur = 0; drawCtx.globalAlpha = 1;
  if (type === 'malam') {
    drawCtx.fillStyle = '#071122'; drawCtx.fillRect(0, 0, w, h);
  } else if (type === 'kertas') {
    drawCtx.fillStyle = '#faf8f2'; drawCtx.fillRect(0, 0, w, h);
    drawCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    for (let y = 24; y < h; y += 24) { drawCtx.beginPath(); drawCtx.moveTo(0, y); drawCtx.lineTo(w, y); drawCtx.stroke(); }
  } else if (type === 'balok') {
    drawCtx.fillStyle = '#1e293b'; drawCtx.fillRect(0, 0, w, h);
    drawCtx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let y = 0; y < h; y += 28) {
      drawCtx.beginPath(); drawCtx.moveTo(0, y); drawCtx.lineTo(w, y); drawCtx.stroke();
      const offset = (y / 28) % 2 === 0 ? 0 : 25;
      for (let x = offset; x < w; x += 50) { drawCtx.beginPath(); drawCtx.moveTo(x, y); drawCtx.lineTo(x, y + 28); drawCtx.stroke(); }
    }
  } else if (type === 'papan') {
    drawCtx.fillStyle = '#0f3d2e'; drawCtx.fillRect(0, 0, w, h);
    drawCtx.strokeStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i++) { drawCtx.fillRect(Math.random() * w, Math.random() * h, 18, 2); }
  } else if (type === 'dos') {
    drawCtx.fillStyle = '#b98d61'; drawCtx.fillRect(0, 0, w, h);
    drawCtx.strokeStyle = 'rgba(92, 61, 30, 0.16)';
    for (let y = 0; y < h; y += 8) { drawCtx.beginPath(); drawCtx.moveTo(0, y); drawCtx.lineTo(w, y); drawCtx.stroke(); }
  } else if (type === 'grid') {
    drawCtx.fillStyle = '#0f172a'; drawCtx.fillRect(0, 0, w, h);
    drawCtx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    for (let x = 0; x < w; x += 20) { drawCtx.beginPath(); drawCtx.moveTo(x, 0); drawCtx.lineTo(x, h); drawCtx.stroke(); }
    for (let y = 0; y < h; y += 20) { drawCtx.beginPath(); drawCtx.moveTo(0, y); drawCtx.lineTo(w, y); drawCtx.stroke(); }
  }
  drawCtx.restore();
}
function saveDrawState() {
  if (drawHistory.length > 18) drawHistory.shift();
  drawHistory.push(drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height));
}
function undoCanvas() {
  if (drawHistory.length > 1) { drawHistory.pop(); drawCtx.putImageData(drawHistory[drawHistory.length - 1], 0, 0); }
}
function clearDrawCanvas() { renderCanvasBackground(currentCanvasType); saveDrawState(); }
function saveDrawing() {
  const a = document.createElement('a'); a.download = 'karya-studio-mi-amor.png'; a.href = drawCanvas.toDataURL('image/png'); a.click();
}
function getDrawPos(e) {
  const r = drawCanvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (drawCanvas.width / r.width), y: (e.clientY - r.top) * (drawCanvas.height / r.height) };
}
drawCanvas.addEventListener('pointerdown', (e) => {
  e.preventDefault(); isDrawing = true;
  const pos = getDrawPos(e); drawCtx.beginPath(); drawCtx.moveTo(pos.x, pos.y); drawStrokePoint(pos.x, pos.y);
});
drawCanvas.addEventListener('pointermove', (e) => { if (!isDrawing) return; const pos = getDrawPos(e); drawStrokePoint(pos.x, pos.y); });
window.addEventListener('pointerup', () => { if (isDrawing) { isDrawing = false; drawCtx.closePath(); saveDrawState(); } });

function drawStrokePoint(x, y) {
  const size = parseInt(document.getElementById('brushSize').value, 10);
  drawCtx.save();
  if (isEraser) {
    drawCtx.strokeStyle = currentCanvasType === 'kertas' ? '#faf8f2' : (currentCanvasType === 'dos' ? '#b98d61' : (currentCanvasType === 'papan' ? '#0f3d2e' : '#071122'));
    drawCtx.lineWidth = size + 6; drawCtx.lineCap = 'round';
    drawCtx.lineTo(x, y); drawCtx.stroke(); drawCtx.restore(); return;
  }
  drawCtx.globalAlpha = activeBrush.alpha;
  if (activeBrush.engine === 'rainbow') {
    rainbowHue = (rainbowHue + 6) % 360;
    drawCtx.strokeStyle = `hsl(${rainbowHue}, 95%, 62%)`; drawCtx.fillStyle = drawCtx.strokeStyle;
  } else {
    drawCtx.strokeStyle = currentColor; drawCtx.fillStyle = currentColor;
  }
  if (activeBrush.engine === 'neon') {
    drawCtx.shadowColor = currentColor; drawCtx.shadowBlur = 16;
    drawCtx.lineWidth = size; drawCtx.lineCap = 'round'; drawCtx.lineTo(x, y); drawCtx.stroke();
  } else if (activeBrush.engine === 'spray') {
    for (let i = 0; i < 16; i++) {
      drawCtx.fillRect(x + (Math.random() - 0.5) * size * 2.2, y + (Math.random() - 0.5) * size * 2.2, 1.8, 1.8);
    }
  } else if (activeBrush.engine === 'star') {
    drawCtx.font = `${size + 10}px sans-serif`; drawCtx.fillText('★', x - size / 2, y + size / 2);
  } else if (activeBrush.engine === 'heart') {
    drawCtx.font = `${size + 10}px sans-serif`; drawCtx.fillText('♥', x - size / 2, y + size / 2);
  } else if (activeBrush.engine === 'pixel') {
    const px = Math.max(4, size); drawCtx.fillRect(Math.floor(x / px) * px, Math.floor(y / px) * px, px, px);
  } else if (activeBrush.engine === 'dotted') {
    drawCtx.beginPath(); drawCtx.arc(x, y, size / 2, 0, Math.PI * 2); drawCtx.fill();
  } else if (activeBrush.engine === 'calligraphy') {
    drawCtx.translate(x, y); drawCtx.rotate(-Math.PI / 4); drawCtx.fillRect(-size, -2.5, size * 2, 5);
  } else {
    drawCtx.lineWidth = size; drawCtx.lineCap = 'round'; drawCtx.lineJoin = 'round'; drawCtx.lineTo(x, y); drawCtx.stroke();
  }
  drawCtx.restore();
}

// ================= 9. KUIS IPA BUCIN =================
const ipaQuestions = [
  {
    q: 'Dalam Fisika, Newton menemukan gaya gravitasi. Kenapa setiap kali aku lihat kamu aku selalu jatuh cinta?',
    opts: [
      { text: 'A. Karena percepatan gravitasi di dekat kamu lebih dari 9,8 m/s²', correct: true },
      { text: 'B. Karena gaya gesek lantai kurang besar', correct: false },
      { text: 'C. Karena tekanan udara lagi rendah', correct: false }
    ],
    winMsg: 'Bener banget! Tarikan gravitasi senyum kamu emang nggak ada obat!'
  },
  {
    q: 'Kenapa detak jantung aku tiba-tiba meningkat drastis pas kamu nge-chat duluan?',
    opts: [
      { text: 'A. Kekurangan zat besi', correct: false },
      { text: 'B. Hormon dopamin & oksitosin langsung aktif tiap lihat nama kamu', correct: true },
      { text: 'C. Kebanyakan minum es teh', correct: false }
    ],
    winMsg: 'Pinter banget kesayangan aku!'
  },
  {
    q: 'Kalau ikatan kovalen memakai elektron bersama-sama, ikatan aku sama kamu disebut apa?',
    opts: [
      { text: 'A. Ikatan sementara', correct: false },
      { text: 'B. Campuran heterogen', correct: false },
      { text: 'C. Ikatan cinta yang stabil & nggak bisa dipisahin', correct: true }
    ],
    winMsg: '100 buat Mi Amor!'
  }
];
let currentIpaIdx = 0;
function initIpaQuiz() { currentIpaIdx = 0; renderIpaQuestion(); }
function renderIpaQuestion() {
  const item = ipaQuestions[currentIpaIdx];
  document.getElementById('ipaProgress').textContent = `Soal ${currentIpaIdx + 1} / ${ipaQuestions.length}`;
  document.getElementById('ipaQuestion').textContent = item.q;
  const fb = document.getElementById('ipaFeedback'); fb.textContent = '';
  const oc = document.getElementById('ipaOptions'); oc.innerHTML = '';
  item.opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt'; btn.textContent = opt.text;
    btn.onclick = () => {
      if (opt.correct) {
        btn.classList.add('correct'); fb.textContent = item.winMsg; spawnCustomHati(8);
        setTimeout(() => { currentIpaIdx++; if (currentIpaIdx < ipaQuestions.length) renderIpaQuestion(); else goToStep(9); }, 1200);
      } else { btn.classList.add('wrong'); fb.textContent = 'Coba pilih jawaban yang paling bucin!'; }
    };
    oc.appendChild(btn);
  });
}

// ================= 10. FULL-SCREEN UNIVERSE MODE (FOTO 1-4) =================
const secretStarMessages = [
  'Dari ribuan bintang di langit malam ini, senyum kamu tetap yang paling terang buat aku.',
  'Makasih ya Mi Amor udah selalu ada dan jadi rumah paling nyaman buat aku.',
  'Kalau kamu lagi capek, lihat langit ini ya—aku selalu doain yang terbaik buat kamu.',
  'Aku bangga banget sama semua proses yang udah kamu lewati sejauh ini.',
  'Apa pun mimpinya nanti, aku mau tetap ada di samping kamu buat lihat semuanya terwujud.',
  'I love you to the moon, past the stars, and back again.'
];

function openUniverseMode() {
  document.getElementById('mainContainer').classList.add('dim-hide');
  const overlay = document.getElementById('universeOverlay');
  overlay.classList.add('open');

  const layer = document.getElementById('universeInteractiveLayer');
  layer.innerHTML = '';

  const photoFiles = ['foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg'];
  const photoPositions = [
    { top: '16%', left: '14%', rot: '-8deg' },
    { top: '28%', left: '78%', rot: '10deg' },
    { top: '56%', left: '12%', rot: '6deg' },
    { top: '66%', left: '76%', rot: '-9deg' }
  ];
  photoPositions.forEach((p, idx) => {
    const img = document.createElement('img');
    img.src = photoFiles[idx];
    img.className = 'floating-mi-photo';
    img.style.top = p.top; img.style.left = p.left;
    img.style.animationDelay = (idx * 0.8) + 's';
    layer.appendChild(img);
  });

  const starSpots = [
    { top: '20%', left: '48%' },
    { top: '34%', left: '26%' },
    { top: '42%', left: '72%' },
    { top: '58%', left: '44%' },
    { top: '70%', left: '24%' },
    { top: '24%', left: '84%' }
  ];
  starSpots.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.className = 'clickable-star-btn';
    btn.style.top = s.top; btn.style.left = s.left;
    btn.onclick = () => showStarMessage(secretStarMessages[idx % secretStarMessages.length]);
    layer.appendChild(btn);
  });

  initUniverseCanvasLoop();
}

function showStarMessage(text) {
  const toast = document.getElementById('starMsgToast');
  document.getElementById('starMsgText').textContent = text;
  toast.classList.add('show');
  clearTimeout(window._starTimer);
  window._starTimer = setTimeout(() => toast.classList.remove('show'), 4200);
}

function closeUniverseMode() {
  document.getElementById('universeOverlay').classList.remove('open');
  document.getElementById('mainContainer').classList.remove('dim-hide');
}

let universeAnimStarted = false;
function initUniverseCanvasLoop() {
  if (universeAnimStarted) return;
  universeAnimStarted = true;
  const uc = document.getElementById('universeCanvas');
  const uctx = uc.getContext('2d');
  let uw = (uc.width = window.innerWidth), uh = (uc.height = window.innerHeight);
  window.addEventListener('resize', () => { uw = uc.width = window.innerWidth; uh = uc.height = window.innerHeight; });

  const uStars = Array.from({ length: 120 }, () => ({
    x: Math.random() * uw, y: Math.random() * uh, r: Math.random() * 1.6 + 0.3, a: Math.random(), s: Math.random() * 0.02 + 0.005
  }));
  const uShoots = [];

  setInterval(() => {
    if (document.getElementById('universeOverlay').classList.contains('open')) {
      uShoots.push({ x: Math.random() * uw * 0.8, y: Math.random() * uh * 0.3, vx: 7 + Math.random() * 4, vy: 3 + Math.random() * 2, len: 90, a: 1 });
    }
  }, 2200);

  function loop() {
    uctx.clearRect(0, 0, uw, uh);
    uStars.forEach(s => {
      s.a += s.s; if (s.a > 1 || s.a < 0.15) s.s *= -1;
      uctx.beginPath(); uctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      uctx.fillStyle = `rgba(224, 242, 254, ${s.a})`; uctx.fill();
    });
    for (let i = uShoots.length - 1; i >= 0; i--) {
      const ss = uShoots[i]; ss.x += ss.vx; ss.y += ss.vy; ss.a -= 0.02;
      if (ss.a <= 0) { uShoots.splice(i, 1); continue; }
      const g = uctx.createLinearGradient(ss.x, ss.y, ss.x - ss.len, ss.y - ss.len * 0.5);
      g.addColorStop(0, `rgba(255,255,255,${ss.a})`); g.addColorStop(1, 'rgba(56,189,248,0)');
      uctx.strokeStyle = g; uctx.lineWidth = 2; uctx.beginPath(); uctx.moveTo(ss.x, ss.y); uctx.lineTo(ss.x - ss.len, ss.y - ss.len * 0.5); uctx.stroke();
    }
    requestAnimationFrame(loop);
  }
  loop();
}

// ================= 11. BACKGROUND STARS & CUSTOM HATI.PNG =================
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
let width, height, stars = [], customHatiParticles = [];
const hatiImg = new Image(); hatiImg.src = 'hati.png';

function resizeBgCanvas() { width = bgCanvas.width = window.innerWidth; height = bgCanvas.height = window.innerHeight; }
window.addEventListener('resize', resizeBgCanvas);
resizeBgCanvas();

for (let i = 0; i < 65; i++) {
  stars.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.8 + 0.4, alpha: Math.random(), speed: Math.random() * 0.015 + 0.005 });
}
function spawnCustomHati(count = 12) {
  for (let i = 0; i < count; i++) {
    customHatiParticles.push({ x: Math.random() * width, y: height + Math.random() * 60, vy: -(Math.random() * 2.2 + 1.2), vx: (Math.random() - 0.5) * 1.4, baseSize: Math.random() * 16 + 18, pulsePhase: Math.random() * 6, alpha: 1 });
  }
}
function triggerCustomHeartRain() { spawnCustomHati(24); setTimeout(() => spawnCustomHati(16), 450); }

function animateBgCanvas() {
  bgCtx.clearRect(0, 0, width, height);
  stars.forEach(s => {
    s.alpha += s.speed; if (s.alpha > 1 || s.alpha < 0.1) s.speed *= -1;
    bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(186, 230, 253, ${s.alpha})`; bgCtx.fill();
  });
  for (let i = customHatiParticles.length - 1; i >= 0; i--) {
    const h = customHatiParticles[i]; h.x += h.vx; h.y += h.vy; h.pulsePhase += 0.14; h.alpha -= 0.0038;
    if (h.alpha <= 0 || h.y < -50) { customHatiParticles.splice(i, 1); continue; }
    const sz = h.baseSize * (1 + Math.sin(h.pulsePhase) * 0.16);
    if (hatiImg.complete && hatiImg.naturalWidth > 0) {
      bgCtx.save(); bgCtx.globalAlpha = h.alpha; bgCtx.drawImage(hatiImg, h.x - sz / 2, h.y - sz / 2, sz, sz); bgCtx.restore();
    }
  }
  requestAnimationFrame(animateBgCanvas);
}
animateBgCanvas();
