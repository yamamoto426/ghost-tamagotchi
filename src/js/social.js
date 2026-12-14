class GhostSocialEngine {
  constructor(petState, callbacks) {
    this.petState = petState;
    this.onDiscovery = callbacks.onDiscovery;
    this.onActionRequest = callbacks.onActionRequest;
    this.onUpdateUI = callbacks.onUpdateUI;
    this.onLog = callbacks.onLog;
    this.onFX = callbacks.onFX;
    this.onGainXP = callbacks.onGainXP;

    this.peerId = 'GH-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    this.nearbyPets = new Map();
    this.partnerId = petState.partnerId || null;

    this.radarChannel = new BroadcastChannel('ghost_tamagotchi_v3_radar');
    this.initListeners();
  }

  initListeners() {
    this.radarChannel.onmessage = (event) => {
      const { type, sender, payload } = event.data;
      if (!sender || sender.id === this.peerId) return;

      if (type === 'PING_RADAR') {
        this.registerPeer(sender);
        this.sendSignal('PONG_RADAR', sender.id, {});
      } else if (type === 'PONG_RADAR') {
        this.registerPeer(sender);
      } else if (type === 'INTERACTION_REQ' && payload.targetId === this.peerId) {
        this.onActionRequest(sender, payload.mode);
      } else if (type === 'INTERACTION_RES' && payload.targetId === this.peerId) {
        this.handleResponse(sender, payload.mode, payload.accepted);
      }
    };

    setInterval(() => {
      this.sendSignal('PING_RADAR', 'ALL', {});
      this.cleanStalePeers();
    }, 4000);
  }

  getMyProfile() {
    return {
      id: this.peerId,
      name: `Espectro-${this.peerId.slice(-2)}`,
      stage: this.petState.stage,
      health: this.petState.health,
      mood: this.petState.isSick ? 'INFECTADO' : (this.petState.isAngry ? 'BRAVO' : 'NOBLE'),
      partnerId: this.partnerId
    };
  }

  registerPeer(profile) {
    const isNew = !this.nearbyPets.has(profile.id);
    this.nearbyPets.set(profile.id, { ...profile, lastSeen: Date.now() });
    if (isNew) this.onDiscovery(profile);
  }

  cleanStalePeers() {
    const now = Date.now();
    for (const [id, peer] of this.nearbyPets.entries()) {
      if (now - peer.lastSeen > 12000) this.nearbyPets.delete(id);
    }
  }

  sendSignal(type, targetId, extraPayload) {
    this.radarChannel.postMessage({
      type,
      sender: this.getMyProfile(),
      payload: { targetId, ...extraPayload }
    });
  }

  requestInteraction(targetId, mode) {
    this.sendSignal('INTERACTION_REQ', targetId, { mode });
    this.onLog(`Solicitud de ${this.translateMode(mode)} enviada...`);
  }

  respondInteraction(targetId, mode, accepted) {
    this.sendSignal('INTERACTION_RES', targetId, { mode, accepted });
    if (accepted) {
      const peer = this.nearbyPets.get(targetId) || { id: targetId, name: targetId, stage: 1, health: 80 };
      this.executeInteraction(peer, mode);
    }
  }

  handleResponse(sender, mode, accepted) {
    if (!accepted) {
      this.onLog(`${sender.name} rechazó la solicitud.`);
      return;
    }
    this.executeInteraction(sender, mode);
  }

  executeInteraction(otherPet, mode) {
    if (mode === 'PAIR') {
      this.partnerId = otherPet.id;
      this.petState.partnerId = otherPet.id;
      this.onFX('❤️PAREJA❤️');
      this.onLog(`Vínculo formado con ${otherPet.name}`);
    } else if (mode === 'BATTLE') {
      if (typeof window.startBattleClash === 'function') {
        window.startBattleClash(otherPet, this);
        return;
      }
      const myRar = (window.MonsterCatalog && MonsterCatalog.RARITIES[this.petState.rarity]) || { mult: 1.0 };
      const enemyRar = (window.MonsterCatalog && MonsterCatalog.RARITIES[otherPet.rarity]) || { mult: 1.0 };
      const myPower = Math.round(((this.petState.stage * 35) + this.petState.health) * myRar.mult);
      const enemyPower = Math.round(((otherPet.stage * 35) + otherPet.health) * enemyRar.mult);
      if (myPower >= enemyPower) {
        const rewardCoins = Math.round(25 * myRar.mult);
        this.petState.coins = (this.petState.coins || 0) + rewardCoins;
        this.onGainXP(35);
        this.onFX(`⚔️ VICTORIA +🟡${rewardCoins}`);
        this.onLog(`¡Victoria sobre ${otherPet.name}! +35 XP y +${rewardCoins} monedas.`);
      } else {
        this.petState.health = Math.max(10, this.petState.health - 15);
        this.onFX('💥 DERROTA');
        this.onLog(`Derrota ante ${otherPet.name}. Salud -15%.`);
      }
    } else if (mode === 'PLAY') {
      this.onGainXP(15);
      this.petState.isAngry = false;
      this.onFX('🎮JUGANDO');
      this.onLog(`Diversión con ${otherPet.name}. +15 XP`);
    }
    this.onUpdateUI();
  }

  translateMode(mode) {
    return { PAIR: 'Emparejar', BATTLE: 'Batalla', PLAY: 'Jugar' }[mode] || mode;
  }
}
