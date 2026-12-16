import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Globe2, MapPin, Pause, Play, TrendingDown, TrendingUp } from 'lucide-react';
import { buildHistoricalSeries, POTENTIAL_MARKETS, XITSWA_PRODUCTS } from '../data/defaults';
import { formatCurrencyValue, TRANSLATIONS } from '../data/translations';
import { Currency, Language, MarketPrice, Product, SiteSettings } from '../types';

interface MarketSectionProps {
  lang: Language;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  marketPrices: MarketPrice[];
  products: Product[];
  settings: SiteSettings;
  onRequestMarketQuote: (marketName: string, grade: string) => void;
}

export function MarketSection({
  lang,
  currency,
  onCurrencyChange,
  marketPrices,
  products,
  settings,
  onRequestMarketQuote,
}: MarketSectionProps) {
  const t = TRANSLATIONS[lang].markets;

  const [scopeFilter, setScopeFilter] = useState<'all' | 'national' | 'international'>('all');
  const [timeRange, setTimeRange] = useState<'1S' | '1M' | '6M' | '1A'>('1M');
  const [liveActive, setLiveActive] = useState(true);
  const [tickOffset, setTickOffset] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Converter state
  const [selectedProductCode, setSelectedProductCode] = useState<string>(
    products[0]?.code || 'RCN-FNH-48'
  );
  const [qtyInput, setQtyInput] = useState<number>(1000);
  const [unitType, setUnitType] = useState<'kg' | 'bag80' | 'mt'>('kg');

  useEffect(() => {
    if (!liveActive) return;
    const timer = window.setInterval(() => {
      setTickOffset((prev) => {
        const delta = (Math.random() - 0.48) * 0.03;
        const next = prev + delta;
        return Math.max(-0.08, Math.min(0.08, Number(next.toFixed(4))));
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [liveActive]);

  const activeMarkets = useMemo(() => {
    const base = marketPrices.filter((m) => m.active);
    const list = scopeFilter === 'all' ? base : base.filter((m) => m.scope === scopeFilter);
    return list.map((m, i) => {
      const micro = liveActive ? tickOffset * (0.4 + (i % 3) * 0.2) : 0;
      return {
        ...m,
        liveBuyUsd: Math.max(0.1, Number((m.buyPriceUsdPerKg * (1 + micro)).toFixed(2))),
        liveSellUsd: Math.max(0.1, Number((m.sellPriceUsdPerKg * (1 + micro)).toFixed(2))),
      };
    });
  }, [marketPrices, scopeFilter, liveActive, tickOffset]);

  const seriesData = useMemo(() => {
    const natRcn = marketPrices.find((m) => m.scope === 'national' && m.grade.includes('RCN'));
    const intlRcn = marketPrices.find((m) => m.scope === 'international' && m.grade.includes('RCN'));
    const w240 = marketPrices.find((m) => m.grade.includes('W240'));

    const baseNatBuy = (natRcn?.buyPriceUsdPerKg || 0.85) * (1 + tickOffset * 0.5);
    const baseNatSell = (natRcn?.sellPriceUsdPerKg || 1.19) * (1 + tickOffset * 0.6);
    const baseIntlSell = (intlRcn?.sellPriceUsdPerKg || 1.42) * (1 + tickOffset * 0.8);
    const baseW240 = (w240?.sellPriceUsdPerKg || 7.95) * (1 + tickOffset * 0.3);

    return buildHistoricalSeries(timeRange, baseNatBuy, baseNatSell, baseIntlSell, baseW240);
  }, [marketPrices, timeRange, tickOffset]);

  const selectedProduct =
    products.find((p) => p.code === selectedProductCode) || products[0];

  const totalKg = useMemo(() => {
    const q = Number.isFinite(qtyInput) && qtyInput > 0 ? qtyInput : 0;
    if (unitType === 'bag80') return q * 80;
    if (unitType === 'mt') return q * 1000;
    return q;
  }, [qtyInput, unitType]);

  const convertedBuyMzn = totalKg * (selectedProduct?.buyPriceMzn || 54);
  const convertedSellMzn = totalKg * (selectedProduct?.sellPriceMzn || 76);

  // SVG Chart geometry
  const chartW = 720;
  const chartH = 260;
  const padL = 52;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const rcnValues = seriesData.flatMap((d) => [d.nationalBuyUsd, d.nationalSellUsd, d.intlSellUsd]);
  const minVal = Math.max(0, Math.min(...rcnValues) * 0.88);
  const maxVal = Math.max(...rcnValues) * 1.08;
  const rangeVal = Math.max(0.1, maxVal - minVal);

  const getX = (idx: number) =>
    padL + (seriesData.length > 1 ? (idx / (seriesData.length - 1)) * plotW : plotW / 2);
  const getY = (val: number) => padT + plotH - ((val - minVal) / rangeVal) * plotH;

  const makePath = (accessor: (d: (typeof seriesData)[number]) => number) =>
    seriesData
      .map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(accessor(d)).toFixed(1)}`)
      .join(' ');

  const fxFactor =
    currency === 'MZN'
      ? settings.fxUsdToMzn
      : currency === 'EUR'
      ? settings.fxUsdToMzn / settings.fxEurToMzn
      : currency === 'ZAR'
      ? settings.fxUsdToMzn / settings.fxZarToMzn
      : 1;

  const currSymbol =
    currency === 'MZN' ? 'MT' : currency === 'EUR' ? '€' : currency === 'ZAR' ? 'R' : '$';

  const hoveredPoint = hoverIdx !== null ? seriesData[hoverIdx] : seriesData[seriesData.length - 1];

  return (
    <section id="markets" className="py-20 border-t border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D] tracking-wide mb-2">
              Funhalouro · Maputo · Nacala · Vietname · Índia · Europa
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-base text-stone-600 leading-relaxed">{t.subheading}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
              {(['MZN', 'USD', 'EUR', 'ZAR'] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onCurrencyChange(c)}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    currency === c
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-700 hover:text-stone-900'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLiveActive((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-200 bg-[#FAFAF7] text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
            >
              {liveActive ? <Pause className="w-3.5 h-3.5 text-[#14532D]" /> : <Play className="w-3.5 h-3.5 text-stone-600" />}
              <span>{liveActive ? t.liveLabel : t.pausedLabel}</span>
            </button>
          </div>
        </div>

        {/* Chart + Currency Converter Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-stretch">
          {/* Interactive SVG Real-Time Chart */}
          <div className="lg:col-span-7 border border-stone-200 rounded-xl bg-[#FAFAF7] p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="font-display text-lg font-semibold text-stone-900">
                    {t.chartTitle}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    RCN (Castanha Bruta) · 1 USD = {settings.fxUsdToMzn.toFixed(2)} MZN
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
                  {(['1S', '1M', '6M', '1A'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTimeRange(r)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        timeRange === r
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Legend + Active Point Readout */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 pb-4 border-b border-stone-200">
                <div className="flex items-baseline justify-between sm:block">
                  <span className="text-xs text-stone-500 flex items-center gap-1.5">
                    <span className="w-2.5 h-0.5 bg-[#B45309] inline-block" />
                    Compra Funhalouro
                  </span>
                  <span className="font-mono tabular-nums text-base font-semibold text-stone-900">
                    {currSymbol} {(hoveredPoint.nationalBuyUsd * fxFactor).toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex items-baseline justify-between sm:block">
                  <span className="text-xs text-stone-500 flex items-center gap-1.5">
                    <span className="w-2.5 h-0.5 bg-[#14532D] inline-block" />
                    Venda Nacional
                  </span>
                  <span className="font-mono tabular-nums text-base font-semibold text-stone-900">
                    {currSymbol} {(hoveredPoint.nationalSellUsd * fxFactor).toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex items-baseline justify-between sm:block">
                  <span className="text-xs text-stone-500 flex items-center gap-1.5">
                    <span className="w-2.5 h-0.5 bg-[#1D4ED8] inline-block" />
                    Exportação CIF
                  </span>
                  <span className="font-mono tabular-nums text-base font-semibold text-stone-900">
                    {currSymbol} {(hoveredPoint.intlSellUsd * fxFactor).toFixed(2)}/kg
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto min-w-[460px] select-none"
                onMouseLeave={() => setHoverIdx(null)}
              >
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                  const val = minVal + rangeVal * step;
                  const y = getY(val);
                  return (
                    <g key={step}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#E7E5E4"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-stone-500 text-[10px] font-mono tabular-nums"
                      >
                        {(val * fxFactor).toFixed(currency === 'MZN' ? 0 : 2)}
                      </text>
                    </g>
                  );
                })}

                {/* Series Paths */}
                <path
                  d={makePath((d) => d.intlSellUsd)}
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={makePath((d) => d.nationalSellUsd)}
                  fill="none"
                  stroke="#14532D"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={makePath((d) => d.nationalBuyUsd)}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Hover Crosshair & Points */}
                {seriesData.map((d, idx) => {
                  const cx = getX(idx);
                  const isActive = hoverIdx === idx || (hoverIdx === null && idx === seriesData.length - 1);
                  return (
                    <g key={d.label}>
                      {isActive && (
                        <line
                          x1={cx}
                          y1={padT}
                          x2={cx}
                          y2={chartH - padB}
                          stroke="#A8A29E"
                          strokeWidth="1"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={getY(d.intlSellUsd)}
                        r={isActive ? 4.5 : 2.5}
                        fill="#1D4ED8"
                      />
                      <circle
                        cx={cx}
                        cy={getY(d.nationalSellUsd)}
                        r={isActive ? 4.5 : 2.5}
                        fill="#14532D"
                      />
                      <circle
                        cx={cx}
                        cy={getY(d.nationalBuyUsd)}
                        r={isActive ? 4.5 : 2.5}
                        fill="#B45309"
                      />
                      <text
                        x={cx}
                        y={chartH - 10}
                        textAnchor="middle"
                        className="fill-stone-600 text-[11px] font-mono"
                      >
                        {d.label}
                      </text>
                      <rect
                        x={cx - plotW / Math.max(seriesData.length * 2, 4)}
                        y={padT}
                        width={plotW / Math.max(seriesData.length, 2)}
                        height={plotH + padB}
                        fill="transparent"
                        className="cursor-crosshair"
                        onMouseEnter={() => setHoverIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-3 pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
              <span>Ponto: {hoveredPoint.label}</span>
              <span className="font-mono tabular-nums">
                Amêndoa W240: {currSymbol} {(hoveredPoint.kernelW240Usd * fxFactor).toFixed(2)}/kg
              </span>
            </div>
          </div>

          {/* Interactive Currency & Lot Converter */}
          <div className="lg:col-span-5 border border-stone-200 rounded-xl bg-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  {t.converterTitle}
                </h3>
                <ArrowRightLeft className="w-4 h-4 text-[#14532D]" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">
                    Produto / Qualidade
                  </label>
                  <select
                    value={selectedProduct?.code || ''}
                    onChange={(e) => setSelectedProductCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] text-stone-900 focus:outline-none focus:border-[#14532D]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.code}>
                        {p.code} —{' '}
                        {lang === 'en'
                          ? p.nameEn
                          : lang === 'fr'
                          ? p.nameFr
                          : lang === 'tsw'
                          ? XITSWA_PRODUCTS[p.id]?.name ?? p.namePt
                          : p.namePt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">
                      {t.amountLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000000}
                      value={qtyInput}
                      onChange={(e) => setQtyInput(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-stone-300 rounded-lg bg-[#FAFAF7] text-stone-900 focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">
                      {t.unitLabel}
                    </label>
                    <select
                      value={unitType}
                      onChange={(e) => setUnitType(e.target.value as 'kg' | 'bag80' | 'mt')}
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-[#FAFAF7] text-stone-900 focus:outline-none focus:border-[#14532D]"
                    >
                      <option value="kg">Quilogramas (kg)</option>
                      <option value="bag80">Sacos Juta (80 kg)</option>
                      <option value="mt">Toneladas (1.000 kg)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-stone-200 space-y-3">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Peso Equivalente</span>
                  <span className="font-mono tabular-nums font-medium text-stone-800">
                    {totalKg.toLocaleString('pt-PT')} kg
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-[#FAFAF7] border border-stone-200 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-stone-600">Valor Compra ao Produtor</span>
                    <span className="font-mono tabular-nums text-base font-semibold text-[#B45309]">
                      {formatCurrencyValue(convertedBuyMzn, currency, settings)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-stone-600">Valor Venda Comercial G&amp;BM</span>
                    <span className="font-mono tabular-nums text-xl font-semibold text-[#14532D]">
                      {formatCurrencyValue(convertedSellMzn, currency, settings)}
                    </span>
                  </div>
                </div>

                {/* Cross-currency instant equivalents */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {(['MZN', 'USD', 'EUR', 'ZAR'] as Currency[]).map((c) => (
                    <div
                      key={c}
                      className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${
                        c === currency
                          ? 'border-[#14532D] bg-[#14532D]/5 text-stone-900'
                          : 'border-stone-200 bg-white text-stone-600'
                      }`}
                    >
                      <span className="font-mono font-medium">{c}</span>
                      <span className="font-mono tabular-nums font-medium text-stone-900">
                        {formatCurrencyValue(convertedSellMzn, c, settings)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
              <span>Câmbio Ref.: 1 USD = {settings.fxUsdToMzn} MT</span>
              <span>1 EUR = {settings.fxEurToMzn} MT · 1 ZAR = {settings.fxZarToMzn} MT</span>
            </div>
          </div>
        </div>

        {/* National & International Price Table */}
        <div className="mb-14 border border-stone-200 rounded-xl overflow-hidden bg-white">
          <div className="px-6 py-4 bg-[#FAFAF7] border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-stone-900">
              Tabela de Preços Nacional e Internacional
            </h3>
            <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
              {(
                [
                  ['all', t.allScope],
                  ['national', t.nationalScope],
                  ['international', t.intlScope],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScopeFilter(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    scopeFilter === key
                      ? 'bg-[#14532D] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-medium text-stone-500 bg-stone-50/70">
                  <th className="py-3 px-5">Mercado / Praça</th>
                  <th className="py-3 px-4">Qualidade</th>
                  <th className="py-3 px-4">{t.incotermCol}</th>
                  <th className="py-3 px-4 text-right">{t.buyCol} ({currency}/kg)</th>
                  <th className="py-3 px-4 text-right">{t.sellCol} ({currency}/kg)</th>
                  <th className="py-3 px-4 text-right">{t.changeCol}</th>
                  <th className="py-3 px-5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-sm">
                {activeMarkets.map((m) => {
                  const buyMzn = m.liveBuyUsd * settings.fxUsdToMzn;
                  const sellMzn = m.liveSellUsd * settings.fxUsdToMzn;
                  const positive = m.changePct24h >= 0;
                  return (
                    <tr key={m.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-stone-900">{m.marketName}</div>
                        <div className="text-xs text-stone-500">
                          {m.scope === 'national' ? 'Nacional' : 'Internacional'} · {m.country}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-stone-700">{m.grade}</td>
                      <td className="py-3.5 px-4 text-xs text-stone-600">{m.incoterm}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-stone-800">
                        {formatCurrencyValue(buyMzn, currency, settings)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#14532D]">
                        {formatCurrencyValue(sellMzn, currency, settings)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs">
                        <span
                          className={`inline-flex items-center justify-end gap-1 font-medium ${
                            positive ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {positive ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {positive ? '+' : ''}
                          {m.changePct24h.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onRequestMarketQuote(m.marketName, m.grade)}
                          className="px-3 py-1.5 text-xs font-medium text-[#14532D] border border-[#14532D]/30 rounded-md hover:bg-[#14532D] hover:text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          Cotar Lote
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Potential Buying & Selling Markets Directory */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-2xl font-semibold text-stone-900">
              {t.corridorsHeading}
            </h3>
            <span className="text-xs text-stone-500">
              Compra local em Inhambane · Venda Nacional & Exportação
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {POTENTIAL_MARKETS.map((pm) => (
              <div
                key={pm.id}
                className="border border-stone-200 rounded-xl p-6 bg-[#FAFAF7] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#14532D]">
                      {pm.scope === 'national' ? (
                        <MapPin className="w-3.5 h-3.5" />
                      ) : (
                        <Globe2 className="w-3.5 h-3.5" />
                      )}
                      {pm.scope === 'national' ? 'Mercado Nacional' : 'Mercado Internacional'}
                    </span>
                    <span className="font-mono tabular-nums">{pm.volumeMonthly}</span>
                  </div>
                  <h4 className="font-display text-lg font-semibold text-stone-900 mb-1.5">
                    {pm.name}
                  </h4>
                  <p className="text-xs font-medium text-[#B45309] mb-3">
                    {pm.role} · {pm.demandGrade}
                  </p>
                  <p className="text-sm text-stone-600 leading-relaxed mb-4">
                    {lang === 'en'
                      ? pm.notesEn
                      : lang === 'fr'
                      ? pm.notesFr
                      : lang === 'tsw'
                      ? pm.notesTsw
                      : pm.notesPt}
                  </p>
                </div>
                <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                  <span className="truncate pr-2">{pm.corridor}</span>
                  <button
                    type="button"
                    onClick={() => onRequestMarketQuote(pm.name, pm.demandGrade)}
                    className="font-medium text-stone-900 hover:text-[#14532D] underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Negociar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
