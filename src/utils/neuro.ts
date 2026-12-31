import { PulseDataPoint, SimulationParams } from '../types';
import { isPointInCantorSet } from './cantor';

export const DEFAULT_SIMULATION_PARAMS: SimulationParams = {
  cantorDepth: 4,
  clockFreqHz: 25,
  restingPotentialMv: -70,
  thresholdMv: -55,
  peakMv: 30,
  refractoryPeriodMs: 4,
  synapticNoise: 0.15,
  couplingStrength: 0.5,
  pulseEncoding: 'PWM',
};

interface NeuronState {
  v: number;
  refractoryRemaining: number;
}

export const SIMULATION_DT_MS = 0.5;

export function createBioDigitalSimulator(
  params: SimulationParams
): (timeMs: number) => PulseDataPoint {
  const neuron: NeuronState = {
    v: params.restingPotentialMv,
    refractoryRemaining: 0,
  };

  return (timeMs: number): PulseDataPoint => {
    const normalizedTime = ((timeMs % 1000) + 1000) % 1000 / 1000;
    const { inSet } = isPointInCantorSet(normalizedTime, params.cantorDepth);

    const cantorDrive = inSet ? 18.0 : 3.0;
    const noise = (Math.random() - 0.5) * 8.0 * params.synapticNoise;
    const inputCurrent = cantorDrive + noise + Math.sin(timeMs * 0.05) * 5.0;

    let isSpike = false;

    if (neuron.refractoryRemaining > 0) {
      neuron.refractoryRemaining -= SIMULATION_DT_MS;
      neuron.v = params.restingPotentialMv - 5.0;
    } else {
      const tau = 10.0;
      const dv = (-(neuron.v - params.restingPotentialMv) + inputCurrent) / tau * SIMULATION_DT_MS;
      neuron.v += dv;

      if (neuron.v >= params.thresholdMv) {
        neuron.v = params.peakMv;
        neuron.refractoryRemaining = params.refractoryPeriodMs;
        isSpike = true;
      }
    }

    const neuroVoltageMv = neuron.v;
    const clockPeriodMs = 1000 / Math.max(1, params.clockFreqHz);
    const phase = (((timeMs % clockPeriodMs) + clockPeriodMs) % clockPeriodMs) / clockPeriodMs;

    let binSignal = 0;
    switch (params.pulseEncoding) {
      case 'PWM': {
        const duty = inSet ? 0.75 : 0.25;
        binSignal = phase < duty ? 1 : 0;
        break;
      }
      case 'MANCHESTER': {
        binSignal = phase < 0.5 ? 1 : 0;
        break;
      }
      case 'SPIKE_TRAIN': {
        binSignal = isSpike ? 1 : 0;
        break;
      }
      case 'NRZ': {
        binSignal = inSet ? 1 : 0;
        break;
      }
    }

    const mappedBinVoltage =
      params.restingPotentialMv + binSignal * (params.peakMv - params.restingPotentialMv);
    const unifiedNeuroBin =
      (1 - params.couplingStrength) * neuroVoltageMv +
      params.couplingStrength * mappedBinVoltage;

    return {
      timeMs,
      neuroVoltageMv,
      binSignal,
      unifiedNeuroBin,
      isSpike,
      inCantorSet: inSet,
    };
  };
}
