export type PulseEncoding = 'PWM' | 'NRZ' | 'SPIKE_TRAIN' | 'MANCHESTER';

export interface SimulationParams {
  cantorDepth: number;
  clockFreqHz: number;
  restingPotentialMv: number;
  thresholdMv: number;
  peakMv: number;
  refractoryPeriodMs: number;
  synapticNoise: number;
  couplingStrength: number;
  pulseEncoding: PulseEncoding;
}

export interface PulseDataPoint {
  timeMs: number;
  neuroVoltageMv: number;
  binSignal: number;
  unifiedNeuroBin: number;
  isSpike: boolean;
  inCantorSet: boolean;
}

export interface CantorInterval {
  start: number;
  end: number;
  depth: number;
  binaryCode: string;
  lengthLabel: string;
  pulseState: boolean;
}

export interface SpectrumBin {
  freqHz: number;
  magnitude: number;
}

export type AppSection = 'simulator' | 'cantor' | 'lfppi' | 'matrix' | 'apache';

export type LfppiCategory =
  | 'patentes'
  | 'secretos'
  | 'marcas'
  | 'denominaciones'
  | 'sanciones'
  | 'reformas';

export interface LfppiArticle {
  id: string;
  articles: string;
  title: string;
  category: LfppiCategory;
  summary: string;
  keyRules: string[];
  neurobinNote: string;
  reformTag?: string;
}

export type AssetLicenseKind =
  | 'software_apache2'
  | 'concept_draft'
  | 'math_spec'
  | 'trade_secret'
  | 'trademark_pending'
  | 'patent_excluded_review';

export type AssetLegalStatus =
  | 'declarado_local'
  | 'borrador_revision'
  | 'pendiente_busqueda_impi'
  | 'no_registrado'
  | 'en_evaluacion';

export interface IpAssetRecord {
  id: string;
  assetName: string;
  assetType: string;
  licenseKind: AssetLicenseKind;
  licenseLabel: string;
  holder: string;
  orcidOrRef: string;
  lfppiBasis: string;
  status: AssetLegalStatus;
  termNote: string;
  notes: string;
  updatedAt: string;
}

export interface LicenseCheckInput {
  rightType:
    | 'patente'
    | 'modelo_utilidad'
    | 'diseno_industrial'
    | 'esquema_trazado'
    | 'marca'
    | 'marca_colectiva'
    | 'marca_certificacion';
  filingDate: string;
  grantDate: string;
  licenseDurationYears: number;
  isExclusive: boolean;
  isFranchise: boolean;
  hasWrittenAgreement: boolean;
  hasProtectionLegend: boolean;
  exploitedOrImported: boolean;
}
