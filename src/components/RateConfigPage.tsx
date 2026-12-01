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
  id,
  value,
  ariaLabel,
  widthClass = 'w-24',
  onChange,
}: {
  id?: string;
  value: number;
  ariaLabel: string;
  widthClass?: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className={`relative inline-flex items-center ${widthClass}`}>
      <input
        id={id}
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
  const handleNumericChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    const parsed = cleaned === '' ? 0 : parseInt(cleaned, 10);
    onChange(Math.min(10000000, Math.max(0, parsed)));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(10000000, value + step));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0, value - step));
    }
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="relative flex items-center shrink-0">
        <span className="absolute left-2.5 text-xs font-mono text-slate-400 pointer-events-none">
          S$
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={value.toLocaleString('en-SG')}
          onChange={(e) => handleNumericChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-32 pl-7 pr-2.5 py-1.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-slate-900 focus:bg-white transition-colors"
        />
      </div>
    </div>
  );
}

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
        setImportError(
          'Invalid configuration file. Please upload a valid rate configuration JSON export.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const ocbcTotalCap = config.ocbc.tier1Cap + config.ocbc.tier2Size;
  const uobTier2End = config.uob.tier1Cap + config.uob.tier2Size;
  const uobTier3End = uobTier2End + config.uob.tier3Size;

  const ocbcCategories: Array<{
    key: keyof OCBCConfig['rates'];
    label: string;
    sublabel: string;
  }> = [
    {
      key: 'salary',
      label: 'Salary',
      sublabel: `>= S$${config.ocbc.minSalary.toLocaleString()}/mo`,
    },
    {
      key: 'save',
      label: 'Save',
      sublabel: '+S$500/mo ADB',
    },
    {
      key: 'spend',
      label: 'Spend',
      sublabel: `>= S$${config.ocbc.minSpend.toLocaleString()}/mo`,
    },
    {
      key: 'insure',
      label: 'Insure',
      sublabel: `>= S$${config.ocbc.minInsureAnnual.toLocaleString()}/yr`,
    },
    {
      key: 'invest',
      label: 'Invest',
      sublabel: `>= S$${config.ocbc.minInvest.toLocaleString()}`,
    },
    {
      key: 'grow',
      label: 'Grow',
      sublabel: `>= S$${config.ocbc.growMinBalance.toLocaleString()} ADB`,
    },
  ];

  const ocbcRows: Array<{
    tierIdx: 0 | 1;
    title: string;
    range: string;
  }> = [
    {
      tierIdx: 0,
      title: `First S$${config.ocbc.tier1Cap.toLocaleString()}`,
      range: `S$0 – S$${config.ocbc.tier1Cap.toLocaleString()}`,
    },
    {
      tierIdx: 1,
      title: `Next S$${config.ocbc.tier2Size.toLocaleString()}`,
      range: `S$${(config.ocbc.tier1Cap + 1).toLocaleString()} – S$${ocbcTotalCap.toLocaleString()}`,
    },
  ];

  const dbsColumns: Array<{
    catIdx: 0 | 1 | 2;
    label: string;
    sublabel: string;
  }> = [
    {
      catIdx: 0,
      label: 'Income + 1 Category',
      sublabel: `First S$${config.dbs.capOneCategory.toLocaleString()}`,
    },
    {
      catIdx: 1,
      label: 'Income + 2 Categories',
      sublabel: `First S$${config.dbs.capTwoPlusCategories.toLocaleString()}`,
    },
    {
      catIdx: 2,
      label: 'Income + 3+ Categories',
      sublabel: `First S$${config.dbs.capTwoPlusCategories.toLocaleString()}`,
    },
  ];

  const dbsRows: Array<{
    key: 'low' | 'mid' | 'high';
    title: string;
  }> = [
    {
      key: 'low',
      title: `S$${config.dbs.minTotalTransactions.toLocaleString()} – <S$${config.dbs.midTotalTransactions.toLocaleString()}`,
    },
    {
      key: 'mid',
      title: `S$${config.dbs.midTotalTransactions.toLocaleString()} – <S$${config.dbs.highTotalTransactions.toLocaleString()}`,
    },
    {
      key: 'high',
      title: `S$${config.dbs.highTotalTransactions.toLocaleString()}+`,
    },
  ];

  const uobColumns = [
    {
      key: 'spendOnly' as const,
      label: 'Card Spend Only',
      sublabel: `>= S$${config.uob.minSpend.toLocaleString()}/mo spend`,
    },
    {
      key: 'spendAndGiro' as const,
      label: `Spend + ${config.uob.requiredGiroCount} GIROs`,
      sublabel: `>= S$${config.uob.minSpend.toLocaleString()}/mo + ${config.uob.requiredGiroCount} GIROs`,
    },
    {
      key: 'spendAndSalary' as const,
      label: 'Spend + Salary',
      sublabel: `>= S$${config.uob.minSpend.toLocaleString()}/mo + S$${config.uob.minSalary.toLocaleString()}/mo`,
    },
  ];

  const uobRows: Array<{
    idx: 0 | 1 | 2 | 3;
    title: string;
    range: string;
  }> = [
    {
      idx: 0,
      title: `First S$${config.uob.tier1Cap.toLocaleString()}`,
      range: `S$0 – S$${config.uob.tier1Cap.toLocaleString()}`,
    },
    {
      idx: 1,
      title: `Next S$${config.uob.tier2Size.toLocaleString()}`,
      range: `S$${(config.uob.tier1Cap + 1).toLocaleString()} – S$${uobTier2End.toLocaleString()}`,
    },
    {
      idx: 2,
      title: `Next S$${config.uob.tier3Size.toLocaleString()}`,
      range: `S$${(uobTier2End + 1).toLocaleString()} – S$${uobTier3End.toLocaleString()}`,
    },
    {
      idx: 3,
      title: `Above S$${uobTier3End.toLocaleString()}`,
      range: `S$${(uobTier3End + 1).toLocaleString()}+`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Rate Configuration</span>
            <span aria-hidden="true">·</span>
            <span>
              {isCustomized
                ? 'Custom schedule active (saved locally)'
                : 'Default schedule active'}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Edit bank interest rates, caps, and thresholds
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every change saves automatically to your browser and updates the calculator, split optimizer, yield curve, and tier breakdown immediately.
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

      {/* 1. 360 Account Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="ocbc" height={22} />
            <h2 className="font-display text-lg font-bold text-slate-900">
              360 Account
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="ocbc-base-rate" className="text-xs font-medium text-slate-600">
              Base Rate (p.a.)
            </label>
            <PercentInput
              id="ocbc-base-rate"
              value={config.ocbc.baseRatePct}
              ariaLabel="OCBC base rate percent"
              onChange={(val) => updateOCBC({ baseRatePct: val })}
            />
          </div>
        </div>

        <div className="overflow-x-auto border-y border-slate-200">
          <table className="w-full border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="py-3 pl-3 pr-4 text-left text-xs font-semibold text-slate-600 w-52">
                  Balance Tier
                </th>
                {ocbcCategories.map((cat) => (
                  <th key={cat.key} className="py-3 px-3 text-right align-bottom">
                    <div className="text-xs font-semibold text-slate-900">{cat.label}</div>
                    <div className="text-[11px] font-normal text-slate-500 tabular-nums mt-0.5">
                      {cat.sublabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ocbcRows.map((row) => (
                <tr key={row.tierIdx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 pl-3 pr-4 text-left whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900 tabular-nums">
                      {row.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {row.range}
                    </div>
                  </td>
                  {ocbcCategories.map((cat) => (
                    <td key={cat.key} className="py-3 px-3 text-right">
                      <PercentInput
                        value={config.ocbc.rates[cat.key][row.tierIdx]}
                        ariaLabel={`OCBC ${cat.label} ${row.title} percent`}
                        onChange={(val) => updateOCBCRate(cat.key, row.tierIdx, val)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-500">
            Qualifying Thresholds & Caps
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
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
        </div>
      </section>

      {/* 2. Multiplier Account Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="dbs" height={22} />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Multiplier Account
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="dbs-base-rate" className="text-xs font-medium text-slate-600">
              Base Rate (p.a.)
            </label>
            <PercentInput
              id="dbs-base-rate"
              value={config.dbs.baseRatePct}
              ariaLabel="DBS base rate percent"
              onChange={(val) => updateDBS({ baseRatePct: val })}
            />
          </div>
        </div>

        <div className="overflow-x-auto border-y border-slate-200">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="py-3 pl-3 pr-4 text-left text-xs font-semibold text-slate-600 w-64">
                  Monthly Eligible Transactions
                </th>
                {dbsColumns.map((col) => (
                  <th key={col.catIdx} className="py-3 px-3 text-right align-bottom">
                    <div className="text-xs font-semibold text-slate-900">
                      {col.label}
                    </div>
                    <div className="text-[11px] font-normal text-slate-500 tabular-nums mt-0.5">
                      {col.sublabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dbsRows.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 pl-3 pr-4 text-left whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900 tabular-nums">
                      {row.title}
                    </div>
                  </td>
                  {dbsColumns.map((col) => (
                    <td key={col.catIdx} className="py-3 px-3 text-right">
                      <PercentInput
                        value={config.dbs.grid[row.key][col.catIdx]}
                        ariaLabel={`DBS ${row.title} ${col.label}`}
                        onChange={(val) => updateDBSGrid(row.key, col.catIdx, val)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-500">
            Qualifying Thresholds & Caps
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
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
                id="dbs-young-rate"
                widthClass="w-32"
                value={config.dbs.youngAdultRatePct}
                ariaLabel="DBS age 18 to 29 rate percent"
                onChange={(val) => updateDBS({ youngAdultRatePct: val })}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. One Account Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BankLogo bankId="uob" height={22} />
            <h2 className="font-display text-lg font-bold text-slate-900">
              One Account
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="uob-base-rate" className="text-xs font-medium text-slate-600">
              Base Rate (p.a.)
            </label>
            <PercentInput
              id="uob-base-rate"
              value={config.uob.baseRatePct}
              ariaLabel="UOB fallback base rate percent"
              onChange={(val) => updateUOB({ baseRatePct: val })}
            />
          </div>
        </div>

        <div className="overflow-x-auto border-y border-slate-200">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="py-3 pl-3 pr-4 text-left text-xs font-semibold text-slate-600 w-56">
                  Balance Tier
                </th>
                {uobColumns.map((col) => (
                  <th key={col.key} className="py-3 px-3 text-right align-bottom">
                    <div className="text-xs font-semibold text-slate-900">{col.label}</div>
                    <div className="text-[11px] font-normal text-slate-500 tabular-nums mt-0.5">
                      {col.sublabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {uobRows.map((row) => (
                <tr key={row.idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 pl-3 pr-4 text-left whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900 tabular-nums">
                      {row.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {row.range}
                    </div>
                  </td>
                  {uobColumns.map((col) => (
                    <td key={col.key} className="py-3 px-3 text-right">
                      <PercentInput
                        value={config.uob.routes[col.key][row.idx]}
                        ariaLabel={`UOB ${col.label} ${row.title}`}
                        onChange={(val) => updateUOBRoute(col.key, row.idx, val)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-500">
            Qualifying Thresholds & Caps
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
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
        </div>
      </section>
    </div>
  );
}
