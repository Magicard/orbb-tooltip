type Quote = {
  avg24hPrice: number | null;
  lastLowPrice: number | null;
  lastScan?: string;
};

export type SeasonFeed = {
  data: {
    currencies: Record<string, string>;
    prices: Record<string, Record<string, Quote>>;
  };
};

type Catalog = {
  items: Record<string, Quote & {
    buyFromTrader?: { currency: string; price: number }[];
    basePrice?: number;
  }>;
  fleaMarket?: { allowedCurrencies?: string[] };
};

const symbols: Record<string, string> = { RUB: "₽", EUR: "€", USD: "$" };
const currencyIds: Record<string, string> = {
  EUR: "569668774bdc2da2298b4568",
  USD: "5696686a4bdc2da3298b456a",
};

// Select the native quote from this season. Convert only for totals and
// comparisons with traders, using this mode's cost of buying the currency.
export function seasonPrice(id: string, catalog: Catalog, feed?: SeasonFeed) {
  const allowed = catalog.fleaMarket?.allowedCurrencies ?? [];
  const quotes = feed?.data?.prices?.[id];
  const currency = allowed.find((c) => quotes?.[c]?.avg24hPrice || quotes?.[c]?.lastLowPrice)
    ?? (allowed.length === 1 ? allowed[0] : undefined);
  if (!currency || !symbols[currency]) return null;
  // Only use the unlabelled item fields if the currency is unambiguous
  // and the dedicated endpoint itself was unavailable.
  const quote = feed ? quotes?.[currency] : catalog.items[id];
  if (!quote || !(quote.avg24hPrice || quote.lastLowPrice)) return null;
  const money = catalog.items[feed?.data?.currencies?.[currency] ?? currencyIds[currency]];
  const rubRate = currency === "RUB" ? 1 :
    money?.buyFromTrader?.find((offer) => offer.currency === "RUB" && offer.price > 0)?.price
      ?? money?.basePrice;
  const scanned = Date.parse(quote.lastScan ?? "");
  return {
    latest: quote.lastLowPrice || quote.avg24hPrice,
    avgDay: quote.avg24hPrice || quote.lastLowPrice,
    symbol: symbols[currency],
    rubRate: rubRate > 0 ? rubRate : 0,
    stale: !Number.isFinite(scanned) || Date.now() - scanned > 24 * 60 * 60 * 1000,
  };
}
