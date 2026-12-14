import {
  areSameSongStems,
  OST_TRACKS,
  type OstTrackId,
} from './ostCatalog';

export type SfxId =
  | 'ui_click'
  | 'dialogue_blip'
  | 'training_chime'
  | 'training_breakthrough'
  | 'training_fail'
  | 'whistle'
  | 'kick'
  | 'ball_touch'
  | 'ball_receive'
  | 'post_clank'
  | 'goal'
  | 'victory'
  | 'defeat';

export interface AudioVolumeState {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  isMuted: boolean;
}

interface AudioDeck {
  el: HTMLAudioElement;
  trackId: OstTrackId | null;
  gain: number;
  triedOggFallback: boolean;
}

class GameAudioEngine {
  private decks: [AudioDeck, AudioDeck] | null = null;
  private activeDeckIdx: 0 | 1 = 0;
  private currentTrackId: OstTrackId | null = null;
  private pendingTrackId: OstTrackId | null = null;
  private pendingHardCut = false;
  private pendingLoop = false;
  private isPaused = false;
  private fadeTimer: number | null = null;
  private duckMultiplier = 1;
  private duckResetTimer: number | null = null;
  private duckRampTimer: number | null = null;
  private sfxCtx: AudioContext | null = null;
  private sfxBus: AudioNode | null = null;
  private lastBlipAt = 0;
  private lastSfxAt: Partial<Record<SfxId, number>> = {};
  private audioUnlocked = false;
  private unlockListeners = new Set<(unlocked: boolean) => void>();
  private trackEndedListeners = new Set<(trackId: OstTrackId) => void>();
  private volumes: AudioVolumeState = {
    masterVolume: 0.7,
    bgmVolume: 0.1,
    sfxVolume: 0.15,
    isMuted: false,
  };
  private unlockBound = false;

  private ensureDecks(): [AudioDeck, AudioDeck] | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.decks) {
      const makeDeck = (deckIdx: 0 | 1): AudioDeck => {
        const el = new Audio();
        el.loop = false;
        el.preload = 'auto';
        const deck: AudioDeck = {
          el,
          trackId: null,
          gain: 0,
          triedOggFallback: false,
        };
        el.addEventListener('ended', () => {
          if (this.activeDeckIdx !== deckIdx || !deck.trackId) return;
          const finishedId = deck.trackId;
          this.currentTrackId = null;
          deck.gain = 0;
          this.trackEndedListeners.forEach((cb) => cb(finishedId));
        });
        el.addEventListener('error', () => {
          if (deck.triedOggFallback || !deck.trackId) return;
          const currentSrc = el.currentSrc || el.src;
          if (!/\.m4a(\?.*)?$/i.test(currentSrc)) return;
          deck.triedOggFallback = true;
          el.src = currentSrc.replace(/\.m4a(\?.*)?$/i, '.ogg$1');
          el.load();
          if (!this.isPaused && this.currentTrackId === deck.trackId) {
            void el
              .play()
              .then(() => this.markUnlocked())
              .catch(() => {});
          }
        });
        return deck;
      };
      this.decks = [makeDeck(0), makeDeck(1)];
    }
    return this.decks;
  }

  private markUnlocked() {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    this.unlockListeners.forEach((cb) => cb(true));
  }

  public isAudioUnlocked(): boolean {
    return this.audioUnlocked;
  }

  public subscribeUnlockState(listener: (unlocked: boolean) => void): () => void {
    this.unlockListeners.add(listener);
    return () => {
      this.unlockListeners.delete(listener);
    };
  }

  public subscribeTrackEnded(listener: (trackId: OstTrackId) => void): () => void {
    this.trackEndedListeners.add(listener);
    return () => {
      this.trackEndedListeners.delete(listener);
    };
  }

  public unlockWithGesture() {
    this.markUnlocked();
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (this.pendingTrackId && !this.isPaused) {
      const next = this.pendingTrackId;
      const hc = this.pendingHardCut;
      const lp = this.pendingLoop;
      this.pendingTrackId = null;
      this.pendingHardCut = false;
      this.pendingLoop = false;
      this.playBgm(next, { hardCut: hc, loop: lp });
    } else if (this.decks && this.currentTrackId && !this.isPaused) {
      const active = this.decks[this.activeDeckIdx];
      if (active.el.paused && active.trackId === this.currentTrackId) {
        this.applyDeckVolumes();
        void active.el.play().catch(() => {});
      }
    }
  }

  private ensureUnlockListener() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      this.unlockWithGesture();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private getBaseBgmVolume(): number {
    if (this.volumes.isMuted) return 0;
    return Math.max(
      0,
      Math.min(
        1,
        this.volumes.masterVolume *
          this.volumes.bgmVolume *
          0.65 *
          this.duckMultiplier
      )
    );
  }

  private applyDeckVolumes() {
    if (!this.decks) return;
    const base = this.getBaseBgmVolume();
    for (const deck of this.decks) {
      deck.el.volume = Math.max(0, Math.min(1, base * deck.gain));
    }
  }

  private getEffectiveSfxVolume(): number {
    if (this.volumes.isMuted) return 0;
    return Math.max(
      0,
      Math.min(1, this.volumes.masterVolume * this.volumes.sfxVolume)
    );
  }

  public updateVolumes(next: AudioVolumeState) {
    this.volumes = { ...next };
    this.applyDeckVolumes();
  }

  public getCurrentTrackId(): OstTrackId | null {
    return this.currentTrackId;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (!this.decks) return;
    const active = this.decks[this.activeDeckIdx];
    const inactive = this.decks[this.activeDeckIdx === 0 ? 1 : 0];
    if (paused) {
      active.el.pause();
      inactive.el.pause();
    } else if (this.currentTrackId && active.trackId === this.currentTrackId) {
      active.gain = 1;
      inactive.gain = 0;
      this.applyDeckVolumes();
      void active.el.play().catch(() => {
        this.pendingTrackId = this.currentTrackId;
      });
    }
  }

  private clearFadeTimer() {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  /**
   * Plays a BGM track with true two-deck overlap crossfading (or immediate hard cut).
   * Tracks finish cleanly without looping (`el.loop = false`).
   * Passing `null` smoothly fades out to dramatic silence.
   * Switching between Vocal & Instrumental stems of the same song syncs `currentTime`.
   */
  public playBgm(
    trackId: OstTrackId | null,
    options?: { hardCut?: boolean; loop?: boolean; fastCrossfade?: boolean }
  ) {
    const decks = this.ensureDecks();
    if (!decks) return;
    this.ensureUnlockListener();
    const hardCut = Boolean(options?.hardCut);
    const loop = Boolean(options?.loop);
    const fastCrossfade = Boolean(options?.fastCrossfade);

    // Dramatic silence
    if (trackId === null) {
      this.currentTrackId = null;
      this.pendingTrackId = null;
      this.pendingHardCut = false;
      this.pendingLoop = false;
      this.clearFadeTimer();
      const active = decks[this.activeDeckIdx];
      const other = decks[this.activeDeckIdx === 0 ? 1 : 0];
      other.el.loop = false;
      other.gain = 0;
      other.el.pause();
      active.el.loop = false;
      if (hardCut || active.el.paused || active.gain <= 0.01) {
        active.gain = 0;
        active.el.pause();
        this.applyDeckVolumes();
        return;
      }
      const startGain = active.gain;
      const steps = 14;
      let count = 0;
      this.fadeTimer = window.setInterval(() => {
        count += 1;
        active.gain = Math.max(0, startGain * (1 - count / steps));
        this.applyDeckVolumes();
        if (count >= steps) {
          this.clearFadeTimer();
          active.gain = 0;
          active.el.pause();
          this.applyDeckVolumes();
        }
      }, 35);
      return;
    }

    const active = decks[this.activeDeckIdx];
    if (this.currentTrackId === trackId && active.trackId === trackId) {
      active.el.loop = loop;
      if (!this.isPaused && active.el.paused) {
        active.gain = 1;
        this.applyDeckVolumes();
        void active.el
          .play()
          .then(() => this.markUnlocked())
          .catch(() => {
            this.pendingTrackId = trackId;
            this.pendingHardCut = hardCut;
            this.pendingLoop = loop;
          });
      }
      return;
    }

    // If the requested track is still alive on the outgoing deck mid-crossfade,
    // smoothly promote it back without resetting src or currentTime.
    const otherIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
    const otherDeck = decks[otherIdx];
    if (!hardCut && otherDeck.trackId === trackId && !otherDeck.el.paused) {
      this.currentTrackId = trackId;
      this.pendingTrackId = null;
      this.pendingHardCut = false;
      this.pendingLoop = false;
      this.clearFadeTimer();
      this.activeDeckIdx = otherIdx;
      otherDeck.el.loop = loop;
      active.el.loop = false;
      const startIn = otherDeck.gain;
      const startOut = active.el.paused ? 0 : active.gain;
      const steps = 10;
      let count = 0;
      this.fadeTimer = window.setInterval(() => {
        count += 1;
        const t = Math.min(1, count / steps);
        otherDeck.gain = startIn + (1 - startIn) * t;
        active.gain = Math.max(0, startOut * (1 - t));
        this.applyDeckVolumes();
        if (count >= steps) {
          this.clearFadeTimer();
          otherDeck.gain = 1;
          active.gain = 0;
          active.el.pause();
          this.applyDeckVolumes();
        }
      }, 30);
      return;
    }

    const track = OST_TRACKS[trackId];
    if (!track) return;

    const prevTrackId = this.currentTrackId;
    const isStemSwap = areSameSongStems(prevTrackId, trackId);
    const syncTime =
      isStemSwap && !active.el.paused && Number.isFinite(active.el.currentTime)
        ? active.el.currentTime
        : 0;

    this.currentTrackId = trackId;
    this.pendingTrackId = null;
    this.pendingHardCut = false;
    this.pendingLoop = false;
    this.clearFadeTimer();

    const nextIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
    const outgoing = decks[this.activeDeckIdx];
    const incoming = decks[nextIdx];
    this.activeDeckIdx = nextIdx;

    outgoing.el.loop = false;
    incoming.trackId = trackId;
    incoming.triedOggFallback = false;
    incoming.el.loop = loop;
    incoming.el.src = track.audioUrl.replace(/^\//, './');
    incoming.el.currentTime = 0;

    if (hardCut) {
      outgoing.gain = 0;
      outgoing.el.pause();
      incoming.gain = 1;
      this.applyDeckVolumes();
    } else {
      incoming.gain = 0.02;
      this.applyDeckVolumes();
    }

    if (this.isPaused) {
      outgoing.gain = 0;
      outgoing.el.pause();
      incoming.gain = 1;
      this.applyDeckVolumes();
      return;
    }

    const beginCrossfade = () => {
      if (this.currentTrackId !== trackId) return;
      if (hardCut) {
        outgoing.gain = 0;
        outgoing.el.pause();
        incoming.gain = 1;
        this.applyDeckVolumes();
        return;
      }
      const outStartGain = outgoing.el.paused ? 0 : outgoing.gain;
      const steps = isStemSwap || fastCrossfade ? 12 : 24;
      const stepMs = isStemSwap || fastCrossfade ? 32 : 45;
      let count = 0;
      this.fadeTimer = window.setInterval(() => {
        count += 1;
        const t = Math.min(1, count / steps);
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
        incoming.gain = eased;
        outgoing.gain = Math.max(0, outStartGain * (1 - eased));
        this.applyDeckVolumes();
        if (count >= steps) {
          this.clearFadeTimer();
          incoming.gain = 1;
          outgoing.gain = 0;
          outgoing.el.pause();
          this.applyDeckVolumes();
        }
      }, stepMs);
    };

    const startIncomingPlayback = () => {
      if (this.currentTrackId !== trackId) return;
      if (syncTime > 0.05) {
        try {
          const dur = incoming.el.duration;
          if (Number.isFinite(dur) && dur > 0) {
            incoming.el.currentTime = syncTime % dur;
          } else {
            incoming.el.currentTime = syncTime;
          }
        } catch {
          // Ignore seek errors on unloaded stream
        }
      }
      void incoming.el
        .play()
        .then(() => {
          this.markUnlocked();
          beginCrossfade();
        })
        .catch(() => {
          this.pendingTrackId = trackId;
          this.pendingHardCut = hardCut;
          this.pendingLoop = loop;
          incoming.gain = 1;
          outgoing.gain = 0;
          outgoing.el.pause();
          this.applyDeckVolumes();
        });
    };

    if (syncTime > 0.05) {
      const onLoaded = () => {
        incoming.el.removeEventListener('loadedmetadata', onLoaded);
        startIncomingPlayback();
      };
      incoming.el.addEventListener('loadedmetadata', onLoaded, { once: true });
      incoming.el.load();
    } else {
      startIncomingPlayback();
    }
  }

  /**
   * Temporarily ducks BGM down during big SFX moments (goals, whistles, fanfares).
   */
  public duckBgm(holdMs = 1200, targetLevel = 0.38) {
    if (typeof window === 'undefined') return;
    if (this.duckResetTimer !== null) {
      window.clearTimeout(this.duckResetTimer);
      this.duckResetTimer = null;
    }
    if (this.duckRampTimer !== null) {
      window.clearInterval(this.duckRampTimer);
      this.duckRampTimer = null;
    }
    this.duckMultiplier = Math.max(0.15, Math.min(1, targetLevel));
    this.applyDeckVolumes();

    this.duckResetTimer = window.setTimeout(() => {
      this.duckResetTimer = null;
      const start = this.duckMultiplier;
      const steps = 12;
      let count = 0;
      this.duckRampTimer = window.setInterval(() => {
        count += 1;
        this.duckMultiplier = start + (1 - start) * (count / steps);
        this.applyDeckVolumes();
        if (count >= steps) {
          if (this.duckRampTimer !== null) {
            window.clearInterval(this.duckRampTimer);
            this.duckRampTimer = null;
          }
          this.duckMultiplier = 1;
          this.applyDeckVolumes();
        }
      }, 40);
    }, holdMs);
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    if (!this.sfxCtx) {
      this.sfxCtx = new Ctx();
    }
    if (this.sfxCtx.state === 'suspended') {
      void this.sfxCtx.resume().catch(() => {});
    }
    return this.sfxCtx;
  }

  private getSfxBus(ctx: AudioContext): AudioNode {
    if (this.sfxBus) return this.sfxBus;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 4200;
    filter.Q.value = 0.7;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.12;

    filter.connect(compressor);
    compressor.connect(ctx.destination);
    this.sfxBus = filter;
    return filter;
  }

  public playSfx(sfxId: SfxId) {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.005) return;

    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (sfxId === 'dialogue_blip') {
      if (nowMs - this.lastBlipAt < 58) return;
      this.lastBlipAt = nowMs;
    }

    const minGapMs =
      sfxId === 'ball_touch'
        ? 65
        : sfxId === 'ball_receive'
          ? 85
          : sfxId === 'kick'
            ? 80
            : 0;
    if (minGapMs > 0) {
      const prevAt = this.lastSfxAt[sfxId] ?? 0;
      if (nowMs - prevAt < minGapMs) return;
      this.lastSfxAt[sfxId] = nowMs;
    }

    const ctx = this.getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    try {
      switch (sfxId) {
        case 'ui_click': {
          this.tone(ctx, t, 'triangle', 760, 520, 0.045, vol * 0.12);
          break;
        }
        case 'dialogue_blip': {
          const pitch = 520 + (Math.round(nowMs) % 5) * 28;
          this.tone(ctx, t, 'sine', pitch, pitch * 0.94, 0.032, vol * 0.05);
          break;
        }
        case 'training_chime': {
          this.tone(ctx, t, 'triangle', 523.25, 523.25, 0.14, vol * 0.14);
          this.tone(ctx, t + 0.09, 'triangle', 659.25, 659.25, 0.16, vol * 0.14);
          this.tone(ctx, t + 0.18, 'triangle', 783.99, 783.99, 0.24, vol * 0.16);
          break;
        }
        case 'training_breakthrough': {
          this.tone(ctx, t, 'triangle', 523.25, 523.25, 0.13, vol * 0.15);
          this.tone(ctx, t + 0.07, 'triangle', 659.25, 659.25, 0.14, vol * 0.15);
          this.tone(ctx, t + 0.14, 'triangle', 783.99, 783.99, 0.16, vol * 0.16);
          this.tone(ctx, t + 0.22, 'triangle', 1046.5, 1046.5, 0.44, vol * 0.18);
          this.tone(ctx, t + 0.22, 'sine', 1567.98, 1567.98, 0.42, vol * 0.11);
          this.tone(ctx, t + 0.32, 'sine', 2093.0, 2093.0, 0.34, vol * 0.08);
          break;
        }
        case 'training_fail': {
          this.tone(ctx, t, 'triangle', 185.0, 110.0, 0.2, vol * 0.14);
          this.tone(ctx, t, 'sine', 261.63, 185.0, 0.22, vol * 0.14);
          this.tone(ctx, t + 0.16, 'triangle', 138.59, 82.41, 0.32, vol * 0.14);
          break;
        }
        case 'whistle': {
          this.tone(ctx, t, 'sine', 2680, 2820, 0.12, vol * 0.11);
          this.tone(ctx, t + 0.11, 'sine', 2820, 2580, 0.16, vol * 0.12);
          this.tone(ctx, t + 0.28, 'sine', 2740, 2660, 0.18, vol * 0.1);
          break;
        }
        case 'ball_touch': {
          // Soft dull indoor futsal leather pass thud
          this.tone(ctx, t, 'sine', 142, 56, 0.055, vol * 0.14);
          this.tone(ctx, t, 'triangle', 96, 48, 0.04, vol * 0.05);
          break;
        }
        case 'ball_receive': {
          // Muffled cushion first-touch / trap
          this.tone(ctx, t, 'sine', 108, 52, 0.042, vol * 0.09);
          break;
        }
        case 'kick': {
          // Firmer warm shot thump without harsh transient
          this.tone(ctx, t, 'sine', 175, 54, 0.085, vol * 0.2);
          this.tone(ctx, t, 'triangle', 112, 48, 0.06, vol * 0.08);
          break;
        }
        case 'post_clank': {
          this.tone(ctx, t, 'triangle', 920, 580, 0.16, vol * 0.15);
          this.tone(ctx, t + 0.01, 'sine', 1380, 1040, 0.12, vol * 0.1);
          break;
        }
        case 'goal': {
          this.tone(ctx, t, 'triangle', 261.63, 261.63, 0.42, vol * 0.14);
          this.tone(ctx, t, 'sine', 329.63, 329.63, 0.42, vol * 0.12);
          this.tone(ctx, t + 0.14, 'triangle', 523.25, 523.25, 0.45, vol * 0.17);
          break;
        }
        case 'victory': {
          this.tone(ctx, t, 'triangle', 523.25, 523.25, 0.15, vol * 0.16);
          this.tone(ctx, t + 0.12, 'triangle', 659.25, 659.25, 0.15, vol * 0.16);
          this.tone(ctx, t + 0.24, 'triangle', 783.99, 783.99, 0.18, vol * 0.16);
          this.tone(ctx, t + 0.38, 'triangle', 1046.5, 1046.5, 0.35, vol * 0.18);
          break;
        }
        case 'defeat': {
          this.tone(ctx, t, 'triangle', 311.13, 293.66, 0.24, vol * 0.14);
          this.tone(ctx, t + 0.22, 'triangle', 261.63, 220.0, 0.38, vol * 0.16);
          break;
        }
      }
    } catch {
      // Ignore Web Audio errors on restricted environments
    }
  }

  private tone(
    ctx: AudioContext,
    startTime: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    peakGain: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        startTime + durationSec
      );
    }
    const attackSec = Math.min(0.014, durationSec * 0.35);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    osc.connect(gain);
    gain.connect(this.getSfxBus(ctx));
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors on closed contexts
      }
    };
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  }
}

export const audioEngine = new GameAudioEngine();
