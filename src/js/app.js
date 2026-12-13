const STORAGE_KEY = 'ghost_tamagotchi_v3.5_isometric';
const defaultState = {
  health: 100, hunger: 100, xp: 0, stage: 1,
  isAngry: false, angerCounter: 0, isSick: false,
  theme: 'night', posX: 0, facingLeft: false, partnerId: null
};

let state = { ...defaultState };

const dom = {
  themeBtn: document.getElementById('btn-theme'),
  statusLed: document.getElementById('status-led'),
  stageLabel: document.getElementById('stage-label'),
  hudHealth: document.getElementById('hud-health'),
  hudHunger: document.getElementById('hud-hunger'),
  hudMood: document.getElementById('hud-mood'),
  screen: document.getElementById('screen'),
  playfield: document.getElementById('playfield'),
  petMover: document.getElementById('pet-mover'),
  sprite: document.getElementById('pet-sprite'),
  petContainer: document.getElementById('pet-container'),
  fxLayer: document.getElementById('fx-layer'),
  xpBar: document.getElementById('xp-bar'),
  barHealth: document.getElementById('bar-health'),
  barHunger: document.getElementById('bar-hunger'),
  barXp: document.getElementById('bar-xp'),
  eventLog: document.getElementById('event-log')
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = { ...defaultState, ...JSON.parse(raw) };
  document.documentElement.setAttribute('data-theme', state.theme || 'night');
  dom.themeBtn.textContent = state.theme === 'day' ? '☀️' : '🌙';
}

function showFX(symbol) {
  dom.fxLayer.classList.remove('active');
  void dom.fxLayer.offsetWidth;
  dom.fxLayer.textContent = symbol;
  dom.fxLayer.classList.add('active');
}

function logEvent(msg) {
  dom.eventLog.textContent = `> ${msg}`;
}

function gainXP(amount) {
  if (state.stage >= 3) return;
  state.xp += amount;
  const maxXp = state.stage === 1 ? 100 : 200;
  if (state.xp >= maxXp) {
    state.stage++;
    state.xp = 0;
    if (window.sfx) sfx.evolve();
    showFX('✨EVOLUCIÓN✨');
    logEvent(`¡Evolucionó a Fase ${state.stage}!`);
  }
}

function updateUI() {
  dom.hudHealth.textContent = state.health;
  dom.hudHunger.textContent = state.hunger;
  dom.barHealth.value = state.health;
  dom.barHunger.value = state.hunger;
  const maxXp = state.stage === 1 ? 100 : 200;
  dom.barXp.max = maxXp;
  dom.barXp.value = state.xp;
  dom.xpBar.style.width = `${Math.min(100, (state.xp / maxXp) * 100)}%`;

  // Sprites con silueta definida
  dom.sprite.src = state.stage === 1 
    ? (state.isAngry ? 'assets/ghost-stage1-angry.svg' : 'assets/ghost-stage1.svg')
    : (state.stage === 2 
      ? (state.isAngry ? 'assets/ghost-stage2-angry.svg' : 'assets/ghost-stage2-monster.svg')
      : (state.isAngry ? 'assets/ghost-stage3-angry.svg' : 'assets/ghost-stage3-titan.svg'));

  dom.hudMood.textContent = state.partnerId ? 'EN PAREJA ❤️' : (state.isAngry ? 'BRAVO' : 'NOBLE');
}

// Escenas de Entorno Dinámicas
function applyEnvironment(mode) {
  dom.screen.classList.remove('env-park', 'env-battle', 'env-court');
  if (mode === 'PAIR') dom.screen.classList.add('env-park');
  else if (mode === 'BATTLE') dom.screen.classList.add('env-battle');
  else if (mode === 'PLAY') dom.screen.classList.add('env-court');
}

function resetEnvironment() {
  dom.screen.classList.remove('env-park', 'env-battle', 'env-court');
  dom.screen.classList.add('env-park'); // Entorno base
}

// Patrulla en Parque
function patrolStep() {
  const maxOffset = Math.max(30, (dom.playfield.clientWidth / 2) - 50);
  const step = (Math.floor(Math.random() * 3) + 1) * 12;
  const dir = Math.random() > 0.5 ? 1 : -1;
  let nextX = state.posX + (step * dir);
  if (nextX > maxOffset) nextX = maxOffset - 8;
  if (nextX < -maxOffset) nextX = -maxOffset + 8;

  state.facingLeft = nextX < state.posX;
  state.posX = nextX;
  dom.petMover.style.transform = `translateX(${state.posX}px)`;
  updateUI();
}

// Botones principales
document.getElementById('btn-feed').addEventListener('click', () => {
  state.hunger = Math.min(100, state.hunger + 25);
  gainXP(15);
  if (window.sfx) sfx.playItemSound();
  showFX('+25 FD');
  logEvent('Alimentado con éxito.');
  updateUI(); saveState();
});

document.getElementById('btn-heal').addEventListener('click', () => {
  state.health = Math.min(100, state.health + 30);
  state.isAngry = false;
  if (window.sfx) sfx.heal();
  showFX('💚+30 HP');
  logEvent('Salud restaurada.');
  updateUI(); saveState();
});

document.getElementById('btn-reset').addEventListener('click', () => {
  state = { ...defaultState };
  localStorage.removeItem(STORAGE_KEY);
  dom.petMover.style.transform = 'translateX(0px)';
  resetEnvironment();
  if (window.sfx) sfx.reset();
  logEvent('Sistema reiniciado.');
  updateUI();
});

dom.themeBtn.addEventListener('click', () => {
  state.theme = state.theme === 'night' ? 'day' : 'night';
  document.documentElement.setAttribute('data-theme', state.theme);
  dom.themeBtn.textContent = state.theme === 'day' ? '☀️' : '🌙';
  saveState();
});

dom.petContainer.addEventListener('click', () => {
  gainXP(5);
  if (window.sfx) sfx.poke();
  showFX('+5 XP');
  updateUI(); saveState();
});

// --- Motor Social Isométrico ---
const radarAlertBtn = document.getElementById('radar-alert');
const socialBackdrop = document.getElementById('social-backdrop');
const authBackdrop = document.getElementById('auth-backdrop');
let pendingRequest = null;

const socialEngine = new GhostSocialEngine(state, {
  onDiscovery: (profile) => {
    radarAlertBtn.style.display = 'block';
    if (window.sfx) sfx.poke();
    logEvent(`¡Radar! ${profile.name} está cerca.`);
  },
  onActionRequest: (sender, mode) => {
    pendingRequest = { sender, mode };
    const modeText = socialEngine.translateMode(mode).toUpperCase();
    document.getElementById('auth-body').innerHTML = `
      <strong>${sender.name}</strong> (Fase ${sender.stage} - ${sender.mood})<br>
      solicita: <span style="color: var(--pixel-gold); font-weight: bold;">${modeText}</span>
    `;
    authBackdrop.classList.add('active');
  },
  onUpdateUI: () => { updateUI(); saveState(); },
  onLog: (msg) => logEvent(msg),
  onFX: (sym) => showFX(sym),
  onGainXP: (amt) => gainXP(amt)
});

document.getElementById('my-peer-id').textContent = socialEngine.peerId;

function playIsometricInteraction(otherPet, mode) {
  applyEnvironment(mode);

  const guestMover = document.getElementById('guest-mover');
  const guestSprite = document.getElementById('guest-sprite');
  const guestFx = document.getElementById('guest-fx');

  const stageSprites = {
    1: 'assets/ghost-stage1.svg',
    2: 'assets/ghost-stage2-monster.svg',
    3: 'assets/ghost-stage3-titan.svg'
  };
  guestSprite.src = stageSprites[otherPet.stage] || stageSprites[1];
  guestMover.style.display = 'flex';

  const modeClass = mode === 'PAIR' ? 'scene-pair' : (mode === 'BATTLE' ? 'scene-battle' : 'scene-play');
  const modeIcon = mode === 'PAIR' ? '❤️💕❤️' : (mode === 'BATTLE' ? '⚔️💥⚡' : '🎮✨⚽');

  dom.playfield.classList.add('scene-active', modeClass);
  guestFx.textContent = modeIcon;

  setTimeout(() => {
    dom.playfield.classList.remove('scene-active', 'scene-pair', 'scene-battle', 'scene-play');
    guestMover.style.display = 'none';
    guestFx.textContent = '';
    resetEnvironment();
  }, 6000);
}

const originalExecute = socialEngine.executeInteraction.bind(socialEngine);
socialEngine.executeInteraction = function(otherPet, mode) {
  playIsometricInteraction(otherPet, mode);
  originalExecute(otherPet, mode);
};

function renderNearbyList() {
  const listEl = document.getElementById('nearby-list');
  if (socialEngine.nearbyPets.size === 0) {
    listEl.innerHTML = '<p class="empty-msg">Sin mascotas en el radar local...</p>';
    return;
  }
  listEl.innerHTML = '';
  socialEngine.nearbyPets.forEach((peer) => {
    const compat = Math.max(40, 100 - Math.abs(state.stage - peer.stage) * 20);
    const card = document.createElement('div');
    card.className = 'peer-card';
    card.innerHTML = `
      <div class="peer-info"><strong>${peer.name}</strong><span style="color: var(--pixel-gold);">Compat: ${compat}%</span></div>
      <div class="peer-meta">Fase ${peer.stage} • Ánimo: ${peer.mood}</div>
      <div class="peer-actions">
        <button type="button" class="btn-mini" data-act="PAIR" data-id="${peer.id}">❤️ Pareja</button>
        <button type="button" class="btn-mini" data-act="BATTLE" data-id="${peer.id}">⚔️ Batalla</button>
        <button type="button" class="btn-mini" data-act="PLAY" data-id="${peer.id}">🎮 Jugar</button>
      </div>
    `;
    listEl.appendChild(card);
  });

  listEl.querySelectorAll('.btn-mini').forEach(btn => {
    btn.addEventListener('click', () => {
      socialEngine.requestInteraction(btn.dataset.id, btn.dataset.act);
      socialBackdrop.classList.remove('active');
    });
  });
}

function openSocialModal() {
  radarAlertBtn.style.display = 'none';
  renderNearbyList();
  socialBackdrop.classList.add('active');
}

document.getElementById('btn-social').addEventListener('click', openSocialModal);
radarAlertBtn.addEventListener('click', openSocialModal);
document.getElementById('btn-close-social').addEventListener('click', () => socialBackdrop.classList.remove('active'));

document.querySelectorAll('.tab-btn').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-nearby').style.display = tab.dataset.tab === 'nearby' ? 'block' : 'none';
    document.getElementById('tab-code').style.display = tab.dataset.tab === 'code' ? 'block' : 'none';
  });
});

document.getElementById('btn-auth-accept').addEventListener('click', () => {
  if (pendingRequest) {
    socialEngine.respondInteraction(pendingRequest.sender.id, pendingRequest.mode, true);
    pendingRequest = null;
  }
  authBackdrop.classList.remove('active');
});

document.getElementById('btn-auth-reject').addEventListener('click', () => {
  if (pendingRequest) {
    socialEngine.respondInteraction(pendingRequest.sender.id, pendingRequest.mode, false);
    pendingRequest = null;
  }
  authBackdrop.classList.remove('active');
});

// Arranque
loadState();
resetEnvironment();
updateUI();
setInterval(patrolStep, 2400);
setInterval(() => {
  state.hunger = Math.max(0, state.hunger - 1);
  updateUI(); saveState();
}, 8000);
logEvent('Entornos isométricos v3.5 activos.');
