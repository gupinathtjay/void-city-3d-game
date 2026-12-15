/**
 * Procedural Web Audio API Sound Synthesizer for VOID CITY
 * Generates 100% synthesized sound effects: eating pops, whooshes, vortex rumbles,
 * level up fanfares, countdown beeps, and UI clicks without external asset dependencies.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private isAmbiencePlaying = false;
  private isInitialized = false;

  private sfxVolume = 0.8;
  private ambienceVolume = 0.4;
  private masterVolume = 0.8;

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = this.ambienceVolume;
      this.ambienceGain.connect(this.masterGain);

      this.isInitialized = true;
    } catch {
      // Audio not supported or blocked
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolumes(master: number, sfx: number, music: number) {
    this.masterVolume = Math.max(0, Math.min(1, master));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.ambienceVolume = Math.max(0, Math.min(1, music));

    if (this.masterGain) this.masterGain.gain.value = this.masterVolume;
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
    if (this.ambienceGain) this.ambienceGain.gain.value = this.ambienceVolume;
  }

  // Play suction/eat pop with pitch tied to object tier
  public playConsumeSound(tier: number, isPlayer: boolean = true) {
    if (!this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Pitch calculation: tier 1 (high pitch pop ~580Hz) to tier 5 (deep heavy sub-bass ~90Hz)
      const baseFreq = tier === 1 ? 520 : tier === 2 ? 380 : tier === 3 ? 240 : tier === 4 ? 140 : 80;
      const endFreq = baseFreq * 0.4;
      const duration = tier >= 4 ? 0.35 : 0.16;
      const volumeMultiplier = isPlayer ? 1.0 : 0.45;

      osc.type = tier >= 4 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

      gain.gain.setValueAtTime(0.3 * volumeMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Lowpass filter for punchiness
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(tier >= 4 ? 800 : 1800, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);

      // Add a sub-crunch for tier 3+ objects (vehicles, buildings)
      if (tier >= 3 && isPlayer) {
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(75, now);
        subOsc.frequency.exponentialRampToValueAtTime(25, now + duration * 1.2);
        subGain.gain.setValueAtTime(0.4, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.2);

        subOsc.connect(subGain);
        subGain.connect(this.sfxGain);
        subOsc.start(now);
        subOsc.stop(now + duration * 1.3);
      }
    } catch {
      // Audio error suppressed
    }
  }

  // Tier up celebration sound
  public playTierUpSound() {
    if (!this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const notes = [330, 440, 554, 659]; // E4, A4, C#5, E5
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const startTime = now + idx * 0.07;
        const noteDuration = 0.22;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration);

        osc.connect(gain);
        gain.connect(this.sfxGain!);

        osc.start(startTime);
        osc.stop(startTime + noteDuration + 0.05);
      });
    } catch {
      // Suppressed
    }
  }

  // Competitor hole eaten sound!
  public playHoleEatenSound() {
    if (!this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);

      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.65);
    } catch {
      // Suppressed
    }
  }

  // Start match countdown beep
  public playCountdownBeep(isFinal: boolean = false) {
    if (!this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(isFinal ? 880 : 440, now);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.4 : 0.18));

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + (isFinal ? 0.45 : 0.2));
    } catch {
      // Suppressed
    }
  }

  // UI button click
  public playClickSound() {
    if (!this.ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Suppressed
    }
  }

  // Start continuous ambient sci-fi drone / gravity vortex hum
  public startAmbientHum() {
    if (!this.ctx || !this.ambienceGain || this.isAmbiencePlaying) return;
    this.resume();

    try {
      const now = this.ctx.currentTime;
      this.ambientOsc = this.ctx.createOscillator();
      this.ambientFilter = this.ctx.createBiquadFilter();

      this.ambientOsc.type = 'sawtooth';
      this.ambientOsc.frequency.setValueAtTime(65, now);

      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.setValueAtTime(140, now);
      this.ambientFilter.Q.setValueAtTime(3, now);

      this.ambientOsc.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambienceGain);

      this.ambientOsc.start(now);
      this.isAmbiencePlaying = true;
    } catch {
      // Suppressed
    }
  }

  // Modulate ambient drone based on hole size
  public updateAmbientForRadius(radius: number) {
    if (!this.ctx || !this.ambientFilter || !this.ambientOsc) return;
    try {
      const cutoff = Math.min(300, 120 + radius * 12);
      this.ambientFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.2);
    } catch {
      // Suppressed
    }
  }

  public stopAmbientHum() {
    if (this.ambientOsc && this.isAmbiencePlaying) {
      try {
        this.ambientOsc.stop();
        this.ambientOsc.disconnect();
      } catch {
        // Suppressed
      }
      this.ambientOsc = null;
      this.isAmbiencePlaying = false;
    }
  }
}

export const soundEngine = new SoundEngine();
