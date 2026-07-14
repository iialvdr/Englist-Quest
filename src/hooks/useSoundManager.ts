import { useCallback, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import bgmAdventureFile from '@/assets/music/bgm_adventure.mp3';
import bgmBossFile from '@/assets/music/bgm_boss.mp3';
import clickFile from '@/assets/audio/click.mp3';

const bgmTracks = {
  adventure: bgmAdventureFile,
  boss: bgmBossFile,
};

const bgmAudio = typeof Audio !== 'undefined' ? new Audio(bgmTracks.adventure) : null;
if (bgmAudio) bgmAudio.loop = true;

let currentBgmTrack: 'adventure' | 'boss' = 'adventure';

// Pre-fetch the click audio file as an ArrayBuffer (does not require AudioContext yet)
let clickAudioBuffer: AudioBuffer | null = null;
let clickBufferLoading = false;
let clickArrayBufferPromise: Promise<ArrayBuffer | null> | null = null;

if (typeof window !== 'undefined') {
  clickArrayBufferPromise = fetch(clickFile)
    .then(res => res.arrayBuffer())
    .catch(() => null);
}

// Global AudioContext
let globalAudioCtx: AudioContext | null = null;

// Clean up global audio objects during Vite HMR (Hot Module Replacement)
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.src = '';
    }
    if (globalAudioCtx) {
      globalAudioCtx.close();
    }
  });
}

type SoundType = 'click' | 'success' | 'error' | 'level_up' | 'hit';

export function useSoundManager() {
  const { state } = useGame();

  useEffect(() => {
    // Initialize audio context only on first interaction
    const initAudio = () => {
      if (!globalAudioCtx) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        globalAudioCtx = ctx;

        // Decode the click audio buffer once the context is ready
        if (!clickAudioBuffer && !clickBufferLoading && clickArrayBufferPromise) {
          clickBufferLoading = true;
          clickArrayBufferPromise.then(arrayBuffer => {
            if (arrayBuffer) {
              // Copy buffer because decodeAudioData might consume it
              const bufferCopy = arrayBuffer.slice(0);
              ctx.decodeAudioData(bufferCopy, (buffer) => {
                clickAudioBuffer = buffer;
                clickBufferLoading = false;
              }, () => {
                clickBufferLoading = false;
              });
            }
          });
        }
      } else if (globalAudioCtx.state === 'suspended') {
        globalAudioCtx.resume();
      }
      
      if (bgmAudio && state.musicEnabled && bgmAudio.paused) {
        bgmAudio.play().catch(() => {});
      }

      window.removeEventListener('click', initAudio);
    };
    window.addEventListener('click', initAudio);
    return () => window.removeEventListener('click', initAudio);
  }, [state.musicEnabled]);

  useEffect(() => {
    if (!bgmAudio) return;
    
    bgmAudio.volume = state.settings.musicVolume ?? 0.5;
    
    if (state.musicEnabled) {
      bgmAudio.play().catch(() => {});
    } else {
      bgmAudio.pause();
    }
  }, [state.musicEnabled, state.settings.musicVolume]);

  const playSound = useCallback((type: SoundType) => {
    if (!state.soundEnabled || !globalAudioCtx) return;

    const ctx = globalAudioCtx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    const volume = state.settings.sfxVolume ?? 0.7;

    switch (type) {
      case 'click':
        if (clickAudioBuffer) {
          const source = ctx.createBufferSource();
          source.buffer = clickAudioBuffer;
          source.connect(gainNode);
          
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          
          source.start(ctx.currentTime);
          // Only play the first 2 seconds
          source.stop(ctx.currentTime + 2);
        } else {
          // Fallback for the very first click while the audio buffer is still decoding
          osc.type = 'sine';
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
          gainNode.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.05);
        }
        break;
      case 'success':
        // Two ascending notes
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(volume * 0.6, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
        break;
      case 'error':
        // Low buzzer
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
        break;
      case 'level_up':
        // Arpeggio
        osc.type = 'square';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.setValueAtTime(400, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(500, ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(800, ctx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(volume * 0.3, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
        break;
      case 'hit':
        // Noise-like hit (low frequency rapid drop)
        osc.type = 'square';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(volume, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.1);
        break;
    }
  }, [state.soundEnabled, state.settings.sfxVolume]);

  const setBgmTrack = useCallback((track: 'adventure' | 'boss') => {
    if (!bgmAudio || currentBgmTrack === track) return;
    
    const wasPlaying = !bgmAudio.paused;
    currentBgmTrack = track;
    bgmAudio.src = bgmTracks[track];
    
    if (wasPlaying && state.musicEnabled) {
      bgmAudio.play().catch(() => {});
    }
  }, [state.musicEnabled]);

  return { playSound, setBgmTrack };
}
