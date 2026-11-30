import { BankCalculationResult, formatCurrencySGD } from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface TierBreakdownTableProps {
  results: BankCalculationResult[];
  balance: number;
}

export function TierBreakdownTable({ results, balance }: TierBreakdownTableProps) {
  const ocbc = results.find((r) => r.bankId === 'ocbc')!;
  const dbs = results.find((r) => r.bankId === 'dbs')!;
  const uob = results.find((r) => r.bankId === 'uob')!;

  const rows = ocbc.tierSlices.map((slice, idx) => ({
    label: slice.label,
    amountInTier: slice.amountInTier,
    ocbc: ocbc.tierSlices[idx],
    dbs: dbs.tierSlices[idx],
    uob: uob.tierSlices[idx],
  }));

  return (
    <section
      id="tier-breakdown"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Tier-by-Tier Waterfall Breakdown
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Exact interest rate and annual dollar payout calculated across each balance tranche for {formatCurrencySGD(balance)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <th className="py-3 pr-4">Balance Tranche</th>
              <th className="py-3 px-4 text-right">Your Funds in Tier</th>
              <th className="py-3 px-4 text-right">
                <span className="inline-flex items-center gap-1.5">
                  <BankLogo bankId="ocbc" height={15} />
                  <span>360</span>
                </span>
              </th>
              <th className="py-3 px-4 text-right">
                <span className="inline-flex items-center gap-1.5">
                  <BankLogo bankId="dbs" height={15} />
                  <span>Multiplier</span>
                </span>
              </th>
              <th className="py-3 pl-4 text-right">
                <span className="inline-flex items-center gap-1.5">
                  <BankLogo bankId="uob" height={15} />
                  <span>One</span>
                </span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((row) => {
              const isActive = row.amountInTier > 0;
              return (
                <tr
                  key={row.label}
                  className={`transition-colors hover:bg-slate-50 ${
                    isActive ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  <td className="py-3 pr-4 font-medium">{row.label}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {formatCurrencySGD(row.amountInTier)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <div>{row.ocbc.ratePct.toFixed(2)}%</div>
                    <div className="text-xs text-slate-500">
                      {formatCurrencySGD(row.ocbc.annualInterest, 0)}/yr
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <div>{row.dbs.ratePct.toFixed(2)}%</div>
                    <div className="text-xs text-slate-500">
                      {formatCurrencySGD(row.dbs.annualInterest, 0)}/yr
                    </div>
                  </td>
                  <td className="py-3 pl-4 text-right font-mono tabular-nums">
                    <div>{row.uob.ratePct.toFixed(2)}%</div>
                    <div className="text-xs text-slate-500">
                      {formatCurrencySGD(row.uob.annualInterest, 0)}/yr
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-sm text-slate-900">
              <td className="py-3.5 pr-4">Total / Blended EIR</td>
              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                {formatCurrencySGD(balance)}
              </td>
              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                <div>{formatCurrencySGD(ocbc.annualInterest, 0)}/yr</div>
                <div className="text-xs text-slate-600 font-normal">
                  {ocbc.effectiveRatePct.toFixed(2)}% EIR
                </div>
              </td>
              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                <div>{formatCurrencySGD(dbs.annualInterest, 0)}/yr</div>
                <div className="text-xs text-slate-600 font-normal">
                  {dbs.effectiveRatePct.toFixed(2)}% EIR
                </div>
              </td>
              <td className="py-3.5 pl-4 text-right font-mono tabular-nums">
                <div>{formatCurrencySGD(uob.annualInterest, 0)}/yr</div>
                <div className="text-xs text-slate-600 font-normal">
                  {uob.effectiveRatePct.toFixed(2)}% EIR
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
