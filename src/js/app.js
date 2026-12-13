
// --- Integración Motor Social v3.0 ---
const radarAlertBtn = document.getElementById('radar-alert');
const socialBackdrop = document.getElementById('social-backdrop');
const authBackdrop = document.getElementById('auth-backdrop');
let pendingRequest = null;

const socialEngine = new GhostSocialEngine(state, {
  onDiscovery: (profile) => {
    radarAlertBtn.style.display = 'block';
    sfx.poke();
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
    sfx.playItemSound();
  },
  onUpdateUI: () => { updateUI(); saveState(); },
  onLog: (msg) => logEvent(msg),
  onFX: (sym) => showFX(sym),
  onGainXP: (amt) => gainXP(amt)
});

document.getElementById('my-peer-id').textContent = socialEngine.peerId;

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
      <div class="peer-info">
        <strong>${peer.name}</strong>
        <span style="color: var(--pixel-gold);">Compat: ${compat}%</span>
      </div>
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
