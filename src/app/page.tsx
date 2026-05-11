"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Currency = "USD" | "EUR" | "GBP" | "CHF" | "CAD" | "AUD";
type AssetType = "Stock" | "ETF";
type Tab =
  | "Dashboard"
  | "Holdings"
  | "ETF Look-through Exposure"
  | "News"
  | "AI Portfolio Review";

type Holding = {
  id: number;
  symbol: string;
  name: string;
  type: AssetType;
  quantity: number;
  price: number;
  currency: Currency;
  sector: string;
  region: string;
};

type EtfUnderlying = {
  id: number;
  etfSymbol: string;
  symbol: string;
  name: string;
  sector: string;
  weight: number;
};

type ExposureRow = {
  directValue: number;
  etfValue: number;
  name: string;
  sector: string;
  symbol: string;
  totalPercent: number;
  totalValue: number;
};

type HoldingRow = Holding & {
  marketValueLocal: number;
  marketValueUsd: number;
};

type ReviewSignal = {
  action: "Buy watch" | "Hold" | "Trim watch";
  reason: string;
  symbol: string;
};

type QuoteResult = {
  currency: Currency;
  exchange: string;
  name: string;
  price: number | null;
  symbol: string;
  type: AssetType;
};

const fxToUsd: Record<Currency, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.25,
  CHF: 1.1,
  CAD: 0.73,
  AUD: 0.66,
};

const starterHoldings: Holding[] = [
  {
    id: 1,
    symbol: "GOOGL",
    name: "Alphabet Class A",
    type: "Stock",
    quantity: 5,
    price: 172.4,
    currency: "USD",
    sector: "Communication Services",
    region: "United States",
  },
  {
    id: 2,
    symbol: "MSFT",
    name: "Microsoft",
    type: "Stock",
    quantity: 10,
    price: 418.1,
    currency: "USD",
    sector: "Technology",
    region: "United States",
  },
  {
    id: 3,
    symbol: "NVDA",
    name: "Nvidia",
    type: "Stock",
    quantity: 12,
    price: 91.7,
    currency: "USD",
    sector: "Semiconductors",
    region: "United States",
  },
  {
    id: 4,
    symbol: "VUAA",
    name: "Vanguard S&P 500 UCITS ETF",
    type: "ETF",
    quantity: 95,
    price: 98.35,
    currency: "EUR",
    sector: "Broad Market ETF",
    region: "United States",
  },
  {
    id: 5,
    symbol: "IWDA",
    name: "iShares Core MSCI World ETF",
    type: "ETF",
    quantity: 70,
    price: 91.2,
    currency: "EUR",
    sector: "Global Equity ETF",
    region: "Global",
  },
];

const starterUnderlyings: EtfUnderlying[] = [
  { id: 1, etfSymbol: "VUAA", symbol: "AAPL", name: "Apple", sector: "Technology", weight: 7.1 },
  { id: 2, etfSymbol: "VUAA", symbol: "MSFT", name: "Microsoft", sector: "Technology", weight: 6.8 },
  { id: 3, etfSymbol: "VUAA", symbol: "NVDA", name: "Nvidia", sector: "Semiconductors", weight: 5.6 },
  { id: 4, etfSymbol: "VUAA", symbol: "GOOGL", name: "Alphabet", sector: "Communication Services", weight: 2.1 },
  { id: 5, etfSymbol: "IWDA", symbol: "AAPL", name: "Apple", sector: "Technology", weight: 5.0 },
  { id: 6, etfSymbol: "IWDA", symbol: "MSFT", name: "Microsoft", sector: "Technology", weight: 4.7 },
  { id: 7, etfSymbol: "IWDA", symbol: "NVDA", name: "Nvidia", sector: "Semiconductors", weight: 4.1 },
  { id: 8, etfSymbol: "IWDA", symbol: "GOOGL", name: "Alphabet", sector: "Communication Services", weight: 1.4 },
  { id: 9, etfSymbol: "IWDA", symbol: "ASML", name: "ASML Holding", sector: "Semiconductors", weight: 0.7 },
];

const sampleNews = [
  {
    symbol: "GOOGL",
    title: "Cloud growth and AI capex remain the main debate",
    summary: "Watch whether infrastructure spending converts into durable revenue growth.",
    impact: "Medium",
  },
  {
    symbol: "MSFT",
    title: "Enterprise AI demand supports software margins",
    summary: "Microsoft can be material both as a direct holding and through broad ETFs.",
    impact: "High",
  },
  {
    symbol: "NVDA",
    title: "AI chip expectations keep valuation sensitivity high",
    summary: "Direct stock plus ETF ownership can create a larger effective position than expected.",
    impact: "High",
  },
  {
    symbol: "AAPL",
    title: "Product cycle and services growth drive index exposure",
    summary: "Apple may appear only through ETFs but can still be one of the largest exposures.",
    impact: "Medium",
  },
];

const tabs: Tab[] = [
  "Dashboard",
  "Holdings",
  "ETF Look-through Exposure",
  "News",
  "AI Portfolio Review",
];

const holdingSeed = {
  symbol: "",
  name: "",
  type: "Stock" as AssetType,
  quantity: "",
  price: "",
  currency: "USD" as Currency,
  sector: "",
  region: "",
};

const underlyingSeed = {
  etfSymbol: "VUAA",
  symbol: "",
  name: "",
  sector: "",
  weight: "",
};

const money = (value: number, currency: Currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    currency,
    maximumFractionDigits: 0,
    style: "currency",
  }).format(Number.isFinite(value) ? value : 0);

const pct = (value: number) => `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;

const supportedCurrencies: Currency[] = ["USD", "EUR", "GBP", "CHF", "CAD", "AUD"];

function normalizeCurrency(currency: string): Currency {
  return supportedCurrencies.includes(currency as Currency) ? (currency as Currency) : "USD";
}

async function fetchQuotes(symbols: string[]): Promise<QuoteResult[]> {
  const response = await fetch(`/api/quote?symbols=${symbols.map(encodeURIComponent).join(",")}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Quote lookup failed");
  }

  const data = (await response.json()) as {
    quotes?: Array<Omit<QuoteResult, "currency"> & { currency: string }>;
  };

  return (data.quotes ?? []).map((quote) => ({
    ...quote,
    currency: normalizeCurrency(quote.currency),
  }));
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [holdings, setHoldings] = useState<Holding[]>(starterHoldings);
  const [underlyings, setUnderlyings] = useState<EtfUnderlying[]>(starterUnderlyings);
  const [holdingForm, setHoldingForm] = useState(holdingSeed);
  const [underlyingForm, setUnderlyingForm] = useState(underlyingSeed);
  const [reviewState, setReviewState] = useState<"idle" | "done">("idle");
  const [hydrated, setHydrated] = useState(false);
  const [quoteStatus, setQuoteStatus] = useState("");

  useEffect(() => {
    window.setTimeout(() => {
      const savedHoldings = window.localStorage.getItem("ibkr-holdings");
      const savedUnderlyings = window.localStorage.getItem("ibkr-underlyings");

      if (savedHoldings) setHoldings(JSON.parse(savedHoldings));
      if (savedUnderlyings) setUnderlyings(JSON.parse(savedUnderlyings));
      setHydrated(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("ibkr-holdings", JSON.stringify(holdings));
  }, [holdings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("ibkr-underlyings", JSON.stringify(underlyings));
  }, [underlyings, hydrated]);

  const rows = useMemo<HoldingRow[]>(
    () =>
      holdings.map((holding) => ({
        ...holding,
        marketValueLocal: holding.quantity * holding.price,
        marketValueUsd: holding.quantity * holding.price * fxToUsd[holding.currency],
      })),
    [holdings],
  );

  const totalValue = rows.reduce((sum, row) => sum + row.marketValueUsd, 0);
  const stockValue = rows
    .filter((row) => row.type === "Stock")
    .reduce((sum, row) => sum + row.marketValueUsd, 0);
  const etfValue = totalValue - stockValue;
  const topHoldings = [...rows].sort((a, b) => b.marketValueUsd - a.marketValueUsd).slice(0, 5);
  const etfs = rows.filter((row) => row.type === "ETF");

  const exposureRows = useMemo<ExposureRow[]>(() => {
    const exposure = new Map<string, Omit<ExposureRow, "totalPercent" | "totalValue">>();

    rows.forEach((row) => {
      if (row.type !== "Stock") return;
      exposure.set(row.symbol, {
        symbol: row.symbol,
        name: row.name,
        sector: row.sector,
        directValue: row.marketValueUsd,
        etfValue: 0,
      });
    });

    etfs.forEach((etf) => {
      underlyings
        .filter((underlying) => underlying.etfSymbol === etf.symbol)
        .forEach((underlying) => {
          const current =
            exposure.get(underlying.symbol) ??
            {
              symbol: underlying.symbol,
              name: underlying.name,
              sector: underlying.sector,
              directValue: 0,
              etfValue: 0,
            };

          current.etfValue += etf.marketValueUsd * (underlying.weight / 100);
          exposure.set(underlying.symbol, current);
        });
    });

    return Array.from(exposure.values())
      .map((item) => ({
        ...item,
        totalValue: item.directValue + item.etfValue,
        totalPercent: totalValue > 0 ? ((item.directValue + item.etfValue) / totalValue) * 100 : 0,
      }))
      .sort((a, b) => b.totalValue - a.totalValue);
  }, [etfs, rows, totalValue, underlyings]);

  const topExposure = exposureRows[0];
  const concentrationRisk = !topExposure
    ? "None"
    : topExposure.totalPercent >= 15
      ? "High"
      : topExposure.totalPercent >= 10
        ? "Moderate"
        : "Controlled";

  const reviewSignals = useMemo(
    () => buildReviewSignals(exposureRows, stockValue, totalValue),
    [exposureRows, stockValue, totalValue],
  );

  function addHolding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(holdingForm.quantity);
    const price = Number(holdingForm.price);

    if (!holdingForm.symbol || !holdingForm.name || quantity <= 0 || price <= 0) return;

    setHoldings((current) => [
      {
        id: Date.now(),
        symbol: holdingForm.symbol.toUpperCase(),
        name: holdingForm.name,
        type: holdingForm.type,
        quantity,
        price,
        currency: holdingForm.currency,
        sector: holdingForm.sector || "Unclassified",
        region: holdingForm.region || "Unknown",
      },
      ...current,
    ]);
    setHoldingForm(holdingSeed);
    setReviewState("idle");
  }

  function addUnderlying(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const weight = Number(underlyingForm.weight);

    if (!underlyingForm.etfSymbol || !underlyingForm.symbol || !underlyingForm.name || weight <= 0) return;

    setUnderlyings((current) => [
      {
        id: Date.now(),
        etfSymbol: underlyingForm.etfSymbol.toUpperCase(),
        symbol: underlyingForm.symbol.toUpperCase(),
        name: underlyingForm.name,
        sector: underlyingForm.sector || "Unclassified",
        weight,
      },
      ...current,
    ]);
    setUnderlyingForm({ ...underlyingSeed, etfSymbol: underlyingForm.etfSymbol });
    setReviewState("idle");
  }

  async function lookupTicker() {
    if (!holdingForm.symbol.trim()) {
      setQuoteStatus("Enter a ticker first.");
      return;
    }

    setQuoteStatus("Looking up ticker...");

    try {
      const quote = await fetchQuotes([holdingForm.symbol]);

      if (!quote.length || quote[0].price === null) {
        setQuoteStatus("No live quote found for that ticker.");
        return;
      }

      const match = quote[0];
      const price = match.price;

      if (price === null) return;

      setHoldingForm((current) => ({
        ...current,
        currency: match.currency,
        name: match.name,
        price: String(price),
        region: match.exchange,
        symbol: match.symbol,
        type: match.type,
      }));
      setQuoteStatus(`Matched ${match.symbol}: ${match.name} at ${money(price, match.currency)}.`);
    } catch {
      setQuoteStatus("Quote lookup failed. Check your connection or ticker symbol.");
    }
  }

  async function refreshPrices() {
    if (!holdings.length) return;
    setQuoteStatus("Refreshing portfolio prices...");

    try {
      const quotes = await fetchQuotes(holdings.map((holding) => holding.symbol));
      const quoteMap = new Map(quotes.map((quote) => [quote.symbol, quote]));

      setHoldings((current) =>
        current.map((holding) => {
          const quote = quoteMap.get(holding.symbol);

          if (!quote || quote.price === null) return holding;

          return {
            ...holding,
            currency: quote.currency,
            name: quote.name,
            price: quote.price,
            type: quote.type,
          };
        }),
      );
      setReviewState("idle");
      setQuoteStatus(`Updated ${quotes.length} quote${quotes.length === 1 ? "" : "s"} from the web.`);
    } catch {
      setQuoteStatus("Could not refresh prices from the quote provider.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f1ea] text-[#151515]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="border-b border-neutral-300 pb-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#42614a]">
                IBKR Portfolio Desk
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-normal sm:text-5xl">
                Real portfolio command center
              </h1>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold sm:flex">
              <Badge>{hydrated ? "Saved locally" : "Loading"}</Badge>
              <Badge>Manual IBKR entry</Badge>
              <Badge>ETF look-through</Badge>
            </div>
          </div>

          <nav className="mt-5 flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                className={`shrink-0 rounded-md border px-3 py-2 text-sm font-bold transition ${
                  activeTab === tab
                    ? "border-[#18233a] bg-[#18233a] text-white"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-neutral-500"
                }`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                type="button"
              >
                {tab}
              </button>
            ))}
          </nav>
        </header>

        <section className="flex-1 py-5">
          {activeTab === "Dashboard" && (
            <Dashboard
              concentrationRisk={concentrationRisk}
              exposureRows={exposureRows}
              stockValue={stockValue}
              etfValue={etfValue}
              topExposure={topExposure}
              topHoldings={topHoldings}
              totalValue={totalValue}
            />
          )}
          {activeTab === "Holdings" && (
            <Holdings
              form={holdingForm}
              rows={rows}
              quoteStatus={quoteStatus}
              totalValue={totalValue}
              onAdd={addHolding}
              onChange={setHoldingForm}
              onLookupTicker={lookupTicker}
              onRemove={(id) => setHoldings((current) => current.filter((row) => row.id !== id))}
              onRefreshPrices={refreshPrices}
            />
          )}
          {activeTab === "ETF Look-through Exposure" && (
            <LookThrough
              etfs={etfs}
              exposureRows={exposureRows}
              form={underlyingForm}
              underlyings={underlyings}
              onAdd={addUnderlying}
              onChange={setUnderlyingForm}
              onRemove={(id) => setUnderlyings((current) => current.filter((row) => row.id !== id))}
            />
          )}
          {activeTab === "News" && <News exposureRows={exposureRows} rows={rows} />}
          {activeTab === "AI Portfolio Review" && (
            <AIReview
              concentrationRisk={concentrationRisk}
              exposureRows={exposureRows}
              reviewSignals={reviewSignals}
              reviewState={reviewState}
              stockValue={stockValue}
              totalValue={totalValue}
              onAnalyze={() => setReviewState("done")}
            />
          )}
        </section>
      </div>
    </main>
  );
}

function Dashboard({
  concentrationRisk,
  etfValue,
  exposureRows,
  stockValue,
  topExposure,
  topHoldings,
  totalValue,
}: {
  concentrationRisk: string;
  etfValue: number;
  exposureRows: ExposureRow[];
  stockValue: number;
  topExposure?: ExposureRow;
  topHoldings: HoldingRow[];
  totalValue: number;
}) {
  return (
    <div className="grid gap-5">
      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total portfolio value" note="Converted to USD" value={money(totalValue)} />
        <Metric
          label="Stock vs ETF"
          note={`${pct((stockValue / totalValue) * 100)} stocks / ${pct((etfValue / totalValue) * 100)} ETFs`}
          value={`${pct((etfValue / totalValue) * 100)} ETF`}
        />
        <Metric
          label="Concentration risk"
          note={topExposure ? `${topExposure.symbol} is ${pct(topExposure.totalPercent)} effective exposure` : "No exposure yet"}
          tone={concentrationRisk === "High" ? "negative" : "neutral"}
          value={concentrationRisk}
        />
        <Metric
          label="Tracked company exposures"
          note="Direct holdings plus ETF underlyings"
          value={String(exposureRows.length)}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <Panel title="Top holdings">
          <Table
            headers={["Asset", "Type", "Market value", "Weight"]}
            rows={topHoldings.map((row) => [
              `${row.symbol} - ${row.name}`,
              row.type,
              money(row.marketValueUsd),
              pct((row.marketValueUsd / totalValue) * 100),
            ])}
          />
        </Panel>

        <Panel title="Portfolio mix">
          <div className="grid gap-4">
            <Bar label="Stocks" percent={(stockValue / totalValue) * 100} value={money(stockValue)} />
            <Bar label="ETFs" percent={(etfValue / totalValue) * 100} value={money(etfValue)} />
          </div>
        </Panel>
      </section>

      <Panel title="Company exposure including ETF look-through">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {exposureRows.slice(0, 6).map((row) => (
            <article className="rounded-md border border-neutral-200 bg-neutral-50 p-4" key={row.symbol}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black">{row.symbol}</p>
                  <p className="text-sm text-neutral-500">{row.name}</p>
                </div>
                <p className="text-right text-lg font-black tabular-nums">{pct(row.totalPercent)}</p>
              </div>
              <div className="mt-4 h-2 rounded bg-neutral-200">
                <div className="h-2 rounded bg-[#4f6f52]" style={{ width: `${Math.min(row.totalPercent, 100)}%` }} />
              </div>
              <p className="mt-3 text-sm text-neutral-600">
                Direct {money(row.directValue)} + ETF {money(row.etfValue)}
              </p>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Holdings({
  form,
  onAdd,
  onChange,
  onLookupTicker,
  onRefreshPrices,
  onRemove,
  quoteStatus,
  rows,
  totalValue,
}: {
  form: typeof holdingSeed;
  onAdd: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (form: typeof holdingSeed) => void;
  onLookupTicker: () => void;
  onRefreshPrices: () => void;
  onRemove: (id: number) => void;
  quoteStatus: string;
  rows: HoldingRow[];
  totalValue: number;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel title="Your real holdings">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-neutral-600">
            Prices come from the quote lookup route. Refresh before reviewing.
          </p>
          <button
            className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-black hover:border-[#18233a]"
            onClick={onRefreshPrices}
            type="button"
          >
            Refresh prices
          </button>
        </div>
        <Table
          headers={["Symbol", "Name", "Type", "Qty", "Price", "Currency", "Sector", "Value", "Weight", ""]}
          rows={rows.map((row) => [
            row.symbol,
            row.name,
            row.type,
            row.quantity.toLocaleString("en-US"),
            money(row.price, row.currency),
            row.currency,
            row.sector,
            money(row.marketValueUsd),
            pct((row.marketValueUsd / totalValue) * 100),
            "remove",
          ])}
          renderCell={(cell, rowIndex, cellIndex) => {
            const row = rows[rowIndex];
            if (cellIndex === 9) {
              return (
                <button
                  className="rounded border border-neutral-300 px-3 py-1.5 text-xs font-bold hover:border-[#b42318] hover:text-[#b42318]"
                  onClick={() => onRemove(row.id)}
                  type="button"
                >
                  Remove
                </button>
              );
            }

            return cell;
          }}
        />
      </Panel>

      <Panel title="Add stock or ETF">
        <form className="grid gap-3" onSubmit={onAdd}>
          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <Input label="Ticker" value={form.symbol} onChange={(value) => onChange({ ...form, symbol: value.toUpperCase() })} />
            <button
              className="h-10 rounded-md border border-neutral-300 px-3 text-sm font-black hover:border-[#18233a]"
              onClick={onLookupTicker}
              type="button"
            >
              Lookup
            </button>
          </div>
          {quoteStatus ? <p className="rounded bg-neutral-100 p-3 text-sm text-neutral-700">{quoteStatus}</p> : null}
          <ReadOnlyField label="Matched security" value={form.name || "Lookup ticker to identify company"} />
          <div className="grid grid-cols-2 gap-3">
            <ReadOnlyField label="Type" value={form.type} />
            <ReadOnlyField label="Last price" value={form.price ? money(Number(form.price), form.currency) : "Lookup required"} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Quantity" type="number" value={form.quantity} onChange={(value) => onChange({ ...form, quantity: value })} />
            <ReadOnlyField label="Currency" value={form.currency} />
          </div>
          <ReadOnlyField label="Exchange / region" value={form.region || "Lookup required"} />
          <Input label="Sector" value={form.sector} onChange={(value) => onChange({ ...form, sector: value })} />
          <button className="rounded-md bg-[#18233a] px-4 py-3 text-sm font-black text-white" type="submit">
            Add to portfolio
          </button>
        </form>
      </Panel>
    </div>
  );
}

function LookThrough({
  etfs,
  exposureRows,
  form,
  onAdd,
  onChange,
  onRemove,
  underlyings,
}: {
  etfs: HoldingRow[];
  exposureRows: ExposureRow[];
  form: typeof underlyingSeed;
  onAdd: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (form: typeof underlyingSeed) => void;
  onRemove: (id: number) => void;
  underlyings: EtfUnderlying[];
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <Panel title="Effective company exposure">
        <Table
          headers={["Company", "Sector", "Direct", "ETF look-through", "Total", "Weight"]}
          rows={exposureRows.map((row) => [
            `${row.symbol} - ${row.name}`,
            row.sector,
            money(row.directValue),
            money(row.etfValue),
            money(row.totalValue),
            pct(row.totalPercent),
          ])}
        />
      </Panel>

      <div className="grid content-start gap-5">
        <Panel title="Add ETF underlying">
          <form className="grid gap-3" onSubmit={onAdd}>
            <label className="grid gap-1 text-sm font-bold">
              ETF
              <select
                className="h-10 rounded border border-neutral-300 bg-white px-3"
                onChange={(event) => onChange({ ...form, etfSymbol: event.target.value })}
                value={form.etfSymbol}
              >
                {etfs.map((etf) => (
                  <option key={etf.symbol}>{etf.symbol}</option>
                ))}
              </select>
            </label>
            <Input label="Underlying ticker" value={form.symbol} onChange={(value) => onChange({ ...form, symbol: value })} />
            <Input label="Company name" value={form.name} onChange={(value) => onChange({ ...form, name: value })} />
            <Input label="Sector" value={form.sector} onChange={(value) => onChange({ ...form, sector: value })} />
            <Input label="ETF weight %" type="number" value={form.weight} onChange={(value) => onChange({ ...form, weight: value })} />
            <button className="rounded-md bg-[#18233a] px-4 py-3 text-sm font-black text-white" type="submit">
              Add underlying
            </button>
          </form>
        </Panel>

        <Panel title="Entered ETF underlyings">
          <div className="grid gap-2 text-sm">
            {underlyings.map((row) => (
              <div className="rounded-md border border-neutral-200 p-3" key={row.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black">
                      {row.etfSymbol} / {row.symbol}
                    </p>
                    <p className="text-neutral-500">
                      {row.name}, {pct(row.weight)}
                    </p>
                  </div>
                  <button className="text-xs font-bold text-[#b42318]" onClick={() => onRemove(row.id)} type="button">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function News({ exposureRows, rows }: { exposureRows: ExposureRow[]; rows: HoldingRow[] }) {
  const watchedSymbols = new Set([...exposureRows.slice(0, 10).map((row) => row.symbol), ...rows.map((row) => row.symbol)]);
  const visibleNews = sampleNews.filter((item) => watchedSymbols.has(item.symbol));

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Panel title="News for companies you own or indirectly own">
        <div className="grid gap-3">
          {visibleNews.map((item) => {
            const exposure = exposureRows.find((row) => row.symbol === item.symbol);

            return (
              <article className="rounded-md border border-neutral-200 bg-neutral-50 p-4" key={item.symbol}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#42614a]">{item.symbol}</p>
                    <h3 className="mt-1 text-lg font-black">{item.title}</h3>
                  </div>
                  <span className="w-fit rounded bg-white px-3 py-1 text-sm font-bold">{item.impact} impact</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-600">{item.summary}</p>
                <p className="mt-3 text-sm font-bold">
                  Effective exposure: {exposure ? pct(exposure.totalPercent) : "direct holding only"}
                </p>
              </article>
            );
          })}
        </div>
      </Panel>

      <Panel title="Next news integration">
        <div className="grid gap-3 text-sm text-neutral-700">
          <FilterPill label="Real source" value="Connect a market/news API later" />
          <FilterPill label="Priority" value="Rank news by portfolio exposure" />
          <FilterPill label="Scope" value="Direct stocks plus ETF look-through" />
        </div>
      </Panel>
    </div>
  );
}

function AIReview({
  concentrationRisk,
  exposureRows,
  onAnalyze,
  reviewSignals,
  reviewState,
  stockValue,
  totalValue,
}: {
  concentrationRisk: string;
  exposureRows: ExposureRow[];
  onAnalyze: () => void;
  reviewSignals: ReviewSignal[];
  reviewState: "idle" | "done";
  stockValue: number;
  totalValue: number;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <Panel title="Run portfolio review">
        <p className="text-sm leading-6 text-neutral-600">
          This prototype gives rule-based portfolio feedback from your saved holdings and ETF underlyings. It is not
          financial advice; real buy/sell decisions need live market data, your goals, tax context, and risk limits.
        </p>
        <button
          className="mt-5 w-full rounded-md bg-[#18233a] px-4 py-3 text-sm font-black text-white transition hover:bg-[#263555]"
          onClick={onAnalyze}
          type="button"
        >
          Analyze portfolio again
        </button>
      </Panel>

      <Panel title="Buy / hold / trim watchlist">
        {reviewState === "idle" ? (
          <div className="rounded-md border border-dashed border-neutral-300 p-6 text-sm text-neutral-600">
            Click the analysis button to generate signals from your current saved portfolio.
          </div>
        ) : (
          <div className="grid gap-4">
            <ReviewItem
              label="Portfolio summary"
              text={`Single stocks are ${pct((stockValue / totalValue) * 100)} of the portfolio. Concentration risk is ${concentrationRisk.toLowerCase()}.`}
            />
            {reviewSignals.map((signal) => (
              <ReviewItem
                key={`${signal.symbol}-${signal.action}`}
                label={`${signal.action}: ${signal.symbol}`}
                text={signal.reason}
              />
            ))}
            <ReviewItem
              label="Next step"
              text={`Before placing trades, set target weights for your top exposures: ${exposureRows
                .slice(0, 3)
                .map((row) => row.symbol)
                .join(", ")}.`}
            />
          </div>
        )}
      </Panel>
    </div>
  );
}

function buildReviewSignals(exposures: ExposureRow[], stockValue: number, totalValue: number): ReviewSignal[] {
  if (exposures.length === 0) return [];

  const signals = exposures.slice(0, 8).map((row): ReviewSignal => {
    if (row.totalPercent >= 15) {
      return {
        action: "Trim watch",
        symbol: row.symbol,
        reason: `${row.symbol} is ${pct(row.totalPercent)} of effective exposure after ETFs. Review whether this exceeds your target weight before buying more.`,
      };
    }

    if (row.totalPercent < 2 && row.directValue > 0) {
      return {
        action: "Buy watch",
        symbol: row.symbol,
        reason: `${row.symbol} is a small direct position at ${pct(row.totalPercent)} effective exposure. If conviction remains high, it could be a candidate to add toward target weight.`,
      };
    }

    return {
      action: "Hold",
      symbol: row.symbol,
      reason: `${row.symbol} is ${pct(row.totalPercent)} of effective exposure. No rule-based action is triggered; monitor news and valuation.`,
    };
  });

  if (stockValue / totalValue > 0.7) {
    signals.unshift({
      action: "Trim watch",
      symbol: "Single-stock bucket",
      reason: "Single stocks are above 70% of the portfolio. Consider whether ETFs should carry more of the diversification load.",
    });
  }

  return signals.slice(0, 6);
}

function Metric({
  label,
  note,
  tone = "neutral",
  value,
}: {
  label: string;
  note: string;
  tone?: "neutral" | "negative";
  value: string;
}) {
  return (
    <article className="rounded-lg border border-neutral-300 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">{label}</p>
      <p className={`mt-3 text-2xl font-black tabular-nums ${tone === "negative" ? "text-[#b42318]" : ""}`}>
        {value}
      </p>
      <p className="mt-2 text-sm text-neutral-500">{note}</p>
    </article>
  );
}

function Panel({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="rounded-lg border border-neutral-300 bg-white shadow-sm">
      <div className="border-b border-neutral-200 p-4">
        <h2 className="text-lg font-black">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Table({
  headers,
  renderCell,
  rows,
}: {
  headers: string[];
  renderCell?: (cell: string, rowIndex: number, cellIndex: number) => React.ReactNode;
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead className="bg-neutral-100 text-left text-xs uppercase tracking-[0.12em] text-neutral-500">
          <tr>
            {headers.map((header) => (
              <th className="px-4 py-3" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr className="border-t border-neutral-200 hover:bg-neutral-50" key={`${row[0]}-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td className={`px-4 py-4 ${cellIndex > 2 ? "tabular-nums" : ""}`} key={`${cell}-${cellIndex}`}>
                  {renderCell ? renderCell(cell, rowIndex, cellIndex) : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bar({ label, percent, value }: { label: string; percent: number; value: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-bold">{label}</span>
        <span className="shrink-0 tabular-nums text-neutral-500">{value}</span>
      </div>
      <div className="mt-2 h-2 rounded bg-neutral-200">
        <div className="h-2 rounded bg-[#4f6f52]" style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }} />
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md border border-neutral-300 bg-white px-3 py-2">{children}</span>;
}

function Input({
  label,
  onChange,
  type = "text",
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
  value: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      {label}
      <input
        className="h-10 rounded border border-neutral-300 bg-white px-3"
        min={type === "number" ? "0" : undefined}
        onChange={(event) => onChange(event.target.value)}
        step={type === "number" ? "0.01" : undefined}
        type={type}
        value={value}
      />
    </label>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 text-sm font-bold">
      {label}
      <div className="flex min-h-10 items-center rounded border border-neutral-300 bg-neutral-100 px-3 text-sm text-neutral-700">
        {value}
      </div>
    </div>
  );
}

function FilterPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-neutral-100 p-3">
      <p className="font-black">{label}</p>
      <p className="mt-1 text-neutral-600">{value}</p>
    </div>
  );
}

function ReviewItem({ label, text }: { label: string; text: string }) {
  return (
    <article className="rounded-md border border-neutral-200 bg-neutral-50 p-4">
      <p className="text-sm font-black text-[#42614a]">{label}</p>
      <p className="mt-2 text-sm leading-6 text-neutral-700">{text}</p>
    </article>
  );
}
