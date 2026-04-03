import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Van Krevelen Group Parameters
// Group: [F_d (J^0.5·cm^1.5/mol), V (cm³/mol), E_coh (J/mol)]
export const GROUPS: Record<string, [number, number, number]> = {
  '-CH2-': [270, 16.1, 4940],
  '-CH(CH3)-': [328, 21.5, 4940 + 1400],
  '-CH3': [438, 33.5, 4710],
  '-O- (ether)': [143, 3.8, 7120],
  '-COO- (ester)': [668, 18.0, 12100],
  '-C6H4- (p-phenylene)': [1504, 52.4, 31940],
  '-OH (terminal)': [462, 10.0, 29800],
};

export interface Diol {
  id: string;
  name: string;
  mw: number;
  groups: Record<string, number>;
  contribMw: number;
  symmetry: number;
  etherContent: number;
  branch: number;
  note: string;
  tmRef: number;
  crystFactor: number;
}

export const DIOLS: Record<string, Diol> = {
  EG: {
    id: 'EG',
    name: 'Ethylene Glycol',
    mw: 62.07,
    groups: { '-CH2-': 2, '-OH (terminal)': 2 },
    contribMw: 44.05,
    symmetry: 1.0,
    etherContent: 0,
    branch: 0,
    note: 'Original PET diol, high symmetry, strong crystallization tendency',
    tmRef: 185,
    crystFactor: 1.0,
  },
  DEG: {
    id: 'DEG',
    name: 'Diethylene Glycol',
    mw: 106.12,
    groups: { '-CH2-': 4, '-O- (ether)': 1, '-OH (terminal)': 2 },
    contribMw: 88.10,
    symmetry: 0.9,
    etherContent: 1,
    branch: 0,
    note: 'Contains ether bond, increases flexibility, moderately lowers Tm',
    tmRef: 55,
    crystFactor: 0.6,
  },
  BDO: {
    id: 'BDO',
    name: '1,4-Butanediol',
    mw: 90.12,
    groups: { '-CH2-': 4, '-OH (terminal)': 2 },
    contribMw: 72.10,
    symmetry: 1.0,
    etherContent: 0,
    branch: 0,
    note: 'Even-carbon symmetric diol, promotes crystallization, high Tm',
    tmRef: 155,
    crystFactor: 0.95,
  },
  HDO: {
    id: 'HDO',
    name: '1,6-Hexanediol',
    mw: 118.17,
    groups: { '-CH2-': 6, '-OH (terminal)': 2 },
    contribMw: 100.16,
    symmetry: 1.0,
    etherContent: 0,
    branch: 0,
    note: 'Even-carbon long-chain diol, strong crystallinity, high Tm',
    tmRef: 110,
    crystFactor: 0.85,
  },
  MPO: {
    id: 'MPO',
    name: '2-Methyl-1,3-propanediol',
    mw: 90.12,
    groups: { '-CH2-': 2, '-CH(CH3)-': 1, '-CH3': 1, '-OH (terminal)': 2 },
    contribMw: 72.10,
    symmetry: 0.5,
    etherContent: 0,
    branch: 1,
    note: 'Methyl branch disrupts regularity, significantly lowers Tm',
    tmRef: 15,
    crystFactor: 0.2,
  },
  PTMEG250: {
    id: 'PTMEG250',
    name: 'PTMEG 250',
    mw: 250.0,
    groups: { '-CH2-': 13, '-O- (ether)': 3, '-OH (terminal)': 2 },
    contribMw: 232.0,
    symmetry: 0.7,
    etherContent: 3,
    branch: 0,
    note: 'Polyether diol, greatly increases flexibility, low Tm and CED',
    tmRef: -5,
    crystFactor: 0.15,
  },
};

export const TPA = {
  name: 'Terephthalic Acid Unit',
  mwInEster: 132.12,
  groups: { '-C6H4- (p-phenylene)': 1, '-COO- (ester)': 2 },
};

export interface RepeatUnitParams {
  diol: string;
  mwRepeat: number;
  fTotal: number;
  vTotal: number;
  eCohTotal: number;
  delta: number;
  ced: number;
}

export function calcRepeatUnitParams(diolKey: string): RepeatUnitParams {
  const diol = DIOLS[diolKey];
  const allGroups: Record<string, number> = {};

  for (const [g, n] of Object.entries(diol.groups)) {
    if (g === '-OH (terminal)') continue;
    allGroups[g] = (allGroups[g] || 0) + n;
  }

  for (const [g, n] of Object.entries(TPA.groups)) {
    allGroups[g] = (allGroups[g] || 0) + n;
  }

  let fTotal = 0;
  let vTotal = 0;
  let eTotal = 0;

  for (const [g, n] of Object.entries(allGroups)) {
    const [f, v, e] = GROUPS[g];
    fTotal += n * f;
    vTotal += n * v;
    eTotal += n * e;
  }

  const mwRepeat = diol.contribMw + TPA.mwInEster;
  const delta = fTotal / vTotal;
  const ced = eTotal / vTotal;

  return {
    diol: diolKey,
    mwRepeat,
    fTotal,
    vTotal,
    eCohTotal: eTotal,
    delta,
    ced,
  };
}

export const REPEAT_PARAMS = Object.keys(DIOLS).reduce((acc, key) => {
  acc[key] = calcRepeatUnitParams(key);
  return acc;
}, {} as Record<string, RepeatUnitParams>);

export interface PredictionResult {
  tmPred: number;
  tmAvg: number;
  crystAvg: number;
  cedAvg: number;
  deltaAvg: number;
  mwRepeatAvg: number;
  nRepeat: number;
  ohv: number;
  sMix: number;
  composition: Record<string, number>;
}

export function predictTmMixed(composition: Record<string, number>, targetMn: number = 1500): PredictionResult {
  const diolKeys = Object.keys(composition).filter(k => composition[k] > 0);
  const total = diolKeys.reduce((sum, k) => sum + composition[k], 0);
  const x: Record<string, number> = {};
  diolKeys.forEach(k => { x[k] = composition[k] / total; });

  const tmAvg = diolKeys.reduce((sum, k) => sum + x[k] * DIOLS[k].tmRef, 0);
  const crystAvg = diolKeys.reduce((sum, k) => sum + x[k] * DIOLS[k].crystFactor, 0);

  let deltaCopoly = 0;
  for (let i = 0; i < diolKeys.length; i++) {
    for (let j = i + 1; j < diolKeys.length; j++) {
      const ki = diolKeys[i];
      const kj = diolKeys[j];
      const dDiff = REPEAT_PARAMS[ki].delta - REPEAT_PARAMS[kj].delta;
      deltaCopoly += x[ki] * x[kj] * Math.abs(dDiff) * 2.5;
    }
  }

  const sMix = -diolKeys.reduce((sum, k) => sum + (x[k] > 0 ? x[k] * Math.log(x[k]) : 0), 0);

  const tmPred = tmAvg * crystAvg - deltaCopoly * 8 - sMix * 15;
  const cedAvg = diolKeys.reduce((sum, k) => sum + x[k] * REPEAT_PARAMS[k].ced, 0);
  const deltaAvg = diolKeys.reduce((sum, k) => sum + x[k] * REPEAT_PARAMS[k].delta, 0);
  const mwRepeatAvg = diolKeys.reduce((sum, k) => sum + x[k] * REPEAT_PARAMS[k].mwRepeat, 0);
  const nRepeat = targetMn / mwRepeatAvg;
  const ohv = (2 * 56100) / targetMn;

  return {
    tmPred,
    tmAvg,
    crystAvg,
    cedAvg,
    deltaAvg,
    mwRepeatAvg,
    nRepeat,
    ohv,
    sMix,
    composition: x,
  };
}
