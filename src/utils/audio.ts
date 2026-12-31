let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

export async function playBinaryPulseTrain(
  bits: string,
  onBitIndex?: (index: number | null) => void,
  shouldStop?: () => boolean
): Promise<void> {
  const ctx = getAudioContext();
  const bitDurationMs = 95;

  for (let i = 0; i < bits.length; i++) {
    if (shouldStop?.()) break;
    onBitIndex?.(i);

    const isOne = bits[i] === '1';
    if (ctx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isOne ? 'square' : 'sine';
      osc.frequency.value = isOne ? 880 : 220;
      gain.gain.setValueAtTime(isOne ? 0.045 : 0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + bitDurationMs / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + bitDurationMs / 1000);
    }

    await new Promise((resolve) => setTimeout(resolve, bitDurationMs));
  }

  onBitIndex?.(null);
}
