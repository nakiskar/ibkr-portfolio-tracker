"use client";

import { useMemo, useState } from "react";

type Currency = "USD" | "EUR" | "GBP" | "CHF";
type AssetType = "Stock" | "ETF";
type Impact = "Positive" | "Neutral" | "Negative";
type Tab = "Dashboard" | "Holdings" | "ETF Exposure" | "News" | "AI Review";

type Holding = {
  symbol: string;
  name: string;
  type: AssetType;
  quantity: number;
  averageCost: number;
  marketPrice: number;
  currency: Currency;
  sector: string;
  country: string;
};

type EtfConstituent = {
  etfSymbol: string;
  symbol: string;
  company: string;
  sector: string;
  country: string;
  currency: Currency;
  weight: number;
};

type HoldingRow = Holding & {
  costBasisUsd: number;
  marketValueUsd: number;
  unrealizedGainUsd: number;
  unrealizedGainPercent: number;
  weight: number;
};

type ExposureRow = {
  company: string;
  symbol: string;
  directPercent: number;
  etfPercent: number;
  totalPercent: number;
  directValue: number;
  etfValue: number;
  sourceEtfs: string[];
  sector: string;
};

type NewsItem = {
  symbol: string;
  title: string;
  source: string;
  date: string;
  summary: string;
  impact: Impact;
  relatedTickers: string[];
};

const fxToUsd: Record<Currency, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.25,
  CHF: 1.1,
};

const holdings: Holding[] = [
  { symbol: "MSFT", name: "Microsoft", type: "Stock", quantity: 12, averageCost: 338, marketPrice: 418, currency: "USD", sector: "Technology", country: "United States" },
  { symbol: "GOOGL", name: "Alphabet Class A", type: "Stock", quantity: 14, averageCost: 128, marketPrice: 172, currency: "USD", sector: "Communication Services", country: "United States" },
  { symbol: "NVDA", name: "Nvidia", type: "Stock", quantity: 22, averageCost: 54, marketPrice: 92, currency: "USD", sector: "Semiconductors", country: "United States" },
  { symbol: "ASML", name: "ASML Holding", type: "Stock", quantity: 4, averageCost: 642, marketPrice: 842, currency: "EUR", sector: "Semiconductors", country: "Netherlands" },
  { symbol: "V", name: "Visa", type: "Stock", quantity: 11, averageCost: 245, marketPrice: 276, currency: "USD", sector: "Financials", country: "United States" },
  { symbol: "NESN", name: "Nestle", type: "Stock", quantity: 24, averageCost: 93, marketPrice: 88, currency: "CHF", sector: "Consumer Staples", country: "Switzerland" },
  { symbol: "VUAA", name: "Vanguard S&P 500 UCITS ETF", type: "ETF", quantity: 115, averageCost: 82, marketPrice: 98.35, currency: "EUR", sector: "Broad Market", country: "United States" },
  { symbol: "IWDA", name: "iShares Core MSCI World ETF", type: "ETF", quantity: 86, averageCost: 78, marketPrice: 91.2, currency: "EUR", sector: "Global Equity", country: "Global" },
  { symbol: "EIMI", name: "iShares Core MSCI EM IMI ETF", type: "ETF", quantity: 180, averageCost: 28, marketPrice: 31.4, currency: "GBP", sector: "Emerging Markets", country: "Emerging Markets" },
  { symbol: "IUIT", name: "iShares S&P 500 Information Technology ETF", type: "ETF", quantity: 34, averageCost: 25, marketPrice: 31.8, currency: "USD", sector: "Technology ETF", country: "United States" },
];

const etfConstituents: EtfConstituent[] = [
  { etfSymbol: "VUAA", symbol: "MSFT", company: "Microsoft", sector: "Technology", country: "United States", currency: "USD", weight: 6.8 },
  { etfSymbol: "VUAA", symbol: "AAPL", company: "Apple", sector: "Technology", country: "United States", currency: "USD", weight: 7.1 },
  { etfSymbol: "VUAA", symbol: "NVDA", company: "Nvidia", sector: "Semiconductors", country: "United States", currency: "USD", weight: 5.6 },
  { etfSymbol: "VUAA", symbol: "GOOGL", company: "Alphabet", sector: "Communication Services", country: "United States", currency: "USD", weight: 2.1 },
  { etfSymbol: "VUAA", symbol: "AMZN", company: "Amazon", sector: "Consumer Discretionary", country: "United States", currency: "USD", weight: 3.8 },
  { etfSymbol: "IWDA", symbol: "MSFT", company: "Microsoft", sector: "Technology", country: "United States", currency: "USD", weight: 4.7 },
  { etfSymbol: "IWDA", symbol: "AAPL", company: "Apple", sector: "Technology", country: "United States", currency: "USD", weight: 5.0 },
  { etfSymbol: "IWDA", symbol: "NVDA", company: "Nvidia", sector: "Semiconductors", country: "United States", currency: "USD", weight: 4.1 },
  { etfSymbol: "IWDA", symbol: "ASML", company: "ASML Holding", sector: "Semiconductors", country: "Netherlands", currency: "EUR", weight: 0.7 },
  { etfSymbol: "IWDA", symbol: "NESN", company: "Nestle", sector: "Consumer Staples", country: "Switzerland", currency: "CHF", weight: 0.6 },
  { etfSymbol: "EIMI", symbol: "TSM", company: "Taiwan Semiconductor", sector: "Semiconductors", country: "Taiwan", currency: "USD", weight: 6.0 },
  { etfSymbol: "EIMI", symbol: "TCEHY", company: "Tencent", sector: "Communication Services", country: "China", currency: "USD", weight: 3.8 },
  { etfSymbol: "EIMI", symbol: "BABA", company: "Alibaba", sector: "Consumer Discretionary", country: "China", currency: "USD", weight: 2.3 },
  { etfSymbol: "IUIT", symbol: "MSFT", company: "Microsoft", sector: "Technology", country: "United States", currency: "USD", weight: 17.5 },
  { etfSymbol: "IUIT", symbol: "AAPL", company: "Apple", sector: "Technology", country: "United States", currency: "USD", weight: 15.8 },
  { etfSymbol: "IUIT", symbol: "NVDA", company: "Nvidia", sector: "Semiconductors", country: "United States", currency: "USD", weight: 14.4 },
];

const newsItems: NewsItem[] = [
  { symbol: "MSFT", title: "Cloud demand remains resilient", source: "Market Desk", date: "2026-05-10", summary: "Enterprise cloud spending is still healthy, but investors continue to watch AI infrastructure costs.", impact: "Positive", relatedTickers: ["MSFT", "IUIT", "VUAA"] },
  { symbol: "MSFT", title: "AI capex questions stay in focus", source: "Equity Brief", date: "2026-05-09", summary: "The market is asking how quickly AI investments translate into incremental revenue.", impact: "Neutral", relatedTickers: ["MSFT", "NVDA"] },
  { symbol: "GOOGL", title: "Search and cloud margins drive sentiment", source: "Daily Markets", date: "2026-05-08", summary: "Alphabet remains sensitive to cloud growth, advertising demand, and AI competition narratives.", impact: "Neutral", relatedTickers: ["GOOGL", "VUAA"] },
  { symbol: "NVDA", title: "Semiconductor expectations remain elevated", source: "Tech Tape", date: "2026-05-10", summary: "Strong AI accelerator demand supports revenue, while valuation leaves less room for disappointment.", impact: "Positive", relatedTickers: ["NVDA", "ASML", "IUIT"] },
  { symbol: "ASML", title: "Equipment cycle risk weighs on chip supply chain", source: "Europe Open", date: "2026-05-07", summary: "Orders remain cyclical, and export restrictions continue to shape investor expectations.", impact: "Negative", relatedTickers: ["ASML", "NVDA"] },
  { symbol: "AAPL", title: "Services mix offsets hardware concerns", source: "Portfolio Wire", date: "2026-05-06", summary: "Apple is not directly owned here but is a top ETF look-through exposure.", impact: "Neutral", relatedTickers: ["AAPL", "VUAA", "IWDA", "IUIT"] },
];

const tabs: Tab[] = ["Dashboard", "Holdings", "ETF Exposure", "News", "AI Review"];

const usd = (value: number) =>
  new Intl.NumberFormat("en-US", { currency: "USD", maximumFractionDigits: 0, style: "currency" }).format(value);
const pct = (value: number) => `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [holdingFilter, setHoldingFilter] = useState<"All" | AssetType>("All");

  const analytics = useMemo(() => buildAnalytics(), []);

  return (
    <main className="min-h-screen bg-[#eef1f4] text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="border-r border-slate-200 bg-[#101828] px-4 py-5 text-white">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Private Portfolio</p>
            <h1 className="mt-2 text-xl font-black">IBKR Analytics</h1>
          </div>
          <nav className="mt-6 grid gap-2">
            {tabs.map((tab) => (
              <button
                className={`rounded-md px-3 py-2 text-left text-sm font-bold transition ${
                  activeTab === tab ? "bg-emerald-400 text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                type="button"
              >
                {tab}
              </button>
            ))}
          </nav>
          <div className="mt-8 rounded-lg border border-white/10 p-4 text-sm text-slate-300">
            <p className="font-bold text-white">Data mode</p>
            <p className="mt-2 leading-6">Local sample data only. No IBKR, OpenAI, or live market API connected.</p>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-bold text-slate-500">Portfolio name</p>
                <h2 className="text-2xl font-black tracking-normal">Long-term Growth Portfolio</h2>
              </div>
              <div className="grid gap-2 text-sm font-bold sm:grid-cols-3">
                <HeaderPill label="Last updated" value="May 11, 2026 10:45" />
                <HeaderPill label="Base currency" value="USD" />
                <HeaderPill label="Positions" value={`${holdings.length} holdings`} />
              </div>
            </div>
          </header>

          <div className="p-5 sm:p-8">
            {activeTab === "Dashboard" && <Dashboard analytics={analytics} />}
            {activeTab === "Holdings" && (
              <HoldingsPage
                filter={holdingFilter}
                rows={analytics.holdingRows}
                totalValue={analytics.totalValue}
                onFilterChange={setHoldingFilter}
              />
            )}
            {activeTab === "ETF Exposure" && <ExposurePage exposureRows={analytics.exposureRows} />}
            {activeTab === "News" && <NewsPage exposureRows={analytics.exposureRows} />}
            {activeTab === "AI Review" && <AIReviewPage analytics={analytics} />}
          </div>
        </section>
      </div>
    </main>
  );
}

function buildAnalytics() {
  const holdingRows: HoldingRow[] = holdings.map((holding) => {
    const fx = fxToUsd[holding.currency];
    const costBasisUsd = holding.quantity * holding.averageCost * fx;
    const marketValueUsd = holding.quantity * holding.marketPrice * fx;
    const unrealizedGainUsd = marketValueUsd - costBasisUsd;

    return {
      ...holding,
      costBasisUsd,
      marketValueUsd,
      unrealizedGainUsd,
      unrealizedGainPercent: costBasisUsd > 0 ? (unrealizedGainUsd / costBasisUsd) * 100 : 0,
      weight: 0,
    };
  });

  const totalValue = holdingRows.reduce((sum, row) => sum + row.marketValueUsd, 0);
  const totalCost = holdingRows.reduce((sum, row) => sum + row.costBasisUsd, 0);
  holdingRows.forEach((row) => {
    row.weight = totalValue > 0 ? (row.marketValueUsd / totalValue) * 100 : 0;
  });

  const exposureRows = buildExposureRows(holdingRows, totalValue);
  const stockValue = holdingRows
    .filter((row) => row.type === "Stock")
    .reduce((sum, row) => sum + row.marketValueUsd, 0);
  const etfValue = totalValue - stockValue;

  return {
    currencyAllocation: allocationBy(holdingRows, "currency", totalValue),
    dailyChange: 842,
    dailyChangePercent: 0.9,
    etfValue,
    exposureRows,
    geographyAllocation: allocationBy(holdingRows, "country", totalValue),
    holdingRows,
    sectorAllocation: allocationBy(holdingRows, "sector", totalValue),
    stockValue,
    topHoldings: [...holdingRows].sort((a, b) => b.marketValueUsd - a.marketValueUsd).slice(0, 5),
    totalCost,
    totalGain: totalValue - totalCost,
    totalGainPercent: totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0,
    totalValue,
    ytdReturn: 11.4,
  };
}

function buildExposureRows(rows: HoldingRow[], totalValue: number): ExposureRow[] {
  const exposure = new Map<string, ExposureRow>();
  const etfs = rows.filter((row) => row.type === "ETF");

  rows.filter((row) => row.type === "Stock").forEach((row) => {
    exposure.set(row.symbol, {
      company: row.name,
      directPercent: row.weight,
      directValue: row.marketValueUsd,
      etfPercent: 0,
      etfValue: 0,
      sector: row.sector,
      sourceEtfs: [],
      symbol: row.symbol,
      totalPercent: row.weight,
    });
  });

  etfs.forEach((etf) => {
    etfConstituents.filter((item) => item.etfSymbol === etf.symbol).forEach((item) => {
      const current =
        exposure.get(item.symbol) ??
        {
          company: item.company,
          directPercent: 0,
          directValue: 0,
          etfPercent: 0,
          etfValue: 0,
          sector: item.sector,
          sourceEtfs: [],
          symbol: item.symbol,
          totalPercent: 0,
        };
      current.etfValue += etf.marketValueUsd * (item.weight / 100);
      current.etfPercent = totalValue > 0 ? (current.etfValue / totalValue) * 100 : 0;
      current.totalPercent = current.directPercent + current.etfPercent;
      current.sourceEtfs = Array.from(new Set([...current.sourceEtfs, etf.symbol]));
      exposure.set(item.symbol, current);
    });
  });

  return Array.from(exposure.values()).sort((a, b) => b.totalPercent - a.totalPercent);
}

function allocationBy<T extends keyof HoldingRow>(rows: HoldingRow[], key: T, total: number) {
  const groups = new Map<string, number>();
  rows.forEach((row) => groups.set(String(row[key]), (groups.get(String(row[key])) ?? 0) + row.marketValueUsd));
  return Array.from(groups.entries())
    .map(([label, value]) => ({ label, percent: total > 0 ? (value / total) * 100 : 0, value }))
    .sort((a, b) => b.value - a.value);
}

function Dashboard({ analytics }: { analytics: ReturnType<typeof buildAnalytics> }) {
  const concentration = analytics.exposureRows[0];

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <MetricCard label="Total portfolio value" value={usd(analytics.totalValue)} helper="Base currency USD" />
        <MetricCard label="Daily change" value={`${usd(analytics.dailyChange)} (${pct(analytics.dailyChangePercent)})`} tone="positive" helper="Placeholder" />
        <MetricCard label="YTD return" value={pct(analytics.ytdReturn)} tone="positive" helper="Placeholder" />
        <MetricCard label="Unrealized gain/loss" value={`${usd(analytics.totalGain)} (${pct(analytics.totalGainPercent)})`} tone={analytics.totalGain >= 0 ? "positive" : "negative"} helper="Sample cost basis" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard title="Allocation Snapshot">
          <div className="grid gap-5 lg:grid-cols-2">
            <AllocationBar label="Stocks" percent={(analytics.stockValue / analytics.totalValue) * 100} value={usd(analytics.stockValue)} />
            <AllocationBar label="ETFs" percent={(analytics.etfValue / analytics.totalValue) * 100} value={usd(analytics.etfValue)} />
            <AllocationList title="Sector allocation" items={analytics.sectorAllocation.slice(0, 6)} />
            <AllocationList title="Geographic allocation" items={analytics.geographyAllocation.slice(0, 6)} />
          </div>
        </SectionCard>

        <SectionCard title="Risk Monitor">
          <div className="grid gap-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-500">Concentration risk</p>
              <p className="mt-2 text-2xl font-black">{concentration.symbol} at {pct(concentration.totalPercent)}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">Largest company exposure includes direct holdings and ETF look-through.</p>
            </div>
            <AllocationList title="Currency exposure" items={analytics.currencyAllocation} />
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Top 5 Holdings">
          <HoldingsTable rows={analytics.topHoldings} compact />
        </SectionCard>
        <SectionCard title="Top Company Exposures">
          <ExposureTable rows={analytics.exposureRows.slice(0, 6)} compact />
        </SectionCard>
      </section>
    </div>
  );
}

function HoldingsPage({
  filter,
  onFilterChange,
  rows,
}: {
  filter: "All" | AssetType;
  onFilterChange: (filter: "All" | AssetType) => void;
  rows: HoldingRow[];
  totalValue: number;
}) {
  const visibleRows = filter === "All" ? rows : rows.filter((row) => row.type === filter);

  return (
    <div className="grid gap-5">
      <SectionCard
        title="Holdings"
        action={
          <div className="flex gap-2">
            {(["All", "Stock", "ETF"] as const).map((item) => (
              <button
                className={`rounded-md border px-3 py-1.5 text-sm font-bold ${filter === item ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-600"}`}
                key={item}
                onClick={() => onFilterChange(item)}
                type="button"
              >
                {item === "Stock" ? "Stocks" : item === "ETF" ? "ETFs" : "All"}
              </button>
            ))}
          </div>
        }
      >
        <HoldingsTable rows={visibleRows} />
      </SectionCard>
    </div>
  );
}

function ExposurePage({ exposureRows }: { exposureRows: ExposureRow[] }) {
  return (
    <SectionCard title="ETF Look-through Exposure">
      <ExposureTable rows={exposureRows} />
    </SectionCard>
  );
}

function NewsPage({ exposureRows }: { exposureRows: ExposureRow[] }) {
  const grouped = exposureRows.slice(0, 8).map((exposure) => ({
    exposure,
    items: newsItems.filter((item) => item.relatedTickers.includes(exposure.symbol) || item.symbol === exposure.symbol),
  }));

  return (
    <div className="grid gap-5">
      {grouped.map(({ exposure, items }) => (
        <SectionCard key={exposure.symbol} title={`${exposure.company} (${exposure.symbol})`}>
          <div className="grid gap-3 lg:grid-cols-2">
            {(items.length ? items : [null]).map((item, index) =>
              item ? <NewsCard item={item} key={item.title} /> : <EmptyNewsCard key={index} symbol={exposure.symbol} />,
            )}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

function AIReviewPage({ analytics }: { analytics: ReturnType<typeof buildAnalytics> }) {
  const topExposure = analytics.exposureRows[0];
  const semis = analytics.exposureRows.filter((row) => row.sector === "Semiconductors").reduce((sum, row) => sum + row.totalPercent, 0);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <SectionCard title="Portfolio Strengths">
        <InsightList
          items={[
            "ETF allocation provides broad market coverage and reduces single-security dependency.",
            "The portfolio has exposure across technology, semiconductors, financials, consumer staples, and broad index funds.",
            "Multiple currencies and regions reduce pure US-dollar single-market dependency.",
          ]}
        />
      </SectionCard>
      <SectionCard title="Key Risks">
        <InsightList
          items={[
            `${topExposure.symbol} is the largest company-level exposure at ${pct(topExposure.totalPercent)} after ETF look-through.`,
            `Semiconductor-related exposure is approximately ${pct(semis)}, which may amplify AI hardware cycle volatility.`,
            "Broad ETFs overlap with direct mega-cap technology positions, creating hidden concentration.",
          ]}
        />
      </SectionCard>
      <SectionCard title="Diversification Gaps">
        <InsightList
          items={[
            "Defensive sectors are present but smaller than growth and technology-linked exposures.",
            "Bond, cash, and alternative asset allocations are not represented in this equity-only view.",
            "Emerging markets exposure comes mostly through one ETF sample position.",
          ]}
        />
      </SectionCard>
      <SectionCard title="Suggested Review Actions">
        <InsightList
          items={[
            "Define target weights for the top five company exposures before considering new buys.",
            "Review whether direct stock positions duplicate ETF exposures more than intended.",
            "Compare unrealized gains with tax impact before trimming concentrated winners.",
            "Questions to consider: What is my max single-company exposure? What drawdown can I tolerate? Am I adding because of price, fundamentals, or momentum?",
          ]}
        />
      </SectionCard>
    </div>
  );
}

function HeaderPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm text-slate-950">{value}</p>
    </div>
  );
}

function MetricCard({ helper, label, tone = "neutral", value }: { helper: string; label: string; tone?: "neutral" | "positive" | "negative"; value: string }) {
  const toneClass = tone === "positive" ? "text-emerald-700" : tone === "negative" ? "text-rose-700" : "text-slate-950";
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className={`mt-3 text-2xl font-black tabular-nums ${toneClass}`}>{value}</p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </article>
  );
}

function SectionCard({ action, children, title }: { action?: React.ReactNode; children: React.ReactNode; title: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-black">{title}</h3>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function HoldingsTable({ compact = false, rows }: { compact?: boolean; rows: HoldingRow[] }) {
  const displayRows = compact ? rows.slice(0, 5) : rows;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.12em] text-slate-500">
          <tr>
            {["Ticker", "Name", "Asset type", "Quantity", "Average cost", "Market price", "Market value", "Weight", "Unrealized G/L", "Currency", "Sector"].map((header) => (
              <th className="px-3 py-3" key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRows.map((row) => (
            <tr className="border-t border-slate-100 hover:bg-slate-50" key={row.symbol}>
              <td className="px-3 py-3 font-black">{row.symbol}</td>
              <td className="px-3 py-3">{row.name}</td>
              <td className="px-3 py-3">{row.type}</td>
              <td className="px-3 py-3 tabular-nums">{row.quantity.toLocaleString("en-US")}</td>
              <td className="px-3 py-3 tabular-nums">{usd(row.averageCost * fxToUsd[row.currency])}</td>
              <td className="px-3 py-3 tabular-nums">{usd(row.marketPrice * fxToUsd[row.currency])}</td>
              <td className="px-3 py-3 font-bold tabular-nums">{usd(row.marketValueUsd)}</td>
              <td className="px-3 py-3 tabular-nums">{pct(row.weight)}</td>
              <td className={`px-3 py-3 font-bold tabular-nums ${row.unrealizedGainUsd >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {usd(row.unrealizedGainUsd)} / {pct(row.unrealizedGainPercent)}
              </td>
              <td className="px-3 py-3">{row.currency}</td>
              <td className="px-3 py-3">{row.sector}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExposureTable({ compact = false, rows }: { compact?: boolean; rows: ExposureRow[] }) {
  const displayRows = compact ? rows.slice(0, 6) : rows;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[940px] border-collapse text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.12em] text-slate-500">
          <tr>
            {["Company", "Ticker", "Direct %", "ETF %", "Total %", "Direct value", "ETF value", "Source ETFs", "Sector"].map((header) => (
              <th className="px-3 py-3" key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRows.map((row) => (
            <tr className="border-t border-slate-100 hover:bg-slate-50" key={row.symbol}>
              <td className="px-3 py-3 font-bold">{row.company}</td>
              <td className="px-3 py-3 font-black">{row.symbol}</td>
              <td className="px-3 py-3 tabular-nums">{pct(row.directPercent)}</td>
              <td className="px-3 py-3 tabular-nums">{pct(row.etfPercent)}</td>
              <td className="px-3 py-3 font-black tabular-nums">{pct(row.totalPercent)}</td>
              <td className="px-3 py-3 tabular-nums">{usd(row.directValue)}</td>
              <td className="px-3 py-3 tabular-nums">{usd(row.etfValue)}</td>
              <td className="px-3 py-3">{row.sourceEtfs.join(", ") || "-"}</td>
              <td className="px-3 py-3">{row.sector}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AllocationList({ items, title }: { items: { label: string; percent: number; value: number }[]; title: string }) {
  return (
    <div>
      <p className="mb-3 text-sm font-black text-slate-700">{title}</p>
      <div className="grid gap-3">
        {items.map((item) => (
          <AllocationBar key={item.label} label={item.label} percent={item.percent} value={usd(item.value)} />
        ))}
      </div>
    </div>
  );
}

function AllocationBar({ label, percent, value }: { label: string; percent: number; value: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-bold text-slate-700">{label}</span>
        <span className="shrink-0 tabular-nums text-slate-500">{value} / {pct(percent)}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }} />
      </div>
    </div>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const colors: Record<Impact, string> = {
    Negative: "bg-rose-50 text-rose-700",
    Neutral: "bg-slate-100 text-slate-700",
    Positive: "bg-emerald-50 text-emerald-700",
  };
  return (
    <article className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{item.source} / {item.date}</p>
          <h4 className="mt-2 text-base font-black">{item.title}</h4>
        </div>
        <span className={`rounded px-2 py-1 text-xs font-black ${colors[item.impact]}`}>{item.impact}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{item.summary}</p>
      <p className="mt-3 text-xs font-bold text-slate-500">Related: {item.relatedTickers.join(", ")}</p>
    </article>
  );
}

function EmptyNewsCard({ symbol }: { symbol: string }) {
  return <div className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">No mock news currently assigned to {symbol}.</div>;
}

function InsightList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 text-sm leading-6 text-slate-700">
      {items.map((item) => (
        <li className="rounded-lg bg-slate-50 p-4" key={item}>{item}</li>
      ))}
    </ul>
  );
}
