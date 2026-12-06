import { CalculatorInputs, formatCurrencySGD } from '../lib/bankRates';

export type MabSyncMode = 'auto' | 'midpoint' | 'current' | 'manual';

interface InputSidebarProps {
  inputs: CalculatorInputs;
  mabMode: MabSyncMode;
  onChangeMabMode: (mode: MabSyncMode) => void;
  onChange: (next: CalculatorInputs) => void;
}

function computeSyncedMab(prev: number, curr: number, mode: MabSyncMode): number {
  if (mode === 'midpoint') return Math.round((prev + curr) / 2);
  if (mode === 'current') return curr;
  if (curr <= 0) return 0;
  return prev > 0 ? Math.round((prev + curr) / 2) : curr;
}

function CurrencyField({
  id,
  label,
  value,
  onChange,
  rightAction,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  rightAction?: React.ReactNode;
}) {
  const handleNumericChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    const parsed = cleaned === '' ? 0 : parseInt(cleaned, 10);
    onChange(Math.min(10000000, Math.max(0, parsed)));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-slate-900">
          {label}
        </label>
        <div className="relative flex items-center shrink-0">
          <span className="absolute left-3 text-xs font-mono font-medium text-slate-500 pointer-events-none">
            $
          </span>
          <input
            id={id}
            type="text"
            inputMode="numeric"
            value={value.toLocaleString('en-SG')}
            onChange={(e) => handleNumericChange(e.target.value)}
            className="w-36 pl-8 pr-3 py-2 text-right font-mono text-sm font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {rightAction && (
        <div className="flex items-center justify-end">{rightAction}</div>
      )}
    </div>
  );
}

function IntegerField({
  id,
  label,
  unit,
  value,
  min = 0,
  max = 120,
  onChange,
}: {
  id: string;
  label: string;
  unit?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
}) {
  const handleNumericChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, '');
    const parsed = cleaned === '' ? min : parseInt(cleaned, 10);
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm font-semibold text-slate-900">
        {label}
      </label>
      <div className="relative flex items-center shrink-0">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => handleNumericChange(e.target.value)}
          className={`w-36 pl-3 ${
            unit ? 'pr-12' : 'pr-3'
          } py-2 text-right font-mono text-sm font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-900 focus:bg-white transition-colors`}
        />
        {unit && (
          <span className="absolute right-3 text-xs font-mono text-slate-400 pointer-events-none">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

export function InputSidebar({
  inputs,
  mabMode,
  onChangeMabMode,
  onChange,
}: InputSidebarProps) {
  const update = <K extends keyof CalculatorInputs>(key: K, val: CalculatorInputs[K]) => {
    onChange({ ...inputs, [key]: val });
  };

  const handlePrevBalanceChange = (v: number) => {
    const next: CalculatorInputs = { ...inputs, previousMonthBalance: v };
    if (mabMode !== 'manual') {
      next.monthlyAverageBalance = computeSyncedMab(v, inputs.currentBalance, mabMode);
    }
    onChange(next);
  };

  const handleCurrentBalanceChange = (v: number) => {
    const next: CalculatorInputs = { ...inputs, currentBalance: v };
    if (mabMode !== 'manual') {
      next.monthlyAverageBalance = computeSyncedMab(
        inputs.previousMonthBalance,
        v,
        mabMode
      );
    }
    onChange(next);
  };

  const handleMabChange = (v: number) => {
    onChangeMabMode('manual');
    onChange({ ...inputs, monthlyAverageBalance: v });
  };

  const mabDelta = inputs.monthlyAverageBalance - inputs.previousMonthBalance;
  const ocbcSaveMet = mabDelta >= 500;
  const midpointMab = Math.round(
    (inputs.previousMonthBalance + inputs.currentBalance) / 2
  );
  const hasAnyBalance = inputs.currentBalance > 0 || inputs.previousMonthBalance > 0;
  const isMidpointActive =
    hasAnyBalance &&
    inputs.monthlyAverageBalance === midpointMab &&
    (mabMode === 'midpoint' || (mabMode === 'auto' && inputs.previousMonthBalance > 0));
  const isCurrentActive =
    hasAnyBalance &&
    inputs.monthlyAverageBalance === inputs.currentBalance &&
    (mabMode === 'current' || (mabMode === 'auto' && inputs.previousMonthBalance === 0));

  return (
    <aside className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="space-y-3.5">
        <div className="text-xs font-semibold tracking-wide text-slate-500">
          Interest Calculator
        </div>

        <CurrencyField
          id="param-salary"
          label="Salary"
          value={inputs.monthlySalary}
          onChange={(v) => update('monthlySalary', v)}
        />

        <CurrencyField
          id="param-prev-balance"
          label="Previous Month Balance"
          value={inputs.previousMonthBalance}
          onChange={handlePrevBalanceChange}
        />

        <CurrencyField
          id="param-current-balance"
          label="Current Balance"
          value={inputs.currentBalance}
          onChange={handleCurrentBalanceChange}
        />

        <div className="space-y-2">
          <CurrencyField
            id="param-mab"
            label="Monthly Average Balance"
            value={inputs.monthlyAverageBalance}
            onChange={handleMabChange}
            rightAction={
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onChangeMabMode('midpoint');
                    onChange({ ...inputs, monthlyAverageBalance: midpointMab });
                  }}
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    isMidpointActive
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title="Set MAB to midpoint of Previous and Current Balance"
                >
                  Midpoint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeMabMode('current');
                    onChange({ ...inputs, monthlyAverageBalance: inputs.currentBalance });
                  }}
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    isCurrentActive
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title="Match MAB to Current Balance"
                >
                  = Current
                </button>
              </div>
            }
          />
          <div
            title="Current Monthly Average Balance minus previous month’s average daily balance (total daily balances divided by days in the month, not month-end balance)"
            className={`flex items-center justify-between text-[11px] px-2.5 py-1.5 border rounded-md transition-colors ${
              mabDelta > 0
                ? 'bg-[#28a745]/10 border-[#28a745]/30'
                : mabDelta < 0
                ? 'bg-[#dc3545]/10 border-[#dc3545]/30'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span
              className={
                mabDelta > 0
                  ? 'text-[#1e7e34] font-medium'
                  : mabDelta < 0
                  ? 'text-[#dc3545] font-medium'
                  : 'text-slate-500'
              }
            >
              Δ MAB
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                mabDelta > 0
                  ? 'text-[#1e7e34]'
                  : mabDelta < 0
                  ? 'text-[#dc3545]'
                  : 'text-slate-600'
              }`}
            >
              {mabDelta > 0 ? '+' : mabDelta < 0 ? '-' : ''}
              {formatCurrencySGD(Math.abs(mabDelta))}
              {ocbcSaveMet ? ' · Save met' : ' · < $500'}
            </span>
          </div>
        </div>

        <CurrencyField
          id="param-card-spend"
          label="Credit Card Spend"
          value={inputs.monthlyCardSpend}
          onChange={(v) => update('monthlyCardSpend', v)}
        />
      </div>

      <div className="space-y-3.5 pt-4 border-t border-slate-200">
        <CurrencyField
          id="param-insurance"
          label="Insurance"
          value={inputs.monthlyInsurance}
          onChange={(v) => update('monthlyInsurance', v)}
        />

        <CurrencyField
          id="param-investments"
          label="Investments"
          value={inputs.monthlyInvestments}
          onChange={(v) => update('monthlyInvestments', v)}
        />

        <IntegerField
          id="param-giro"
          label="GIRO"
          unit="/ mo"
          value={inputs.giroCount}
          min={0}
          max={99}
          onChange={(v) => update('giroCount', v)}
        />

        <CurrencyField
          id="param-homeloan"
          label="Home Loan"
          value={inputs.monthlyHomeLoan}
          onChange={(v) => update('monthlyHomeLoan', v)}
        />

        <IntegerField
          id="param-age"
          label="Age"
          unit="yrs"
          value={inputs.age}
          min={0}
          max={120}
          onChange={(v) => update('age', v)}
        />
      </div>
    </aside>
  );
}
