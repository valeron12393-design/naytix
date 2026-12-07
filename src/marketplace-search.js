import { normalizeOffer, rankOffers } from "./search.js";

const TINYFISH_SEARCH_URL = "https://api.search.tinyfish.ai";
const FIRECRAWL_SEARCH_URL = "https://api.firecrawl.dev/v2/search";
const ALLOWED_HOSTS = {
  ozon: ["ozon.ru", "www.ozon.ru"],
  wildberries: ["wildberries.ru", "www.wildberries.ru"],
  avito: ["avito.ru", "www.avito.ru"]
};

function safeText(value, max = 500) {
  return typeof value === "string" ? value.replace(/\\s+/g, " ").trim().slice(0, max) : "";
}

function parsePrice(text) {
  const match = safeText(text, 2000).match(/(?:от\\s*)?(\\d[\\d\\s\\u00a0\\u2009\\u202f]{2,})\\s*(?:₽|руб(?:\\.|лей|ля)?)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/[\\s\\u00a0\\u2009\\u202f]/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function validMarketplaceUrl(value, source) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_HOSTS[source]?.includes(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

function marketplaceQuery(source, query, location) {
  const cleanQuery = safeText(query, 1800).replace(/^site:[^\\s]+\\s*/i, "");
  return source === "avito" && location ? cleanQuery + " " + location : cleanQuery;
}

async function tinyFishSearch({ source, name, domain, query, location, fetchImpl, apiKey }) {
  const url = new URL(TINYFISH_SEARCH_URL);
  url.searchParams.set("query", marketplaceQuery(source, query, location));
  url.searchParams.set("include_domains", domain);
  url.searchParams.set("location", "RU");
  url.searchParams.set("language", "ru");
  const response = await fetchImpl(url.toString(), {
    method: "GET",
    headers: { "X-API-Key": apiKey, "Accept": "application/json" },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("tinyfish_http_" + response.status);
  const payload = await response.json();
  const rows = Array.isArray(payload?.results) ? payload.results : [];
  const offers = [];
  for (const row of rows) {
    const url = validMarketplaceUrl(row?.url, source);
    const title = safeText(row?.title, 240);
    const description = safeText(row?.snippet, 1200);
    if (!url || !title) continue;
    const offer = normalizeOffer({
      id: url,
      title,
      description,
      price: parsePrice(title + " " + description),
      currency: "RUB",
      availability: "unknown",
      url
    }, source);
    if (offer) offers.push(offer);
  }
  return { source, name, status: "ok", offers };
}

async function firecrawlSearch({ source, name, domain, query, location, fetchImpl }) {
  const searchQuery = marketplaceQuery(source, query, location);
  const response = await fetchImpl(FIRECRAWL_SEARCH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: searchQuery,
      limit: 6,
      location: location || "Russia",
      sources: ["web"],
      includeDomains: [domain]
    }),
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("firecrawl_http_" + response.status);
  const payload = await response.json();
  if (payload?.success === false) throw new Error("firecrawl_search_failed");
  const rows = Array.isArray(payload?.data?.web)
    ? payload.data.web
    : Array.isArray(payload?.data) ? payload.data
    : Array.isArray(payload?.web) ? payload.web : [];
  const offers = [];
  for (const row of rows) {
    const url = validMarketplaceUrl(row?.url, source);
    const title = safeText(row?.title, 240);
    const description = safeText(row?.description || row?.snippet, 1200);
    if (!url || !title) continue;
    const offer = normalizeOffer({
      id: url,
      title,
      description,
      price: parsePrice(title + " " + description),
      currency: "RUB",
      availability: "unknown",
      url
    }, source);
    if (offer) offers.push(offer);
  }
  return { source, name, status: "ok", offers };
}

export async function searchMarketplaces({ plan, fetchImpl = fetch, apiKey = "" }) {
  const provider = apiKey ? "TinyFish TinySearch" : "Firecrawl Web Search (keyless fallback)";
  const results = await Promise.all(plan.sources.map(async (source) => {
    try {
      const args = {
        source: source.id,
        name: source.name,
        domain: source.domain,
        query: source.queries[0] || plan.phrase,
        location: plan.geography.find(item => item.tier === "nearby")?.location || "",
        fetchImpl
      };
      return apiKey
        ? await tinyFishSearch({ ...args, apiKey })
        : await firecrawlSearch(args);
    } catch (error) {
      const message = safeText(error?.message, 120);
      return {
        source: source.id,
        name: source.name,
        status: error?.name === "TimeoutError" ? "timeout" : "error",
        error: message,
        offers: []
      };
    }
  }));
  const offers = rankOffers(results.flatMap(result => result.offers));
  return {
    offers,
    sources: results.map(({ source, name, status, error, offers: found }) => ({
      id: source, name, status, error: error || null, count: found.length
    })),
    searchedAt: new Date().toISOString(),
    provider,
    note: "Результаты найдены в публичном веб-поиске. Цена извлекается только из текста результата; наличие не подтверждено."
  };
}
