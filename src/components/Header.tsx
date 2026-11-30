interface HeaderProps {
  activePage: 'calculator' | 'config';
  onNavigatePage: (page: 'calculator' | 'config', sectionId?: string) => void;
  onResetInputs: () => void;
}

export function Header({
  activePage,
  onNavigatePage,
  onResetInputs,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#calculator"
          onClick={(e) => {
            e.preventDefault();
            onNavigatePage('calculator', 'calculator');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 rounded"
        >
          Savings Account Interest Calculator
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('calculator', 'calculator');
            }}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'calculator' ? 'text-slate-900 font-semibold' : ''
            }`}
          >
            Calculator
          </a>
          <a
            href="#tier-breakdown"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('calculator', 'tier-breakdown');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tier Breakdown
          </a>
          <a
            href="#balance-curve"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('calculator', 'balance-curve');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Balance Curve
          </a>
          <button
            type="button"
            onClick={() => onNavigatePage('config')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'config'
                ? 'text-slate-900 font-semibold underline underline-offset-4'
                : ''
            }`}
          >
            Rate Config
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {activePage === 'calculator' ? (
            <button
              type="button"
              onClick={onResetInputs}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 active:bg-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Reset Inputs
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigatePage('calculator', 'calculator')}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 active:bg-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              View Calculator
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
