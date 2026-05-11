"use client";

import { FormEvent, useMemo, useState } from "react";

type Holding = {
  id: number;
  symbol: string;
  name: string;
  shares: number;
  averageCost: number;
  lastPrice: number;
  currency: "USD" | "EUR" | "GBP";
  sector: string;
};

const starterHoldings: Holding[] = [
  {
    id: 1,
    symbol: "AAPL",
    name: "Apple Inc.",
    shares: 18,
    averageCost: 171.4,
    lastPrice: 184.2,
    currency: "USD",
    sector: "Technology",
  },
  {
    id: 2,
    symbol: "MSFT",
    name: "Microsoft",
    shares: 9,
    averageCost: 392.6,
    lastPrice: 418.1,
    currency: "USD",
    sector: "Technology",
  },
  {
    id: 3,
    symbol: "V",
    name: "Visa",
    shares: 11,
    averageCost: 251.2,
    lastPrice: 276.5,
    currency: "USD",
    sector: "Financials",
  },
  {
    id: 4,
    symbol: "IWDA",
    name: "iShares Core MSCI World",
    shares: 42,
    averageCost: 82.7,
    lastPrice: 91.35,
    currency: "EUR",
    sector: "ETF",
  },
];

const currencySymbols = {
  USD: "$",
  EUR: "EUR ",
  GBP: "GBP ",
};

const formatMoney = (value: number, currency: Holding["currency"] = "USD") =>
  `${currencySymbols[currency]}${value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;

const emptyForm = {
  symbol: "",
  name: "",
  shares: "",
  averageCost: "",
  lastPrice: "",
  currency: "USD" as Holding["currency"],
  sector: "",
};

export default function Home() {
  const [holdings, setHoldings] = useState(starterHoldings);
  const [form, setForm] = useState(emptyForm);

  const rows = useMemo(
    () =>
      holdings.map((holding) => {
        const cost = holding.shares * holding.averageCost;
        const value = holding.shares * holding.lastPrice;
        const pnl = value - cost;
        const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;

        return {
          ...holding,
          cost,
          value,
          pnl,
          pnlPercent,
        };
      }),
    [holdings],
  );

  const totalValue = rows.reduce((sum, row) => sum + row.value, 0);
  const totalCost = rows.reduce((sum, row) => sum + row.cost, 0);
  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  const largestPosition = rows.reduce(
    (largest, row) => (row.value > largest.value ? row : largest),
    rows[0],
  );

  const allocation = useMemo(() => {
    const groups = new Map<string, number>();

    rows.forEach((row) => {
      groups.set(row.sector, (groups.get(row.sector) ?? 0) + row.value);
    });

    return Array.from(groups.entries())
      .map(([sector, value]) => ({
        sector,
        value,
        percent: totalValue > 0 ? (value / totalValue) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);
  }, [rows, totalValue]);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addHolding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const shares = Number(form.shares);
    const averageCost = Number(form.averageCost);
    const lastPrice = Number(form.lastPrice);

    if (!form.symbol || !form.name || shares <= 0 || lastPrice <= 0) {
      return;
    }

    setHoldings((current) => [
      {
        id: Date.now(),
        symbol: form.symbol.toUpperCase(),
        name: form.name,
        shares,
        averageCost,
        lastPrice,
        currency: form.currency,
        sector: form.sector || "Unclassified",
      },
      ...current,
    ]);
    setForm(emptyForm);
  }

  function removeHolding(id: number) {
    setHoldings((current) => current.filter((holding) => holding.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#f4f2ed] text-[#151515]">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-neutral-300 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#4f6f52]">
              IBKR Portfolio Desk
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-normal sm:text-5xl">
              Stock portfolio tracker
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <span className="rounded-md border border-neutral-300 bg-white px-3 py-2">
              Manual prices
            </span>
            <span className="rounded-md border border-neutral-300 bg-white px-3 py-2">
              Local prototype
            </span>
          </div>
        </header>

        <section className="grid gap-3 py-5 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Portfolio value"
            value={formatMoney(totalValue)}
            note={`${holdings.length} positions`}
          />
          <MetricCard
            label="Unrealized P/L"
            tone={totalPnl >= 0 ? "positive" : "negative"}
            value={formatMoney(totalPnl)}
            note={`${totalPnlPercent.toFixed(2)}% total return`}
          />
          <MetricCard
            label="Largest position"
            value={largestPosition?.symbol ?? "-"}
            note={
              largestPosition
                ? `${((largestPosition.value / totalValue) * 100).toFixed(1)}% allocation`
                : "No positions yet"
            }
          />
          <MetricCard
            label="Cost basis"
            value={formatMoney(totalCost)}
            note="Using entered average prices"
          />
        </section>

        <div className="grid flex-1 gap-5 pb-6 xl:grid-cols-[1fr_360px]">
          <section className="min-w-0 rounded-lg border border-neutral-300 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-neutral-200 p-4">
              <div>
                <h2 className="text-lg font-bold">Positions</h2>
                <p className="mt-1 text-sm text-neutral-500">
                  Add holdings manually now; IBKR import can come next.
                </p>
              </div>
              <span className="rounded bg-[#e8efe6] px-3 py-1 text-sm font-bold text-[#35583b]">
                {holdings.length} rows
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-sm">
                <thead className="bg-neutral-100 text-left text-xs uppercase tracking-[0.12em] text-neutral-500">
                  <tr>
                    <th className="px-4 py-3">Symbol</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3 text-right">Shares</th>
                    <th className="px-4 py-3 text-right">Avg cost</th>
                    <th className="px-4 py-3 text-right">Last</th>
                    <th className="px-4 py-3 text-right">Value</th>
                    <th className="px-4 py-3 text-right">P/L</th>
                    <th className="px-4 py-3 text-right">Weight</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      className="border-t border-neutral-200 hover:bg-neutral-50"
                      key={row.id}
                    >
                      <td className="px-4 py-4">
                        <div className="font-black">{row.symbol}</div>
                        <div className="text-xs text-neutral-500">
                          {row.sector}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-medium">{row.name}</td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {row.shares.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatMoney(row.averageCost, row.currency)}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatMoney(row.lastPrice, row.currency)}
                      </td>
                      <td className="px-4 py-4 text-right font-bold tabular-nums">
                        {formatMoney(row.value, row.currency)}
                      </td>
                      <td
                        className={`px-4 py-4 text-right font-bold tabular-nums ${
                          row.pnl >= 0 ? "text-[#167548]" : "text-[#b42318]"
                        }`}
                      >
                        {formatMoney(row.pnl, row.currency)}
                        <div className="text-xs">
                          {row.pnlPercent.toFixed(2)}%
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {totalValue > 0
                          ? `${((row.value / totalValue) * 100).toFixed(1)}%`
                          : "0.0%"}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          className="rounded border border-neutral-300 px-3 py-1.5 text-xs font-bold transition hover:border-[#b42318] hover:text-[#b42318]"
                          onClick={() => removeHolding(row.id)}
                          type="button"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="grid content-start gap-5">
            <section className="rounded-lg border border-neutral-300 bg-[#18233a] p-5 text-white shadow-sm">
              <h2 className="text-lg font-bold">Add position</h2>
              <form className="mt-5 grid gap-3" onSubmit={addHolding}>
                <div className="grid grid-cols-2 gap-3">
                  <TextInput
                    label="Ticker"
                    onChange={(value) => updateField("symbol", value)}
                    placeholder="NVDA"
                    value={form.symbol}
                  />
                  <SelectInput
                    label="Currency"
                    onChange={(value) =>
                      updateField("currency", value as Holding["currency"])
                    }
                    value={form.currency}
                  />
                </div>
                <TextInput
                  label="Company / ETF"
                  onChange={(value) => updateField("name", value)}
                  placeholder="Nvidia"
                  value={form.name}
                />
                <TextInput
                  label="Sector"
                  onChange={(value) => updateField("sector", value)}
                  placeholder="Semiconductors"
                  value={form.sector}
                />
                <div className="grid grid-cols-3 gap-3">
                  <TextInput
                    label="Shares"
                    onChange={(value) => updateField("shares", value)}
                    placeholder="10"
                    type="number"
                    value={form.shares}
                  />
                  <TextInput
                    label="Avg"
                    onChange={(value) => updateField("averageCost", value)}
                    placeholder="100"
                    type="number"
                    value={form.averageCost}
                  />
                  <TextInput
                    label="Last"
                    onChange={(value) => updateField("lastPrice", value)}
                    placeholder="110"
                    type="number"
                    value={form.lastPrice}
                  />
                </div>
                <button
                  className="mt-2 rounded-md bg-[#89d185] px-4 py-3 text-sm font-black text-[#102015] transition hover:bg-[#a5e49f]"
                  type="submit"
                >
                  Add to portfolio
                </button>
              </form>
            </section>

            <section className="rounded-lg border border-neutral-300 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold">Allocation</h2>
              <div className="mt-5 space-y-4">
                {allocation.map((item) => (
                  <div key={item.sector}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold">{item.sector}</span>
                      <span className="tabular-nums text-neutral-500">
                        {item.percent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded bg-neutral-200">
                      <div
                        className="h-2 rounded bg-[#4f6f52]"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-neutral-300 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold">Analysis queue</h2>
              <div className="mt-4 grid gap-3 text-sm text-neutral-700">
                <div className="rounded-md bg-neutral-100 p-3">
                  Sector concentration and max-position alerts
                </div>
                <div className="rounded-md bg-neutral-100 p-3">
                  Dividend, FX, and realized P/L modules
                </div>
                <div className="rounded-md bg-neutral-100 p-3">
                  Later: IBKR import or API sync
                </div>
              </div>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}

function MetricCard({
  label,
  value,
  note,
  tone = "neutral",
}: {
  label: string;
  value: string;
  note: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const color =
    tone === "positive"
      ? "text-[#167548]"
      : tone === "negative"
        ? "text-[#b42318]"
        : "text-[#151515]";

  return (
    <article className="rounded-lg border border-neutral-300 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
        {label}
      </p>
      <p className={`mt-3 text-2xl font-black tabular-nums ${color}`}>
        {value}
      </p>
      <p className="mt-2 text-sm text-neutral-500">{note}</p>
    </article>
  );
}

function TextInput({
  label,
  onChange,
  placeholder,
  type = "text",
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: "text" | "number";
  value: string;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/70">
      {label}
      <input
        className="h-11 rounded-md border border-white/15 bg-white/10 px-3 text-sm font-semibold normal-case tracking-normal text-white outline-none transition placeholder:text-white/35 focus:border-[#89d185]"
        min={type === "number" ? "0" : undefined}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        step={type === "number" ? "0.01" : undefined}
        type={type}
        value={value}
      />
    </label>
  );
}

function SelectInput({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/70">
      {label}
      <select
        className="h-11 rounded-md border border-white/15 bg-white/10 px-3 text-sm font-semibold normal-case tracking-normal text-white outline-none transition focus:border-[#89d185]"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option className="text-black" value="USD">
          USD
        </option>
        <option className="text-black" value="EUR">
          EUR
        </option>
        <option className="text-black" value="GBP">
          GBP
        </option>
      </select>
    </label>
  );
}
