import { SpectrumBin } from '../types';

/**
 * Computes a real-input radix-2 magnitude spectrum (DFT fallback for non-power-of-two lengths)
 * for the oscilloscope harmonic analyzer.
 */
export function computeMagnitudeSpectrum(
  samples: number[],
  sampleRateHz: number
): SpectrumBin[] {
  const n = samples.length;
  if (n < 8) return [];

  // Remove DC offset and apply a Hann window to suppress spectral leakage.
  const mean = samples.reduce((acc, v) => acc + v, 0) / n;
  const windowed = samples.map((v, i) => {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    return (v - mean) * hann;
  });

  const maxBin = Math.min(Math.floor(n / 2), 64);
  const bins: SpectrumBin[] = [];

  for (let k = 1; k <= maxBin; k++) {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      const angle = (2 * Math.PI * k * t) / n;
      re += windowed[t] * Math.cos(angle);
      im -= windowed[t] * Math.sin(angle);
    }
    const magnitude = (2 * Math.sqrt(re * re + im * im)) / n;
    bins.push({
      freqHz: (k * sampleRateHz) / n,
      magnitude,
    });
  }

  return bins;
}
