class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.07, 'triangle', 0.1, 0, 780);
  }

  public playLaneSwitch() {
    this.playTone(300, 0.08, 'sine', 0.06, 0, 440);
  }

  public playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.13, 0.08);
    this.playTone(783.99, 0.18, 'triangle', 0.15, 0.16);
    this.playTone(1046.5, 0.25, 'sine', 0.14, 0.24);
  }

  public playWrong() {
    this.playTone(260, 0.18, 'sawtooth', 0.08, 0, 190);
    this.playTone(190, 0.26, 'sawtooth', 0.08, 0.15, 130);
  }

  public playBoxPickup() {
    this.playTone(880, 0.09, 'sine', 0.11, 0);
    this.playTone(1174.66, 0.16, 'sine', 0.11, 0.07);
  }

  public playPoliceChirp() {
    this.playTone(720, 0.12, 'square', 0.05, 0, 960);
    this.playTone(960, 0.14, 'square', 0.05, 0.12, 680);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.14, idx * 0.11);
    });
    this.playTone(1046.5, 0.45, 'sine', 0.16, 0.46);
  }

  public playCaught() {
    this.playTone(440, 0.18, 'sawtooth', 0.09, 0, 320);
    this.playTone(320, 0.18, 'sawtooth', 0.09, 0.18, 220);
    this.playTone(220, 0.45, 'sawtooth', 0.1, 0.36, 140);
  }
}

export const soundEngine = new SoundEngine();
