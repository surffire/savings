import { SplitAllocation, formatCurrencySGD } from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface SplitOptimizerPanelProps {
  splitAllocation: SplitAllocation;
  totalBalance: number;
}

export function SplitOptimizerPanel({
  splitAllocation,
  totalBalance,
}: SplitOptimizerPanelProps) {
  if (totalBalance <= 0) {
    return null;
  }

  const hasUplift = splitAllocation.upliftVsBestSingle > 0;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Multi-Bank Allocation Strategy
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Single-salary crediting and card-spend budgeting enforced: salary credit goes to at most one bank, and card spend is allocated without double-counting across banks.
          </p>
        </div>

        <div className="text-left md:text-right shrink-0">
          <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {formatCurrencySGD(splitAllocation.totalAnnualInterest)}
            <span className="text-xs font-sans font-normal text-slate-500 ml-1">/ yr</span>
          </div>
          <div className="text-xs font-mono tabular-nums text-emerald-700 font-medium">
            {splitAllocation.totalEffectiveRatePct.toFixed(2)}% blended EIR
            {hasUplift &&
              ` · +${formatCurrencySGD(splitAllocation.upliftVsBestSingle)}/yr vs single bank`}
          </div>
        </div>
      </div>

      {/* Allocation Proportion Bar */}
      <div className="space-y-2">
        <div
          className="h-3 w-full bg-slate-100 rounded-md overflow-hidden flex"
          role="img"
          aria-label="Optimal balance allocation across banks"
        >
          {splitAllocation.allocations.map((alloc) => {
            const pct = (alloc.balance / totalBalance) * 100;
            return (
              <div
                key={alloc.bankId}
                style={{
                  width: `${pct}%`,
                  backgroundColor: alloc.accentColor,
                }}
                className="h-full transition-all duration-200 first:rounded-l-md last:rounded-r-md"
                title={`${alloc.accountName}: ${formatCurrencySGD(alloc.balance)} (${pct.toFixed(1)}%)`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {hasUplift
              ? `Splitting ${formatCurrencySGD(totalBalance)} across ${splitAllocation.allocations.length} accounts outperforms keeping everything in ${splitAllocation.bestSingleBankName} (${formatCurrencySGD(splitAllocation.bestSingleAnnualInterest)}/yr).`
              : `Keeping 100% of ${formatCurrencySGD(totalBalance)} in ${splitAllocation.bestSingleBankName} is already optimal for your current qualifying profile.`}
          </span>
        </div>
      </div>

      {/* Allocation Rows */}
      <div className="divide-y divide-slate-200 border-t border-slate-200">
        {splitAllocation.allocations.map((alloc) => {
          const sharePct = (alloc.balance / totalBalance) * 100;
          return (
            <div
              key={alloc.bankId}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <BankLogo bankId={alloc.bankId} height={20} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900">
                      {alloc.accountName}
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      ({sharePct.toFixed(0)}% of savings)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {alloc.routeNote}
                  </p>
                </div>
              </div>

              <div className="flex items-baseline sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrencySGD(alloc.balance)}
                </div>
                <div className="font-mono text-xs text-slate-600 tabular-nums">
                  +{formatCurrencySGD(alloc.annualInterest)}/yr ·{' '}
                  {alloc.effectiveRatePct.toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
