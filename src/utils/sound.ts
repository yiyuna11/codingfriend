/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundEngine {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioCtx();
      } catch (e) {
        console.error('AudioContext is not supported on this browser', e);
      }
    }
    // resume audio context if suspended (common browser security constraint)
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playSuccess() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Play a cheerful "ding-dong" major arpeggio
    this.playNote(523.25, now, 0.15, 'sine'); // C5
    this.playNote(659.25, now + 0.1, 0.15, 'sine'); // E5
    this.playNote(783.99, now + 0.2, 0.3, 'sine'); // G5
  }

  playError() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Play a low gentle "boop-boop" tone
    this.playNote(220, now, 0.12, 'triangle'); // A3
    this.playNote(196, now + 0.12, 0.25, 'triangle'); // G3
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Tiny wooden click sound
    this.playNote(800, now, 0.05, 'sine', 0.1);
  }

  playWin() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Orchestral upward fanfare sound
    const notes = [
      { f: 261.63, d: 0.12, s: 0 }, // C4
      { f: 329.63, d: 0.12, s: 0.1 }, // E4
      { f: 392.00, d: 0.12, s: 0.2 }, // G4
      { f: 523.25, d: 0.5, s: 0.3 }, // C5
    ];

    notes.forEach((n) => {
      this.playNote(n.f, now + n.s, n.d, 'triangle', 0.1);
    });
  }

  private playNote(freq: number, start: number, duration: number, type: OscillatorType = 'sine', maxGain: number = 0.15) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(maxGain, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch (e) {
      console.warn('Failed to play tone', e);
    }
  }
}

export const sounds = new SoundEngine();
