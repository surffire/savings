import { useRef, useState } from 'react';
import { ArrowLeft, Download, RotateCcw, Upload } from 'lucide-react';
import {
  DEFAULT_RATE_CONFIG,
  OCBCConfig,
  RateConfig,
  cloneRateConfig,
} from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface RateConfigPageProps {
  config: RateConfig;
  isCustomized: boolean;
  onUpdateConfig: (next: RateConfig) => void;
  onResetDefaults: () => void;
  onBackToCalculator: () => void;
}

function PercentInput({
  value,
  ariaLabel,
  onChange,
}: {
  value: number;
  ariaLabel: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="relative inline-flex items-center w-full max-w-[112px]">
      <input
        type="number"
        aria-label={ariaLabel}
        step="0.05"
        min="0"
        max="25"
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          onChange(Number.isFinite(parsed) ? Math.max(0, Math.min(25, parsed)) : 0);
        }}
        className="w-full pl-2.5 pr-6 py-1.5 text-right font-mono text-sm font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-slate-900 focus:bg-white transition-colors"
      />
      <span className="absolute right-2 text-xs font-mono text-slate-400 pointer-events-none">
        %
      </span>
    </div>
  );
}

function CurrencyThresholdInput({
  id,
  label,
  value,
  step = 500,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  step?: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="relative flex items-center">
        <span className="absolute left-2.5 text-xs font-mono text-slate-400 pointer-events-none">
          S$
        </span>
        <input
          id={id}
          type="number"
          min={0}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            onChange(Number.isFinite(parsed) ? Math.max(0, parsed) : 0);
          }}
          className="w-32 pl-7 pr-2.5 py-1.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-slate-900 focus:bg-white transition-colors"
        />
      </div>
    </div>
  );
}

const OCBC_CATEGORIES: Array<{
  key: keyof OCBCConfig['rates'];
  label: string;
  hint: string;
}> = [
  { key: 'salary', label: 'Salary', hint: 'Credit salary >= min' },
  { key: 'save', label: 'Save', hint: 'Grow ADB >= S$500/mo' },
  { key: 'spend', label: 'Spend', hint: 'Charge >= min on card' },
  { key: 'insure', label: 'Insure', hint: 'Eligible insurance >= min' },
  { key: 'invest', label: 'Invest', hint: 'Eligible invest >= min' },
  { key: 'grow', label: 'Grow', hint: 'ADB >= Grow min' },
];

export function RateConfigPage({
  config,
  isCustomized,
  onUpdateConfig,
  onResetDefaults,
  onBackToCalculator,
}: RateConfigPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const updateOCBC = (patch: Partial<OCBCConfig>) => {
    onUpdateConfig({
      ...config,
      lastUpdatedLabel: 'Custom rate configuration',
      ocbc: { ...config.ocbc, ...patch },
    });
  };

  const updateOCBCRate = (
    cat: keyof OCBCConfig['rates'],
    tierIdx: 0 | 1,
    val: number
  ) => {
    const nextPair: [number, number] = [...config.ocbc.rates[cat]] as [number, number];
    nextPair[tierIdx] = val;
    updateOCBC({
      rates: {
        ...config.ocbc.rates,
        [cat]: nextPair,
      },
    });
  };

  const updateDBS = (patch: Partial<RateConfig['dbs']>) => {
    onUpdateConfig({
      ...config,
      lastUpdatedLabel: 'Custom rate configuration',
      dbs: { ...config.dbs, ...patch },
    });
  };

  const updateDBSGrid = (
    rowKey: 'low' | 'mid' | 'high',
    colIdx: 0 | 1 | 2,
    val: number
  ) => {
    const nextRow: [number, number, number] = [...config.dbs.grid[rowKey]] as [
      number,
      number,
      number,
    ];
    nextRow[colIdx] = val;
    updateDBS({
      grid: {
        ...config.dbs.grid,
        [rowKey]: nextRow,
      },
    });
  };

  const updateUOB = (patch: Partial<RateConfig['uob']>) => {
    onUpdateConfig({
      ...config,
      lastUpdatedLabel: 'Custom rate configuration',
      uob: { ...config.uob, ...patch },
    });
  };

  const updateUOBRoute = (
    routeKey: 'spendOnly' | 'spendAndGiro' | 'spendAndSalary',
    tierIdx: 0 | 1 | 2 | 3,
    val: number
  ) => {
    const nextArr: [number, number, number, number] = [
      ...config.uob.routes[routeKey],
    ] as [number, number, number, number];
    nextArr[tierIdx] = val;
    updateUOB({
      routes: {
        ...config.uob.routes,
        [routeKey]: nextArr,
      },
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'savings-account-interest-calculator-rates.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RateConfig;
        if (!parsed.ocbc?.rates || !parsed.dbs?.grid || !parsed.uob?.routes) {
          throw new Error('Missing bank rate fields');
        }
        onUpdateConfig({
          ...cloneRateConfig(DEFAULT_RATE_CONFIG),
          ...parsed,
          lastUpdatedLabel: parsed.lastUpdatedLabel || 'Imported rate configuration',
        });
        setImportNotice('Imported rate configuration applied.');
      } catch {
        setImportError('Invalid configuration file. Please upload a valid rate configuration JSON export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const ocbcTotalCap = config.ocbc.tier1Cap + config.ocbc.tier2Size;
  const uobTier2End = config.uob.tier1Cap + config.uob.tier2Size;
  const uobTier3End = uobTier2End + config.uob.tier3Size;

  return (
    <div className="space-y-8">
      {/* Page Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Rate Configuration</span>
            <span aria-hidden="true">·</span>
            <span>{isCustomized ? 'Custom schedule active (saved locally)' : 'Default schedule active'}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Edit bank interest rates, caps, and thresholds
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every change saves automatically to your browser and updates the calculator, split optimizer, yield curve, and waterfall table immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={onBackToCalculator}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Calculator</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="px-4 py-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-medium text-rose-800">
          {importError}
        </div>
      )}
      {importNotice && (
        <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-800">
          {importNotice}
        </div>
      )}

      {/* 1. OCBC 360 Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="ocbc" height={22} />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                360 Account Parameters
              </h2>
              <p className="text-xs text-slate-500">
                Bonus interest percentages stack on top of the base rate up to S${ocbcTotalCap.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="ocbc-base-rate" className="text-xs font-medium text-slate-600">
              Base Rate (entire balance)
            </label>
            <PercentInput
              value={config.ocbc.baseRatePct}
              ariaLabel="OCBC base rate percent"
              onChange={(val) => updateOCBC({ baseRatePct: val })}
            />
          </div>
        </div>

        {/* OCBC Matrix matching screenshot 1 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 pr-4">Balance Tier</th>
                {OCBC_CATEGORIES.map((cat) => (
                  <th key={cat.key} className="py-3 px-2.5">
                    <div className="text-slate-900">{cat.label}</div>
                    <div className="text-[11px] font-normal text-slate-400">{cat.hint}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                  First S${config.ocbc.tier1Cap.toLocaleString()}
                </td>
                {OCBC_CATEGORIES.map((cat) => (
                  <td key={cat.key} className="py-3.5 px-2.5">
                    <PercentInput
                      value={config.ocbc.rates[cat.key][0]}
                      ariaLabel={`OCBC ${cat.label} first tier percent`}
                      onChange={(val) => updateOCBCRate(cat.key, 0, val)}
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                  Next S${config.ocbc.tier2Size.toLocaleString()}
                </td>
                {OCBC_CATEGORIES.map((cat) => (
                  <td key={cat.key} className="py-3.5 px-2.5">
                    <PercentInput
                      value={config.ocbc.rates[cat.key][1]}
                      ariaLabel={`OCBC ${cat.label} second tier percent`}
                      onChange={(val) => updateOCBCRate(cat.key, 1, val)}
                    />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* OCBC Qualifying Thresholds */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CurrencyThresholdInput
            id="ocbc-tier1-cap"
            label="First Tier Cap"
            value={config.ocbc.tier1Cap}
            step={5000}
            onChange={(val) => updateOCBC({ tier1Cap: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-tier2-size"
            label="Next Tier Size"
            value={config.ocbc.tier2Size}
            step={5000}
            onChange={(val) => updateOCBC({ tier2Size: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-min-salary"
            label="Min Salary"
            value={config.ocbc.minSalary}
            step={100}
            onChange={(val) => updateOCBC({ minSalary: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-min-spend"
            label="Min Card Spend"
            value={config.ocbc.minSpend}
            step={50}
            onChange={(val) => updateOCBC({ minSpend: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-min-insure"
            label="Min Insure (/yr)"
            value={config.ocbc.minInsureAnnual}
            step={500}
            onChange={(val) => updateOCBC({ minInsureAnnual: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-min-invest"
            label="Min Invest"
            value={config.ocbc.minInvest}
            step={5000}
            onChange={(val) => updateOCBC({ minInvest: val })}
          />
          <CurrencyThresholdInput
            id="ocbc-grow-min"
            label="Grow Min ADB"
            value={config.ocbc.growMinBalance}
            step={10000}
            onChange={(val) => updateOCBC({ growMinBalance: val })}
          />
        </div>
      </section>

      {/* 2. DBS Multiplier Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="dbs" height={22} />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Multiplier Account Parameters
              </h2>
              <p className="text-xs text-slate-500">
                Total interest grid by monthly eligible transaction volume and active categories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="dbs-base-rate" className="text-xs font-medium text-slate-600">
              Base Rate (fallback / excess)
            </label>
            <PercentInput
              value={config.dbs.baseRatePct}
              ariaLabel="DBS base rate percent"
              onChange={(val) => updateDBS({ baseRatePct: val })}
            />
          </div>
        </div>

        {/* DBS 3x3 Grid matching screenshot 2 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 pr-4">Monthly Eligible Transactions</th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">Income + 1 Category</div>
                  <div className="text-[11px] font-normal text-slate-400">
                    First S${config.dbs.capOneCategory.toLocaleString()} balance
                  </div>
                </th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">Income + 2 Categories</div>
                  <div className="text-[11px] font-normal text-slate-400">
                    First S${config.dbs.capTwoPlusCategories.toLocaleString()} balance
                  </div>
                </th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">Income + 3+ Categories</div>
                  <div className="text-[11px] font-normal text-slate-400">
                    First S${config.dbs.capTwoPlusCategories.toLocaleString()} balance
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap font-mono tabular-nums">
                  &gt;= S${config.dbs.minTotalTransactions.toLocaleString()} to &lt; S${config.dbs.midTotalTransactions.toLocaleString()}
                </td>
                {[0, 1, 2].map((col) => (
                  <td key={col} className="py-3.5 px-3">
                    <PercentInput
                      value={config.dbs.grid.low[col as 0 | 1 | 2]}
                      ariaLabel={`DBS low tier ${col + 1} categories`}
                      onChange={(val) => updateDBSGrid('low', col as 0 | 1 | 2, val)}
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap font-mono tabular-nums">
                  &gt;= S${config.dbs.midTotalTransactions.toLocaleString()} to &lt; S${config.dbs.highTotalTransactions.toLocaleString()}
                </td>
                {[0, 1, 2].map((col) => (
                  <td key={col} className="py-3.5 px-3">
                    <PercentInput
                      value={config.dbs.grid.mid[col as 0 | 1 | 2]}
                      ariaLabel={`DBS mid tier ${col + 1} categories`}
                      onChange={(val) => updateDBSGrid('mid', col as 0 | 1 | 2, val)}
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap font-mono tabular-nums">
                  &gt;= S${config.dbs.highTotalTransactions.toLocaleString()}
                </td>
                {[0, 1, 2].map((col) => (
                  <td key={col} className="py-3.5 px-3">
                    <PercentInput
                      value={config.dbs.grid.high[col as 0 | 1 | 2]}
                      ariaLabel={`DBS high tier ${col + 1} categories`}
                      onChange={(val) => updateDBSGrid('high', col as 0 | 1 | 2, val)}
                    />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* DBS Thresholds & Caps */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CurrencyThresholdInput
            id="dbs-cap-1"
            label="1-Cat Cap"
            value={config.dbs.capOneCategory}
            step={5000}
            onChange={(val) => updateDBS({ capOneCategory: val })}
          />
          <CurrencyThresholdInput
            id="dbs-cap-2"
            label="2+ Cat Cap"
            value={config.dbs.capTwoPlusCategories}
            step={5000}
            onChange={(val) => updateDBS({ capTwoPlusCategories: val })}
          />
          <CurrencyThresholdInput
            id="dbs-min-tx"
            label="Min Volume"
            value={config.dbs.minTotalTransactions}
            step={100}
            onChange={(val) => updateDBS({ minTotalTransactions: val })}
          />
          <CurrencyThresholdInput
            id="dbs-mid-tx"
            label="Mid Volume"
            value={config.dbs.midTotalTransactions}
            step={1000}
            onChange={(val) => updateDBS({ midTotalTransactions: val })}
          />
          <CurrencyThresholdInput
            id="dbs-high-tx"
            label="High Volume"
            value={config.dbs.highTotalTransactions}
            step={1000}
            onChange={(val) => updateDBS({ highTotalTransactions: val })}
          />
          <CurrencyThresholdInput
            id="dbs-young-cap"
            label="Age 18–29 Cap"
            value={config.dbs.youngAdultCap}
            step={5000}
            onChange={(val) => updateDBS({ youngAdultCap: val })}
          />
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="dbs-young-rate" className="text-xs font-medium text-slate-600">
              Age 18–29 Rate
            </label>
            <PercentInput
              value={config.dbs.youngAdultRatePct}
              ariaLabel="DBS age 18 to 29 rate percent"
              onChange={(val) => updateDBS({ youngAdultRatePct: val })}
            />
          </div>
        </div>
      </section>

      {/* 3. UOB One Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="uob" height={22} />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                One Account Parameters
              </h2>
              <p className="text-xs text-slate-500">
                Total progressive interest rates by Monthly Average Balance (MAB) and qualifying route
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="uob-base-rate" className="text-xs font-medium text-slate-600">
              Fallback Base Rate
            </label>
            <PercentInput
              value={config.uob.baseRatePct}
              ariaLabel="UOB fallback base rate percent"
              onChange={(val) => updateUOB({ baseRatePct: val })}
            />
          </div>
        </div>

        {/* UOB 4x3 Grid matching screenshot 3 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 pr-4">Account MAB Tier</th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">Card Spend Only</div>
                  <div className="text-[11px] font-normal text-slate-400">
                    Min. S${config.uob.minSpend.toLocaleString()}/mo card spend
                  </div>
                </th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">
                    Card Spend + {config.uob.requiredGiroCount} GIRO Debits
                  </div>
                  <div className="text-[11px] font-normal text-slate-400">
                    Spend + {config.uob.requiredGiroCount} GIRO bills/mo
                  </div>
                </th>
                <th className="py-3 px-3">
                  <div className="text-slate-900">Card Spend + Salary</div>
                  <div className="text-[11px] font-normal text-slate-400">
                    Spend + S${config.uob.minSalary.toLocaleString()}/mo salary
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {[
                { idx: 0 as const, label: `First S$${config.uob.tier1Cap.toLocaleString()}` },
                {
                  idx: 1 as const,
                  label: `Next S$${config.uob.tier2Size.toLocaleString()} (to S$${uobTier2End.toLocaleString()})`,
                },
                {
                  idx: 2 as const,
                  label: `Next S$${config.uob.tier3Size.toLocaleString()} (to S$${uobTier3End.toLocaleString()})`,
                },
                {
                  idx: 3 as const,
                  label: `Above S$${uobTier3End.toLocaleString()}`,
                },
              ].map((row) => (
                <tr key={row.idx}>
                  <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.label}
                  </td>
                  <td className="py-3.5 px-3">
                    <PercentInput
                      value={config.uob.routes.spendOnly[row.idx]}
                      ariaLabel={`UOB spend only tier ${row.idx + 1}`}
                      onChange={(val) => updateUOBRoute('spendOnly', row.idx, val)}
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <PercentInput
                      value={config.uob.routes.spendAndGiro[row.idx]}
                      ariaLabel={`UOB spend plus GIRO tier ${row.idx + 1}`}
                      onChange={(val) => updateUOBRoute('spendAndGiro', row.idx, val)}
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <PercentInput
                      value={config.uob.routes.spendAndSalary[row.idx]}
                      ariaLabel={`UOB spend plus salary tier ${row.idx + 1}`}
                      onChange={(val) => updateUOBRoute('spendAndSalary', row.idx, val)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* UOB Thresholds & Tier Sizes */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CurrencyThresholdInput
            id="uob-min-spend"
            label="Min Card Spend"
            value={config.uob.minSpend}
            step={50}
            onChange={(val) => updateUOB({ minSpend: val })}
          />
          <CurrencyThresholdInput
            id="uob-min-salary"
            label="Min Salary"
            value={config.uob.minSalary}
            step={100}
            onChange={(val) => updateUOB({ minSalary: val })}
          />
          <CurrencyThresholdInput
            id="uob-tier1-cap"
            label="First Tier Cap"
            value={config.uob.tier1Cap}
            step={5000}
            onChange={(val) => updateUOB({ tier1Cap: val })}
          />
          <CurrencyThresholdInput
            id="uob-tier2-size"
            label="Next Tier Size"
            value={config.uob.tier2Size}
            step={5000}
            onChange={(val) => updateUOB({ tier2Size: val })}
          />
          <CurrencyThresholdInput
            id="uob-tier3-size"
            label="Third Tier Size"
            value={config.uob.tier3Size}
            step={5000}
            onChange={(val) => updateUOB({ tier3Size: val })}
          />
          <CurrencyThresholdInput
            id="uob-fall-thresh"
            label="Fee Below Bal"
            value={config.uob.fallBelowThreshold}
            step={100}
            onChange={(val) => updateUOB({ fallBelowThreshold: val })}
          />
          <CurrencyThresholdInput
            id="uob-fall-fee"
            label="Monthly Fee"
            value={config.uob.fallBelowFeeMonthly}
            step={1}
            onChange={(val) => updateUOB({ fallBelowFeeMonthly: val })}
          />
        </div>
      </section>
    </div>
  );
}
