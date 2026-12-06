export type BankId = 'ocbc' | 'dbs' | 'uob';

export interface OCBCConfig {
  baseRatePct: number;
  tier1Cap: number;
  tier2Size: number;
  minSalary: number;
  minSpend: number;
  minInsureAnnual: number;
  minInvest: number;
  growMinBalance: number;
  rates: {
    salary: [number, number];
    save: [number, number];
    spend: [number, number];
    insure: [number, number];
    invest: [number, number];
    grow: [number, number];
  };
}

export interface DBSConfig {
  baseRatePct: number;
  capOneCategory: number;
  capTwoPlusCategories: number;
  minTotalTransactions: number;
  midTotalTransactions: number;
  highTotalTransactions: number;
  youngAdultRatePct: number;
  youngAdultCap: number;
  grid: {
    low: [number, number, number];
    mid: [number, number, number];
    high: [number, number, number];
  };
}

export interface UOBConfig {
  baseRatePct: number;
  minSpend: number;
  minSalary: number;
  requiredGiroCount: number;
  tier1Cap: number;
  tier2Size: number;
  tier3Size: number;
  fallBelowFeeMonthly: number;
  fallBelowThreshold: number;
  routes: {
    spendOnly: [number, number, number, number];
    spendAndGiro: [number, number, number, number];
    spendAndSalary: [number, number, number, number];
  };
}

export interface RateConfig {
  lastUpdatedLabel: string;
  ocbc: OCBCConfig;
  dbs: DBSConfig;
  uob: UOBConfig;
}

export const DEFAULT_RATE_CONFIG: RateConfig = {
  lastUpdatedLabel: 'Synced to latest official rate tables',
  ocbc: {
    baseRatePct: 0.05,
    tier1Cap: 75000,
    tier2Size: 25000,
    minSalary: 1800,
    minSpend: 500,
    minInsureAnnual: 2000,
    minInvest: 20000,
    growMinBalance: 250000,
    rates: {
      salary: [1.0, 2.0],
      save: [0.5, 1.1],
      spend: [0.25, 0.25],
      insure: [1.0, 2.0],
      invest: [1.0, 2.0],
      grow: [1.2, 1.2],
    },
  },
  dbs: {
    baseRatePct: 0.05,
    capOneCategory: 50000,
    capTwoPlusCategories: 100000,
    minTotalTransactions: 500,
    midTotalTransactions: 15000,
    highTotalTransactions: 30000,
    youngAdultRatePct: 1.5,
    youngAdultCap: 50000,
    grid: {
      low: [1.8, 2.1, 2.4],
      mid: [1.9, 2.2, 2.5],
      high: [2.2, 3.0, 4.1],
    },
  },
  uob: {
    baseRatePct: 0.05,
    minSpend: 500,
    minSalary: 1600,
    requiredGiroCount: 3,
    tier1Cap: 75000,
    tier2Size: 50000,
    tier3Size: 25000,
    fallBelowFeeMonthly: 5,
    fallBelowThreshold: 1000,
    routes: {
      spendOnly: [0.65, 0.05, 0.05, 0.05],
      spendAndGiro: [1.0, 2.0, 0.05, 0.05],
      spendAndSalary: [1.0, 2.5, 3.4, 0.05],
    },
  },
};

const RATE_CONFIG_STORAGE_KEY = 'yieldledger_rate_config_v1';

export function cloneRateConfig(cfg: RateConfig): RateConfig {
  return JSON.parse(JSON.stringify(cfg)) as RateConfig;
}

function numOr(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : fallback;
}

function tuple2Or(
  val: unknown,
  fallback: [number, number]
): [number, number] {
  if (!Array.isArray(val) || val.length < 2) return [...fallback] as [number, number];
  return [numOr(val[0], fallback[0]), numOr(val[1], fallback[1])];
}

function tuple3Or(
  val: unknown,
  fallback: [number, number, number]
): [number, number, number] {
  if (!Array.isArray(val) || val.length < 3) return [...fallback] as [number, number, number];
  return [
    numOr(val[0], fallback[0]),
    numOr(val[1], fallback[1]),
    numOr(val[2], fallback[2]),
  ];
}

function tuple4Or(
  val: unknown,
  fallback: [number, number, number, number]
): [number, number, number, number] {
  if (!Array.isArray(val) || val.length < 4) {
    return [...fallback] as [number, number, number, number];
  }
  return [
    numOr(val[0], fallback[0]),
    numOr(val[1], fallback[1]),
    numOr(val[2], fallback[2]),
    numOr(val[3], fallback[3]),
  ];
}

export function loadRateConfig(): RateConfig {
  try {
    const raw = window.localStorage.getItem(RATE_CONFIG_STORAGE_KEY);
    if (!raw) return cloneRateConfig(DEFAULT_RATE_CONFIG);
    const parsed = JSON.parse(raw) as Partial<RateConfig>;
    const defOcbc = DEFAULT_RATE_CONFIG.ocbc;
    const defDbs = DEFAULT_RATE_CONFIG.dbs;
    const defUob = DEFAULT_RATE_CONFIG.uob;

    return {
      lastUpdatedLabel: parsed.lastUpdatedLabel || 'Custom rate configuration',
      ocbc: {
        baseRatePct: numOr(parsed.ocbc?.baseRatePct, defOcbc.baseRatePct),
        tier1Cap: numOr(parsed.ocbc?.tier1Cap, defOcbc.tier1Cap),
        tier2Size: numOr(parsed.ocbc?.tier2Size, defOcbc.tier2Size),
        minSalary: numOr(parsed.ocbc?.minSalary, defOcbc.minSalary),
        minSpend: numOr(parsed.ocbc?.minSpend, defOcbc.minSpend),
        minInsureAnnual: numOr(parsed.ocbc?.minInsureAnnual, defOcbc.minInsureAnnual),
        minInvest: numOr(parsed.ocbc?.minInvest, defOcbc.minInvest),
        growMinBalance: numOr(parsed.ocbc?.growMinBalance, defOcbc.growMinBalance),
        rates: {
          salary: tuple2Or(parsed.ocbc?.rates?.salary, defOcbc.rates.salary),
          save: tuple2Or(parsed.ocbc?.rates?.save, defOcbc.rates.save),
          spend: tuple2Or(parsed.ocbc?.rates?.spend, defOcbc.rates.spend),
          insure: tuple2Or(parsed.ocbc?.rates?.insure, defOcbc.rates.insure),
          invest: tuple2Or(parsed.ocbc?.rates?.invest, defOcbc.rates.invest),
          grow: tuple2Or(parsed.ocbc?.rates?.grow, defOcbc.rates.grow),
        },
      },
      dbs: {
        baseRatePct: numOr(parsed.dbs?.baseRatePct, defDbs.baseRatePct),
        capOneCategory: numOr(parsed.dbs?.capOneCategory, defDbs.capOneCategory),
        capTwoPlusCategories: numOr(
          parsed.dbs?.capTwoPlusCategories,
          defDbs.capTwoPlusCategories
        ),
        minTotalTransactions: numOr(
          parsed.dbs?.minTotalTransactions,
          defDbs.minTotalTransactions
        ),
        midTotalTransactions: numOr(
          parsed.dbs?.midTotalTransactions,
          defDbs.midTotalTransactions
        ),
        highTotalTransactions: numOr(
          parsed.dbs?.highTotalTransactions,
          defDbs.highTotalTransactions
        ),
        youngAdultRatePct: numOr(parsed.dbs?.youngAdultRatePct, defDbs.youngAdultRatePct),
        youngAdultCap: numOr(parsed.dbs?.youngAdultCap, defDbs.youngAdultCap),
        grid: {
          low: tuple3Or(parsed.dbs?.grid?.low, defDbs.grid.low),
          mid: tuple3Or(parsed.dbs?.grid?.mid, defDbs.grid.mid),
          high: tuple3Or(parsed.dbs?.grid?.high, defDbs.grid.high),
        },
      },
      uob: {
        baseRatePct: numOr(parsed.uob?.baseRatePct, defUob.baseRatePct),
        minSpend: numOr(parsed.uob?.minSpend, defUob.minSpend),
        minSalary: numOr(parsed.uob?.minSalary, defUob.minSalary),
        requiredGiroCount: numOr(parsed.uob?.requiredGiroCount, defUob.requiredGiroCount),
        tier1Cap: numOr(parsed.uob?.tier1Cap, defUob.tier1Cap),
        tier2Size: numOr(parsed.uob?.tier2Size, defUob.tier2Size),
        tier3Size: numOr(parsed.uob?.tier3Size, defUob.tier3Size),
        fallBelowFeeMonthly: numOr(
          parsed.uob?.fallBelowFeeMonthly,
          defUob.fallBelowFeeMonthly
        ),
        fallBelowThreshold: numOr(
          parsed.uob?.fallBelowThreshold,
          defUob.fallBelowThreshold
        ),
        routes: {
          spendOnly: tuple4Or(parsed.uob?.routes?.spendOnly, defUob.routes.spendOnly),
          spendAndGiro: tuple4Or(
            parsed.uob?.routes?.spendAndGiro,
            defUob.routes.spendAndGiro
          ),
          spendAndSalary: tuple4Or(
            parsed.uob?.routes?.spendAndSalary,
            defUob.routes.spendAndSalary
          ),
        },
      },
    };
  } catch {
    return cloneRateConfig(DEFAULT_RATE_CONFIG);
  }
}

export function saveRateConfig(cfg: RateConfig): void {
  try {
    window.localStorage.setItem(RATE_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRateConfig(): void {
  try {
    window.localStorage.removeItem(RATE_CONFIG_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export interface CalculatorInputs {
  monthlySalary: number;
  previousMonthBalance: number;
  currentBalance: number;
  monthlyAverageBalance: number;
  monthlyCardSpend: number;
  monthlyInsurance: number;
  monthlyInvestments: number;
  giroCount: number;
  monthlyHomeLoan: number;
  age: number;
}

export interface TierSlice {
  label: string;
  min: number;
  max: number | null;
  amountInTier: number;
  ratePct: number;
  annualInterest: number;
}

export interface CriteriaItem {
  id: string;
  label: string;
  requirement: string;
  met: boolean;
  bonusLabel: string;
}

export interface BankCalculationResult {
  bankId: BankId;
  bankName: string;
  accountName: string;
  officialUrl: string;
  accentColor: string;
  annualInterest: number;
  monthlyInterest: number;
  effectiveRatePct: number;
  marginalRatePct: number;
  headlineMaxRatePct: number;
  bonusCap: number;
  activeRouteSummary: string;
  tierSlices: TierSlice[];
  criteria: CriteriaItem[];
  nextActionTip: string;
  monthlyFee: number;
  netAnnualInterest: number;
}

export interface SplitAllocation {
  ocbcBalance: number;
  dbsBalance: number;
  uobBalance: number;
  salaryBank: BankId | 'none';
  totalAnnualInterest: number;
  totalEffectiveRatePct: number;
  upliftVsBestSingle: number;
  bestSingleBankName: string;
  bestSingleAnnualInterest: number;
  allocations: Array<{
    bankId: BankId;
    bankName: string;
    accountName: string;
    balance: number;
    annualInterest: number;
    effectiveRatePct: number;
    routeNote: string;
    accentColor: string;
  }>;
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  monthlySalary: 0,
  previousMonthBalance: 0,
  currentBalance: 0,
  monthlyAverageBalance: 0,
  monthlyCardSpend: 0,
  monthlyInsurance: 0,
  monthlyInvestments: 0,
  giroCount: 0,
  monthlyHomeLoan: 0,
  age: 0,
};

const STANDARD_BRACKETS: Array<{ label: string; min: number; max: number | null }> = [
  { label: 'First $50,000', min: 0, max: 50000 },
  { label: '$50,001 – $75,000', min: 50000, max: 75000 },
  { label: '$75,001 – $100,000', min: 75000, max: 100000 },
  { label: '$100,001 – $125,000', min: 100000, max: 125000 },
  { label: '$125,001 – $150,000', min: 125000, max: 150000 },
  { label: 'Above $150,000', min: 150000, max: null },
];

function computeSliceInterest(
  balance: number,
  sliceMin: number,
  sliceMax: number | null,
  piecewiseRates: Array<{ from: number; to: number | null; ratePct: number }>
): { amountInTier: number; weightedRatePct: number; annualInterest: number } {
  if (balance <= sliceMin) {
    return { amountInTier: 0, weightedRatePct: piecewiseRates[0]?.ratePct ?? 0, annualInterest: 0 };
  }
  const effectiveSliceEnd = sliceMax === null ? balance : Math.min(balance, sliceMax);
  const amountInTier = Math.max(0, effectiveSliceEnd - sliceMin);
  if (amountInTier <= 0) {
    return { amountInTier: 0, weightedRatePct: piecewiseRates[0]?.ratePct ?? 0, annualInterest: 0 };
  }

  let totalInterest = 0;
  for (const seg of piecewiseRates) {
    const segStart = Math.max(sliceMin, seg.from);
    const segEnd = seg.to === null ? effectiveSliceEnd : Math.min(effectiveSliceEnd, seg.to);
    if (segEnd > segStart) {
      totalInterest += (segEnd - segStart) * (seg.ratePct / 100);
    }
  }

  const weightedRatePct = (totalInterest / amountInTier) * 100;
  return { amountInTier, weightedRatePct, annualInterest: totalInterest };
}

export function calculateOCBC360(
  inputs: CalculatorInputs,
  config: RateConfig = DEFAULT_RATE_CONFIG
): BankCalculationResult {
  const cfg = config.ocbc;
  const balance = Math.max(0, inputs.monthlyAverageBalance);
  const mabIncrease = inputs.monthlyAverageBalance - inputs.previousMonthBalance;

  const hasSalary = inputs.monthlySalary >= cfg.minSalary;
  const hasSave = mabIncrease >= 500;
  const hasSpend = inputs.monthlyCardSpend >= cfg.minSpend;
  const hasInsure =
    cfg.minInsureAnnual > 0
      ? inputs.monthlyInsurance * 12 >= cfg.minInsureAnnual
      : inputs.monthlyInsurance > 0;
  const hasInvest =
    cfg.minInvest > 0
      ? inputs.monthlyInvestments >= cfg.minInvest
      : inputs.monthlyInvestments > 0;
  const hasGrow = balance >= cfg.growMinBalance;

  const baseRate = cfg.baseRatePct;
  const tier1End = Math.max(0, cfg.tier1Cap);
  const tier2End = tier1End + Math.max(0, cfg.tier2Size);

  const tier1Rate =
    baseRate +
    (hasSalary ? cfg.rates.salary[0] : 0) +
    (hasSave ? cfg.rates.save[0] : 0) +
    (hasSpend ? cfg.rates.spend[0] : 0) +
    (hasInsure ? cfg.rates.insure[0] : 0) +
    (hasInvest ? cfg.rates.invest[0] : 0) +
    (hasGrow ? cfg.rates.grow[0] : 0);

  const tier2Rate =
    baseRate +
    (hasSalary ? cfg.rates.salary[1] : 0) +
    (hasSave ? cfg.rates.save[1] : 0) +
    (hasSpend ? cfg.rates.spend[1] : 0) +
    (hasInsure ? cfg.rates.insure[1] : 0) +
    (hasInvest ? cfg.rates.invest[1] : 0) +
    (hasGrow ? cfg.rates.grow[1] : 0);

  const piecewise = [
    { from: 0, to: tier1End, ratePct: tier1Rate },
    { from: tier1End, to: tier2End, ratePct: tier2Rate },
    { from: tier2End, to: null, ratePct: baseRate },
  ];

  const tierSlices: TierSlice[] = STANDARD_BRACKETS.map((b) => {
    const res = computeSliceInterest(balance, b.min, b.max, piecewise);
    const fallbackSeg =
      piecewise.find((p) => b.min >= p.from && (p.to === null || b.min < p.to)) ?? piecewise[piecewise.length - 1];
    return {
      label: b.label,
      min: b.min,
      max: b.max,
      amountInTier: res.amountInTier,
      ratePct: res.amountInTier > 0 ? res.weightedRatePct : fallbackSeg.ratePct,
      annualInterest: res.annualInterest,
    };
  });

  const annualInterest = tierSlices.reduce((sum, s) => sum + s.annualInterest, 0);
  const monthlyInterest = annualInterest / 12;
  const effectiveRatePct = balance > 0 ? (annualInterest / balance) * 100 : 0;

  let marginalRatePct = baseRate;
  if (balance < tier1End) marginalRatePct = tier1Rate;
  else if (balance < tier2End) marginalRatePct = tier2Rate;

  const activeCategories = [
    hasSalary && 'Salary',
    hasSave && 'Save',
    hasSpend && 'Spend',
    hasInsure && 'Insure',
    hasInvest && 'Invest',
    hasGrow && 'Grow',
  ].filter(Boolean) as string[];

  const activeRouteSummary =
    activeCategories.length > 0
      ? `${activeCategories.join(' + ')} active ($${(tier2End / 1000).toFixed(0)}k bonus cap)`
      : 'Base interest only (no bonus categories met)';

  const criteria: CriteriaItem[] = [
    {
      id: 'ocbc-salary',
      label: 'Salary',
      requirement: `Credit at least $${cfg.minSalary.toLocaleString()} via GIRO/FAST/PayNow`,
      met: hasSalary,
      bonusLabel: '',
    },
    {
      id: 'ocbc-save',
      label: 'Save',
      requirement: `Increase ADB by >= $500 vs previous month’s ADB (${mabIncrease >= 0 ? '+' : '-'}$${Math.abs(Math.round(mabIncrease)).toLocaleString()})`,
      met: hasSave,
      bonusLabel: '',
    },
    {
      id: 'ocbc-spend',
      label: 'Spend',
      requirement: `Charge >= $${cfg.minSpend.toLocaleString()} to selected OCBC Credit Cards`,
      met: hasSpend,
      bonusLabel: '',
    },
    {
      id: 'ocbc-insure',
      label: 'Insure',
      requirement: `Min. $${cfg.minInsureAnnual.toLocaleString()}/yr premium ($4k Endowment / $20k Single)`,
      met: hasInsure,
      bonusLabel: '',
    },
    {
      id: 'ocbc-invest',
      label: 'Invest',
      requirement: `Min. $${cfg.minInvest.toLocaleString()} Unit Trusts/Structured Deposits ($200k Bonds)`,
      met: hasInvest,
      bonusLabel: '',
    },
    {
      id: 'ocbc-grow',
      label: 'Grow',
      requirement: `Maintain ADB of at least $${cfg.growMinBalance.toLocaleString()}`,
      met: hasGrow,
      bonusLabel: '',
    },
  ];

  let nextActionTip = 'All core everyday tiers (Salary, Save, Spend) are active.';
  if (!hasSalary && inputs.monthlySalary > 0) {
    const gap = Math.ceil(cfg.minSalary - inputs.monthlySalary);
    nextActionTip = `Salary is $${gap.toLocaleString()} below the $${cfg.minSalary.toLocaleString()} minimum.`;
  } else if (!hasSalary) {
    const gain =
      Math.min(balance, tier1End) * (cfg.rates.salary[0] / 100) +
      Math.max(0, Math.min(balance, tier2End) - tier1End) * (cfg.rates.salary[1] / 100);
    nextActionTip = `Crediting >= $${cfg.minSalary.toLocaleString()}/mo salary adds +$${Math.round(gain).toLocaleString()}/yr.`;
  } else if (!hasSpend) {
    const gap = Math.ceil(cfg.minSpend - inputs.monthlyCardSpend);
    const gain =
      Math.min(balance, tier1End) * (cfg.rates.spend[0] / 100) +
      Math.max(0, Math.min(balance, tier2End) - tier1End) * (cfg.rates.spend[1] / 100);
    nextActionTip = `Spend $${gap.toLocaleString()}/mo more on OCBC cards to add +$${Math.round(gain).toLocaleString()}/yr.`;
  } else if (!hasSave) {
    const needed = Math.ceil(500 - mabIncrease);
    const gain =
      Math.min(balance, tier1End) * (cfg.rates.save[0] / 100) +
      Math.max(0, Math.min(balance, tier2End) - tier1End) * (cfg.rates.save[1] / 100);
    nextActionTip = `Raise Monthly Average Balance by $${needed.toLocaleString()} over previous month’s ADB to unlock Save (+$${Math.round(gain).toLocaleString()}/yr).`;
  } else if (balance > tier2End && !hasGrow) {
    nextActionTip = `$${(balance - tier2End).toLocaleString()} above the $${(tier2End / 1000).toFixed(0)}k cap earns ${baseRate.toFixed(2)}% base rate unless MAB reaches $${cfg.growMinBalance.toLocaleString()}.`;
  }

  const maxSecondTier =
    baseRate +
    cfg.rates.salary[1] +
    cfg.rates.save[1] +
    cfg.rates.spend[1] +
    cfg.rates.insure[1] +
    cfg.rates.invest[1] +
    cfg.rates.grow[1];

  return {
    bankId: 'ocbc',
    bankName: 'OCBC Bank',
    accountName: '360 Account',
    officialUrl: 'https://www.ocbc.com/personal-banking/deposits/360-savings-account',
    accentColor: '#C8102E',
    annualInterest,
    monthlyInterest,
    effectiveRatePct,
    marginalRatePct,
    headlineMaxRatePct: maxSecondTier,
    bonusCap: tier2End,
    activeRouteSummary,
    tierSlices,
    criteria,
    nextActionTip,
    monthlyFee: 0,
    netAnnualInterest: annualInterest,
  };
}

export function calculateDBSMultiplier(
  inputs: CalculatorInputs,
  config: RateConfig = DEFAULT_RATE_CONFIG
): BankCalculationResult {
  const cfg = config.dbs;
  const balance = Math.max(0, inputs.monthlyAverageBalance);
  const baseRate = cfg.baseRatePct;
  const isYoungAdult = inputs.age >= 18 && inputs.age <= 29;

  const totalIncome = Math.max(0, inputs.monthlySalary);
  const hasIncome = totalIncome > 0;

  const hasCardCat = inputs.monthlyCardSpend > 0;
  const hasHomeLoanCat = inputs.monthlyHomeLoan > 0;
  const hasInsureCat = inputs.monthlyInsurance > 0;
  const hasInvestCat = inputs.monthlyInvestments > 0;

  const categoryCount =
    (hasCardCat ? 1 : 0) +
    (hasHomeLoanCat ? 1 : 0) +
    (hasInsureCat ? 1 : 0) +
    (hasInvestCat ? 1 : 0);

  const totalTransactions =
    totalIncome +
    Math.max(0, inputs.monthlyCardSpend) +
    Math.max(0, inputs.monthlyHomeLoan) +
    Math.max(0, inputs.monthlyInsurance) +
    Math.max(0, inputs.monthlyInvestments);

  let bonusRate = baseRate;
  let bonusCap = 0;
  let activeRouteSummary = `Base interest only (Salary + 1 category >= $${cfg.minTotalTransactions.toLocaleString()}/mo needed)`;

  if (hasIncome && categoryCount >= 1 && totalTransactions >= cfg.minTotalTransactions) {
    bonusCap = categoryCount >= 2 ? cfg.capTwoPlusCategories : cfg.capOneCategory;
    const catIdx = Math.min(3, categoryCount) - 1;
    if (totalTransactions >= cfg.highTotalTransactions) {
      bonusRate = cfg.grid.high[catIdx];
    } else if (totalTransactions >= cfg.midTotalTransactions) {
      bonusRate = cfg.grid.mid[catIdx];
    } else {
      bonusRate = cfg.grid.low[catIdx];
    }
    activeRouteSummary = `Salary + ${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'} · $${Math.round(totalTransactions).toLocaleString()}/mo volume ($${(bonusCap / 1000).toFixed(0)}k cap)`;
  }

  if (isYoungAdult && hasCardCat) {
    const youngAdultRate = cfg.youngAdultRatePct;
    const youngAdultCap = cfg.youngAdultCap;
    const standardInterestOnCap =
      Math.min(balance, bonusCap) * (bonusRate / 100) +
      Math.max(0, balance - bonusCap) * (baseRate / 100);
    const youngAdultInterest =
      Math.min(balance, youngAdultCap) * (youngAdultRate / 100) +
      Math.max(0, balance - youngAdultCap) * (baseRate / 100);
    if (youngAdultInterest > standardInterestOnCap) {
      bonusRate = youngAdultRate;
      bonusCap = youngAdultCap;
      activeRouteSummary = `Age 18–29 Young Adult tier (${youngAdultRate.toFixed(2)}% on first $${(youngAdultCap / 1000).toFixed(0)}k)`;
    }
  }

  const piecewise =
    bonusCap > 0
      ? [
          { from: 0, to: bonusCap, ratePct: bonusRate },
          { from: bonusCap, to: null, ratePct: baseRate },
        ]
      : [{ from: 0, to: null, ratePct: baseRate }];

  const tierSlices: TierSlice[] = STANDARD_BRACKETS.map((b) => {
    const res = computeSliceInterest(balance, b.min, b.max, piecewise);
    const fallbackSeg =
      piecewise.find((p) => b.min >= p.from && (p.to === null || b.min < p.to)) ?? piecewise[piecewise.length - 1];
    return {
      label: b.label,
      min: b.min,
      max: b.max,
      amountInTier: res.amountInTier,
      ratePct: res.amountInTier > 0 ? res.weightedRatePct : fallbackSeg.ratePct,
      annualInterest: res.annualInterest,
    };
  });

  const annualInterest = tierSlices.reduce((sum, s) => sum + s.annualInterest, 0);
  const monthlyInterest = annualInterest / 12;
  const effectiveRatePct = balance > 0 ? (annualInterest / balance) * 100 : 0;
  const marginalRatePct = balance < bonusCap ? bonusRate : baseRate;

  const criteria: CriteriaItem[] = [
    {
      id: 'dbs-income',
      label: 'Salary / Income',
      requirement: isYoungAdult
        ? 'Optional age 18–29; else Salary > $0'
        : 'Monthly salary > $0',
      met: hasIncome || (isYoungAdult && hasCardCat),
      bonusLabel: `$${Math.round(totalIncome).toLocaleString()}/mo`,
    },
    {
      id: 'dbs-card',
      label: 'Card / PayLah!',
      requirement: 'Any eligible DBS card spend (> $0)',
      met: hasCardCat,
      bonusLabel: hasCardCat ? `$${Math.round(inputs.monthlyCardSpend).toLocaleString()}/mo` : 'Inactive',
    },
    {
      id: 'dbs-homeloan',
      label: 'Home Loan',
      requirement: 'DBS/POSB home loan (> $0/mo)',
      met: hasHomeLoanCat,
      bonusLabel: hasHomeLoanCat ? `$${Math.round(inputs.monthlyHomeLoan).toLocaleString()}/mo` : 'Inactive',
    },
    {
      id: 'dbs-insure',
      label: 'Insurance',
      requirement: 'Manulife Regular/Flexible/Single Premium via DBS/POSB (no min.)',
      met: hasInsureCat,
      bonusLabel: hasInsureCat ? `$${Math.round(inputs.monthlyInsurance).toLocaleString()}/mo` : 'Inactive',
    },
    {
      id: 'dbs-invest',
      label: 'Investments',
      requirement: 'Unit Trust, Invest-Saver/RSP, digiPortfolio, Equities, Bonds/Structured',
      met: hasInvestCat,
      bonusLabel: hasInvestCat ? `$${Math.round(inputs.monthlyInvestments).toLocaleString()}/mo` : 'Inactive',
    },
    {
      id: 'dbs-volume',
      label: 'Monthly Volume',
      requirement: `Combined Income + Categories >= $${cfg.minTotalTransactions.toLocaleString()}`,
      met: totalTransactions >= cfg.minTotalTransactions && hasIncome && categoryCount >= 1,
      bonusLabel: `$${Math.round(totalTransactions).toLocaleString()}/mo`,
    },
  ];

  let nextActionTip = 'Bonus tier active.';
  if (!hasIncome && !isYoungAdult) {
    nextActionTip = `Credit salary (> $0) plus 1 category to unlock ${cfg.grid.low[0].toFixed(2)}%+ p.a.`;
  } else if (categoryCount === 0) {
    nextActionTip = `Add any Credit Card Spend (> $0) to unlock ${cfg.grid.low[0].toFixed(2)}%+ on first $${(cfg.capOneCategory / 1000).toFixed(0)}k.`;
  } else if (categoryCount === 1 && balance > cfg.capOneCategory) {
    nextActionTip = `Adding a 2nd category (Insurance, Investments, or Home Loan) expands your bonus cap to $${(cfg.capTwoPlusCategories / 1000).toFixed(0)}k.`;
  } else if (totalTransactions < cfg.midTotalTransactions) {
    const gap = Math.ceil(cfg.midTotalTransactions - totalTransactions);
    nextActionTip = `$${gap.toLocaleString()}/mo more in eligible transactions reaches the $${(cfg.midTotalTransactions / 1000).toFixed(0)}k volume tier.`;
  } else if (totalTransactions < cfg.highTotalTransactions) {
    const gap = Math.ceil(cfg.highTotalTransactions - totalTransactions);
    nextActionTip = `$${gap.toLocaleString()}/mo more in eligible transactions reaches the $${(cfg.highTotalTransactions / 1000).toFixed(0)}k tier (up to ${cfg.grid.high[2].toFixed(2)}% p.a.).`;
  } else if (balance > bonusCap && bonusCap > 0) {
    nextActionTip = `$${(balance - bonusCap).toLocaleString()} above the $${(bonusCap / 1000).toFixed(0)}k cap earns ${baseRate.toFixed(2)}% base rate.`;
  }

  return {
    bankId: 'dbs',
    bankName: 'DBS Bank',
    accountName: 'Multiplier Account',
    officialUrl: 'https://www.dbs.com.sg/personal/accounts/multiplier',
    accentColor: '#0F172A',
    annualInterest,
    monthlyInterest,
    effectiveRatePct,
    marginalRatePct,
    headlineMaxRatePct: cfg.grid.high[2],
    bonusCap,
    activeRouteSummary,
    tierSlices,
    criteria,
    nextActionTip,
    monthlyFee: 0,
    netAnnualInterest: annualInterest,
  };
}

export function calculateUOBOne(
  inputs: CalculatorInputs,
  config: RateConfig = DEFAULT_RATE_CONFIG
): BankCalculationResult {
  const cfg = config.uob;
  const balance = Math.max(0, inputs.monthlyAverageBalance);
  const baseRate = cfg.baseRatePct;
  const hasSpend = inputs.monthlyCardSpend >= cfg.minSpend;
  const hasSalary = inputs.monthlySalary >= cfg.minSalary;
  const hasGiro = inputs.giroCount >= cfg.requiredGiroCount;

  const t1End = Math.max(0, cfg.tier1Cap);
  const t2End = t1End + Math.max(0, cfg.tier2Size);
  const t3End = t2End + Math.max(0, cfg.tier3Size);

  let routeRates: [number, number, number, number] = [baseRate, baseRate, baseRate, baseRate];
  let bonusCap = 0;
  let activeRouteSummary = `Base interest only (Min. $${cfg.minSpend.toLocaleString()}/mo card spend required)`;

  if (hasSpend) {
    if (hasSalary) {
      routeRates = cfg.routes.spendAndSalary;
      bonusCap = t3End;
      activeRouteSummary = `Card Spend + Salary Credit ($${(t3End / 1000).toFixed(0)}k cap · up to ${Math.max(...routeRates).toFixed(2)}%)`;
    } else if (hasGiro) {
      routeRates = cfg.routes.spendAndGiro;
      bonusCap = t2End;
      activeRouteSummary = `Card Spend + ${cfg.requiredGiroCount} GIRO Debits ($${(t2End / 1000).toFixed(0)}k cap · up to ${Math.max(...routeRates).toFixed(2)}%)`;
    } else {
      routeRates = cfg.routes.spendOnly;
      bonusCap = t1End;
      activeRouteSummary = `Card Spend Only ($${(t1End / 1000).toFixed(0)}k cap · ${routeRates[0].toFixed(2)}% p.a.)`;
    }
  }

  const piecewise = [
    { from: 0, to: t1End, ratePct: routeRates[0] },
    { from: t1End, to: t2End, ratePct: routeRates[1] },
    { from: t2End, to: t3End, ratePct: routeRates[2] },
    { from: t3End, to: null, ratePct: routeRates[3] },
  ];

  const tierSlices: TierSlice[] = STANDARD_BRACKETS.map((b) => {
    const res = computeSliceInterest(balance, b.min, b.max, piecewise);
    const fallbackSeg =
      piecewise.find((p) => b.min >= p.from && (p.to === null || b.min < p.to)) ?? piecewise[piecewise.length - 1];
    return {
      label: b.label,
      min: b.min,
      max: b.max,
      amountInTier: res.amountInTier,
      ratePct: res.amountInTier > 0 ? res.weightedRatePct : fallbackSeg.ratePct,
      annualInterest: res.annualInterest,
    };
  });

  const annualInterest = tierSlices.reduce((sum, s) => sum + s.annualInterest, 0);
  const monthlyInterest = annualInterest / 12;
  const effectiveRatePct = balance > 0 ? (annualInterest / balance) * 100 : 0;

  let marginalRatePct = routeRates[3];
  if (balance < t1End) marginalRatePct = routeRates[0];
  else if (balance < t2End) marginalRatePct = routeRates[1];
  else if (balance < t3End) marginalRatePct = routeRates[2];

  const isFeeWaivedByAge = inputs.age < 26;
  const monthlyFee =
    balance > 0 && balance < cfg.fallBelowThreshold && !isFeeWaivedByAge
      ? cfg.fallBelowFeeMonthly
      : 0;
  const netAnnualInterest = Math.max(0, annualInterest - monthlyFee * 12);

  const criteria: CriteriaItem[] = [
    {
      id: 'uob-spend',
      label: 'Card Spend (Required)',
      requirement: `Spend min. $${cfg.minSpend.toLocaleString()}/mo on eligible UOB credit/debit card`,
      met: hasSpend,
      bonusLabel: `${cfg.routes.spendOnly[0].toFixed(2)}% base tier`,
    },
    {
      id: 'uob-salary',
      label: 'a) Salary Credit',
      requirement: `Credit min. salary of $${cfg.minSalary.toLocaleString()} monthly`,
      met: hasSalary && hasSpend,
      bonusLabel: `Up to ${Math.max(...cfg.routes.spendAndSalary).toFixed(2)}%`,
    },
    {
      id: 'uob-giro',
      label: `b) ${cfg.requiredGiroCount} GIRO Debits`,
      requirement: `Make ${cfg.requiredGiroCount} GIRO debit transactions/mo (${inputs.giroCount}/${cfg.requiredGiroCount})`,
      met: hasGiro && hasSpend,
      bonusLabel: `Up to ${Math.max(...cfg.routes.spendAndGiro).toFixed(2)}%`,
    },
  ];

  let nextActionTip = `Optimal Salary + Card Spend tier active up to $${t3End.toLocaleString()}.`;
  if (!hasSpend) {
    const gap = Math.ceil(cfg.minSpend - inputs.monthlyCardSpend);
    nextActionTip = `Spend $${gap.toLocaleString()}/mo more on a UOB card to unlock bonus interest.`;
  } else if (!hasSalary && !hasGiro) {
    const giroGap = Math.max(0, cfg.requiredGiroCount - inputs.giroCount);
    nextActionTip = `Credit >= $${cfg.minSalary.toLocaleString()}/mo salary (or add ${giroGap} more GIRO debit${giroGap === 1 ? '' : 's'}) to unlock upper bonus tiers.`;
  } else if (!hasSalary && hasGiro && balance > t1End) {
    nextActionTip = `Switching from GIROs to Salary Credit unlocks ${cfg.routes.spendAndSalary[1].toFixed(2)}%–${cfg.routes.spendAndSalary[2].toFixed(2)}% up to $${t3End.toLocaleString()}.`;
  } else if (hasSalary && balance < t3End && balance >= t1End) {
    nextActionTip = `Adding funds up to $${(t3End / 1000).toFixed(0)}k earns ${cfg.routes.spendAndSalary[1].toFixed(2)}%–${cfg.routes.spendAndSalary[2].toFixed(2)}% on upper tranches.`;
  } else if (balance > t3End) {
    nextActionTip = `$${(balance - t3End).toLocaleString()} above the $${(t3End / 1000).toFixed(0)}k cap earns ${routeRates[3].toFixed(2)}% base rate.`;
  }

  return {
    bankId: 'uob',
    bankName: 'UOB',
    accountName: 'One Account',
    officialUrl: 'https://www.uob.com.sg/personal/save/everyday-accounts/one-account.page',
    accentColor: '#1D4ED8',
    annualInterest,
    monthlyInterest,
    effectiveRatePct,
    marginalRatePct,
    headlineMaxRatePct: Math.max(...cfg.routes.spendAndSalary),
    bonusCap,
    activeRouteSummary,
    tierSlices,
    criteria,
    nextActionTip,
    monthlyFee,
    netAnnualInterest,
  };
}

export function calculateAllBanks(
  inputs: CalculatorInputs,
  config: RateConfig = DEFAULT_RATE_CONFIG
): BankCalculationResult[] {
  return [
    calculateOCBC360(inputs, config),
    calculateDBSMultiplier(inputs, config),
    calculateUOBOne(inputs, config),
  ];
}

export function calculateOptimalSplit(
  inputs: CalculatorInputs,
  config: RateConfig = DEFAULT_RATE_CONFIG
): SplitAllocation {
  const totalBalance = Math.max(0, inputs.monthlyAverageBalance);
  const mabDelta = inputs.monthlyAverageBalance - inputs.previousMonthBalance;
  const singleResults = calculateAllBanks(inputs, config);
  const bestSingle = [...singleResults].sort((a, b) => b.annualInterest - a.annualInterest)[0];

  if (totalBalance <= 0) {
    return {
      ocbcBalance: 0,
      dbsBalance: 0,
      uobBalance: 0,
      salaryBank: 'none',
      totalAnnualInterest: 0,
      totalEffectiveRatePct: 0,
      upliftVsBestSingle: 0,
      bestSingleBankName: bestSingle.accountName,
      bestSingleAnnualInterest: 0,
      allocations: [],
    };
  }

  const totalCardSpend = Math.max(0, inputs.monthlyCardSpend);
  const salaryChoices: Array<BankId | 'none'> =
    inputs.monthlySalary > 0 ? ['ocbc', 'dbs', 'uob'] : ['none'];

  const ocbcCfg = config.ocbc;
  const ocbcT1End = Math.max(0, ocbcCfg.tier1Cap);
  const ocbcT2End = ocbcT1End + Math.max(0, ocbcCfg.tier2Size);
  const ocbcHasSave = mabDelta >= 500;
  const ocbcMinSpend = Math.max(0, ocbcCfg.minSpend);
  const ocbcHasInsure =
    ocbcCfg.minInsureAnnual > 0
      ? inputs.monthlyInsurance * 12 >= ocbcCfg.minInsureAnnual
      : inputs.monthlyInsurance > 0;
  const ocbcHasInvest =
    ocbcCfg.minInvest > 0
      ? inputs.monthlyInvestments >= ocbcCfg.minInvest
      : inputs.monthlyInvestments > 0;

  const dbsCfg = config.dbs;
  const dbsIsYoungAdult = inputs.age >= 18 && inputs.age <= 29;

  const uobCfg = config.uob;
  const uobT1End = Math.max(0, uobCfg.tier1Cap);
  const uobT2End = uobT1End + Math.max(0, uobCfg.tier2Size);
  const uobT3End = uobT2End + Math.max(0, uobCfg.tier3Size);
  const uobMinSpend = Math.max(0, uobCfg.minSpend);
  const uobHasGiro = inputs.giroCount >= uobCfg.requiredGiroCount;

  // Monthly card spend is a single shared budget: only split across banks if total spend
  // meets the combined minimum criteria of the selected banks (remaining spend can go to DBS).
  interface SpendPlan {
    ocbcSpend: number;
    uobSpend: number;
    dbsSpend: number;
  }
  const spendPlans: SpendPlan[] = [{ ocbcSpend: 0, uobSpend: 0, dbsSpend: totalCardSpend }];
  if (totalCardSpend >= ocbcMinSpend && ocbcMinSpend > 0) {
    spendPlans.push({
      ocbcSpend: ocbcMinSpend,
      uobSpend: 0,
      dbsSpend: totalCardSpend - ocbcMinSpend,
    });
  }
  if (totalCardSpend >= uobMinSpend && uobMinSpend > 0) {
    spendPlans.push({
      ocbcSpend: 0,
      uobSpend: uobMinSpend,
      dbsSpend: totalCardSpend - uobMinSpend,
    });
  }
  if (
    ocbcMinSpend > 0 &&
    uobMinSpend > 0 &&
    totalCardSpend >= ocbcMinSpend + uobMinSpend
  ) {
    spendPlans.push({
      ocbcSpend: ocbcMinSpend,
      uobSpend: uobMinSpend,
      dbsSpend: totalCardSpend - ocbcMinSpend - uobMinSpend,
    });
  }

  let bestTotal = -1;
  let bestConfig = {
    ocbcBalance: 0,
    dbsBalance: 0,
    uobBalance: 0,
    salaryBank: salaryChoices[0],
    ocbcSpend: 0,
    dbsSpend: 0,
    uobSpend: 0,
  };

  const step = Math.max(2500, Math.ceil(totalBalance / 40 / 2500) * 2500);

  const boundaries = Array.from(
    new Set([
      0,
      dbsCfg.capOneCategory,
      dbsCfg.capTwoPlusCategories,
      ocbcT1End,
      ocbcT2End,
      ocbcCfg.growMinBalance,
      uobT1End,
      uobT2End,
      uobT3End,
      totalBalance,
    ])
  ).filter((b) => b >= 0 && b <= totalBalance);

  for (const salBank of salaryChoices) {
    for (const spendPlan of spendPlans) {
      const { ocbcSpend, uobSpend, dbsSpend } = spendPlan;

      // Precompute OCBC parameters for this salary + card spend route
      const ocbcSal = salBank === 'ocbc' ? inputs.monthlySalary : 0;
      const ocbcHasSalary = ocbcSal >= ocbcCfg.minSalary;
      const ocbcHasSpend = ocbcSpend >= ocbcCfg.minSpend;
      const ocbcBaseT1Rate =
        ocbcCfg.baseRatePct +
        (ocbcHasSalary ? ocbcCfg.rates.salary[0] : 0) +
        (ocbcHasSave ? ocbcCfg.rates.save[0] : 0) +
        (ocbcHasSpend ? ocbcCfg.rates.spend[0] : 0) +
        (ocbcHasInsure ? ocbcCfg.rates.insure[0] : 0) +
        (ocbcHasInvest ? ocbcCfg.rates.invest[0] : 0);
      const ocbcBaseT2Rate =
        ocbcCfg.baseRatePct +
        (ocbcHasSalary ? ocbcCfg.rates.salary[1] : 0) +
        (ocbcHasSave ? ocbcCfg.rates.save[1] : 0) +
        (ocbcHasSpend ? ocbcCfg.rates.spend[1] : 0) +
        (ocbcHasInsure ? ocbcCfg.rates.insure[1] : 0) +
        (ocbcHasInvest ? ocbcCfg.rates.invest[1] : 0);

      // Precompute DBS parameters for this salary + card spend route
      const dbsSal = Math.max(0, salBank === 'dbs' ? inputs.monthlySalary : 0);
      const dbsHasCardCat = dbsSpend > 0;
      const dbsCatCount =
        (dbsHasCardCat ? 1 : 0) +
        (inputs.monthlyHomeLoan > 0 ? 1 : 0) +
        (inputs.monthlyInsurance > 0 ? 1 : 0) +
        (inputs.monthlyInvestments > 0 ? 1 : 0);
      const dbsTotalTx =
        dbsSal +
        dbsSpend +
        Math.max(0, inputs.monthlyHomeLoan) +
        Math.max(0, inputs.monthlyInsurance) +
        Math.max(0, inputs.monthlyInvestments);
      let dbsBonusRate = dbsCfg.baseRatePct;
      let dbsBonusCap = 0;
      if (dbsSal > 0 && dbsCatCount >= 1 && dbsTotalTx >= dbsCfg.minTotalTransactions) {
        dbsBonusCap = dbsCatCount >= 2 ? dbsCfg.capTwoPlusCategories : dbsCfg.capOneCategory;
        const catIdx = Math.min(3, dbsCatCount) - 1;
        if (dbsTotalTx >= dbsCfg.highTotalTransactions) {
          dbsBonusRate = dbsCfg.grid.high[catIdx];
        } else if (dbsTotalTx >= dbsCfg.midTotalTransactions) {
          dbsBonusRate = dbsCfg.grid.mid[catIdx];
        } else {
          dbsBonusRate = dbsCfg.grid.low[catIdx];
        }
      }

      // Precompute UOB parameters for this salary + card spend route
      const uobSal = salBank === 'uob' ? inputs.monthlySalary : 0;
      const uobHasSalary = uobSal >= uobCfg.minSalary;
      const uobHasSpend = uobSpend >= uobCfg.minSpend;
      let uobRates: [number, number, number, number] = [
        uobCfg.baseRatePct,
        uobCfg.baseRatePct,
        uobCfg.baseRatePct,
        uobCfg.baseRatePct,
      ];
      if (uobHasSpend) {
        if (uobHasSalary) uobRates = uobCfg.routes.spendAndSalary;
        else if (uobHasGiro) uobRates = uobCfg.routes.spendAndGiro;
        else uobRates = uobCfg.routes.spendOnly;
      }

      const evalSplit = (ocbcBal: number, dbsBal: number, uobBal: number) => {
        let oInt = 0;
        if (ocbcBal > 0) {
          const hasGrow = ocbcBal >= ocbcCfg.growMinBalance;
          const r1 = ocbcBaseT1Rate + (hasGrow ? ocbcCfg.rates.grow[0] : 0);
          const r2 = ocbcBaseT2Rate + (hasGrow ? ocbcCfg.rates.grow[1] : 0);
          const b1 = ocbcBal < ocbcT1End ? ocbcBal : ocbcT1End;
          const b2 =
            ocbcBal > ocbcT1End
              ? (ocbcBal < ocbcT2End ? ocbcBal : ocbcT2End) - ocbcT1End
              : 0;
          const b3 = ocbcBal > ocbcT2End ? ocbcBal - ocbcT2End : 0;
          oInt = b1 * (r1 / 100) + b2 * (r2 / 100) + b3 * (ocbcCfg.baseRatePct / 100);
        }

        let dInt = 0;
        if (dbsBal > 0) {
          dInt =
            (dbsBal < dbsBonusCap ? dbsBal : dbsBonusCap) * (dbsBonusRate / 100) +
            (dbsBal > dbsBonusCap ? dbsBal - dbsBonusCap : 0) * (dbsCfg.baseRatePct / 100);
          if (dbsIsYoungAdult && dbsHasCardCat) {
            const yCap = dbsCfg.youngAdultCap;
            const yInt =
              (dbsBal < yCap ? dbsBal : yCap) * (dbsCfg.youngAdultRatePct / 100) +
              (dbsBal > yCap ? dbsBal - yCap : 0) * (dbsCfg.baseRatePct / 100);
            if (yInt > dInt) dInt = yInt;
          }
        }

        let uInt = 0;
        if (uobBal > 0) {
          const b1 = uobBal < uobT1End ? uobBal : uobT1End;
          const b2 =
            uobBal > uobT1End ? (uobBal < uobT2End ? uobBal : uobT2End) - uobT1End : 0;
          const b3 =
            uobBal > uobT2End ? (uobBal < uobT3End ? uobBal : uobT3End) - uobT2End : 0;
          const b4 = uobBal > uobT3End ? uobBal - uobT3End : 0;
          uInt =
            b1 * (uobRates[0] / 100) +
            b2 * (uobRates[1] / 100) +
            b3 * (uobRates[2] / 100) +
            b4 * (uobRates[3] / 100);
          if (uobBal < uobCfg.fallBelowThreshold && inputs.age >= 26) {
            uInt = Math.max(0, uInt - uobCfg.fallBelowFeeMonthly * 12);
          }
        }

        const sum = oInt + dInt + uInt;
        if (sum > bestTotal + 0.01) {
          bestTotal = sum;
          bestConfig = {
            ocbcBalance: ocbcBal,
            dbsBalance: dbsBal,
            uobBalance: uobBal,
            salaryBank: salBank,
            ocbcSpend,
            dbsSpend,
            uobSpend,
          };
        }
      };

      for (let ocbcBal = 0; ocbcBal <= totalBalance; ocbcBal += step) {
        for (let dbsBal = 0; dbsBal <= totalBalance - ocbcBal; dbsBal += step) {
          evalSplit(ocbcBal, dbsBal, totalBalance - ocbcBal - dbsBal);
        }
      }

      for (const b1 of boundaries) {
        for (const b2 of boundaries) {
          if (b1 + b2 <= totalBalance) {
            evalSplit(b1, b2, totalBalance - b1 - b2);
            evalSplit(b1, totalBalance - b1 - b2, b2);
            evalSplit(totalBalance - b1 - b2, b1, b2);
          }
        }
      }
    }
  }

  if (bestTotal <= bestSingle.annualInterest + 15) {
    const singleHasSalary = inputs.monthlySalary > 0;
    return {
      ocbcBalance: bestSingle.bankId === 'ocbc' ? totalBalance : 0,
      dbsBalance: bestSingle.bankId === 'dbs' ? totalBalance : 0,
      uobBalance: bestSingle.bankId === 'uob' ? totalBalance : 0,
      salaryBank: singleHasSalary ? bestSingle.bankId : 'none',
      totalAnnualInterest: bestSingle.annualInterest,
      totalEffectiveRatePct: bestSingle.effectiveRatePct,
      upliftVsBestSingle: 0,
      bestSingleBankName: bestSingle.accountName,
      bestSingleAnnualInterest: bestSingle.annualInterest,
      allocations: [
        {
          bankId: bestSingle.bankId,
          bankName: bestSingle.bankName,
          accountName: bestSingle.accountName,
          balance: totalBalance,
          annualInterest: bestSingle.annualInterest,
          effectiveRatePct: bestSingle.effectiveRatePct,
          routeNote: `${singleHasSalary ? 'Salary Credit' : 'No Salary Credit'} · ${bestSingle.activeRouteSummary}`,
          accentColor: bestSingle.accentColor,
        },
      ],
    };
  }

  const allocations: SplitAllocation['allocations'] = [];
  const formatSpendTag = (allocatedSpend: number) =>
    totalCardSpend > 0 ? ` · ${formatCurrencySGD(allocatedSpend)} Card Spend` : '';

  if (bestConfig.ocbcBalance > 0) {
    const receivesSalary = bestConfig.salaryBank === 'ocbc' && inputs.monthlySalary > 0;
    const res = calculateOCBC360(
      {
        ...inputs,
        monthlyAverageBalance: bestConfig.ocbcBalance,
        previousMonthBalance: bestConfig.ocbcBalance - mabDelta,
        monthlySalary: receivesSalary ? inputs.monthlySalary : 0,
        monthlyCardSpend: bestConfig.ocbcSpend,
      },
      config
    );
    allocations.push({
      bankId: 'ocbc',
      bankName: res.bankName,
      accountName: res.accountName,
      balance: bestConfig.ocbcBalance,
      annualInterest: res.annualInterest,
      effectiveRatePct: res.effectiveRatePct,
      routeNote: `${receivesSalary ? 'Salary Credit' : 'No Salary Credit'}${formatSpendTag(bestConfig.ocbcSpend)} · ${res.activeRouteSummary}`,
      accentColor: res.accentColor,
    });
  }

  if (bestConfig.dbsBalance > 0) {
    const receivesSalary = bestConfig.salaryBank === 'dbs' && inputs.monthlySalary > 0;
    const res = calculateDBSMultiplier(
      {
        ...inputs,
        monthlyAverageBalance: bestConfig.dbsBalance,
        monthlySalary: receivesSalary ? inputs.monthlySalary : 0,
        monthlyCardSpend: bestConfig.dbsSpend,
      },
      config
    );
    allocations.push({
      bankId: 'dbs',
      bankName: res.bankName,
      accountName: res.accountName,
      balance: bestConfig.dbsBalance,
      annualInterest: res.annualInterest,
      effectiveRatePct: res.effectiveRatePct,
      routeNote: `${receivesSalary ? 'Salary Credit' : 'No Salary Credit'}${formatSpendTag(bestConfig.dbsSpend)} · ${res.activeRouteSummary}`,
      accentColor: res.accentColor,
    });
  }

  if (bestConfig.uobBalance > 0) {
    const receivesSalary = bestConfig.salaryBank === 'uob' && inputs.monthlySalary > 0;
    const res = calculateUOBOne(
      {
        ...inputs,
        monthlyAverageBalance: bestConfig.uobBalance,
        monthlySalary: receivesSalary ? inputs.monthlySalary : 0,
        monthlyCardSpend: bestConfig.uobSpend,
      },
      config
    );
    allocations.push({
      bankId: 'uob',
      bankName: res.bankName,
      accountName: res.accountName,
      balance: bestConfig.uobBalance,
      annualInterest: res.netAnnualInterest,
      effectiveRatePct:
        bestConfig.uobBalance > 0
          ? (res.netAnnualInterest / bestConfig.uobBalance) * 100
          : 0,
      routeNote: `${receivesSalary ? 'Salary Credit' : 'No Salary Credit'}${formatSpendTag(bestConfig.uobSpend)} · ${res.activeRouteSummary}`,
      accentColor: res.accentColor,
    });
  }

  allocations.sort((a, b) => b.balance - a.balance);

  return {
    ocbcBalance: bestConfig.ocbcBalance,
    dbsBalance: bestConfig.dbsBalance,
    uobBalance: bestConfig.uobBalance,
    salaryBank: bestConfig.salaryBank,
    totalAnnualInterest: bestTotal,
    totalEffectiveRatePct: (bestTotal / totalBalance) * 100,
    upliftVsBestSingle: Math.max(0, bestTotal - bestSingle.annualInterest),
    bestSingleBankName: bestSingle.accountName,
    bestSingleAnnualInterest: bestSingle.annualInterest,
    allocations,
  };
}

export function formatCurrencySGD(value: number, decimals = 0): string {
  return (
    '$' +
    value.toLocaleString('en-SG', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}
