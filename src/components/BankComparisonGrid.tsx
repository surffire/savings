import { ArrowUpRight, Check, Minus } from 'lucide-react';
import { BankCalculationResult, formatCurrencySGD, SplitAllocation } from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface BankComparisonGridProps {
  results: BankCalculationResult[];
  splitAllocation: SplitAllocation;
  displayPeriod: 'annual' | 'monthly';
  onChangeDisplayPeriod: (period: 'annual' | 'monthly') => void;
  balance: number;
  isCustomized: boolean;
  onOpenConfig: () => void;
}

export function BankComparisonGrid({
  results,
  splitAllocation,
  displayPeriod,
  onChangeDisplayPeriod,
  balance,
  isCustomized,
  onOpenConfig,
}: BankComparisonGridProps) {
  const sortedByInterest = [...results].sort((a, b) => b.annualInterest - a.annualInterest);
  const topInterest = sortedByInterest[0]?.annualInterest ?? 0;
  const winnerId = topInterest > 0 ? sortedByInterest[0].bankId : null;
  const runnerUpId =
    sortedByInterest[1] && sortedByInterest[1].annualInterest > 0
      ? sortedByInterest[1].bankId
      : null;

  const bestSingle = sortedByInterest[0];
  const annualGapVsSecond =
    sortedByInterest[0] && sortedByInterest[1]
      ? sortedByInterest[0].annualInterest - sortedByInterest[1].annualInterest
      : 0;

  return (
    <div className="space-y-6">
      {/* Executive Summary Bar + Period Toggle */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Projected Yield Comparison
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Calculated for {formatCurrencySGD(balance)} deposit ·{' '}
              {isCustomized ? 'Custom rate config' : 'Official SGD rate schedule'} ·{' '}
              <button
                type="button"
                onClick={onOpenConfig}
                className="font-semibold text-slate-800 hover:underline underline-offset-2 cursor-pointer"
              >
                Edit rates
              </button>
            </p>
          </div>

          <div
            role="group"
            aria-label="Interest display period"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => onChangeDisplayPeriod('monthly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                displayPeriod === 'monthly'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly Interest
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayPeriod('annual')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                displayPeriod === 'annual'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual Payout
            </button>
          </div>
        </div>

        {/* 4-column KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-5">
          <div>
            <div className="text-xs text-slate-500">Top Single Account</div>
            <div className="mt-1 flex items-center gap-2 font-display text-base sm:text-lg font-bold text-slate-900 truncate">
              {balance > 0 ? (
                <>
                  <BankLogo bankId={bestSingle.bankId} height={16} />
                  <span className="truncate">{bestSingle.accountName}</span>
                </>
              ) : (
                'Enter balance'
              )}
            </div>
            <div
              className={`mt-0.5 text-xs font-medium tabular-nums ${
                balance > 0 ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {balance <= 0
                ? 'Enter deposit balance'
                : annualGapVsSecond >= 1
                ? `+${formatCurrencySGD(annualGapVsSecond)}/yr over 2nd`
                : 'Tied for top yield'}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">
              {displayPeriod === 'annual' ? 'Best Annual Interest' : 'Best Monthly Interest'}
            </div>
            <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCurrencySGD(
                displayPeriod === 'annual'
                  ? bestSingle.annualInterest
                  : bestSingle.monthlyInterest,
                displayPeriod === 'monthly' ? 2 : 0
              )}
            </div>
            <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
              {displayPeriod === 'annual'
                ? `${formatCurrencySGD(bestSingle.monthlyInterest, 2)} / mo`
                : `${formatCurrencySGD(bestSingle.annualInterest, 0)} / yr`}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Top Effective Rate (EIR)</div>
            <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
              {bestSingle.effectiveRatePct.toFixed(2)}%
              <span className="text-xs font-sans font-normal text-slate-500 ml-1">p.a.</span>
            </div>
            <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Next $1 earns {bestSingle.marginalRatePct.toFixed(2)}% p.a.
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">Optimal Split Gain</div>
            <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-emerald-700 tabular-nums">
              {splitAllocation.upliftVsBestSingle > 0
                ? `+${formatCurrencySGD(
                    displayPeriod === 'annual'
                      ? splitAllocation.upliftVsBestSingle
                      : splitAllocation.upliftVsBestSingle / 12,
                    displayPeriod === 'monthly' ? 2 : 0
                  )}`
                : '$0'}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              {splitAllocation.upliftVsBestSingle > 0
                ? `${splitAllocation.allocations.length}-bank split strategy`
                : 'Single bank already optimal'}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Bank Comparison Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {results.map((bank) => {
          const isWinner = bank.bankId === winnerId;
          const isRunnerUp = bank.bankId === runnerUpId;
          const rankLabel = isWinner
            ? 'Highest Yield'
            : isRunnerUp
            ? '2nd Place'
            : balance > 0
            ? '3rd Place'
            : 'Inactive';

          const primaryAmount =
            displayPeriod === 'annual' ? bank.annualInterest : bank.monthlyInterest;
          const secondaryAmount =
            displayPeriod === 'annual' ? bank.monthlyInterest : bank.annualInterest;
          const diffFromLeader = topInterest - bank.annualInterest;

          return (
            <article
              key={bank.bankId}
              className={`bg-white rounded-xl p-6 flex flex-col justify-between transition-colors ${
                isWinner
                  ? 'border-2 border-emerald-600'
                  : 'border border-slate-200'
              }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 min-w-0">
                    <BankLogo bankId={bank.bankId} height={24} />
                    <h3 className="font-display text-lg font-bold text-slate-900 truncate">
                      {bank.accountName}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isWinner ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {rankLabel}
                  </span>
                </div>

                {/* Primary Yield Readout */}
                <div className="mt-5 pb-5 border-b border-slate-200">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {formatCurrencySGD(
                        primaryAmount,
                        displayPeriod === 'monthly' ? 2 : 0
                      )}
                    </div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {bank.effectiveRatePct.toFixed(2)}%
                      <span className="text-xs font-sans font-normal text-slate-500 ml-1">
                        EIR
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                    <span>
                      {displayPeriod === 'annual'
                        ? `${formatCurrencySGD(secondaryAmount, 2)} / mo avg`
                        : `${formatCurrencySGD(secondaryAmount, 0)} / yr`}
                    </span>
                    <span>
                      {isWinner
                        ? `Marginal: ${bank.marginalRatePct.toFixed(2)}%`
                        : diffFromLeader > 0
                        ? `-${formatCurrencySGD(diffFromLeader)}/yr vs best`
                        : 'Tied'}
                    </span>
                  </div>

                  {bank.monthlyFee > 0 && (
                    <div className="mt-2 text-xs font-medium text-amber-700">
                      Note: ${bank.monthlyFee}/mo fall-below fee applies under $1,000 balance (age 26+).
                    </div>
                  )}
                </div>

                {/* Route Summary */}
                <div className="py-3.5 border-b border-slate-100 text-xs text-slate-600 leading-relaxed">
                  {bank.activeRouteSummary}
                </div>

                {/* Criteria Checklist */}
                <ul className="py-4 space-y-2.5">
                  {bank.criteria.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span
                          aria-label={c.met ? 'Requirement met' : 'Requirement not met'}
                          className={`mt-0.5 shrink-0 ${
                            c.met ? 'text-emerald-700' : 'text-slate-300'
                          }`}
                        >
                          {c.met ? (
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          ) : (
                            <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`font-medium ${
                              c.met ? 'text-slate-900' : 'text-slate-500'
                            }`}
                          >
                            {c.label}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {c.requirement}
                          </div>
                        </div>
                      </div>
                      {c.bonusLabel && (
                        <span
                          className={`font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0 ${
                            c.met ? 'text-slate-900 font-medium' : 'text-slate-400'
                          }`}
                        >
                          {c.bonusLabel}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actionable Tip & Official Link */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  {bank.nextActionTip}
                </p>
                <a
                  href={bank.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline underline-offset-4"
                >
                  <span>Official {bank.bankName} rate page</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
