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
      name: '360 Account',
      url: 'https://www.ocbc.com/personal-banking/deposits/360-savings-account',
      cap: `First S$${ocbcTotalCap.toLocaleString()} (S$${(ocbc.tier1Cap / 1000).toFixed(0)}k + S$${(ocbc.tier2Size / 1000).toFixed(0)}k tiers)`,
      headline: `Bonus interest across 6 qualifying categories up to S$${ocbcTotalCap.toLocaleString()}`,
      bullets: [
        'Base interest applies across entire account balance.',
        `Salary: Credit your salary of at least S$${ocbc.minSalary.toLocaleString()} through GIRO/FAST/PayNow via GIRO/PayNow via FAST.`,
        'Save: Increase your average daily balance by at least S$500 monthly.',
        `Spend: Charge at least S$${ocbc.minSpend.toLocaleString()} to selected OCBC Credit Cards each month.`,
        `Insure: Purchase any one eligible insurance product from OCBC — Regular Premium: Protection/Legacy/Investment Linked Policy (min. S$${ocbc.minInsureAnnual.toLocaleString()} annual premium), Regular Premium: Endowment/Retirement (min. S$4,000 annual premium), or Single Premium Insurance (min. S$20,000).`,
        `Invest: Purchase any one eligible investment product from OCBC — Unit Trusts (min. S$${ocbc.minInvest.toLocaleString()}), Structured Deposits (min. S$${ocbc.minInvest.toLocaleString()}), or Bonds and structured products (min. S$200,000).`,
        `Grow: Maintain an average daily balance of at least S$${ocbc.growMinBalance.toLocaleString()}.`,
      ],
    },
    {
      bankId: 'dbs',
      name: 'Multiplier Account',
      url: 'https://www.dbs.com.sg/personal/accounts/multiplier',
      cap: `S$${dbs.capOneCategory.toLocaleString()} (1 category) · S$${dbs.capTwoPlusCategories.toLocaleString()} (2+ categories)`,
      headline: 'Tiered interest based on monthly transaction volume & active categories',
      bullets: [
        `Requires Income credit (Salary, Dividends, or CPF LIFE) plus 1+ category totaling >= S$${dbs.minTotalTransactions.toLocaleString()}/mo.`,
        'Categories: Credit Card / PayLah! retail spend, Home Loan, Insurance, and Investments.',
        'Insurance: All Manulife Regular, Flexible and Single Premium policies distributed by DBS/POSB purchased after Multiplier Account is opened (no minimum premium required).',
        'Investments: Unit Trust Lump-sum, DBS Invest-Saver or RSP, digiPortfolio (new portfolio: min. S$1,000 lump sum; RSPs from S$100 for first 12 months), Online Equities Trade, and new Bonds & Structured Products (Bonds excl. SSB/SGS, Structured Deposit, Currency Linked Investments, Structured Notes).',
        `Monthly volume tiers: S$${dbs.minTotalTransactions.toLocaleString()}–<S$${dbs.midTotalTransactions.toLocaleString()}, S$${dbs.midTotalTransactions.toLocaleString()}–<S$${dbs.highTotalTransactions.toLocaleString()}, and S$${dbs.highTotalTransactions.toLocaleString()}+.`,
        `Age 18–29 exception: Qualifies on first S$${dbs.youngAdultCap.toLocaleString()} with any Card/PayLah! spend (no income required).`,
      ],
    },
    {
      bankId: 'uob',
      name: 'One Account',
      url: 'https://www.uob.com.sg/personal/save/everyday-accounts/one-account.page',
      cap: `Up to S$${uobT3End.toLocaleString()} (Salary) · S$${uobT2End.toLocaleString()} (${uob.requiredGiroCount} GIROs)`,
      headline: `Spend min. S$${uob.minSpend.toLocaleString()} monthly + Salary credit or ${uob.requiredGiroCount} GIRO debits`,
      bullets: [
        `Spend: Spend min. S$${uob.minSpend.toLocaleString()} monthly on an eligible UOB credit/debit card (bonus applies on first S$${uob.tier1Cap.toLocaleString()}).`,
        `a) Salary Credit: Credit min. salary of S$${uob.minSalary.toLocaleString()} monthly into your UOB One Account (bonus tiers up to S$${uobT3End.toLocaleString()}).`,
        `b) GIRO Debits: Or make ${uob.requiredGiroCount} GIRO debit transactions per month (bonus tiers up to S$${uobT2End.toLocaleString()}).`,
        `Excess balances earn base rate; S$${uob.fallBelowFeeMonthly}/mo fee applies if ADB < S$${uob.fallBelowThreshold.toLocaleString()} (waived under age 26).`,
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
