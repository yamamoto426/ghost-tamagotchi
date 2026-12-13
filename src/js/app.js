const STORAGE_KEY = 'ghost_tamagotchi_v4_zelda';
const defaultState = {
  health: 100, hunger: 100, xp: 0, stage: 1,
  isAngry: false, angerCounter: 0, isSick: false,
  theme: 'night', posX: 0, facingLeft: false, partnerId: null
};

let state = { ...defaultState };
let inSocialScene = false;

const dom = {
  themeBtn: document.getElementById('btn-theme'),
  stageLabel: document.getElementById('stage-label'),
  hudHealth: document.getElementById('hud-health'),
  hudHunger: document.getElementById('hud-hunger'),
  hudMood: document.getElementById('hud-mood'),
  screen: document.getElementById('screen'),
  playfield: document.getElementById('playfield'),
  petMover: document.getElementById('pet-mover'),
  sprite: document.getElementById('pet-sprite'),
  petContainer: document.getElementById('pet-container'),
  xpBar: document.getElementById('xp-bar'),
  barHealth: document.getElementById('bar-health'),
  barHunger: document.getElementById('bar-hunger'),
  barXp: document.getElementById('bar-xp'),
  eventLog: document.getElementById('event-log')
};

const SPRITES_BY_STAGE = {
  1: 'assets/ghost-stage1.svg',
  2: 'assets/ghost-stage2-monster.svg',
  3: 'assets/ghost-stage3-titan.svg'
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = { ...defaultState, ...JSON.parse(raw) };
  state.isAngry = false;
  state.angerCounter = 0;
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
    logEvent(`¡Evolucionó a Fase ${state.stage}!`);
  }
  updateUI();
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

  if (state.stage === 1) dom.stageLabel.textContent = 'FASE 1: ESPECTRO';
  else if (state.stage === 2) dom.stageLabel.textContent = 'FASE 2: CABALLERO';
  else dom.stageLabel.textContent = 'FASE 3: TITÁN REAL';

  dom.sprite.src = SPRITES_BY_STAGE[state.stage] || SPRITES_BY_STAGE[1];
  dom.sprite.classList.toggle('face-left', state.facingLeft && !inSocialScene);
  dom.hudMood.textContent = state.partnerId ? 'EN PAREJA ❤️' : 'NOBLE';
}

function applyEnvironment(mode) {
  dom.screen.classList.remove('env-park', 'env-battle', 'env-court');
  if (mode === 'PAIR') dom.screen.classList.add('env-park');
  else if (mode === 'BATTLE') dom.screen.classList.add('env-battle');
  else if (mode === 'PLAY') dom.screen.classList.add('env-court');
}

function resetEnvironment() {
  dom.screen.classList.remove('env-park', 'env-battle', 'env-court');
}

function patrolStep() {
  if (inSocialScene) return;
  const maxOffset = Math.max(30, (dom.playfield.clientWidth / 2) - 48);
  const step = (Math.floor(Math.random() * 2) + 1) * 18;
  const dir = Math.random() > 0.5 ? 1 : -1;
  let nextX = state.posX + (step * dir);
  if (nextX > maxOffset) nextX = maxOffset - 6;
  if (nextX < -maxOffset) nextX = -maxOffset + 6;

  state.facingLeft = nextX < state.posX;
  state.posX = nextX;
  dom.petMover.style.transform = `translateX(${state.posX}px)`;
  updateUI();
}

// Botones principales
document.getElementById('btn-feed').addEventListener('click', () => {
  state.hunger = Math.min(100, state.hunger + 25);
  gainXP(20);
  if (window.sfx) sfx.playItemSound();
  logEvent('Alimentado (+25 FD, +20 XP).');
  updateUI(); saveState();
});

document.getElementById('btn-heal').addEventListener('click', () => {
  state.health = Math.min(100, state.health + 30);
  state.isAngry = false;
  state.angerCounter = 0;
  if (window.sfx) sfx.heal();
  logEvent('Salud restaurada (+30 HP).');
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

// Tocar al personaje nunca lo enfurece
dom.petContainer.addEventListener('click', () => {
  state.isAngry = false;
  state.angerCounter = 0;
  gainXP(10);
  if (window.sfx) sfx.poke();
  logEvent('¡Saludo amistoso! (+10 XP)');
  updateUI(); saveState();
});

// --- Motor Social ---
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
      <strong>${sender.name}</strong> (Fase ${sender.stage})<br>
      solicita: <span style="color: var(--pixel-gold); font-weight: bold;">${modeText}</span>
    `;
    authBackdrop.classList.add('active');
  },
  onUpdateUI: () => { updateUI(); saveState(); },
  onLog: (msg) => logEvent(msg),
  onFX: () => {},
  onGainXP: (amt) => { gainXP(amt); saveState(); }
});

document.getElementById('my-peer-id').textContent = socialEngine.peerId;

function playSocialScene(otherPet, mode) {
  inSocialScene = true;
  applyEnvironment(mode);

  const guestMover = document.getElementById('guest-mover');
  const guestSprite = document.getElementById('guest-sprite');
  const guestFx = document.getElementById('guest-fx');

  guestSprite.src = SPRITES_BY_STAGE[otherPet.stage] || SPRITES_BY_STAGE[1];
  guestMover.style.display = 'flex';
  guestFx.textContent = mode === 'PAIR' ? '❤️ PARQUE' : (mode === 'BATTLE' ? '⚔️ SALÓN' : '⚽ CANCHA');

  const modeClass = mode === 'PAIR' ? 'scene-pair' : (mode === 'BATTLE' ? 'scene-battle' : 'scene-play');
  dom.playfield.classList.add('scene-active', modeClass);
  updateUI();

  setTimeout(() => {
    inSocialScene = false;
    dom.playfield.classList.remove('scene-active', 'scene-pair', 'scene-battle', 'scene-play');
    guestMover.style.display = 'none';
    guestFx.textContent = '';
    dom.petMover.style.transform = `translateX(${state.posX}px)`;
    resetEnvironment();
    updateUI();
  }, 4500);
}

const originalExecute = socialEngine.executeInteraction.bind(socialEngine);
socialEngine.executeInteraction = function(otherPet, mode) {
  if (mode === 'PAIR') {
    state.partnerId = otherPet.id;
    gainXP(30);
  }
  playSocialScene(otherPet, mode);
  originalExecute(otherPet, mode);
  updateUI();
  saveState();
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
      <div class="peer-meta">Fase ${peer.stage} • Estado: NOBLE</div>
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
updateUI();
setInterval(patrolStep, 2200);
setInterval(() => {
  state.hunger = Math.max(0, state.hunger - 1);
  updateUI(); saveState();
}, 8000);
logEvent('Sprites estilo Zelda y escenarios activos.');
