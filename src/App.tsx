import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  CalculatorInputs,
  DEFAULT_INPUTS,
  DEFAULT_RATE_CONFIG,
  RateConfig,
  calculateAllBanks,
  calculateOptimalSplit,
  clearRateConfig,
  cloneRateConfig,
  loadRateConfig,
  saveRateConfig,
} from './lib/bankRates';
import { Header } from './components/Header';
import { InputSidebar } from './components/InputSidebar';
import { BankComparisonGrid } from './components/BankComparisonGrid';
import { SplitOptimizerPanel } from './components/SplitOptimizerPanel';
import { BalanceCurveChart } from './components/BalanceCurveChart';
import { TierBreakdownTable } from './components/TierBreakdownTable';
import { RateRulesSection } from './components/RateRulesSection';
import { RateConfigPage } from './components/RateConfigPage';

export default function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  const deferredInputs = useDeferredValue(inputs);
  const [displayPeriod, setDisplayPeriod] = useState<'annual' | 'monthly'>('annual');
  const [rateConfig, setRateConfig] = useState<RateConfig>(() => loadRateConfig());
  const [activePage, setActivePage] = useState<'calculator' | 'config'>('calculator');
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);

  const isCustomized = useMemo(() => {
    const normalize = (c: RateConfig) =>
      JSON.stringify({ ocbc: c.ocbc, dbs: c.dbs, uob: c.uob });
    return normalize(rateConfig) !== normalize(DEFAULT_RATE_CONFIG);
  }, [rateConfig]);

  const results = useMemo(
    () => calculateAllBanks(deferredInputs, rateConfig),
    [deferredInputs, rateConfig]
  );
  const splitAllocation = useMemo(
    () => calculateOptimalSplit(deferredInputs, rateConfig),
    [deferredInputs, rateConfig]
  );

  useEffect(() => {
    if (activePage === 'calculator' && pendingScrollId) {
      const el = document.getElementById(pendingScrollId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      setPendingScrollId(null);
    }
  }, [activePage, pendingScrollId]);

  const handleInputsChange = (next: CalculatorInputs) => {
    setInputs(next);
  };

  const handleResetInputs = () => {
    setInputs({ ...DEFAULT_INPUTS });
    setDisplayPeriod('annual');
  };

  const handleUpdateRateConfig = (next: RateConfig) => {
    setRateConfig(next);
    saveRateConfig(next);
  };

  const handleResetRateDefaults = () => {
    const fresh = cloneRateConfig(DEFAULT_RATE_CONFIG);
    setRateConfig(fresh);
    clearRateConfig();
  };

  const handleNavigatePage = (page: 'calculator' | 'config', sectionId?: string) => {
    setActivePage(page);
    if (page === 'config') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId) {
      if (activePage === 'calculator') {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setPendingScrollId(sectionId);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onResetInputs={handleResetInputs}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {activePage === 'config' ? (
          <RateConfigPage
            config={rateConfig}
            isCustomized={isCustomized}
            onUpdateConfig={handleUpdateRateConfig}
            onResetDefaults={handleResetRateDefaults}
            onBackToCalculator={() => handleNavigatePage('calculator', 'calculator')}
          />
        ) : (
          <>
            {/* Page Heading */}
            <section id="calculator" className="scroll-mt-24 space-y-6">
              <div className="max-w-3xl space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Singapore SGD Savings</span>
                  <span aria-hidden="true">·</span>
                  <span>OCBC · DBS · UOB</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleNavigatePage('config')}
                    className="text-slate-700 font-semibold hover:underline underline-offset-2 cursor-pointer"
                  >
                    {isCustomized ? 'Custom Rates Active (Edit)' : 'Configure Bank Rates'}
                  </button>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Compare high-yield savings interest across Singapore’s top accounts
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Enter your deposit balance, monthly salary, card spend, and qualifying products to calculate exact tranche payouts and discover whether splitting funds earns more.
                </p>
              </div>

              {/* Primary 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
                <div className="lg:sticky lg:top-24">
                  <InputSidebar
                    inputs={inputs}
                    onChange={handleInputsChange}
                  />
                </div>

                <div className="space-y-6 min-w-0">
                  <BankComparisonGrid
                    results={results}
                    splitAllocation={splitAllocation}
                    displayPeriod={displayPeriod}
                    onChangeDisplayPeriod={setDisplayPeriod}
                    balance={deferredInputs.monthlyAverageBalance}
                    isCustomized={isCustomized}
                    onOpenConfig={() => handleNavigatePage('config')}
                  />

                  <SplitOptimizerPanel
                    splitAllocation={splitAllocation}
                    totalBalance={deferredInputs.monthlyAverageBalance}
                  />
                </div>
              </div>
            </section>

            <BalanceCurveChart inputs={deferredInputs} rateConfig={rateConfig} />

            <TierBreakdownTable results={results} balance={deferredInputs.monthlyAverageBalance} />

            <RateRulesSection
              rateConfig={rateConfig}
              isCustomized={isCustomized}
              onOpenConfig={() => handleNavigatePage('config')}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Savings Account Interest Calculator — Independent savings interest comparison across OCBC, DBS, and UOB.
          </span>
          <span>
            Calculations use your configured rate tables ({isCustomized ? 'custom' : 'default'}); verify official bank terms before applying.
          </span>
        </div>
      </footer>
    </div>
  );
}
