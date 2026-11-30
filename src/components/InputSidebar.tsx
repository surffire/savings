import { CalculatorInputs, formatCurrencySGD } from '../lib/bankRates';

interface InputSidebarProps {
  inputs: CalculatorInputs;
  onChange: (next: CalculatorInputs) => void;
}

function CurrencyField({
  id,
  label,
  hint,
  value,
  onChange,
  rightAction,
}: {
  id: string;
  label: string;
  hint: string;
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
            S$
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

      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="truncate">{hint}</span>
        {rightAction}
      </div>
    </div>
  );
}

function IntegerField({
  id,
  label,
  hint,
  unit,
  value,
  min = 0,
  max = 120,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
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
    <div className="space-y-1.5">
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

      <div className="text-xs text-slate-500 truncate">{hint}</div>
    </div>
  );
}

export function InputSidebar({ inputs, onChange }: InputSidebarProps) {
  const update = <K extends keyof CalculatorInputs>(key: K, val: CalculatorInputs[K]) => {
    onChange({ ...inputs, [key]: val });
  };

  const mabDelta = inputs.monthlyAverageBalance - inputs.previousMonthBalance;
  const ocbcSaveMet = mabDelta >= 500;
  const midpointMab = Math.round(
    (inputs.previousMonthBalance + inputs.currentBalance) / 2
  );

  return (
    <aside className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="space-y-4">
        <div className="text-xs font-semibold tracking-wide text-slate-500">
          Calculator Parameters
        </div>

        <CurrencyField
          id="param-salary"
          label="Salary"
          hint="OCBC S$1.8k+ · UOB S$1.6k+"
          value={inputs.monthlySalary}
          onChange={(v) => update('monthlySalary', v)}
        />

        <CurrencyField
          id="param-prev-balance"
          label="Previous Month Balance"
          hint="Baseline for OCBC Save (+S$500)"
          value={inputs.previousMonthBalance}
          onChange={(v) => update('previousMonthBalance', v)}
        />

        <CurrencyField
          id="param-current-balance"
          label="Current Balance"
          hint="End-of-month / current funds"
          value={inputs.currentBalance}
          onChange={(v) => update('currentBalance', v)}
        />

        <div className="space-y-2">
          <CurrencyField
            id="param-mab"
            label="Monthly Average Balance"
            hint="Interest-bearing MAB / ADB"
            value={inputs.monthlyAverageBalance}
            onChange={(v) => update('monthlyAverageBalance', v)}
            rightAction={
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => update('monthlyAverageBalance', midpointMab)}
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    inputs.monthlyAverageBalance === midpointMab
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title="Set MAB to midpoint of Previous and Current Balance"
                >
                  Midpoint
                </button>
                <button
                  type="button"
                  onClick={() =>
                    update('monthlyAverageBalance', inputs.currentBalance)
                  }
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    inputs.monthlyAverageBalance === inputs.currentBalance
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
          <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md">
            <span className="text-slate-500">MAB change vs prev month</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                ocbcSaveMet ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              {mabDelta >= 0 ? '+' : '-'}
              {formatCurrencySGD(Math.abs(mabDelta))}
              {ocbcSaveMet ? ' · Save met' : ' · < S$500'}
            </span>
          </div>
        </div>

        <CurrencyField
          id="param-card-spend"
          label="Credit Card Spend"
          hint="OCBC & UOB S$500+ · DBS any"
          value={inputs.monthlyCardSpend}
          onChange={(v) => update('monthlyCardSpend', v)}
        />
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200">
        <CurrencyField
          id="param-insurance"
          label="Insurance"
          hint="OCBC Insure & DBS category (> S$0)"
          value={inputs.monthlyInsurance}
          onChange={(v) => update('monthlyInsurance', v)}
        />

        <CurrencyField
          id="param-investments"
          label="Investments"
          hint="OCBC Invest & DBS category (> S$0)"
          value={inputs.monthlyInvestments}
          onChange={(v) => update('monthlyInvestments', v)}
        />

        <IntegerField
          id="param-giro"
          label="GIRO"
          hint="UOB One requires 3+ debits/mo"
          unit="/ mo"
          value={inputs.giroCount}
          min={0}
          max={99}
          onChange={(v) => update('giroCount', v)}
        />

        <CurrencyField
          id="param-homeloan"
          label="Home Loan"
          hint="DBS Multiplier category & volume"
          value={inputs.monthlyHomeLoan}
          onChange={(v) => update('monthlyHomeLoan', v)}
        />

        <IntegerField
          id="param-age"
          label="Age"
          hint="DBS 18–29 tier · UOB fee waiver < 26"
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
