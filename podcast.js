// /PODCAST/podcast.js
// p5.js sketch — RESPONSIVE — MOBILE OPTIMIZED
// TEMA CHIARO #BABDC4 + NERO PROFONDO #000013
// FONTS: ABCDiatypeMono (Reg/Bold) + OTBulbMonoline

// --- CONFIG ---
let W = 1920;
let H = 1080;
const MAX_Z = 450;
let LABEL_FONT_SIZE = 11;

// Responsive / Mobile
let isMobile = false;
let uiScale = 1.0;

// --- FONTS ---
let fontRegular, fontBold, fontTitle;

// --- TITLE CONFIG ---
const TITLE_WORD = "ENTANGLEMENT";
let titleObj;
let titleAssets = [];

const COLORS = {
  human: { h: 304, s: 28, b: 100 },
  nonHuman: { h: 165, s: 100, b: 100 },
  quantic: { h: 217, s: 69, b: 95 },
};

// Sfondo #BABDC4 -> HSB(222, 5, 77)
const BG_COLOR = { h: 222, s: 5, b: 77 };

// Nero Profondo #000013 -> HSB(240, 100, 7)
const BLACK_COLOR = { h: 240, s: 100, b: 7 };

// UI Colors basati sul nuovo nero
const UI_TEXT_COLOR = BLACK_COLOR;
const UI_BOX_BG = { h: 224, s: 10, b: 95, a: 0.0 };
const UI_BOX_STROKE = { h: 240, s: 100, b: 7, a: 0.5 }; // Stroke nero trasparente
const TEXT_COLOR_SOFT = { h: 240, s: 30, b: 20 }; // Grigio scuro morbido

// --- EPISODES DATA STRUCTURE ---
const ALL_EPISODES = [
  // STANDARD EPISODES
  { type: ['human', 'human'], catLabel: 'Human — Human', title: 'MIRRORS & MASKS', isSpecial: false },
  { type: ['human', 'nonHuman'], catLabel: 'Human — Non-Human', title: 'THE EMPATHY ENGINE', isSpecial: false },
  { type: ['nonHuman', 'nonHuman'], catLabel: 'Non-Human — Non-Human', title: 'NATURE AS SOURCE CODE', isSpecial: false },
  { type: ['nonHuman', 'quantic'], catLabel: 'Non-Human — Quantum', title: 'MATTER THINKING', isSpecial: false },
  { type: ['quantic', 'quantic'], catLabel: 'Quantum — Quantum', title: 'GHOSTS IN THE ALGORITHM', isSpecial: false },
  { type: ['quantic', 'human'], catLabel: 'Quantum — Human', title: 'THE OBSERVER EFFECT', isSpecial: false },
  // SPECIAL EPISODES (INTERVIEWS)
  { type: ['human', 'nonHuman'], catLabel: 'Special — Interview', title: 'ARCHEOLOGY OF THE USER', subtitle: 'with Olia Lialina', isSpecial: true },
  { type: ['nonHuman', 'nonHuman'], catLabel: 'Special — Interview', title: 'CURATING THE INVISIBLE', subtitle: 'with Domenico Quaranta', isSpecial: true },
  { type: ['nonHuman', 'quantic'], catLabel: 'Special — Interview', title: 'THE COLLABORATIVE EARTH', subtitle: 'Paula Gaetano Adi', isSpecial: true }
];

// --- UI POSITIONS & STATE ---
let TITLE_X = 50;
let TITLE_Y = 60;
let TITLE_H_ACTUAL = 100; // Altezza effettiva del titolo calcolata

let EPISODES_X = 20;
let EPISODES_Y;
let EPISODES_W = 260;

// TRANSCRIPTION BOX STATE
let isTranscriptOpen = true;
let currentTranscriptW = 380;
const TRANSCRIPT_MAX_W = 380;
const TRANSCRIPT_MIN_W = 50;

let TRANSCRIPT_X;
let TRANSCRIPT_Y;
let TRANSCRIPT_W = TRANSCRIPT_MAX_W;
let TRANSCRIPT_H;
let transcriptScrollY = 0;
let totalTextHeight = 1000;

// EPISODES COLLAPSIBLE STATE
let isEpisodesOpen = true; // Default open on desktop, closed on mobile 

// --- ARTWORK WINDOW STATE ---
let ARTWORK_X = 400;
let ARTWORK_Y = 200;
let ARTWORK_H = 300;
let ARTWORK_W = 300;
let isArtworkOpen = true;
let currentArtworkW = 300;
const ARTWORK_MIN_W = 50;

let isDraggingArtwork = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let activeArtworkId = -1;
let manualArtworkPinned = false;
let manualArtworkId = -1;

// --- POSTER/EVENT WINDOW STATE ---
let posterVideo;
let isPosterOpen = false;
let POSTER_X, POSTER_Y;
let POSTER_W = 320;
let POSTER_H = 450;
let isDraggingPoster = false;
let posterDragOffsetX = 0;
let posterDragOffsetY = 0;
let posterDragStartX = 0;
let posterDragStartY = 0;
let posterManuallyMoved = false;
let posterHasOpenedOnce = false;

let nodes = [];
let links = [];
let selectedEpisode = 1;
let hoveredEpisode = -1;
let ease = 0.25;
let globalRotationY = 0;
let hoveredNode = null;
let hoveredNodePos = { x: 0, y: 0 };
let flickerFrames = 0;

let csvData = [];
let csvLoaded = false;
let dotImages = [];

let audioPlayer = null;
let isPlaying = false;
let currentTime = 0;
let duration = 0;
let currentEpisode = 1;
let AUDIO_PLAYER_HEIGHT = 80; // Diventa dinamico

let transcriptText = "";
let transcriptLines;

function preload() {
  fontRegular = loadFont('ASSETS/FONTS/ABCDiatypeMono-Regular-Trial.woff');
  fontBold = loadFont('ASSETS/FONTS/ABCDiatypeMono-Bold-Trial.woff');
  fontTitle = loadFont('ASSETS/FONTS/OTBulbMonoline-500.otf');
  transcriptLines = loadStrings('ASSETS/EPISODES/1.txt');
  posterVideo = createVideo(['ASSETS/poster.mp4']);
  posterVideo.volume(0);
  posterVideo.loop();
  posterVideo.hide();
  loadTable('dots.csv', 'csv', 'header', tableLoaded, tableError);
  for (let i = 1; i <= 30; i++) {
    let path = `ASSETS/IMAGE/${i}.webp`;
    dotImages[i] = loadImage(path, () => { }, () => { });
  }
  for (let i = 0; i < TITLE_WORD.length; i++) {
    let letterChar = TITLE_WORD[i];
    let position = i + 1;
    titleAssets[i] = [];
    for (let v = 1; v <= 4; v++) {
      let filename = `ASSETS/LETTERE/SVG_bianco/${letterChar}${position}_${v}.svg`;
      titleAssets[i].push(loadImage(filename, () => { }, () => console.warn(`Asset mancante: ${filename}`)));
    }
  }
}

function tableLoaded(table) {
  csvData = [];
  for (let r = 0; r < table.getRowCount(); r++) {
    csvData.push({
      category: table.getString(r, 'category'),
      nodeIndex: table.getNum(r, 'nodeIndex'),
      exhibitionName: table.getString(r, 'exhibitionName'),
      author: table.getString(r, 'author'),
      date: table.getString(r, 'date'),
      pointName: table.getString(r, 'pointName'),
      time1: table.getString(r, 'time1'),
      time2: table.getString(r, 'time2'),
      time3: table.getString(r, 'time3'),
      time4: table.getString(r, 'time4'),
      time5: table.getString(r, 'time5'),
      time6: table.getString(r, 'time6')
    });
  }
  csvLoaded = true;
}

function tableError(error) { csvLoaded = false; }

function setup() {
  // Imposta pixel density per schermi Retina/HiDPI - testo nitido
  pixelDensity(window.devicePixelRatio || 1);
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 1);

  // Abilita antialiasing per testo più nitido
  smooth();

  // Configura il context 2D per miglior rendering del testo
  let ctx = drawingContext;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (transcriptLines) {
    transcriptText = transcriptLines.join('\n');
    totalTextHeight = transcriptText.length * 0.8;
  }

  // Initial detection
  checkMobile();

  document.body.style.margin = '0';
  document.body.style.padding = '0';
  document.body.style.overflow = 'hidden';

  // Titolo inizializzato, posizioni aggiornate dopo
  titleObj = new EntanglementTitle(TITLE_X, TITLE_Y);

  updateUIPositions();

  // Defaults
  ARTWORK_X = isMobile ? 10 : EPISODES_X + EPISODES_W + 40;
  ARTWORK_Y = isMobile ? height / 2 : height - AUDIO_PLAYER_HEIGHT - ARTWORK_H - 40;
  POSTER_X = EPISODES_X;
  POSTER_Y = 210;

  initScene();
  initAudioPlayer();

  frameRate(60);
}

function checkMobile() {
  isMobile = width <= 800 || (window && window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

  if (isMobile) {
    uiScale = width <= 420 ? 0.9 : 1.0;
    LABEL_FONT_SIZE = 14; // Testo più grande su mobile
    AUDIO_PLAYER_HEIGHT = 150; // Player più alto per spaziare meglio
    isTranscriptOpen = false; // Chiudi trascrizione su mobile per interfaccia più pulita
    isArtworkOpen = true; // Sempre aperta, con titolo e immagine visibile
    // isEpisodesOpen rimane invariato (controllato dall'utente)
  } else {
    uiScale = 1.0;
    LABEL_FONT_SIZE = 11;
    AUDIO_PLAYER_HEIGHT = 80;
    isArtworkOpen = true; // Sempre aperta
    isEpisodesOpen = true; // Aperti su desktop
    // Su desktop mantieni aperti
  }

  textFont(fontRegular);
  textSize(LABEL_FONT_SIZE * uiScale);
}

function updateUIPositions() {
  checkMobile();

  if (isMobile) {
    // === MOBILE LAYOUT ===

    // 1. TITOLO (centrato in alto)
    TITLE_X = width / 2;
    TITLE_Y = 40; // Aumentato spazio sopra (era 20)

    // 2. EPISODES (in basso, sopra il player, si apre verso l'alto)
    let episodesHeaderH = 65;
    EPISODES_X = 0;
    EPISODES_W = width;
    // Posizionato subito sopra il player
    EPISODES_Y = height - AUDIO_PLAYER_HEIGHT - episodesHeaderH;

    // 3. ARTWORK (centrata nello schermo, visibile quando EPISODES è chiusa)
    // Calcola dimensioni in base all'immagine
    ARTWORK_W = width - 40; // Padding laterale 20px
    ARTWORK_H = 380; // Altezza fissa per contenere immagine + info
    ARTWORK_X = 20;
    ARTWORK_Y = 120; // Abbassato per seguire il titolo (era 100)

    // Colore testo più morbido per l'artwork window
    // HSB(240, 30, 20) -> Grigio scuro bluastro, meno saturo e duro del nero puro
    ARTWORK_TEXT_COLOR = { h: 240, s: 30, b: 20 };

    // 4. POSTER - nascosto su mobile
    if (!posterManuallyMoved) {
      POSTER_X = -1000;
      POSTER_Y = -1000;
    }

  } else {
    // === DESKTOP LAYOUT ===
    TITLE_X = 50;
    TITLE_Y = 60;
    EPISODES_X = 20;
    EPISODES_W = 260;

    // Altezza dinamica box episodi
    let itemHDefault = 55;
    let itemHSpecial = 65;
    let listHeight = (6 * itemHDefault) + 15 + (3 * itemHSpecial);
    let totalBoxHeight = listHeight + 60;
    let maxAvailableH = height - AUDIO_PLAYER_HEIGHT - TITLE_Y - 30;
    totalBoxHeight = min(totalBoxHeight, maxAvailableH);
    EPISODES_Y = height - AUDIO_PLAYER_HEIGHT - totalBoxHeight - 30;

    if (!posterManuallyMoved) {
      POSTER_X = EPISODES_X;
      POSTER_Y = EPISODES_Y - 25;
    }

    TRANSCRIPT_Y = TITLE_Y;
    TRANSCRIPT_H = height - AUDIO_PLAYER_HEIGHT - TRANSCRIPT_Y - 40;
    TRANSCRIPT_W = isTranscriptOpen ? TRANSCRIPT_MAX_W : TRANSCRIPT_MIN_W;
    TRANSCRIPT_X = width - TRANSCRIPT_W - 40;

    ARTWORK_X = EPISODES_X + EPISODES_W + 40;
    ARTWORK_Y = height - AUDIO_PLAYER_HEIGHT - ARTWORK_H - 40;
  }

  if (titleObj) {
    titleObj.updateLayout(TITLE_X, TITLE_Y);
  }
}

// --- GESTIONE LOGICA ARTWORK ---
function updateActiveArtwork() {
  if (manualArtworkPinned && manualArtworkId !== -1) {
    activeArtworkId = manualArtworkId;
    return;
  }
  const timestamps = getTimestampsForEpisode(currentEpisode);
  let foundId = -1;
  for (let i = 0; i < timestamps.length; i++) {
    if (currentTime >= timestamps[i].time) {
      let nodeIdxInArray = timestamps[i].nodeId;
      if (csvData[nodeIdxInArray]) {
        foundId = csvData[nodeIdxInArray].nodeIndex + 1;
      }
    } else {
      break;
    }
  }
  activeArtworkId = foundId;
}

// --- GESTIONE DRAG & DROP ---
function mouseDragged() {
  if (isDraggingPoster) {
    posterManuallyMoved = true;
    POSTER_X = mouseX - posterDragOffsetX;
    POSTER_Y = mouseY - posterDragOffsetY;
    POSTER_X = constrain(POSTER_X, 0, width - 50);
    POSTER_Y = constrain(POSTER_Y, 0, height - 50);
    return false;
  }
  if (isDraggingArtwork) {
    ARTWORK_X = mouseX - dragOffsetX;
    ARTWORK_Y = mouseY - dragOffsetY;
    ARTWORK_X = constrain(ARTWORK_X, 0, width - 50);
    ARTWORK_Y = constrain(ARTWORK_Y, 0, height - 50);
  }
  return false;
}

function mouseReleased() {
  if (isDraggingPoster) {
    isDraggingPoster = false;
    let d = dist(mouseX, mouseY, posterDragStartX, posterDragStartY);
    let tolerance = isMobile ? 20 : 5; // Più tolleranza su mobile
    if (d < tolerance) {
      if (!isPosterOpen) {
        isPosterOpen = true;
        posterHasOpenedOnce = true;
      }
    }
  }
  isDraggingArtwork = false;
}

function mouseWheel(event) {
  if (isTranscriptOpen &&
    mouseX > TRANSCRIPT_X && mouseX < TRANSCRIPT_X + TRANSCRIPT_W &&
    mouseY > TRANSCRIPT_Y && mouseY < TRANSCRIPT_Y + TRANSCRIPT_H) {

    transcriptScrollY += event.delta;
    let visibleH = TRANSCRIPT_H - 70;
    let charPerLine = floor((TRANSCRIPT_W - 30) / (isMobile ? 10 : 8));
    let estimatedLines = ceil(transcriptText.length / charPerLine) + (transcriptLines ? transcriptLines.length : 0);
    let estimatedTotalH = estimatedLines * (isMobile ? 24 : 20);
    let maxScroll = max(0, estimatedTotalH - visibleH + 100);
    transcriptScrollY = constrain(transcriptScrollY, 0, maxScroll);
    return false;
  }
  return true;
}

function parseTimestamp(timeStr) {
  if (!timeStr || timeStr === '/' || timeStr.trim() === '') return null;
  const parts = timeStr.split(':');
  if (parts.length !== 3) return null;
  const hours = parseInt(parts[0]);
  const mins = parseInt(parts[1]);
  const secs = parseInt(parts[2]);
  if (isNaN(hours) || isNaN(mins) || isNaN(secs)) return null;
  return hours * 3600 + mins * 60 + secs;
}

function getTimestampsForEpisode(episodeNum) {
  const timestamps = [];
  const timeKey = `time${episodeNum}`;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const nodeData = csvData[node.id];
    if (nodeData && nodeData[timeKey]) {
      const timeInSeconds = parseTimestamp(nodeData[timeKey]);
      if (timeInSeconds !== null) {
        timestamps.push({
          time: timeInSeconds,
          nodeId: node.id,
          nodeName: node.name
        });
      }
    }
  }
  timestamps.sort((a, b) => a.time - b.time);
  return timestamps;
}

function initAudioPlayer() {
  audioPlayer = document.createElement('audio');
  audioPlayer.id = 'podcastAudio';
  document.body.appendChild(audioPlayer);
  loadEpisodeAudio(currentEpisode);
  audioPlayer.addEventListener('loadedmetadata', () => { duration = audioPlayer.duration; });
  audioPlayer.addEventListener('timeupdate', () => { currentTime = audioPlayer.currentTime; });
  audioPlayer.addEventListener('ended', () => { isPlaying = false; });
  audioPlayer.addEventListener('error', (e) => { });
}

function loadEpisodeAudio(episodeNumber) {
  currentEpisode = episodeNumber;
  audioPlayer.src = episodeNumber + '.mp3';
  audioPlayer.load();
  audioPlayer.currentTime = 0;
  currentTime = 0;
  duration = 0;
  audioPlayer.pause();
  isPlaying = false;
  activeArtworkId = -1;
}

function togglePlayPause() {
  if (isPlaying) { audioPlayer.pause(); isPlaying = false; }
  else { audioPlayer.play().then(() => { isPlaying = true; }).catch(err => { }); }
}

function seekToPosition(percentage) {
  if (duration > 0) { audioPlayer.currentTime = percentage * duration; }
}

function formatTime(seconds) {
  if (isNaN(seconds) || seconds === 0) return '00:00';
  const mins = floor(seconds / 60);
  const secs = floor(seconds % 60);
  return nf(mins, 2) + ':' + nf(secs, 2);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  W = windowWidth;
  H = windowHeight;
  checkMobile();
  updateUIPositions();
}

function initScene() {
  nodes = [];
  links = [];
  const categorizedData = { human: [], nonHuman: [], quantic: [] };
  for (let data of csvData) {
    if (categorizedData[data.category]) categorizedData[data.category].push(data);
  }
  let id = 0;
  const cats = ['human', 'nonHuman', 'quantic'];
  for (let c of cats) {
    const catData = categorizedData[c];
    const numNodes = catData.length;
    for (let i = 0; i < numNodes; i++) {
      const angle = random(TWO_PI);
      const radius = random(100, 280);
      const spiralOffset = map(i, 0, numNodes, 0, PI / 4);
      const x = cos(angle + spiralOffset) * radius + random(-50, 50);
      const y = sin(angle + spiralOffset) * radius + random(-50, 50);
      const z = random(-MAX_Z, MAX_Z);
      const exhibitionData = catData[i];
      nodes.push({
        id: id++, cat: c, x, y, z,
        vx: random(-0.1, 0.1), vy: random(-0.08, 0.08), vz: random(-0.05, 0.05),
        name: exhibitionData.pointName || `${c.substring(0, 3).toUpperCase()}-${nf(i + 1, 2)}`,
        hexID: `0x${nf(floor(random(0, 65536)), 4, 16).toUpperCase()}`,
        exhibitionName: exhibitionData.exhibitionName,
        author: exhibitionData.author,
        date: exhibitionData.date,
        targetAlpha: 1, a: 0.0,
        rotationY: 0, targetRotationY: 0,
        flickerOffset: random(100),
        timestamps: {
          time1: exhibitionData.time1,
          time2: exhibitionData.time2,
          time3: exhibitionData.time3,
          time4: exhibitionData.time4,
          time5: exhibitionData.time5,
          time6: exhibitionData.time6
        }
      });
    }
  }
  const MAX_CONNECTIONS = 6;
  for (let i = 0; i < nodes.length; i++) {
    const distances = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      distances.push({ j, d: dist3D(nodes[i], nodes[j]) });
    }
    distances.sort((a, b) => a.d - b.d);
    const count = min(floor(random(3, MAX_CONNECTIONS + 1)), distances.length);
    for (let k = 0; k < count; k++) {
      const j = distances[k].j;
      const pair = [min(i, j), max(i, j)];
      const key = pair.join('-');
      if (!links.some(l => l.key === key)) links.push({ a: pair[0], b: pair[1], key });
    }
  }
}

function dist3D(n1, n2) {
  const dx = n1.x - n2.x, dy = n1.y - n2.y, dz = n1.z - n2.z;
  return sqrt(dx * dx + dy * dy + dz * dz);
}

function project(node, globalRotY = 0) {
  const totalRot = globalRotY + node.rotationY;
  const cosR = cos(totalRot), sinR = sin(totalRot);
  const rx = node.x * cosR + node.z * sinR;
  const rz = -node.x * sinR + node.z * cosR;
  const ry = node.y;
  const fov = 800;
  const scaleRaw = fov / (fov + rz + MAX_Z / 2);
  const scale = max(scaleRaw, 0.5);
  const sx = rx * scale + width / 2;
  const sy = ry * scale + height / 2;
  return { x: sx, y: sy, scale: scaleRaw, rz };
}

function prevEpisode() {
  selectedEpisode = max(1, selectedEpisode - 1);
  loadEpisodeAudio(selectedEpisode);
}

function nextEpisode() {
  selectedEpisode = min(ALL_EPISODES.length, selectedEpisode + 1);
  loadEpisodeAudio(selectedEpisode);
}

function draw() {
  background(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b);

  if (!csvLoaded) {
    push();
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textFont(fontRegular);
    textSize(20 * uiScale);
    textAlign(CENTER, CENTER);
    text('[LOADING CSV DATA...]', width / 2, height / 2);
    pop();
    return;
  }
  flickerFrames++;
  globalRotationY += 0.0006;

  updateActiveArtwork();

  if (!isMobile) {
    // Background nodes physics
    let catA = 'human', catB = 'human';
    if (ALL_EPISODES[selectedEpisode - 1]) {
      catA = ALL_EPISODES[selectedEpisode - 1].type[0];
      catB = ALL_EPISODES[selectedEpisode - 1].type[1];
    }
    if (hoveredEpisode !== -1 && ALL_EPISODES[hoveredEpisode - 1]) {
      catA = ALL_EPISODES[hoveredEpisode - 1].type[0];
      catB = ALL_EPISODES[hoveredEpisode - 1].type[1];
    }
    const activeCats = new Set([catA, catB]);

    for (let n of nodes) {
      if (frameCount % 5 === 0) {
        n.x += n.vx * 1.8 + random(-0.25, 0.25);
        n.y += n.vy * 1.8 + random(-0.25, 0.25);
        n.z += n.vz * 1.5 + random(-0.18, 0.18);
      }
      n.x = constrain(n.x, -400, 400);
      n.y = constrain(n.y, -280, 280);
      n.z = constrain(n.z, -MAX_Z, MAX_Z);
      if (activeCats.has(n.cat)) {
        n.targetAlpha = 1.0;
        n.targetRotationY = 0;
      } else {
        n.targetAlpha = 0.02;
        n.targetRotationY = (n.cat === 'human') ? 0.8 : (n.cat === 'nonHuman') ? -0.9 : 0.6;
      }
      n.a = lerp(n.a, n.targetAlpha, ease);
      n.rotationY = lerp(n.rotationY, n.targetRotationY, ease);
    }

    // Draw Links
    const sortedLinks = [...links].sort((a, b) => {
      const pA1 = project(nodes[a.a], globalRotationY);
      const pA2 = project(nodes[a.b], globalRotationY);
      const pB1 = project(nodes[b.a], globalRotationY);
      const pB2 = project(nodes[b.b], globalRotationY);
      return (pA1.rz + pA2.rz) / 2 - (pB1.rz + pB2.rz) / 2;
    });
    for (let l of sortedLinks) {
      const A = nodes[l.a], B = nodes[l.b];
      if (!activeCats.has(A.cat) || !activeCats.has(B.cat)) continue;
      const colorA = COLORS[A.cat], colorB = COLORS[B.cat];
      const mixH = lerp(colorB.h, colorA.h, A.a);
      const mixS = lerp(colorB.s, colorA.s, A.a);
      const mixBri = lerp(colorB.b, colorA.b, A.a);
      const pA = project(A, globalRotationY), pB = project(B, globalRotationY);
      strokeWeight(1.5);
      stroke(mixH, mixS, mixBri, 0.5);
      line(pA.x, pA.y, pB.x, pB.y);
    }

    // Draw Glows
    noStroke();
    for (let n of nodes) {
      if (activeCats.has(n.cat) && n.a > 0.1) {
        const p = project(n, globalRotationY);
        const sizeBase = map(max(p.scale, 0.5), 0.1, 1.8, 8, 20);
        const c = COLORS[n.cat];
        fill(c.h, c.s, c.b, 0.15); ellipse(p.x, p.y, sizeBase * 8.0);
        fill(c.h, c.s, c.b, 0.4); ellipse(p.x, p.y, sizeBase * 4.0);
        fill(c.h, c.s, c.b, 0.6); ellipse(p.x, p.y, sizeBase * 2.0);
      }
    }
  }

  // Draw UI Layers
  if (titleObj) titleObj.run();

  // DRAW ORDER: Artwork -> Episodes -> Player -> Popups
  drawArtworkWindow();
  drawEpisodesUI();
  drawAudioPlayer();

  if (!isMobile) drawTranscriptBox();

  if (!isMobile) {
    // Draw Nodes dots
    hoveredNode = null;
    for (let n of nodes) {
      const p = project(n, globalRotationY);
      const sizeBase = map(max(p.scale, 0.5), 0.1, 1.8, 8, 20);
      const alpha = n.a;
      fill(BLACK_COLOR.h, BLACK_COLOR.s, BLACK_COLOR.b);
      noStroke();
      ellipse(p.x, p.y, sizeBase, sizeBase);

      if (dist(mouseX, mouseY, p.x, p.y) < sizeBase * 2 && alpha > 0.1) {
        hoveredNode = n;
        hoveredNodePos = { x: p.x, y: p.y, scale: p.scale };
        noFill();
        stroke(COLORS[n.cat].h, COLORS[n.cat].s, COLORS[n.cat].b, alpha * 0.7);
        strokeWeight(2);
        ellipse(p.x, p.y, sizeBase * 2.6, sizeBase * 2.6);
      }
    }
  }

  // drawArtworkWindow(); // MOVED UP
  drawPosterUI();
  if (hoveredNode) drawHoverDetailsBox(hoveredNodePos.x, hoveredNodePos.y, hoveredNode);

}

// ==========================================
// UI DRAWING FUNCTIONS
// ==========================================

function drawPosterUI() {
  if (!isPosterOpen) {
    let btnSize = isMobile ? 50 : 40; // Più grande su mobile

    // Lampeggia SEMPRE quando è chiuso, indipendentemente se è stato aperto o no
    let isBlack = (frameCount % 60) < 30;

    push();
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
    strokeWeight(1.5);
    if (isBlack) fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b); else noFill();
    rect(POSTER_X, POSTER_Y, btnSize, btnSize);
    noStroke();
    if (isBlack) fill(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b); else fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textFont(fontTitle);
    textSize(24 * uiScale);
    textAlign(CENTER, CENTER);
    text("!", POSTER_X + btnSize / 2, POSTER_Y + btnSize / 2);
    pop();
  } else {
    push();
    fill(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b);
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    rectMode(CORNER);

    let displayW, displayH, drawX, drawY;

    if (isMobile) {
      // === MOBILE RESIZED & CENTERED LAYOUT ===
      // Calcola larghezza ridotta (es. 85% della larghezza o max 300px)
      displayW = min(width * 0.85, 300);

      // Calcola altezza disponibile (sopra il player, sotto il titolo)
      // Player H = 150px, Header H ~ 80px, Padding ~ 20px
      // Cerchiamo di stare centrati nello spazio disponibile
      let availableH = height - AUDIO_PLAYER_HEIGHT - 120;

      // Altezza dinamica basata sul contenuto (video o testo)
      if (posterVideo && posterVideo.width > 0) {
        let ratio = posterVideo.width / posterVideo.height;
        let imgH = (displayW - 30) / ratio;
        displayH = imgH + 100; // + header + footer link
      } else {
        displayH = 300; // Default height se no video
      }

      // Assicurati che l'altezza non superi lo spazio disponibile
      displayH = min(displayH, availableH);

      // Centra orizzontalmente
      drawX = (width - displayW) / 2;

      // Centra verticalmente nello spazio sopra il player
      let visibleAreaCenterY = (height - AUDIO_PLAYER_HEIGHT + 60) / 2; // +60 offset approssimativo per ignorare header
      drawY = visibleAreaCenterY - displayH / 2;

      // Assicura che non vada sopra il titolo
      if (drawY < 80) drawY = 80;

      // Aggiorna variabili globali per l'interazione coerente con il disegno
      // NOTA: Questo sovrascrive temporaneamente POSTER_X/Y visuali solo per click detection se necessario,
      // ma è meglio usare variabili locali per il disegno e poi gestire click detection separatamente o aggiornare qui.
      // Opteremo per aggiornare le variabili globali POSTER_W/H ma POSTER_X/Y li lasciamo logici
      // "drawX/Y" sono le coordinate effettive a schermo
    } else {
      // === DESKTOP LAYOUT ===
      drawX = POSTER_X;
      drawY = POSTER_Y;
      displayW = POSTER_W;
      displayH = POSTER_H;

      if (posterVideo && posterVideo.width > 0) {
        let ratio = posterVideo.width / posterVideo.height;
        let imgH = (displayW - 30) / ratio;
        displayH = imgH + 100;
        displayW = 320;
      }
    }

    POSTER_W = displayW;
    POSTER_H = displayH;

    // Per mobile, disegniamo a drawX/drawY invece di POSTER_X/POSTER_Y
    let finalX = isMobile ? drawX : POSTER_X;
    let finalY = isMobile ? drawY : POSTER_Y;

    // Salviamo queste coordinate in variabili globali temp per detection (opzionale) o usiamo POSTER_X se vogliamo che l'interazione segua
    // Per semplicità, aggiorniamo POSTER_X/Y _solo se siamo su mobile e aperti_ così il click detector funziona "gratis"
    if (isMobile) {
      POSTER_X = finalX;
      POSTER_Y = finalY;
    }

    rect(finalX, finalY, displayW, displayH);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textFont(fontTitle);
    textSize(16 * uiScale);
    textAlign(LEFT, TOP);
    text("EVENT INFO", finalX + 15, finalY + 15);

    let btnX = finalX + displayW - 30;
    let btnY = finalY + 12;
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
    strokeWeight(1);
    noFill();
    rect(btnX, btnY, 20, 20);

    noStroke();
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textAlign(CENTER, CENTER);
    textSize(14 * uiScale);
    textFont(fontRegular);
    text("-", btnX + 10, btnY + 10);

    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.4);
    strokeWeight(1);
    line(finalX + 15, finalY + 38, finalX + displayW - 15, finalY + 38);

    if (posterVideo && posterVideo.width > 0) {
      let imgW = displayW - 30;
      // Recalculate height to fit perfectly if constrained
      let ratio = posterVideo.width / posterVideo.height;
      let imgH = imgW / ratio;
      // Se l'altezza totale sfora, ridimensiona immagine
      let maxImgH = displayH - 100;
      if (imgH > maxImgH) {
        imgH = maxImgH;
        imgW = imgH * ratio;
      }

      // Center image horizontally if scaled down
      let imgX = finalX + (displayW - imgW) / 2;

      image(posterVideo, imgX, finalY + 45, imgW, imgH);
      let linkY = finalY + 45 + imgH + 20;
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
      noStroke();
      textSize(14 * uiScale);
      textAlign(CENTER, TOP);
      text("GO TO EVENT PAGE", finalX + displayW / 2, linkY);
      stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
      strokeWeight(1);
      let tw = textWidth("GO TO EVENT PAGE");
      line(finalX + displayW / 2 - tw / 2, linkY + 15, finalX + displayW / 2 + tw / 2, linkY + 15);
    } else {
      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.5);
      textAlign(CENTER, CENTER);
      text("LOADING VIDEO...", finalX + displayW / 2, finalY + displayH / 2);
    }
    pop();
  }
}

function drawArtworkWindow() {

  if (isMobile) {
    // === MOBILE: Artwork visibile come sfondo (dietro Episodes quando aperta) ===

    let artW = width - 40;
    let artH = 420;
    let artX = 20;
    let artY = 120; // Coerente con updateUIPositions

    // Box con stile IDENTICO al desktop
    push();
    // fill(UI_BOX_BG.h, UI_BOX_BG.s, UI_BOX_BG.b, UI_BOX_BG.a);
    fill(224, 11, 95); // #D7DEF2 - Background personalizzato mobile
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    rectMode(CORNER);
    rect(artX, artY, artW, artH);

    // Header "ARTWORK" - IDENTICO al desktop
    fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
    noStroke();
    textFont(fontTitle);
    textSize(16 * uiScale);
    textAlign(LEFT, TOP);
    text('ARTWORK', artX + 15, artY + 15);

    // Bottone [-] - IDENTICO al desktop
    let btnX = artX + artW - 30;
    let btnY = artY + 12;
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
    strokeWeight(1);
    noFill();
    rect(btnX, btnY, 20, 20);
    noStroke();
    noStroke();
    fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
    textAlign(CENTER, CENTER);
    textSize(14 * uiScale);
    textFont(fontRegular);
    text('-', btnX + 10, btnY + 10);

    // Linea separatrice - IDENTICO al desktop
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.4);
    strokeWeight(1);
    line(artX + 15, artY + 38, artX + artW - 15, artY + 38);

    // Immagine artwork
    let currentImg = null;
    if (activeArtworkId !== -1 && dotImages[activeArtworkId]) {
      currentImg = dotImages[activeArtworkId];
    }

    if (currentImg && currentImg.width > 1) {
      let imgPadding = 15;
      let imgY = artY + 45;
      let availableH = artH - 170;
      let availableW = artW - 2 * imgPadding;

      // Mantieni aspect ratio
      let ratio = currentImg.width / currentImg.height;
      let imgW, imgH;
      if (availableW / ratio <= availableH) {
        imgW = availableW;
        imgH = imgW / ratio;
      } else {
        imgH = availableH;
        imgW = imgH * ratio;
      }

      let imgX = artX + (artW - imgW) / 2;
      image(currentImg, imgX, imgY, imgW, imgH);

      // Info artwork sotto l'immagine - stile desktop
      let infoY = imgY + imgH + 15;
      if (csvData && csvData[activeArtworkId - 1]) {
        let node = csvData[activeArtworkId - 1];

        // EXHIBITION
        // EXHIBITION
        noStroke();
        fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
        textFont(fontBold);
        textSize(13 * uiScale); // Ridotto a 13
        textAlign(LEFT, TOP);
        text('EXHIBITION', artX + 15, infoY);

        fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
        textFont(fontRegular);
        textSize(13 * uiScale); // Ridotto a 13
        text(node.exhibitionName || '', artX + 15, infoY + 20); // Più spazio (+4px)

        // AUTHOR e DATE
        let row2Y = infoY + 55; // Molto più spazio tra le sezioni (era 44)
        fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
        textFont(fontBold);
        textSize(13 * uiScale); // Ridotto a 13
        text('AUTHOR', artX + 15, row2Y);
        text('DATE', artX + 160, row2Y);

        fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
        textFont(fontRegular);
        textSize(13 * uiScale); // Ridotto a 13
        text(node.author || '', artX + 15, row2Y + 20); // Più spazio tra label e contenuto
        text(node.date || '', artX + 160, row2Y + 20);
      }
    } else {
      // Placeholder - stile desktop
      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.6);
      textFont(fontRegular);
      textSize(16 * uiScale);
      textAlign(CENTER, CENTER);
      text('SELECT AN ARTWORK\n(WAITING FOR SIGNAL...)', artX + artW / 2, artY + (artH + 40) / 2);
    }
    pop();

  } else {
    // === DESKTOP: Comportamento originale ===
    let currentImg = null;
    let targetW = ARTWORK_MIN_W;
    let padding = 30;

    if (isArtworkOpen) {
      if (activeArtworkId !== -1 && dotImages[activeArtworkId]) {
        currentImg = dotImages[activeArtworkId];
        if (currentImg.width > 1) {
          let ratio = currentImg.width / currentImg.height;
          let displayH = ARTWORK_H - 60;
          targetW = displayH * ratio + padding;
        } else { targetW = 300; }
      } else { targetW = 300; }
    } else { targetW = ARTWORK_MIN_W; }

    currentArtworkW = targetW;
    ARTWORK_W = currentArtworkW;

    push();
    fill(UI_BOX_BG.h, UI_BOX_BG.s, UI_BOX_BG.b, UI_BOX_BG.a);
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    rectMode(CORNER);
    rect(ARTWORK_X, ARTWORK_Y, ARTWORK_W, ARTWORK_H);

    if (currentArtworkW > 100) {
      fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
      noStroke();
      textFont(fontTitle);
      textSize(16 * uiScale);
      textAlign(LEFT, TOP);
      text('ARTWORK', ARTWORK_X + 15, ARTWORK_Y + 15);

      let btnX = ARTWORK_X + ARTWORK_W - 30;
      let btnY = ARTWORK_Y + 12;
      stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
      strokeWeight(1);
      noFill();
      rect(btnX, btnY, 20, 20);

      noStroke();
      fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
      textAlign(CENTER, CENTER);
      textSize(14 * uiScale);
      textFont(fontRegular);
      text('-', btnX + 10, btnY + 10);

      stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.4);
      strokeWeight(1);
      line(ARTWORK_X + 15, ARTWORK_Y + 38, ARTWORK_X + ARTWORK_W - 15, ARTWORK_Y + 38);

      if (currentImg && currentImg.width > 1) {
        let imgH = ARTWORK_H - 60;
        let imgW = ARTWORK_W - padding;
        image(currentImg, ARTWORK_X + 15, ARTWORK_Y + 45, imgW, imgH);
      } else {
        noStroke();
        fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.6);
        textFont(fontRegular);
        textSize(16 * uiScale);
        textAlign(CENTER, CENTER);
        text('SELECT AN ARTWORK\n(WAITING FOR SIGNAL...)', ARTWORK_X + ARTWORK_W / 2, ARTWORK_Y + (ARTWORK_H + 40) / 2);
      }
    } else {
      push();
      translate(ARTWORK_X + ARTWORK_W / 2, ARTWORK_Y + 40);
      rotate(HALF_PI);
      fill(TEXT_COLOR_SOFT.h, TEXT_COLOR_SOFT.s, TEXT_COLOR_SOFT.b);
      noStroke();
      textFont(fontTitle);
      textSize(14 * uiScale);
      textAlign(LEFT, CENTER);
      text('ARTWORK', 0, 0);
      pop();

      stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
      noFill();
      rect(ARTWORK_X + (ARTWORK_W - 20) / 2, ARTWORK_Y + 12, 20, 20);
      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
      textAlign(CENTER, CENTER);
      textFont(fontRegular);
      text('+', ARTWORK_X + ARTWORK_W / 2, ARTWORK_Y + 22);
    }
    pop();
  }
}

function drawEpisodesUI() {
  hoveredEpisode = -1;

  push();

  if (isMobile) {
    // === MOBILE LAYOUT (episodi in basso, si espandono verso l'alto) ===
    let headerHeight = 65;
    let itemH = 55;
    let itemHSpecial = 65;

    // Calcola altezza lista (aggiunto +30 per spazio sopra primo episodio)
    let listHeight = (6 * itemH) + 20 + (3 * itemHSpecial) + 30;
    let maxListH = EPISODES_Y - 80; // Lascia un po' di spazio per titolo (era 90)
    let actualListH = min(listHeight, maxListH);

    // Posizione Y dell'header (fisso sopra il player)
    let headerY = EPISODES_Y;

    // Se aperto, la lista si estende verso l'alto
    let listStartY = isEpisodesOpen ? (headerY - actualListH) : headerY;

    // Background per header
    fill(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b);
    noStroke();
    rect(EPISODES_X, headerY, EPISODES_W, headerHeight);

    // Header lines
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    line(EPISODES_X, headerY, EPISODES_X + EPISODES_W, headerY);
    line(EPISODES_X, headerY + headerHeight, EPISODES_X + EPISODES_W, headerY + headerHeight);

    // EPISODES title
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textFont(fontRegular);
    textSize(14);
    textAlign(LEFT, CENTER);
    noStroke();
    text('EPISODES', EPISODES_X + 15, headerY + headerHeight / 2);

    // Toggle Button
    let btnSize = 24; // Quadrato
    let btnX = EPISODES_X + EPISODES_W - 45;
    let btnY = headerY + (headerHeight - btnSize) / 2;
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
    strokeWeight(1);
    noFill();
    rect(btnX, btnY, btnSize, btnSize);
    noStroke();
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textAlign(CENTER, CENTER);
    textSize(16);
    text(isEpisodesOpen ? '−' : '+', btnX + btnSize / 2, btnY + btnSize / 2 + 1);

    if (!isEpisodesOpen) {
      pop();
      return;
    }

    // === EPISODES LIST (si espande verso l'alto) ===
    // Background lista
    fill(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b);
    noStroke();
    rect(EPISODES_X, listStartY, EPISODES_W, actualListH);

    // Bordo superiore della lista
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    line(EPISODES_X, listStartY, EPISODES_X + EPISODES_W, listStartY);

    let currentY = listStartY + 30; // Inizia a disegnare 30px più in basso
    let ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(EPISODES_X, listStartY, EPISODES_W, actualListH);
    ctx.clip();

    for (let i = 0; i < ALL_EPISODES.length; i++) {
      let ep = ALL_EPISODES[i];
      let thisItemH = ep.isSpecial ? itemHSpecial : itemH;

      if (i === 6) {
        stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.4);
        strokeWeight(1);
        line(EPISODES_X + 15, currentY + 10, EPISODES_X + EPISODES_W - 15, currentY + 10);
        currentY += 20;
      }

      if (mouseX > EPISODES_X && mouseX < EPISODES_X + EPISODES_W &&
        mouseY > currentY && mouseY < currentY + thisItemH) {
        hoveredEpisode = i + 1;
      }

      const isSelected = (i + 1) === selectedEpisode;
      const isHovered = (i + 1) === hoveredEpisode;

      if (isSelected || isHovered) {
        noFill();
        stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.8);
        strokeWeight(isSelected ? 2 : 1);
        rect(EPISODES_X + 10, currentY + 2, EPISODES_W - 20, thisItemH - 4);
      }

      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, (isSelected || isHovered) ? 1 : 0.7);
      textFont(fontRegular);
      textSize(13);
      textAlign(LEFT, TOP);
      text(`${nf(i + 1, 2)}`, EPISODES_X + 20, currentY + 10);

      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.6);
      text(ep.catLabel.toUpperCase(), EPISODES_X + 50, currentY + 10);

      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, (isSelected || isHovered) ? 1 : 0.85);
      text(ep.title.toUpperCase(), EPISODES_X + 50, currentY + 28);

      if (ep.subtitle) {
        fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.5);
        textSize(12);
        text(ep.subtitle, EPISODES_X + 50, currentY + 44);
      }

      const rightDotX = EPISODES_X + EPISODES_W - 30;
      const leftDotX = rightDotX - 15;
      const dotY = currentY + thisItemH / 2;
      drawSmallDot(leftDotX, dotY, ep.type[0], (isSelected || isHovered) ? 1 : 0.7);
      drawSmallDot(rightDotX, dotY, ep.type[1], (isSelected || isHovered) ? 1 : 0.7);

      /*
      if (i < ALL_EPISODES.length - 1 && i !== 5) {
        stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.2);
        strokeWeight(1);
        line(EPISODES_X + 15, currentY + thisItemH, EPISODES_X + EPISODES_W - 15, currentY + thisItemH);
      }
      */

      currentY += thisItemH;
    }
    ctx.restore();

  } else {
    // === DESKTOP LAYOUT ===
    fill(UI_BOX_BG.h, UI_BOX_BG.s, UI_BOX_BG.b, UI_BOX_BG.a);
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
    strokeWeight(2);
    rectMode(CORNER);

    let headerHeight = 50;
    let listHeight = (6 * 55) + 15 + (3 * 65);
    let totalHeight = listHeight + 60;
    let maxH = height - AUDIO_PLAYER_HEIGHT - TITLE_Y - 40;
    let fullHeight = min(totalHeight, maxH);
    let drawHeight = fullHeight;

    rect(EPISODES_X, EPISODES_Y, EPISODES_W, drawHeight);

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textFont(fontTitle);
    textSize(16 * uiScale);
    textAlign(LEFT, CENTER);
    noStroke();
    text('EPISODES', EPISODES_X + 12, EPISODES_Y + 25);

    let startY = EPISODES_Y + 50;
    for (let i = 0; i < ALL_EPISODES.length; i++) {
      let itemH = ALL_EPISODES[i].isSpecial ? 65 : 55;
      if (i === 6) startY += 15;
      if (mouseX > EPISODES_X && mouseX < EPISODES_X + EPISODES_W &&
        mouseY > startY && mouseY < startY + itemH) {
        hoveredEpisode = i + 1;
        break;
      }
      startY += itemH;
    }

    let currentY = EPISODES_Y + 50;
    let ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(EPISODES_X, EPISODES_Y + 41, EPISODES_W, drawHeight - 42);
    ctx.clip();

    for (let i = 0; i < ALL_EPISODES.length; i++) {
      let ep = ALL_EPISODES[i];
      let itemH = ep.isSpecial ? 65 : 55;

      if (i === 6) {
        stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.3);
        strokeWeight(1);
        line(EPISODES_X + 10, currentY + 7, EPISODES_X + EPISODES_W - 10, currentY + 7);
        currentY += 15;
      }

      const isSelected = (i + 1) === selectedEpisode;
      const isHovered = (i + 1) === hoveredEpisode;
      let flickerUI = 1.0;
      if ((isSelected || isHovered) && noise(frameCount * 0.1) > 0.85) flickerUI = 0.5;

      if (isSelected || isHovered) {
        noFill();
        stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b * flickerUI, 0.9);
        strokeWeight(isSelected ? 2 : 1);
        rect(EPISODES_X + 8, currentY, EPISODES_W - 16, itemH - 4);
      }

      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, (isSelected || isHovered) ? 1 : 0.7);
      textFont(fontRegular);
      textSize(13);
      textAlign(LEFT, TOP);
      text(`${nf(i + 1, 2)}`, EPISODES_X + 18, currentY + 8);

      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.6);
      text(ep.catLabel.toUpperCase(), EPISODES_X + 50, currentY + 8);

      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, (isSelected || isHovered) ? 1 : 0.9);
      text(ep.title.toUpperCase(), EPISODES_X + 50, currentY + 24);

      if (ep.subtitle) {
        fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.6);
        text(ep.subtitle, EPISODES_X + 50, currentY + 40);
      }

      const rightDotX = EPISODES_X + EPISODES_W - 25;
      const leftDotX = rightDotX - 12;
      const dotY = currentY + itemH / 2;
      drawSmallDot(leftDotX, dotY, ep.type[0], (isSelected || isHovered) ? flickerUI : 0.8);
      drawSmallDot(rightDotX, dotY, ep.type[1], (isSelected || isHovered) ? flickerUI : 0.8);
      currentY += itemH;
    }
    ctx.restore();
  }
  pop();
}


function drawTranscriptBox() {
  if (isMobile) {
    TRANSCRIPT_W = width - 20;
    TRANSCRIPT_X = 10;
    currentTranscriptW = TRANSCRIPT_W; // No animation on mobile
  } else {
    let targetW = isTranscriptOpen ? TRANSCRIPT_MAX_W : TRANSCRIPT_MIN_W;
    currentTranscriptW = lerp(currentTranscriptW, targetW, 0.1);
    TRANSCRIPT_W = currentTranscriptW;
    TRANSCRIPT_X = width - TRANSCRIPT_W - 40;
  }

  push();
  fill(UI_BOX_BG.h, UI_BOX_BG.s, UI_BOX_BG.b, UI_BOX_BG.a);
  stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, UI_BOX_STROKE.a);
  strokeWeight(2);
  rectMode(CORNER);
  rect(TRANSCRIPT_X, TRANSCRIPT_Y, TRANSCRIPT_W, TRANSCRIPT_H);

  if (currentTranscriptW > 150) {
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textFont(fontTitle);
    textSize(16 * uiScale);
    textAlign(LEFT, TOP);
    text('TRANSCRIPTION', TRANSCRIPT_X + 15, TRANSCRIPT_Y + 15);

    // Toggle Button (Hidden on mobile if desired, or kept)
    if (!isMobile) {
      let btnX = TRANSCRIPT_X + TRANSCRIPT_W - 30;
      let btnY = TRANSCRIPT_Y + 12;
      stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
      strokeWeight(1);
      noFill();
      rect(btnX, btnY, 20, 20);
      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
      textAlign(CENTER, CENTER);
      textSize(14 * uiScale);
      textFont(fontRegular);
      text('-', btnX + 10, btnY + 10);
    }

    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.4);
    strokeWeight(1);
    line(TRANSCRIPT_X + 15, TRANSCRIPT_Y + 38, TRANSCRIPT_X + TRANSCRIPT_W - 15, TRANSCRIPT_Y + 38);

    let contentX = TRANSCRIPT_X + 15;
    let contentY = TRANSCRIPT_Y + 50;
    let contentW = TRANSCRIPT_W - 30;
    let contentH = TRANSCRIPT_H - 60;

    let ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(contentX, contentY, contentW, contentH);
    ctx.clip();

    noStroke();
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textSize(isMobile ? 16 : 13); // Testo più grande su mobile
    textAlign(LEFT, TOP);
    textLeading(isMobile ? 24 : 18);
    textFont(fontRegular);
    textStyle(NORMAL);

    text(transcriptText, contentX, contentY - transcriptScrollY, contentW);

    ctx.restore();

  } else {
    // Closed State (Desktop Only really)
    push();
    translate(TRANSCRIPT_X + TRANSCRIPT_W / 2, TRANSCRIPT_Y + 40);
    rotate(HALF_PI);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textFont(fontTitle);
    textSize(14 * uiScale);
    textAlign(LEFT, CENTER);
    text('TRANSCRIPTION', 0, 0);
    pop();

    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
    noFill();
    rect(TRANSCRIPT_X + (TRANSCRIPT_W - 20) / 2, TRANSCRIPT_Y + 12, 20, 20);
    noStroke();
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textAlign(CENTER, CENTER);
    textFont(fontRegular);
    text('+', TRANSCRIPT_X + TRANSCRIPT_W / 2, TRANSCRIPT_Y + 22);
  }
  pop();
}

function drawAudioPlayer() {
  const playerY = height - AUDIO_PLAYER_HEIGHT;
  push();

  // Background/Border
  fill(BG_COLOR.h, BG_COLOR.s, BG_COLOR.b); // Solid bg on mobile to hide elements behind
  if (isMobile) {
    noStroke();
    rect(0, playerY, width, AUDIO_PLAYER_HEIGHT - 10); // Lascia spazio sotto
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.8);
    strokeWeight(2);
    line(0, playerY, width, playerY); // Solo linea sopra su mobile
  } else {
    stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b, 0.8);
    strokeWeight(2);
    rect(0, playerY, width, AUDIO_PLAYER_HEIGHT); // Stroke intorno su desktop
  }

  if (isMobile) {
    // === MOBILE PLAYER (seguendo prototipo) ===
    let padding = 15;
    let row1Y = playerY + 30;
    let row2Y = playerY + 70;
    let row3Y = playerY + 115;

    // Row 1: EP Number, Title, Dots
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textFont(fontRegular);
    textSize(14);
    textAlign(LEFT, CENTER);
    text(nf(currentEpisode, 2), padding, row1Y);

    let ep = ALL_EPISODES[currentEpisode - 1];
    if (ep) {
      textAlign(CENTER, CENTER);
      text(ep.title.toUpperCase(), width / 2, row1Y);

      // Dots a destra
      let dotX = width - padding - 25;
      drawSmallDot(dotX, row1Y, ep.type[0], 1);
      drawSmallDot(dotX + 15, row1Y, ep.type[1], 1);
    }

    // Row 2: Time, Progress Bar, Duration
    textSize(13);
    textAlign(LEFT, CENTER);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    text(formatTime(currentTime), padding, row2Y);

    textAlign(RIGHT, CENTER);
    text(formatTime(duration), width - padding, row2Y);

    // Progress bar
    let timeWidth = 50;
    let pBarX = padding + timeWidth;
    let pBarW = width - 2 * padding - 2 * timeWidth;
    let pBarH = 6;
    let pBarY = row2Y - pBarH / 2;

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.25);
    noStroke();
    rect(pBarX, pBarY, pBarW, pBarH);

    const progress = duration > 0 ? currentTime / duration : 0;
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.8);
    rect(pBarX, pBarY, pBarW * progress, pBarH);

    // Draw markers (tacchette) from CSV on mobile progress bar
    if (duration > 0) {
      const episodeTimestamps = getTimestampsForEpisode(currentEpisode);
      for (let ts of episodeTimestamps) {
        const markerProgress = ts.time / duration;
        const markerX = pBarX + pBarW * markerProgress;
        stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.9);
        strokeWeight(2);
        line(markerX, pBarY - 4, markerX, pBarY + pBarH + 4);
      }
      noStroke();
    }

    // Row 3: Prev, Play, Next buttons
    let btnSize = 45;
    let btnY = row3Y - btnSize / 2;
    let spacing = 20;
    let startX = (width - (3 * btnSize + 2 * spacing)) / 2;

    // Prev
    let prevX = startX;
    stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    strokeWeight(2);
    noFill();
    rect(prevX, btnY, btnSize, btnSize);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textSize(20);
    textAlign(CENTER, CENTER);
    text('◀◀', prevX + btnSize / 2, btnY + btnSize / 2);

    // Play
    let playX = prevX + btnSize + spacing;
    stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    strokeWeight(2);
    noFill();
    rect(playX, btnY, btnSize, btnSize);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textSize(22);
    text(isPlaying ? '||' : '▶', playX + btnSize / 2, btnY + btnSize / 2);

    // Next
    let nextX = playX + btnSize + spacing;
    stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    strokeWeight(2);
    noFill();
    rect(nextX, btnY, btnSize, btnSize);
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textSize(20);
    text('▶▶', nextX + btnSize / 2, btnY + btnSize / 2);

  } else {
    // === DESKTOP PLAYER (LINEAR) ===
    const padding = 30;
    const startX = padding;
    let currentX = startX;

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textFont(fontRegular);
    textSize(14 * uiScale);
    textAlign(LEFT, CENTER);
    text('[EP ' + nf(currentEpisode, 2) + ']', currentX, playerY + AUDIO_PLAYER_HEIGHT / 2);
    currentX += 100;

    const buttonSize = 20;
    const buttonY = playerY + (AUDIO_PLAYER_HEIGHT - buttonSize) / 2;

    stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.8);
    strokeWeight(2);
    noFill();
    rect(currentX, buttonY, buttonSize, buttonSize);

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textSize(10 * uiScale);
    textAlign(CENTER, CENTER);
    text(isPlaying ? '||' : '▶', currentX + buttonSize / 2, buttonY + buttonSize / 2);
    currentX += buttonSize + 20;

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    textSize(12 * uiScale);
    textAlign(LEFT, CENTER);
    text(formatTime(currentTime), currentX, playerY + AUDIO_PLAYER_HEIGHT / 2);
    currentX += 60;

    const progressBarWidth = width - currentX - 60 - 100 - padding;
    const progressBarHeight = 6;
    const progressBarY = playerY + (AUDIO_PLAYER_HEIGHT - progressBarHeight) / 2;

    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.2);
    stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.3);
    strokeWeight(1);
    rect(currentX, progressBarY, progressBarWidth, progressBarHeight);

    const progress = duration > 0 ? currentTime / duration : 0;
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    rect(currentX, progressBarY, progressBarWidth * progress, progressBarHeight);

    // Markers (Desktop Only for cleanliness)
    const episodeTimestamps = getTimestampsForEpisode(currentEpisode);
    for (let ts of episodeTimestamps) {
      if (duration > 0) {
        const markerProgress = ts.time / duration;
        const markerX = currentX + progressBarWidth * markerProgress;
        stroke(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.9);
        strokeWeight(2);
        line(markerX, progressBarY - 4, markerX, progressBarY + progressBarHeight + 4);
      }
    }

    currentX += progressBarWidth + 20;
    fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
    noStroke();
    textSize(12 * uiScale);
    textAlign(LEFT, CENTER);
    text(formatTime(duration), currentX, playerY + AUDIO_PLAYER_HEIGHT / 2);
  }

  pop();
}

function drawSmallDot(x, y, cat, alpha = 1) {
  const c = COLORS[cat];
  push();
  noStroke();
  fill(c.h, c.s, c.b, alpha);
  ellipse(x, y, 8);
  pop();
}

function drawHoverDetailsBox(x, y, node) {
  push();
  let rectW = 280, rectH = 100;
  if (isMobile) { rectW = width - 40; x = 20; y = y - 120; } // Force position on mobile

  const offsetX = isMobile ? 0 : 20;
  const offsetY = isMobile ? 0 : -rectH / 2;

  fill(UI_BOX_BG.h, UI_BOX_BG.s, UI_BOX_BG.b, 0.95);
  stroke(UI_BOX_STROKE.h, UI_BOX_STROKE.s, UI_BOX_STROKE.b);
  strokeWeight(2);
  rect(x + offsetX, y + offsetY, rectW, rectH);

  const textX = x + offsetX + 12;
  let textY = y + offsetY + 12;
  textFont(fontBold);
  textSize(12 * uiScale);
  textAlign(LEFT, TOP);
  fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b);
  noStroke();
  text('EXHIBITION', textX, textY);
  textFont(fontRegular);
  text(`${node.exhibitionName}`, textX, textY + 16);
  const infoY = textY + 40;
  textFont(fontBold);
  text('AUTHOR', textX, infoY);
  text('DATE', textX + 160, infoY);
  textFont(fontRegular);
  text(`${node.author}`, textX, infoY + 16);
  text(`${node.date}`, textX + 160, infoY + 16);
  pop();
}

function mousePressed() {
  const playerY = height - AUDIO_PLAYER_HEIGHT;

  if (isMobile) {
    // === MOBILE TOUCH HANDLING ===

    // 1. Prev Button
    let btnSize = 45;
    let spacing = 20;
    let startX = (width - (3 * btnSize + 2 * spacing)) / 2;
    let row3Y = playerY + 115;
    let btnY = row3Y - btnSize / 2;
    let prevX = startX;
    if (mouseX > prevX && mouseX < prevX + btnSize && mouseY > btnY && mouseY < btnY + btnSize) {
      prevEpisode();
      return;
    }

    // 2. Play Button
    let playX = startX + btnSize + spacing;
    if (mouseX > playX && mouseX < playX + btnSize && mouseY > btnY && mouseY < btnY + btnSize) {
      togglePlayPause();
      return;
    }

    // 3. Next Button
    let nextX = playX + btnSize + spacing;
    if (mouseX > nextX && mouseX < nextX + btnSize && mouseY > btnY && mouseY < btnY + btnSize) {
      nextEpisode();
      return;
    }

    // 4. Progress Bar
    let padding = 15;
    let timeWidth = 50;
    let row2Y = playerY + 70;
    let pBarX = padding + timeWidth;
    let pBarW = width - 2 * padding - 2 * timeWidth;
    let pBarH = 6;
    let pBarY = row2Y - pBarH / 2;
    if (mouseX > pBarX - 10 && mouseX < pBarX + pBarW + 10 && mouseY > pBarY - 20 && mouseY < pBarY + pBarH + 20) {
      let perc = constrain((mouseX - pBarX) / pBarW, 0, 1);
      seekToPosition(perc);
      return;
    }
  } else {
    // === DESKTOP CLICK HANDLING ===
    const buttonSize = 20;
    const buttonX = 130;
    const buttonY = playerY + (AUDIO_PLAYER_HEIGHT - buttonSize) / 2;
    // Expanded hit area (40x40) centered on the 20x20 button
    if (mouseX > buttonX - 10 && mouseX < buttonX + 30 && mouseY > buttonY - 10 && mouseY < buttonY + 30) {
      togglePlayPause();
      return;
    }
    // Seekbar desktop
    const progressBarX = 190 + 60;
    const progressBarWidth = width - progressBarX - 60 - 100 - 30;
    const progressBarY = playerY + (AUDIO_PLAYER_HEIGHT - 6) / 2;
    if (mouseX > progressBarX && mouseX < progressBarX + progressBarWidth && mouseY > progressBarY && mouseY < progressBarY + 6) {
      const clickX = mouseX - progressBarX;
      seekToPosition(clickX / progressBarWidth);
      return;
    }
  }

  // DRAG POSTER (Moved above Artwork to ensure priority)
  if (!isPosterOpen) {
    let checkW = isMobile ? 55 : 40; // Leggermente più grande del visual (50) per facilitare tocco
    if (mouseX > POSTER_X && mouseX < POSTER_X + checkW && mouseY > POSTER_Y && mouseY < POSTER_Y + checkW) {
      isDraggingPoster = true;
      posterDragStartX = mouseX;
      posterDragStartY = mouseY;
      posterDragOffsetX = mouseX - POSTER_X;
      posterDragOffsetY = mouseY - POSTER_Y;
      return;
    }
  } else {
    if (mouseX > POSTER_X && mouseX < POSTER_X + POSTER_W && mouseY > POSTER_Y && mouseY < POSTER_Y + POSTER_H) {
      let btnX = POSTER_X + POSTER_W - 30;
      let btnY = POSTER_Y + 12;
      // Area clic più generosa (40x40 invece di 20x20)
      if (mouseX > btnX - 10 && mouseX < btnX + 30 && mouseY > btnY - 10 && mouseY < btnY + 30) {
        isPosterOpen = false; return;
      }
      isDraggingPoster = true;
      posterDragOffsetX = mouseX - POSTER_X;
      posterDragOffsetY = mouseY - POSTER_Y;
      return;
    }
  }

  // DRAG ARTWORK
  if (mouseX > ARTWORK_X && mouseX < ARTWORK_X + ARTWORK_W &&
    mouseY > ARTWORK_Y && mouseY < ARTWORK_Y + ARTWORK_H) {
    // Mobile check to avoid hidden artwork eating clicks
    if (isMobile && isEpisodesOpen) {
      // Do not consume click if artwork is hidden on mobile
    } else {
      if (isArtworkOpen) {
        let btnX = ARTWORK_X + ARTWORK_W - 30;
        let btnY = ARTWORK_Y + 12;
        // Area clic più generosa
        if (mouseX > btnX - 10 && mouseX < btnX + 30 && mouseY > btnY - 10 && mouseY < btnY + 30) {
          isArtworkOpen = false; return;
        }
      } else {
        isArtworkOpen = true; return;
      }
      isDraggingArtwork = true;
      dragOffsetX = mouseX - ARTWORK_X;
      dragOffsetY = mouseY - ARTWORK_Y;
      return;
    }
  }

  // TRANSCRIPT CLICK
  if (mouseX > TRANSCRIPT_X && mouseX < TRANSCRIPT_X + TRANSCRIPT_W &&
    mouseY > TRANSCRIPT_Y && mouseY < TRANSCRIPT_Y + TRANSCRIPT_H) {
    if (!isMobile) {
      if (isTranscriptOpen) {
        let btnX = TRANSCRIPT_X + TRANSCRIPT_W - 30;
        let btnY = TRANSCRIPT_Y + 12;
        if (mouseX > btnX - 10 && mouseX < btnX + 30 && mouseY > btnY - 10 && mouseY < btnY + 30) {
          isTranscriptOpen = false; return;
        }
      } else { isTranscriptOpen = true; return; }
    }
  }

  // NODES CLICK
  if (!isMobile) {
    for (let n of nodes) {
      const p = project(n, globalRotationY);
      const sizeBase = map(max(p.scale, 0.5), 0.1, 1.8, 8, 20);
      if (dist(mouseX, mouseY, p.x, p.y) < sizeBase * 2 && n.a > 0.1) {
        const timeKey = `time${currentEpisode}`;
        const timestampStr = n.timestamps[timeKey];
        const timeInSeconds = parseTimestamp(timestampStr);
        let imgId = -1;
        if (csvData[n.id]) imgId = csvData[n.id].nodeIndex + 1; else imgId = n.id + 1;

        if (manualArtworkPinned && manualArtworkId === imgId) {
          manualArtworkPinned = false; manualArtworkId = -1;
        } else {
          manualArtworkPinned = true; manualArtworkId = imgId;
        }
        if (timeInSeconds !== null && duration > 0) {
          seekToPosition(timeInSeconds / duration);
          if (!isPlaying) togglePlayPause();
        }
        return;
      }
    }
  }

  // MOBILE: EPISODES TOGGLE BUTTON CLICK
  if (isMobile) {
    let headerHeight = 65;
    let headerY = EPISODES_Y; // Header fisso sopra il player
    let btnX = EPISODES_X + EPISODES_W - 45;
    let btnY = headerY + (headerHeight - 24) / 2;
    // Area clic più generosa per il toggle episodi
    if (mouseX > btnX - 10 && mouseX < btnX + 40 && mouseY > btnY - 10 && mouseY < btnY + 35) {
      isEpisodesOpen = !isEpisodesOpen;
      return;
    }
  }

  // EPISODE LIST CLICK
  if (isEpisodesOpen) {
    let headerHeight = isMobile ? 45 : 50;
    let itemH = 55;
    let itemHSpecial = 65;

    if (isMobile) {
      // Mobile: lista si estende verso l'alto (aggiunto +30 padding)
      let listHeight = (6 * itemH) + 20 + (3 * itemHSpecial) + 30;
      let maxListH = EPISODES_Y - 80;
      let actualListH = min(listHeight, maxListH);
      let listStartY = EPISODES_Y - actualListH;
      let currentY = listStartY + 30; // Corretto offset +30 anche qui

      for (let i = 0; i < ALL_EPISODES.length; i++) {
        let thisItemH = ALL_EPISODES[i].isSpecial ? itemHSpecial : itemH;
        if (i === 6) currentY += 20;
        if (mouseX > EPISODES_X && mouseX < EPISODES_X + EPISODES_W &&
          mouseY > currentY && mouseY < currentY + thisItemH) {
          selectedEpisode = i + 1;
          loadEpisodeAudio(i + 1);
          break;
        }
        currentY += thisItemH;
      }
    } else {
      // Desktop: lista verso il basso
      let startY = EPISODES_Y + headerHeight;
      for (let i = 0; i < ALL_EPISODES.length; i++) {
        let thisItemH = ALL_EPISODES[i].isSpecial ? itemHSpecial : itemH;
        if (i === 6) startY += 15;
        if (mouseX > EPISODES_X && mouseX < EPISODES_X + EPISODES_W &&
          mouseY > startY && mouseY < startY + thisItemH) {
          selectedEpisode = i + 1;
          loadEpisodeAudio(i + 1);
          break;
        }
        startY += thisItemH;
      }
    }
  }
}

// Handle touch events on mobile by calling mousePressed
function touchStarted() {
  if (touches.length > 0) {
    mouseX = touches[0].x;
    mouseY = touches[0].y;
  }
  mousePressed();
  return false;
}

// ==========================================
// TITLE CLASSES (SCALABLE)
// ==========================================

class EntanglementTitle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.letters = [];

    // Default size logic
    this.baseLetterW = 60;
    this.baseKerning = 85;
    this.baseLetterH = 100;

    let numLetters = TITLE_WORD.length;
    for (let i = 0; i < numLetters; i++) {
      let imgs = titleAssets[i];
      this.letters.push(new TitleLetter(0, 0, 0, 0, imgs)); // Pos/Size set in updateLayout
    }

    this.updateLayout(x, y);
  }

  updateLayout(x, y) {
    this.x = x;
    this.y = y;

    let numLetters = TITLE_WORD.length;
    let scale = 1.0;

    if (isMobile) {
      // Fit to width: (Width - Padding) / (Letters * BaseKerning)
      let availableWidth = width - 20;
      let totalBaseWidth = (numLetters * this.baseKerning);
      scale = availableWidth / totalBaseWidth;
      if (scale > 1) scale = 1; // Don't scale up on huge screens
    }

    let currentKerning = this.baseKerning * scale;
    let currentW = this.baseLetterW * scale;
    let currentH = this.baseLetterH * scale;

    // Calcola la larghezza totale del titolo
    let totalTitleWidth = ((numLetters - 1) * currentKerning) + currentW;

    // Calcola posizione iniziale per centrare
    let startX;
    if (isMobile) {
      // Centra il titolo orizzontalmente su mobile
      startX = (width - totalTitleWidth) / 2;
    } else {
      startX = this.x;
    }

    for (let i = 0; i < this.letters.length; i++) {
      let lx = startX + (i * currentKerning);
      this.letters[i].updateMetrics(lx, this.y, currentW, currentH);
    }
  }

  run() {
    for (let l of this.letters) {
      l.update();
      l.display();
    }
  }
}

class TitleLetter {
  constructor(x, y, w, h, images) {
    this.updateMetrics(x, y, w, h);
    this.images = images;
    this.state = 0;
    this.animating = false;
    this.startTime = 0;
    this.durations = { step1: 110, step2: 110, step3: 2500, step4: 80, step5: 80 };
  }

  updateMetrics(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  update() {
    if (!this.animating) {
      if (mouseX > this.x && mouseX < this.x + this.w &&
        mouseY > this.y && mouseY < this.y + this.h) {
        this.startAnim();
      }
    }
    if (this.animating) {
      let elapsed = millis() - this.startTime;
      let d = this.durations;
      if (elapsed < d.step1) this.state = 1;
      else if (elapsed < (d.step1 + d.step2)) this.state = 2;
      else if (elapsed < (d.step1 + d.step2 + d.step3)) this.state = 3;
      else if (elapsed < (d.step1 + d.step2 + d.step3 + d.step4)) this.state = 2;
      else if (elapsed < (d.step1 + d.step2 + d.step3 + d.step4 + d.step5)) this.state = 1;
      else { this.state = 0; this.animating = false; }
    }
  }

  startAnim() {
    this.animating = true;
    this.startTime = millis();
  }

  display() {
    if (this.images && this.images[this.state]) {
      image(this.images[this.state], this.x, this.y, this.w, this.h);
    } else {
      push();
      noStroke();
      fill(UI_TEXT_COLOR.h, UI_TEXT_COLOR.s, UI_TEXT_COLOR.b, 0.3);
      rect(this.x, this.y, this.w, this.h);
      pop();
    }
  }
}