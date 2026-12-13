/**
 * Ghost Tamagotchi v3.0 - Versión Final Completa
 * Incluye: 3 Fases de evolución, patrulla autónoma, audio 8-bit y persistencia localStorage.
 */

const STORAGE_KEY = 'ghost_tamagotchi_save_v3';

const defaultState = {
    health: 100,
    hunger: 100,
    xp: 0,
    stage: 1,
    isAngry: false,
    angerCounter: 0,
    isSick: false,
    posX: 0,
    facingLeft: false,
    muted: false,
    lastSaved: Date.now()
};

let state = { ...defaultState };

const SPRITES = {
    stage1Normal: 'assets/ghost-stage1.svg',
    stage1Angry: 'assets/ghost-stage1-angry.svg',
    stage2Normal: 'assets/ghost-stage2-monster.svg',
    stage2Angry: 'assets/ghost-stage2-angry.svg',
    stage3Normal: 'assets/ghost-stage3-titan.svg',
    stage3Angry: 'assets/ghost-stage3-angry.svg'
};

const dom = {
    screen: document.getElementById('screen'),
    playfield: document.getElementById('playfield'),
    petMover: document.getElementById('pet-mover'),
    sprite: document.getElementById('pet-sprite'),
    petContainer: document.getElementById('pet-container'),
    fxLayer: document.getElementById('fx-layer'),
    statusLed: document.getElementById('status-led'),
    stageLabel: document.getElementById('stage-label'),
    hudHealth: document.getElementById('hud-health'),
    hudHunger: document.getElementById('hud-hunger'),
    hudMood: document.getElementById('hud-mood'),
    xpBar: document.getElementById('xp-bar'),
    barHealth: document.getElementById('bar-health'),
    barHunger: document.getElementById('bar-hunger'),
    barXp: document.getElementById('bar-xp'),
    eventLog: document.getElementById('event-log'),
    btnMute: document.getElementById('btn-mute'),
    saveIndicator: document.getElementById('save-indicator')
};

function saveState() {
    try {
        state.lastSaved = Date.now();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        dom.saveIndicator.classList.add('flash');
        setTimeout(() => dom.saveIndicator.classList.remove('flash'), 350);
    } catch (e) {
        console.warn('No se pudo guardar en localStorage:', e);
    }
}

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return false;

        const saved = JSON.parse(raw);
        state = { ...defaultState, ...saved };

        // Aplicar preferencia de sonido
        sfx.setMuted(state.muted);
        dom.btnMute.textContent = state.muted ? '🔇' : '🔊';
        dom.btnMute.classList.toggle('muted', state.muted);

        // Calcular desgaste leve mientras estuvo cerrado (1 punto de saciedad cada 2 minutos, máx 45)
        const elapsedMinutes = Math.floor((Date.now() - state.lastSaved) / 60000);
        if (elapsedMinutes > 1) {
            const hungerLoss = Math.min(45, Math.floor(elapsedMinutes / 2));
            state.hunger = Math.max(10, state.hunger - hungerLoss);
            logEvent(`Partida restaurada (ausente ${elapsedMinutes} min).`);
        } else {
            logEvent(`Partida cargada en Fase ${state.stage}.`);
        }

        return true;
    } catch (e) {
        console.warn('Error leyendo partida guardada:', e);
        return false;
    }
}

function logEvent(message) {
    dom.eventLog.textContent = `> ${message}`;
}

function showFX(symbol) {
    dom.fxLayer.classList.remove('active');
    void dom.fxLayer.offsetWidth;
    dom.fxLayer.textContent = symbol;
    dom.fxLayer.classList.add('active');
}

function updateUI() {
    dom.hudHealth.textContent = state.health;
    dom.hudHunger.textContent = state.hunger;
    dom.barHealth.value = state.health;
    dom.barHunger.value = state.hunger;
    dom.barXp.value = state.xp;
    dom.xpBar.style.width = `${state.xp}%`;

    dom.sprite.classList.remove('angry', 'hungry', 'sick', 'evolved', 'titan', 'face-left');
    dom.screen.classList.remove('state-angry', 'state-stage3');
    dom.statusLed.classList.remove('angry');
    dom.stageLabel.classList.remove('stage-3');

    if (state.facingLeft) {
        dom.sprite.classList.add('face-left');
    }

    if (state.stage === 1) {
        dom.stageLabel.textContent = 'FASE 1: ESPECTRO';
        dom.sprite.src = state.isAngry ? SPRITES.stage1Angry : SPRITES.stage1Normal;
    } else if (state.stage === 2) {
        dom.stageLabel.textContent = 'FASE 2: MONSTRUO';
        dom.sprite.classList.add('evolved');
        dom.sprite.src = state.isAngry ? SPRITES.stage2Angry : SPRITES.stage2Normal;
    } else if (state.stage === 3) {
        dom.stageLabel.textContent = 'FASE 3: TITÁN';
        dom.stageLabel.classList.add('stage-3');
        dom.screen.classList.add('state-stage3');
        dom.sprite.classList.add('titan');
        dom.sprite.src = state.isAngry ? SPRITES.stage3Angry : SPRITES.stage3Normal;
    }

    if (state.isAngry) {
        dom.sprite.classList.add('angry');
        dom.screen.classList.add('state-angry');
        dom.statusLed.classList.add('angry');
        dom.hudMood.textContent = 'BRAVO!';
    } else if (state.isSick) {
        dom.sprite.classList.add('sick');
        dom.hudMood.textContent = 'ENFERMO';
    } else if (state.hunger < 40) {
        dom.sprite.classList.add('hungry');
        dom.hudMood.textContent = 'HAMBRE';
    } else {
        if (state.stage === 3) dom.hudMood.textContent = 'SUPREMO';
        else if (state.stage === 2) dom.hudMood.textContent = 'PODEROSO';
        else dom.hudMood.textContent = 'MALVADO';
    }
}

function gainXP(amount) {
    if (state.stage >= 3) {
        state.xp = 100;
        return false;
    }

    state.xp = Math.min(100, state.xp + amount);

    if (state.xp >= 100) {
        if (state.stage === 1) {
            state.stage = 2;
            state.xp = 0;
            state.isAngry = false;
            state.angerCounter = 0;
            sfx.evolve();
            showFX('⚡FASE 2⚡');
            logEvent('¡Evolucionó a Monstruo Fase 2!');
            return true;
        } else if (state.stage === 2) {
            state.stage = 3;
            state.xp = 100;
            state.isAngry = false;
            state.angerCounter = 0;
            sfx.evolve();
            showFX('👑TITÁN👑');
            logEvent('¡EVOLUCIÓN MÁXIMA! Fase 3: Titán del Abismo.');
            return true;
        }
    }
    return false;
}

function patrolStep() {
    if (state.isSick) return;

    const maxOffset = Math.max(40, (dom.playfield.clientWidth / 2) - 52);
    const step = (Math.floor(Math.random() * 3) + 1) * 18;
    const direction = Math.random() > 0.5 ? 1 : -1;

    let nextX = state.posX + (step * direction);
    if (nextX > maxOffset) nextX = maxOffset - 16;
    if (nextX < -maxOffset) nextX = -maxOffset + 16;

    state.facingLeft = nextX < state.posX;
    state.posX = nextX;

    dom.petMover.style.transform = `translateX(${state.posX}px)`;
    updateUI();
}

// Control Mute
dom.btnMute.addEventListener('click', () => {
    const isMuted = sfx.toggleMute();
    state.muted = isMuted;
    dom.btnMute.textContent = isMuted ? '🔇' : '🔊';
    dom.btnMute.classList.toggle('muted', isMuted);
    if (!isMuted) sfx.poke();
    saveState();
});

// Interacción táctil
dom.petContainer.addEventListener('click', () => {
    dom.petContainer.classList.remove('poke-jump');
    void dom.petContainer.offsetWidth;
    dom.petContainer.classList.add('poke-jump');

    state.angerCounter += 1;

    if (state.angerCounter >= 3 && !state.isAngry) {
        state.isAngry = true;
        sfx.angry();
        showFX('💢');
        logEvent(`¡Lo molestaste demasiado! Fase ${state.stage} entró en modo furia.`);
    } else if (state.isAngry) {
        sfx.angry();
        showFX('🔥');
        logEvent('¡Sigue furioso! Usa CALMAR o ALIMENTAR.');
    } else {
        const evolved = gainXP(8);
        if (!evolved) {
            sfx.poke();
            showFX('✨+8');
            logEvent('Interacción directa (+8 EXP).');
        }
    }

    updateUI();
    saveState();
});

// Botones de acción
document.getElementById('btn-feed').addEventListener('click', () => {
    state.hunger = Math.min(100, state.hunger + 25);
    if (state.isAngry) {
        state.isAngry = false;
        state.angerCounter = 0;
    }
    const evolved = gainXP(20);
    if (!evolved) {
        sfx.feed();
        showFX('🍖+25');
        logEvent('Alimentado. Saciedad restaurada (+20 EXP).');
    }
    updateUI();
    saveState();
});

document.getElementById('btn-heal').addEventListener('click', () => {
    state.health = Math.min(100, state.health + 30);
    state.isSick = false;
    const evolved = gainXP(15);
    if (!evolved) {
        sfx.heal();
        showFX('💚+30');
        logEvent('Curado. Salud restaurada (+15 EXP).');
    }
    updateUI();
    saveState();
});

document.getElementById('btn-calm').addEventListener('click', () => {
    state.isAngry = false;
    state.angerCounter = 0;
    sfx.calm();
    showFX('❄️CALMA');
    logEvent('Estado de ira neutralizado.');
    updateUI();
    saveState();
});

document.getElementById('btn-reset').addEventListener('click', () => {
    const keepMuted = state.muted;
    state = { ...defaultState, muted: keepMuted, lastSaved: Date.now() };
    localStorage.removeItem(STORAGE_KEY);
    dom.petMover.style.transform = 'translateX(0px)';
    sfx.reset();
    showFX('🔄');
    logEvent('Memoria borrada. Simulador reiniciado a Fase 1.');
    updateUI();
});

// Bucle de desgaste cada 5 segundos con autoguardado
setInterval(() => {
    state.hunger = Math.max(0, state.hunger - 3);
    if (state.hunger === 0) {
        state.health = Math.max(0, state.health - 4);
        state.isSick = true;
    }
    if (state.health < 40) {
        state.isSick = true;
    }
    updateUI();
    saveState();
}, 5000);

setInterval(patrolStep, 2200);

// Inicializar cargando estado previo si existe
loadState();
dom.petMover.style.transform = `translateX(${state.posX}px)`;
updateUI();
