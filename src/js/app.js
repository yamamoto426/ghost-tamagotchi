const STORAGE_KEY = 'colombia_monster_v4_state';

const defaultState = {
  health: 100,
  hunger: 100,
  xp: 0,
  stage: 1, // 1 a 5 evoluciones
  coins: 150,
  species: 'leopardo',
  rarity: 'madera',
  skin: 'clasica',
  mood: 'normal', // normal, feliz, triste, enojado, furioso, enfermo
  unlocked: ['leopardo_madera'],
  posX: 0,
  facingLeft: false,
  partnerId: null
};

let state = { ...defaultState };
let selectedDexRarity = 'madera';
let inSocialScene = false;

const dom = {
  speciesLabel: document.getElementById('species-label'),
  stageLabel: document.getElementById('stage-label'),
  hudHealth: document.getElementById('hud-health'),
  hudHunger: document.getElementById('hud-hunger'),
  hudMood: document.getElementById('hud-mood'),
  hudCoins: document.getElementById('hud-coins'),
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
  eventLog: document.getElementById('event-log'),
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = { ...defaultState, ...JSON.parse(raw) };
}

function showFX(text) {
  dom.fxLayer.textContent = text;
  setTimeout(() => {
    if (dom.fxLayer.textContent === text) dom.fxLayer.textContent = '';
  }, 1400);
}

function logEvent(msg) {
  dom.eventLog.textContent = `> ${msg}`;
}

function gainXP(amount) {
  const rar = MonsterCatalog.RARITIES[state.rarity] || MonsterCatalog.RARITIES.madera;
  const totalXp = Math.round(amount * rar.mult);
  state.coins += Math.max(5, Math.round(totalXp / 2));

  if (state.stage >= 5) return;
  state.xp += totalXp;
  const maxXp = state.stage * 100;
  if (state.xp >= maxXp) {
    state.stage++;
    state.xp = 0;
    state.mood = 'feliz';
    if (window.sfx) sfx.evolve();
    showFX('✨EVOLUCIÓN✨'); triggerPetAnim('anim-evolve', true);
    logEvent(`¡Evolucionó a ${MonsterCatalog.EVOLUTION_NAMES[state.stage - 1]}!`);
  }
}


function syncAutoMood(forceHappy = false) {
  if (state.health < 35) {
    state.mood = 'enfermo';
  } else if (state.hunger < 25) {
    state.mood = 'furioso';
  } else if (state.hunger < 50 || state.health < 60) {
    state.mood = 'triste';
  } else if (forceHappy || (state.hunger >= 80 && state.health >= 80)) {
    state.mood = 'feliz';
  } else {
    state.mood = 'normal';
  }
}


function triggerPetAnim(animClass, shake = false) {
  const sprite = dom.petContainer ? dom.petContainer.querySelector('img') : null;
  if (sprite) {
    sprite.classList.remove('anim-bounce', 'anim-lunge', 'anim-evolve');
    void sprite.offsetWidth;
    sprite.classList.add(animClass);
    setTimeout(() => sprite.classList.remove(animClass), 950);
  }
  if (shake && dom.screen) {
    dom.screen.classList.remove('screen-shake');
    void dom.screen.offsetWidth;
    dom.screen.classList.add('screen-shake');
    setTimeout(() => dom.screen.classList.remove('screen-shake'), 400);
  }
}

const SPECIES_BIOMES = {
  oso:      { id: 'andina',   label: '🏔️ ANDINA' },
  condor:   { id: 'andina',   label: '🏔️ ANDINA' },
  pinscher: { id: 'andina',   label: '🏔️ ANDINA' },
  guacamaya:{ id: 'caribe',   label: '🏖️ CARIBE' },
  capibara: { id: 'caribe',   label: '🏖️ CARIBE' },
  loro:     { id: 'pacifica', label: '🌧️ PACÍFICA' },
  pitbull:  { id: 'pacifica', label: '🌧️ PACÍFICA' },
  leopardo: { id: 'amazonia', label: '🌴 AMAZONÍA' },
  titi:     { id: 'amazonia', label: '🌴 AMAZONÍA' },
  conejo:   { id: 'llanos',   label: '🌅 LLANOS' }
};

function syncSpeciesBiome() {
  const screenEl = (typeof dom !== 'undefined' && dom.screen) ? dom.screen : document.querySelector('.screen, #screen');
  if (!screenEl) return;

  const spKey = (state.species || 'leopardo').toLowerCase();
  let matched = SPECIES_BIOMES.amazonia;
  for (const [k, val] of Object.entries(SPECIES_BIOMES)) {
    if (spKey.includes(k)) {
      matched = val;
      break;
    }
  }

  screenEl.classList.remove('biome-andina', 'biome-caribe', 'biome-pacifica', 'biome-amazonia', 'biome-llanos');
  screenEl.classList.add('biome-' + matched.id);

  let badge = document.getElementById('biome-badge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'biome-badge';
    screenEl.appendChild(badge);
  }
  badge.textContent = matched.label;
}

function ensure3DShadow() {
  const container = (typeof dom !== 'undefined' && dom.petContainer) ? dom.petContainer : document.getElementById('pet-container');
  if (container && !document.getElementById('pet-3d-shadow')) {
    const sh = document.createElement('div');
    sh.id = 'pet-3d-shadow';
    container.appendChild(sh);
  }
}

function updateUI() {
  ensure3DShadow();
  syncSpeciesBiome();
  syncAutoMood();
  const sp = MonsterCatalog.SPECIES_LIST.find(s => s.id === state.species) || MonsterCatalog.SPECIES_LIST[0];
  const rar = MonsterCatalog.RARITIES[state.rarity] || MonsterCatalog.RARITIES.madera;

  dom.speciesLabel.textContent = `${sp.name.toUpperCase()} • ${rar.name.toUpperCase()}`;
  dom.speciesLabel.style.color = rar.accent;
  dom.stageLabel.textContent = MonsterCatalog.EVOLUTION_NAMES[state.stage - 1] || 'FASE 1';

  dom.hudHealth.textContent = state.health;
  dom.hudHunger.textContent = state.hunger;
  dom.hudCoins.textContent = state.coins;
  dom.hudMood.textContent = state.mood.toUpperCase();

  dom.barHealth.value = state.health;
  dom.barHunger.value = state.hunger;

  const maxXp = state.stage * 100;
  dom.barXp.max = maxXp;
  dom.barXp.value = state.xp;
  dom.xpBar.style.width = `${Math.min(100, (state.xp / maxXp) * 100)}%`;

  // Renderizado dinámico del Monster pixel art definido
  dom.sprite.src = MonsterCatalog.buildMonsterSVG(
    state.species,
    state.rarity,
    state.stage,
    state.mood,
    'clasica'
  );

  dom.sprite.className = `pet-sprite mood-${state.mood}`;
  if (state.facingLeft && !inSocialScene) dom.sprite.classList.add('face-left');
}

function applyEnvironment(mode) {
  dom.screen.classList.remove('env-park', 'env-battle', 'env-court');
  if (mode === 'PAIR') dom.screen.classList.add('env-park');
  else if (mode === 'BATTLE') dom.screen.classList.add('env-battle');
  else if (mode === 'PLAY') dom.screen.classList.add('env-court');
}

function patrolStep() {
  if (inSocialScene) return;
  const maxOffset = Math.max(26, (dom.playfield.clientWidth / 2) - 46);
  const step = (Math.floor(Math.random() * 2) + 1) * 16;
  const dir = Math.random() > 0.5 ? 1 : -1;
  let nextX = state.posX + (step * dir);
  if (nextX > maxOffset) nextX = maxOffset - 6;
  if (nextX < -maxOffset) nextX = -maxOffset + 6;

  state.facingLeft = nextX < state.posX;
  state.posX = nextX;
  dom.petMover.style.transform = `translateX(${state.posX}px)`;
  updateUI();
}

// --- Sonido global en TODOS los botones ---
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn && btn.id !== 'btn-feed' && btn.id !== 'btn-heal' && window.sfx) {
    sfx.click();
  }
});

// Botón Silenciar / Activar Audio
document.getElementById('btn-sound').addEventListener('click', (e) => {
  if (!window.sfx) return;
  sfx.muted = !sfx.muted;
  e.currentTarget.textContent = sfx.muted ? '🔇' : '🔊';
  if (!sfx.muted) sfx.click();
});

// Botón Alimentar (con sonido dedicado)
document.getElementById('btn-feed').addEventListener('click', () => {
  state.hunger = Math.min(100, state.hunger + 25);
  state.mood = 'feliz';
  gainXP(25);
  if (window.sfx) sfx.feed();
  showFX('🍖 +25 FD');
  logEvent('¡Qué rico! Tu Monster está feliz.');
  updateUI(); saveState();
});

// Botón Curar
document.getElementById('btn-heal').addEventListener('click', () => {
  state.health = Math.min(100, state.health + 30);
  state.mood = 'normal';
  if (window.sfx) sfx.heal();
  showFX('💚 +30 HP');
  logEvent('Salud restaurada por completo.');
  updateUI(); saveState();
});

// Acciones directas: Acariciar y Entrenar
const btnPet = document.getElementById('btn-pet');
if (btnPet) {
  btnPet.addEventListener('click', () => {
    if (window.sfx) sfx.click();
    state.xp += 10;
    state.coins += 2;
    syncAutoMood(true);
    showFX('❤️ +10 XP'); triggerPetAnim('anim-bounce');
    logEvent('¡Caricia recibida! Tu Monster está feliz (+10 XP, +2 monedas).');
    updateUI(); saveState();
  });
}

const btnTrain = document.getElementById('btn-train');
if (btnTrain) {
  btnTrain.addEventListener('click', () => {
    if (state.hunger < 20 || state.health < 30) {
      logEvent('⚠️ Está muy cansado o hambriento para entrenar. ¡Aliméntalo primero!');
      showFX('⚠️ SIN ENERGÍA'); triggerPetAnim('anim-lunge', true);
      return;
    }
    if (window.sfx) sfx.click();
    state.hunger = Math.max(0, state.hunger - 12);
    state.xp += 25;
    syncAutoMood();
    showFX('⚔️ +25 XP'); triggerPetAnim('anim-lunge', true);
    logEvent('¡Entrenamiento completado! +25 XP de evolución (-12% Saciedad).');
    updateUI(); saveState();
  });
}

// Tocar al Monster (nunca se enfurece)
dom.petContainer.addEventListener('click', () => {
  state.mood = 'feliz';
  gainXP(15);
  if (window.sfx) sfx.poke();
  showFX('❤️ +15 XP');
  logEvent('¡Caricia recibida! Suma XP y monedas.');
  updateUI(); saveState();
});

// Reiniciar
document.getElementById('btn-reset').addEventListener('click', () => {
  state = { ...defaultState };
  localStorage.removeItem(STORAGE_KEY);
  dom.petMover.style.transform = 'translateX(0px)';
  if (window.sfx) sfx.reset();
  logEvent('Partida reiniciada.');
  updateUI();
});

// --- MonsterDex (Tabla de Compra, Selección y Colección) ---
const dexBackdrop = document.getElementById('dex-backdrop');

let selectedDexStage = 1;

function renderDexModal() {
  const rarityBar = document.getElementById('rarity-bar');
  rarityBar.innerHTML = '';

  Object.values(MonsterCatalog.RARITIES).forEach(rar => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `rarity-chip ${selectedDexRarity === rar.id ? 'active' : ''}`;
    chip.style.borderColor = selectedDexRarity === rar.id ? rar.accent : '#334155';
    chip.textContent = `${rar.name} (x${rar.mult})`;
    chip.addEventListener('click', () => {
      selectedDexRarity = rar.id;
      renderDexModal();
    });
    rarityBar.appendChild(chip);
  });

  const stageBar = document.getElementById('stage-bar');
  if (stageBar) {
    stageBar.innerHTML = '';
    const shortStages = ['F1 Cría', 'F2 Juvenil', 'F3 Guerrero', 'F4 Guardián', 'F5 Titán'];
    shortStages.forEach((label, idx) => {
      const stageNum = idx + 1;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `rarity-chip ${selectedDexStage === stageNum ? 'active' : ''}`;
      chip.style.borderColor = selectedDexStage === stageNum ? '#38bdf8' : '#334155';
      chip.style.fontSize = '0.68rem';
      chip.textContent = label;
      chip.addEventListener('click', () => {
        selectedDexStage = stageNum;
        renderDexModal();
      });
      stageBar.appendChild(chip);
    });
  }

  const grid = document.getElementById('dex-grid');
  grid.innerHTML = '';
  const rar = MonsterCatalog.RARITIES[selectedDexRarity];
  const isGolden = rar.id === 'golden';
  const stageTitle = MonsterCatalog.EVOLUTION_NAMES[selectedDexStage - 1] || `Fase ${selectedDexStage}`;

  MonsterCatalog.SPECIES_LIST.forEach(sp => {
    const key = `${sp.id}_${rar.id}`;
    const isUnlocked = state.unlocked.includes(key);
    const isEquipped = state.species === sp.id && state.rarity === rar.id;
    const totalCost = sp.price + rar.price;
    const thumbSrc = MonsterCatalog.buildMonsterSVG(sp.id, rar.id, selectedDexStage, 'normal', 'clasica');

    const card = document.createElement('div');
    card.style.cssText = `
      background: ${isGolden ? 'linear-gradient(160deg, #1e1b18 0%, #29200b 100%)' : '#0f172a'};
      border: 1.5px solid ${isEquipped ? '#38bdf8' : (isGolden ? '#eab308' : rar.color)};
      border-radius: 10px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      box-shadow: ${isGolden ? '0 0 12px rgba(234, 179, 8, 0.25)' : 'none'};
    `;

    card.innerHTML = `
      <div style="width:76px; height:76px; display:flex; align-items:center; justify-content:center; background:radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 70%); border-radius:8px; margin-bottom:4px;">
        <img src="${thumbSrc}" style="width:72px; height:72px; object-fit:contain;" alt="${sp.name}">
      </div>
      <strong style="font-size:0.78rem; color:#f8fafc; line-height:1.15;">${sp.name}</strong>
      <span style="color:${rar.accent}; font-size:0.65rem; font-weight:bold; margin-top:2px;">${rar.name.toUpperCase()}</span>
      <span style="color:#94a3b8; font-size:0.6rem; margin-bottom:6px;">${stageTitle}</span>
      <div style="font-size:0.7rem; margin-bottom:6px; color:#e2e8f0;">
        ${isEquipped ? '⭐ ACTIVO' : (isUnlocked ? '✓ Desbloqueado' : `🟡 ${totalCost}`)}
      </div>
      <button type="button" class="btn-mini" data-sp="${sp.id}" data-rar="${rar.id}" data-cost="${totalCost}" style="width:100%; padding:5px 4px; font-size:0.68rem;">
        ${isEquipped ? 'EN USO' : (isUnlocked ? 'USAR' : 'COMPRAR')}
      </button>
    `;

    grid.appendChild(card);
  });

  grid.querySelectorAll('.btn-mini').forEach(btn => {
    btn.addEventListener('click', () => {
      const spId = btn.dataset.sp;
      const rarId = btn.dataset.rar;
      const cost = Number(btn.dataset.cost);
      const key = `${spId}_${rarId}`;

      if (state.unlocked.includes(key)) {
        state.species = spId;
        state.rarity = rarId;
        state.stage = 1;
        state.xp = 0;
        logEvent(`Seleccionaste a ${spId.toUpperCase()} (${rarId.toUpperCase()}).`);
      } else if (state.coins >= cost) {
        state.coins -= cost;
        state.unlocked.push(key);
        state.species = spId;
        state.rarity = rarId;
        state.stage = 1;
        state.xp = 0;
        if (window.sfx) sfx.buy();
        logEvent(`¡Desbloqueado ${spId.toUpperCase()} ${rarId.toUpperCase()}!`);
      } else {
        logEvent(`Monedas insuficientes (necesitas 🟡 ${cost}).`);
        return;
      }
      updateUI();
      saveState();
      renderDexModal();
    });
  });
}

document.getElementById('btn-dex').addEventListener('click', () => {
  renderDexModal();
  dexBackdrop.classList.add('active');
});
document.getElementById('btn-close-dex').addEventListener('click', () => dexBackdrop.classList.remove('active'));

// --- Motor Social con Animación de Conexión ---
const radarAlertBtn = document.getElementById('radar-alert');
const socialBackdrop = document.getElementById('social-backdrop');
const authBackdrop = document.getElementById('auth-backdrop');
let pendingRequest = null;

const socialEngine = new GhostSocialEngine(state, {
  onDiscovery: (profile) => {
    radarAlertBtn.style.display = 'block';
    if (window.sfx) sfx.connect();
    logEvent(`¡Radar! ${profile.name} detectado.`);
  },
  onActionRequest: (sender, mode) => {
    pendingRequest = { sender, mode };
    const modeText = socialEngine.translateMode(mode).toUpperCase();
    document.getElementById('auth-body').innerHTML = `
      <strong>${sender.name}</strong> (Fase ${sender.stage})<br>
      quiere conectar para: <span style="color: var(--pixel-gold); font-weight: bold;">${modeText}</span>
    `;
    authBackdrop.classList.add('active');
  },
  onUpdateUI: () => { updateUI(); saveState(); },
  onLog: (msg) => logEvent(msg),
  onFX: (sym) => showFX(sym),
  onGainXP: (amt) => { gainXP(amt); saveState(); }
});

document.getElementById('my-peer-id').textContent = socialEngine.peerId;

function playConnectionAnimation(otherPet, mode) {
  inSocialScene = true;
  applyEnvironment(mode);
  if (window.sfx) sfx.connect();

  const guestMover = document.getElementById('guest-mover');
  const guestSprite = document.getElementById('guest-sprite');
  const guestFx = document.getElementById('guest-fx');

  guestSprite.src = MonsterCatalog.buildMonsterSVG(
    otherPet.species || 'capibara',
    otherPet.rarity || 'esmeralda',
    otherPet.stage || 1,
    'feliz',
    'clasica'
  );
  guestMover.style.display = 'flex';
  triggerPetAnim(mode === 'BATTLE' ? 'anim-lunge' : 'anim-bounce', mode === 'BATTLE');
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
    applyEnvironment('PAIR');
    updateUI();
  }, 4800);
}

const originalExecute = socialEngine.executeInteraction.bind(socialEngine);
socialEngine.executeInteraction = function(otherPet, mode) {
  if (mode === 'PAIR') {
    state.partnerId = otherPet.id;
    state.mood = 'feliz';
    gainXP(35);
  }
  playConnectionAnimation(otherPet, mode);
  originalExecute(otherPet, mode);
  updateUI();
  saveState();
};

function renderNearbyList() {
  const listEl = document.getElementById('nearby-list');
  if (socialEngine.nearbyPets.size === 0) {
    listEl.innerHTML = '<p class="empty-msg">Abre otra pestaña o dispositivo para conectar...</p>';
    return;
  }
  listEl.innerHTML = '';
  socialEngine.nearbyPets.forEach((peer) => {
    const card = document.createElement('div');
    card.className = 'peer-card';
    card.innerHTML = `
      <div class="peer-info"><strong>${peer.name}</strong><span style="color: var(--pixel-gold);">Fase ${peer.stage}</span></div>
      <div class="peer-actions">
        <button type="button" class="btn-mini" data-act="PAIR" data-id="${peer.id}">❤️ Parque</button>
        <button type="button" class="btn-mini" data-act="BATTLE" data-id="${peer.id}">⚔️ Batalla</button>
        <button type="button" class="btn-mini" data-act="PLAY" data-id="${peer.id}">⚽ Cancha</button>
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

document.getElementById('btn-social').addEventListener('click', () => {
  radarAlertBtn.style.display = 'none';
  renderNearbyList();
  socialBackdrop.classList.add('active');
});
radarAlertBtn.addEventListener('click', () => {
  radarAlertBtn.style.display = 'none';
  renderNearbyList();
  socialBackdrop.classList.add('active');
});
document.getElementById('btn-close-social').addEventListener('click', () => socialBackdrop.classList.remove('active'));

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

// Registro de Service Worker para modo App Offline (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Arranque
loadState();
updateUI();
setInterval(patrolStep, 2300);
setInterval(() => {
  state.hunger = Math.max(0, state.hunger - 1);
  if (state.hunger === 0) {
    state.health = Math.max(0, state.health - 2);
  }
  syncAutoMood();
  updateUI();
}, 9000);

let activeClash = null;

window.startBattleClash = function(otherPet, engineRef) {
  const screenEl = (typeof dom !== 'undefined' && dom.screen) ? dom.screen : document.querySelector('.screen, #screen');
  if (!screenEl) return;

  let hud = document.getElementById('clash-hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'clash-hud';
    hud.innerHTML = '<div class="clash-top"><span id="clash-label">⚔️ ¡PULSA ⚔️ RÁPIDO!</span><span id="clash-timer">5.0s</span></div><div class="clash-track"><div id="clash-fill"></div></div>';
    screenEl.appendChild(hud);
  }

  const fillEl = document.getElementById('clash-fill');
  const timerEl = document.getElementById('clash-timer');
  const trainBtn = document.getElementById('btn-train');

  const myRar = (window.MonsterCatalog && MonsterCatalog.RARITIES[state.rarity]) || { mult: 1.0 };
  const enemyRar = (window.MonsterCatalog && MonsterCatalog.RARITIES[otherPet.rarity]) || { mult: 1.0 };

  const tapGain = 5.5 + (myRar.mult * 2.2) + ((state.stage || 1) * 0.6);
  const enemyDrain = 1.6 + (enemyRar.mult * 0.9) + ((otherPet.stage || 1) * 0.35);

  let progress = 50;
  let timeLeft = 5.0;

  hud.classList.add('active');
  if (trainBtn) trainBtn.classList.add('battle-pulse');
  logEvent(`⚔️ ¡Duelo contra ${otherPet.name}! Toca ⚔️ sin parar.`);

  if (activeClash && activeClash.interval) clearInterval(activeClash.interval);

  const finishClash = (won) => {
    clearInterval(activeClash.interval);
    activeClash = null;
    hud.classList.remove('active');
    if (trainBtn) trainBtn.classList.remove('battle-pulse');

    if (won) {
      const rewardCoins = Math.round(25 * myRar.mult);
      state.coins = (state.coins || 0) + rewardCoins;
      if (engineRef && engineRef.onGainXP) engineRef.onGainXP(35);
      showFX(`🏆 VICTORIA +🟡${rewardCoins}`);
      if (typeof triggerPetAnim === 'function') triggerPetAnim('anim-evolve', true);
      logEvent(`¡Ganaste el duelo contra ${otherPet.name}! +35 XP y +${rewardCoins} monedas.`);
    } else {
      state.health = Math.max(10, state.health - 15);
      showFX('💥 DERROTA');
      if (typeof triggerPetAnim === 'function') triggerPetAnim('anim-lunge', true);
      logEvent(`${otherPet.name} ganó el choque de poder. Salud -15%.`);
    }
    if (typeof updateUI === 'function') updateUI();
    if (typeof saveState === 'function') saveState();
  };

  activeClash = {
    tap: () => {
      progress = Math.min(100, progress + tapGain);
      fillEl.style.width = progress + '%';
      if (window.sfx && sfx.play) sfx.play(520, 'square', 0.05);
      if (typeof triggerPetAnim === 'function') triggerPetAnim('anim-lunge', true);
      if (progress >= 100) finishClash(true);
    },
    interval: setInterval(() => {
      timeLeft = Math.max(0, timeLeft - 0.1);
      progress = Math.max(0, progress - enemyDrain);
      fillEl.style.width = progress + '%';
      timerEl.textContent = timeLeft.toFixed(1) + 's';

      if (progress <= 0) {
        finishClash(false);
      } else if (timeLeft <= 0) {
        finishClash(progress >= 50);
      }
    }, 100)
  };
};

document.addEventListener('DOMContentLoaded', () => {
  const trainBtn = document.getElementById('btn-train');
  if (trainBtn) {
    trainBtn.addEventListener('click', (e) => {
      if (activeClash) {
        e.stopImmediatePropagation();
        activeClash.tap();
      }
    }, true);
  }
});