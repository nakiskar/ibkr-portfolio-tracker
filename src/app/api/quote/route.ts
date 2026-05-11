import type { NextRequest } from "next/server";

type YahooChartMeta = {
  currency?: string;
  exchangeName?: string;
  fullExchangeName?: string;
  instrumentType?: string;
  longName?: string;
  regularMarketPrice?: number;
  shortName?: string;
  symbol?: string;
};

type YahooChartResponse = {
  chart?: {
    result?: Array<{
      meta?: YahooChartMeta;
    }>;
  };
};

const yahooChartUrl = "https://query1.finance.yahoo.com/v8/finance/chart";

export async function GET(request: NextRequest) {
  const symbols = request.nextUrl.searchParams
    .get("symbols")
    ?.split(",")
    .map((symbol) => symbol.trim().toUpperCase())
    .filter(Boolean);

  if (!symbols?.length) {
    return Response.json({ error: "Add at least one ticker symbol." }, { status: 400 });
  }

  try {
    const quotes = await Promise.all(symbols.map(fetchYahooChartQuote));
    return Response.json({ quotes: quotes.filter(Boolean) });
  } catch {
    return Response.json(
      { error: "Could not reach the quote provider from this machine." },
      { status: 502 },
    );
  }
}

async function fetchYahooChartQuote(symbol: string) {
  const response = await fetch(`${yahooChartUrl}/${encodeURIComponent(symbol)}?interval=1d&range=1d`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as YahooChartResponse;
  const meta = data.chart?.result?.[0]?.meta;

  if (!meta) return null;

  return {
    currency: meta.currency ?? "USD",
    exchange: meta.fullExchangeName ?? meta.exchangeName ?? "Unknown exchange",
    name: meta.longName ?? meta.shortName ?? meta.symbol ?? symbol,
    price: meta.regularMarketPrice ?? null,
    symbol: meta.symbol ?? symbol,
    type: meta.instrumentType === "ETF" ? "ETF" : "Stock",
  };
}
