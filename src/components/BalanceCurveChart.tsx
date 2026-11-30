import { useMemo, useState } from 'react';
import {
  CalculatorInputs,
  RateConfig,
  calculateOCBC360,
  calculateDBSMultiplier,
  calculateUOBOne,
  formatCurrencySGD,
} from '../lib/bankRates';
import { BankLogo } from './BankLogo';

interface BalanceCurveChartProps {
  inputs: CalculatorInputs;
  rateConfig: RateConfig;
}

const SAMPLE_BALANCES = [
  10000, 20000, 30000, 40000, 50000, 60000, 75000, 90000, 100000, 115000, 125000,
  140000, 150000, 175000, 200000, 225000, 250000, 275000, 300000,
];

export function BalanceCurveChart({ inputs, rateConfig }: BalanceCurveChartProps) {
  const [metric, setMetric] = useState<'eir' | 'annual'>('eir');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const mabDelta = Math.max(0, inputs.monthlyAverageBalance - inputs.previousMonthBalance);

  const points = useMemo(() => {
    return SAMPLE_BALANCES.map((bal) => {
      const sampledInputs: CalculatorInputs = {
        ...inputs,
        monthlyAverageBalance: bal,
        currentBalance: bal,
        previousMonthBalance: Math.max(0, bal - mabDelta),
      };
      const ocbc = calculateOCBC360(sampledInputs, rateConfig);
      const dbs = calculateDBSMultiplier(sampledInputs, rateConfig);
      const uob = calculateUOBOne(sampledInputs, rateConfig);
      return {
        balance: bal,
        ocbc: metric === 'eir' ? ocbc.effectiveRatePct : ocbc.annualInterest,
        dbs: metric === 'eir' ? dbs.effectiveRatePct : dbs.annualInterest,
        uob: metric === 'eir' ? uob.effectiveRatePct : uob.annualInterest,
      };
    });
  }, [inputs, mabDelta, rateConfig, metric]);

  const width = 820;
  const height = 310;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxValRaw = useMemo(() => {
    let max = 0;
    for (const p of points) {
      max = Math.max(max, p.ocbc, p.dbs, p.uob);
    }
    if (metric === 'eir') {
      return Math.max(2, Math.ceil(max * 1.15 * 2) / 2);
    }
    return Math.max(1000, Math.ceil((max * 1.12) / 1000) * 1000);
  }, [points, metric]);

  const xForBalance = (bal: number) => {
    const minBal = SAMPLE_BALANCES[0];
    const maxBal = SAMPLE_BALANCES[SAMPLE_BALANCES.length - 1];
    const ratio = (bal - minBal) / (maxBal - minBal);
    return padLeft + ratio * plotW;
  };

  const yForValue = (val: number) => {
    const ratio = val / maxValRaw;
    return padTop + plotH - ratio * plotH;
  };

  const buildPath = (key: 'ocbc' | 'dbs' | 'uob') =>
    points
      .map((p, idx) => {
        const x = xForBalance(p.balance).toFixed(1);
        const y = yForValue(p[key]).toFixed(1);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxValRaw * t);
  const xTicks = [10000, 50000, 100000, 150000, 200000, 250000, 300000];

  const activePoint =
    hoverIndex !== null
      ? points[hoverIndex]
      : points.find((p) => p.balance >= inputs.monthlyAverageBalance) ?? points[points.length - 1];

  const currentBalClamped = Math.min(300000, Math.max(10000, inputs.monthlyAverageBalance));
  const currentX = xForBalance(currentBalClamped);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    let nearestIdx = 0;
    let minDist = Infinity;
    points.forEach((p, idx) => {
      const px = xForBalance(p.balance);
      const dist = Math.abs(px - relX);
      if (dist < minDist) {
        minDist = dist;
        nearestIdx = idx;
      }
    });
    setHoverIndex(nearestIdx);
  };

  return (
    <section
      id="balance-curve"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Yield Curve Across Account Balances
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare how bonus caps (DBS S$50k/S$100k, OCBC S$100k + S$250k Grow, UOB S$150k) affect your return from S$10k to S$300k
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart metric toggle"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setMetric('eir')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metric === 'eir'
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Effective Rate (%)
          </button>
          <button
            type="button"
            onClick={() => setMetric('annual')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              metric === 'annual'
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Annual Interest (S$)
          </button>
        </div>
      </div>

      {/* Live Readout Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
        <div className="font-mono font-semibold text-slate-900 tabular-nums">
          At {formatCurrencySGD(activePoint.balance)} MAB
          {hoverIndex === null && inputs.monthlyAverageBalance <= 300000 ? ' (nearest tier)' : ''}
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
          <div className="flex items-center gap-2">
            <BankLogo bankId="ocbc" height={14} />
            <span className="font-sans text-slate-600">360:</span>
            <span className="font-semibold text-slate-900">
              {metric === 'eir'
                ? `${activePoint.ocbc.toFixed(2)}%`
                : formatCurrencySGD(activePoint.ocbc)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BankLogo bankId="dbs" height={14} />
            <span className="font-sans text-slate-600">Multiplier:</span>
            <span className="font-semibold text-slate-900">
              {metric === 'eir'
                ? `${activePoint.dbs.toFixed(2)}%`
                : formatCurrencySGD(activePoint.dbs)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BankLogo bankId="uob" height={14} />
            <span className="font-sans text-slate-600">One:</span>
            <span className="font-semibold text-slate-900">
              {metric === 'eir'
                ? `${activePoint.uob.toFixed(2)}%`
                : formatCurrencySGD(activePoint.uob)}
            </span>
          </div>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[600px] h-auto select-none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
          role="img"
          aria-label="Interest comparison chart across deposit balances"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((val, idx) => {
            const y = yForValue(val);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono tabular-nums"
                >
                  {metric === 'eir'
                    ? `${val.toFixed(1)}%`
                    : val >= 1000
                    ? `S$${(val / 1000).toFixed(1).replace(/\.0$/, '')}k`
                    : `S$${val}`}
                </text>
              </g>
            );
          })}

          {/* X-axis balance ticks */}
          {xTicks.map((bal) => {
            const x = xForBalance(bal);
            return (
              <g key={bal}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={height - padBottom}
                  stroke="#F1F5F9"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={height - 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-mono tabular-nums"
                >
                  S${bal / 1000}k
                </text>
              </g>
            );
          })}

          {/* Current user balance indicator */}
          {inputs.monthlyAverageBalance >= 10000 && inputs.monthlyAverageBalance <= 300000 && (
            <g>
              <line
                x1={currentX}
                y1={padTop}
                x2={currentX}
                y2={height - padBottom}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <text
                x={Math.min(width - padRight - 40, Math.max(padLeft + 40, currentX))}
                y={padTop + 12}
                textAnchor="middle"
                className="fill-slate-600 text-[10px] font-semibold"
              >
                Your balance
              </text>
            </g>
          )}

          {/* Curves */}
          <path
            d={buildPath('uob')}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={buildPath('dbs')}
            fill="none"
            stroke="#0F172A"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={buildPath('ocbc')}
            fill="none"
            stroke="#C8102E"
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Hover crosshair & markers */}
          {hoverIndex !== null && (
            <g>
              <line
                x1={xForBalance(activePoint.balance)}
                y1={padTop}
                x2={xForBalance(activePoint.balance)}
                y2={height - padBottom}
                stroke="#0F172A"
                strokeWidth={1}
                strokeOpacity={0.35}
              />
              <circle
                cx={xForBalance(activePoint.balance)}
                cy={yForValue(activePoint.ocbc)}
                r={4.5}
                fill="#C8102E"
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />
              <circle
                cx={xForBalance(activePoint.balance)}
                cy={yForValue(activePoint.dbs)}
                r={4.5}
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />
              <circle
                cx={xForBalance(activePoint.balance)}
                cy={yForValue(activePoint.uob)}
                r={4.5}
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}
