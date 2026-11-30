import { ArrowUpRight, Settings2 } from 'lucide-react';
import { BankId, RateConfig } from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface RateRulesSectionProps {
  rateConfig: RateConfig;
  isCustomized: boolean;
  onOpenConfig: () => void;
}

export function RateRulesSection({
  rateConfig,
  isCustomized,
  onOpenConfig,
}: RateRulesSectionProps) {
  const { ocbc, dbs, uob } = rateConfig;
  const ocbcTotalCap = ocbc.tier1Cap + ocbc.tier2Size;
  const ocbcMaxTier1 =
    ocbc.baseRatePct +
    ocbc.rates.salary[0] +
    ocbc.rates.save[0] +
    ocbc.rates.spend[0] +
    ocbc.rates.insure[0] +
    ocbc.rates.invest[0] +
    ocbc.rates.grow[0];
  const ocbcMaxTier2 =
    ocbc.baseRatePct +
    ocbc.rates.salary[1] +
    ocbc.rates.save[1] +
    ocbc.rates.spend[1] +
    ocbc.rates.insure[1] +
    ocbc.rates.invest[1] +
    ocbc.rates.grow[1];

  const uobT2End = uob.tier1Cap + uob.tier2Size;
  const uobT3End = uobT2End + uob.tier3Size;

  const bankCards: Array<{
    bankId: BankId;
    name: string;
    url: string;
    cap: string;
    headline: string;
    bullets: string[];
  }> = [
    {
      bankId: 'ocbc',
      name: 'OCBC 360 Account',
      url: 'https://www.ocbc.com/personal-banking/deposits/360-savings-account',
      cap: `First S$${ocbcTotalCap.toLocaleString()} (S$${(ocbc.tier1Cap / 1000).toFixed(0)}k + S$${(ocbc.tier2Size / 1000).toFixed(0)}k tiers)`,
      headline: `Up to ${ocbcMaxTier1.toFixed(2)}% (first S$${(ocbc.tier1Cap / 1000).toFixed(0)}k) / ${ocbcMaxTier2.toFixed(2)}% (next S$${(ocbc.tier2Size / 1000).toFixed(0)}k)`,
      bullets: [
        `Base interest: ${ocbc.baseRatePct.toFixed(2)}% p.a. across entire account balance.`,
        `Salary (S$${ocbc.minSalary.toLocaleString()}+/mo): +${ocbc.rates.salary[0].toFixed(2)}% on first S$${(ocbc.tier1Cap / 1000).toFixed(0)}k, +${ocbc.rates.salary[1].toFixed(2)}% on next S$${(ocbc.tier2Size / 1000).toFixed(0)}k.`,
        `Save (ADB increase >= S$500/mo): +${ocbc.rates.save[0].toFixed(2)}% on first S$${(ocbc.tier1Cap / 1000).toFixed(0)}k, +${ocbc.rates.save[1].toFixed(2)}% on next S$${(ocbc.tier2Size / 1000).toFixed(0)}k.`,
        `Spend (S$${ocbc.minSpend.toLocaleString()}+/mo on OCBC cards): +${ocbc.rates.spend[0].toFixed(2)}% / +${ocbc.rates.spend[1].toFixed(2)}%.`,
        `Insure & Invest: +${ocbc.rates.insure[0].toFixed(2)}% / +${ocbc.rates.insure[1].toFixed(2)}% (Insure) and +${ocbc.rates.invest[0].toFixed(2)}% / +${ocbc.rates.invest[1].toFixed(2)}% (Invest).`,
        `Grow (ADB >= S$${ocbc.growMinBalance.toLocaleString()}): +${ocbc.rates.grow[0].toFixed(2)}% / +${ocbc.rates.grow[1].toFixed(2)}%.`,
      ],
    },
    {
      bankId: 'dbs',
      name: 'DBS Multiplier Account',
      url: 'https://www.dbs.com.sg/personal/accounts/multiplier',
      cap: `S$${dbs.capOneCategory.toLocaleString()} (1 category) · S$${dbs.capTwoPlusCategories.toLocaleString()} (2+ categories)`,
      headline: `${dbs.grid.low[0].toFixed(2)}% to ${dbs.grid.high[2].toFixed(2)}% p.a. based on monthly volume & categories`,
      bullets: [
        `Requires Income credit (Salary, Dividends, or CPF LIFE) plus 1+ category totaling >= S$${dbs.minTotalTransactions.toLocaleString()}/mo.`,
        'Categories: Credit Card / PayLah! retail spend, Home Loan, Insurance, and Investments.',
        `S$${dbs.minTotalTransactions.toLocaleString()}–<S$${dbs.midTotalTransactions.toLocaleString()}: ${dbs.grid.low[0].toFixed(2)}% (1 cat), ${dbs.grid.low[1].toFixed(2)}% (2 cats), ${dbs.grid.low[2].toFixed(2)}% (3+ cats).`,
        `S$${dbs.midTotalTransactions.toLocaleString()}–<S$${dbs.highTotalTransactions.toLocaleString()}: ${dbs.grid.mid[0].toFixed(2)}% (1 cat), ${dbs.grid.mid[1].toFixed(2)}% (2 cats), ${dbs.grid.mid[2].toFixed(2)}% (3+ cats).`,
        `S$${dbs.highTotalTransactions.toLocaleString()}+: ${dbs.grid.high[0].toFixed(2)}% (1 cat), ${dbs.grid.high[1].toFixed(2)}% (2 cats), ${dbs.grid.high[2].toFixed(2)}% (3+ cats).`,
        `Age 18–29 exception: ${dbs.youngAdultRatePct.toFixed(2)}% p.a. on first S$${dbs.youngAdultCap.toLocaleString()} with any Card/PayLah! spend.`,
      ],
    },
    {
      bankId: 'uob',
      name: 'UOB One Account',
      url: 'https://www.uob.com.sg/personal/save/everyday-accounts/one-account.page',
      cap: `Up to S$${uobT3End.toLocaleString()} (Salary) · S$${uobT2End.toLocaleString()} (${uob.requiredGiroCount} GIROs)`,
      headline: `${uob.routes.spendAndSalary[0].toFixed(2)}% to ${Math.max(...uob.routes.spendAndSalary).toFixed(2)}% p.a. progressive tiers`,
      bullets: [
        `Mandatory base criteria: Minimum S$${uob.minSpend.toLocaleString()}/mo eligible UOB credit/debit card spend.`,
        `Card Spend only: ${uob.routes.spendOnly[0].toFixed(2)}% p.a. on first S$${uob.tier1Cap.toLocaleString()}.`,
        `Card Spend + ${uob.requiredGiroCount} GIRO debits: ${uob.routes.spendAndGiro[0].toFixed(2)}% on first S$${(uob.tier1Cap / 1000).toFixed(0)}k, ${uob.routes.spendAndGiro[1].toFixed(2)}% on next S$${(uob.tier2Size / 1000).toFixed(0)}k (up to S$${(uobT2End / 1000).toFixed(0)}k).`,
        `Card Spend + Salary (>= S$${uob.minSalary.toLocaleString()}/mo): ${uob.routes.spendAndSalary[0].toFixed(2)}% (first S$${(uob.tier1Cap / 1000).toFixed(0)}k), ${uob.routes.spendAndSalary[1].toFixed(2)}% (next S$${(uob.tier2Size / 1000).toFixed(0)}k), ${uob.routes.spendAndSalary[2].toFixed(2)}% (next S$${(uob.tier3Size / 1000).toFixed(0)}k).`,
        `Excess balances earn ${uob.routes.spendAndSalary[3].toFixed(2)}%; S$${uob.fallBelowFeeMonthly}/mo fee applies if ADB < S$${uob.fallBelowThreshold.toLocaleString()} (waived under age 26).`,
      ],
    },
  ];

  return (
    <section id="rate-rules" className="space-y-4 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Active Rate Rules & Official Sources
          </h2>
          <span className="text-xs text-slate-500">
            {isCustomized
              ? 'Showing your custom configured parameters'
              : 'Showing default parameters synced to official bank schedules'}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenConfig}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Edit Bank Rates</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {bankCards.map((bank) => (
          <div
            key={bank.name}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="space-y-1.5">
                <BankLogo bankId={bank.bankId} height={20} />
                <h3 className="font-display text-base font-bold text-slate-900">
                  {bank.name}
                </h3>
              </div>

              <div className="pb-3 border-b border-slate-100 space-y-1">
                <div className="text-xs font-semibold text-slate-900">
                  {bank.headline}
                </div>
                <div className="text-xs text-slate-500">Cap: {bank.cap}</div>
              </div>

              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                {bank.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <a
                href={bank.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline underline-offset-4"
              >
                <span>View official product terms</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
