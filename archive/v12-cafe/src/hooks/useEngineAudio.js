import { useRef } from 'react';

// Real-Time Web Audio API V12 Atmospheric Engine Synthesizer
export const useEngineAudio = () => {
  const audioCtxRef = useRef(null);
  const idleOscBankRef = useRef([]);
  const idleGainRef = useRef(null);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  };

  // 1. Ignition & Continuous Idle Hum
  const startEngineSound = () => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      // Stop any existing idle oscillators
      stopIdleHum();

      // Crank & Ignition Burst
      const crankGain = ctx.createGain();
      crankGain.gain.setValueAtTime(0.01, now);
      crankGain.gain.exponentialRampToValueAtTime(0.3, now + 0.25);
      crankGain.gain.exponentialRampToValueAtTime(0.12, now + 0.8);
      crankGain.connect(ctx.destination);

      // Starter crank sound
      const crankOsc = ctx.createOscillator();
      crankOsc.type = 'sawtooth';
      crankOsc.frequency.setValueAtTime(45, now);
      crankOsc.frequency.exponentialRampToValueAtTime(140, now + 0.35);
      crankOsc.frequency.exponentialRampToValueAtTime(75, now + 0.8);

      const crankFilter = ctx.createBiquadFilter();
      crankFilter.type = 'lowpass';
      crankFilter.frequency.setValueAtTime(600, now);
      crankFilter.frequency.exponentialRampToValueAtTime(1800, now + 0.35);
      crankFilter.frequency.exponentialRampToValueAtTime(450, now + 0.8);

      crankOsc.connect(crankFilter);
      crankFilter.connect(crankGain);

      crankOsc.start(now);
      crankOsc.stop(now + 0.8);

      // Continuous low-frequency V12 idle vibration
      const idleGain = ctx.createGain();
      idleGain.gain.setValueAtTime(0.001, now);
      idleGain.gain.exponentialRampToValueAtTime(0.05, now + 0.8);
      idleGain.connect(ctx.destination);
      idleGainRef.current = idleGain;

      // 12-cylinder idle rumble (multi-harmonic)
      const oscA = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.setValueAtTime(48, now + 0.8);

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(96, now + 0.8);

      const idleFilter = ctx.createBiquadFilter();
      idleFilter.type = 'lowpass';
      idleFilter.frequency.setValueAtTime(320, now + 0.8);

      oscA.connect(idleFilter);
      oscB.connect(idleFilter);
      idleFilter.connect(idleGain);

      oscA.start(now + 0.8);
      oscB.start(now + 0.8);

      idleOscBankRef.current = [oscA, oscB];
    } catch (e) {
      console.warn('Audio synthesis not supported or prevented by policy', e);
    }
  };

  const stopIdleHum = () => {
    try {
      if (idleGainRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        idleGainRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      }
      setTimeout(() => {
        idleOscBankRef.current.forEach(osc => {
          try { osc.stop(); } catch(e){}
        });
        idleOscBankRef.current = [];
      }, 350);
    } catch (e) {}
  };

  // 2. High-Rev Throttle Blast (Up to 8,500 RPM)
  const revEngine = (targetRpm = 8500) => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      const duration = 1.6;

      const baseFreq = 65 + (targetRpm / 9000) * 160;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.05, now);
      masterGain.gain.exponentialRampToValueAtTime(0.38, now + 0.3);
      masterGain.gain.exponentialRampToValueAtTime(0.06, now + duration);
      masterGain.connect(ctx.destination);

      // Bank 1 (Low growl)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(baseFreq * 0.5, now);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, now + 0.38);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.6, now + duration);

      // Bank 2 (High harmonic scream)
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.3, now + 0.38);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.1, now + duration);

      // Dynamic resonance filter
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(700, now);
      filter.frequency.exponentialRampToValueAtTime(3600, now + 0.38);
      filter.frequency.exponentialRampToValueAtTime(500, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn('Audio synthesis rev failed', e);
    }
  };

  // 3. Engine Shutdown
  const stopEngineSound = () => {
    stopIdleHum();
  };

  return { startEngineSound, revEngine, stopEngineSound };
};
