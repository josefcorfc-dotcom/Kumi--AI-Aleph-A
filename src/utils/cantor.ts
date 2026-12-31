import { CantorInterval } from '../types';

export const CANTOR_FRACTAL_DIMENSION = Math.log(2) / Math.log(3);

export const CONCEPT_H = 0.9998;
export const CONCEPT_EPSILON = 0.994;

export function generateCantorIntervals(depth: number): CantorInterval[] {
  const safeDepth = Math.max(0, Math.min(Math.floor(depth), 7));
  let intervals: Array<{ start: number; end: number; code: string }> = [
    { start: 0, end: 1, code: '' },
  ];

  for (let d = 1; d <= safeDepth; d++) {
    const next: Array<{ start: number; end: number; code: string }> = [];
    for (const inv of intervals) {
      const len = (inv.end - inv.start) / 3;
      next.push({ start: inv.start, end: inv.start + len, code: `${inv.code}0` });
      next.push({ start: inv.end - len, end: inv.end, code: `${inv.code}1` });
    }
    intervals = next;
  }

  const denom = Math.pow(3, safeDepth);
  return intervals.map((inv) => {
    const code = inv.code.length === 0 ? '0' : inv.code;
    const pulseState = inv.code.length > 0 ? inv.code[inv.code.length - 1] === '1' : true;
    return {
      start: inv.start,
      end: inv.end,
      depth: safeDepth,
      binaryCode: code,
      lengthLabel: safeDepth === 0 ? '1' : `1/${denom}`,
      pulseState,
    };
  });
}

export function isPointInCantorSet(t: number, depth: number): { inSet: boolean; code: string } {
  let currentT = ((t % 1) + 1) % 1;
  let code = '';
  for (let i = 0; i < depth; i++) {
    currentT *= 3;
    const digit = Math.floor(currentT);
    if (digit === 1) {
      return { inSet: false, code: `${code}X` };
    }
    code += digit === 0 ? '0' : '1';
    currentT -= digit;
  }
  return { inSet: true, code: code || '0' };
}

export interface HammingThresholdMetrics {
  m: number;
  maxMismatchH: number;
  maxMismatchEpsilon: number;
  minBetaH: number;
  minBetaEpsilon: number;
  differs: boolean;
}

/**
 * Exact integer bounds from β = 1 - d/m >= t  <=>  d <= floor(m * (1 - t)).
 * For H = 0.9998 (1 - H = 1/5000) and ε = 0.9940 (1 - ε = 3/500).
 */
export function computeHammingBounds(
  m: number,
  hThreshold: number = CONCEPT_H,
  epsilonThreshold: number = CONCEPT_EPSILON
): HammingThresholdMetrics {
  const safeM = Math.max(1, Math.floor(m));
  // Use rational exact arithmetic when using default H / ε to avoid IEEE-754 drift.
  const maxMismatchH =
    hThreshold === CONCEPT_H
      ? Math.floor(safeM / 5000)
      : Math.floor(safeM * (1 - hThreshold) + 1e-12);
  const maxMismatchEpsilon =
    epsilonThreshold === CONCEPT_EPSILON
      ? Math.floor((safeM * 3) / 500)
      : Math.floor(safeM * (1 - epsilonThreshold) + 1e-12);

  return {
    m: safeM,
    maxMismatchH,
    maxMismatchEpsilon,
    minBetaH: 1 - maxMismatchH / safeM,
    minBetaEpsilon: 1 - maxMismatchEpsilon / safeM,
    differs: maxMismatchH !== maxMismatchEpsilon,
  };
}
