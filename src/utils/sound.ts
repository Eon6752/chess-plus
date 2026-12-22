export type ChessSoundType = 'move' | 'capture' | 'check' | 'castle' | 'gameStart' | 'gameOver' | 'illegal';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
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
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = 'triangle',
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 20), now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public play(sound: ChessSoundType) {
    if (!this.enabled) return;

    switch (sound) {
      case 'move':
        // Crisp modern tactile wooden tap
        this.playTone(230, 95, 0.065, 0.22, 'triangle');
        break;
      case 'capture':
        // Snappier double impact
        this.playTone(320, 110, 0.075, 0.28, 'triangle', 0);
        this.playTone(170, 70, 0.08, 0.22, 'sine', 0.018);
        break;
      case 'castle':
        this.playTone(230, 95, 0.06, 0.2, 'triangle', 0);
        this.playTone(250, 105, 0.06, 0.2, 'triangle', 0.085);
        break;
      case 'check':
        // Subtle modern alert chime
        this.playTone(587.33, 587.33, 0.12, 0.15, 'sine', 0);
        this.playTone(880, 860, 0.18, 0.14, 'sine', 0.055);
        break;
      case 'gameStart':
        this.playTone(392, 392, 0.11, 0.11, 'sine', 0);
        this.playTone(523.25, 523.25, 0.16, 0.12, 'sine', 0.07);
        break;
      case 'gameOver':
        this.playTone(523.25, 523.25, 0.14, 0.12, 'sine', 0);
        this.playTone(659.25, 659.25, 0.24, 0.14, 'sine', 0.09);
        break;
      case 'illegal':
        this.playTone(130, 90, 0.09, 0.16, 'sine', 0);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
