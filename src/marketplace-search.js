import { normalizeOffer, rankOffers } from "./search.js";

const TINYFISH_SEARCH_URL = "https://api.search.tinyfish.ai";
const FIRECRAWL_SEARCH_URL = "https://api.firecrawl.dev/v2/search";
const ALLOWED_HOSTS = {
  ozon: ["ozon.ru", "www.ozon.ru"],
  wildberries: ["wildberries.ru", "www.wildberries.ru"],
  avito: ["avito.ru", "www.avito.ru"]
};

function safeText(value, max = 500) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function parsePrice(text) {
  const source = safeText(text, 2000);
  const matches = source.matchAll(/(?:от\s*)?(\d{1,3}(?:[\s\u00a0\u2009\u202f.]\d{3})+|\d{4,}|\d{1,3})\s*(?:₽|руб(?:\.|лей|ля)?)/gi);
  for (const match of matches) {
    const digits = match[1].replace(/[\s\u00a0\u2009\u202f.]/g, "");
    const value = Number(digits);
    if (Number.isSafeInteger(value) && value >= 100) return value;
  }
  return null;
}

function isListingUrl(value, source) {
  try {
    const path = new URL(value).pathname.toLowerCase();
    if (/\/(?:category|categories|tags|search)(?:\/|$)/i.test(path)) return false;
    if (source === "ozon") return /\/product\//.test(path);
    if (source === "wildberries") return /\/catalog\/\d+\/detail\.aspx/.test(path) || /\/detail\.aspx/.test(path);
    // Avito direct ads commonly end in a numeric listing ID in the slug.
    // Exclude category/search hubs, but accept current direct-listing URL shapes.
    if (/\/(?:catalog|search|popular|all)(?:\/|$)/i.test(path)) return false;
    const segments = path.split("/").filter(Boolean);
    const last = segments.at(-1) || "";
    return /\/(?:obyavlenie|item)\/\d+(?:\/|$)/.test(path)
      || /[-_]\d{8,}$/.test(last)
      || /^\d{8,}$/.test(last);
  } catch {
    return false;
  }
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
  const cleanQuery = safeText(query, 1800);
  return source === "avito" && location ? cleanQuery + " " + location : cleanQuery;
}

async function tinyFishSearch({ source, name, domain, query, location, page = 0, fetchImpl, apiKey, maxPriceRub }) {
  const url = new URL(TINYFISH_SEARCH_URL);
  url.searchParams.set("query", marketplaceQuery(source, query, location));
  url.searchParams.set("include_domains", domain);
  url.searchParams.set("location", "RU");
  url.searchParams.set("language", "ru");
  url.searchParams.set("page", String(page));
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
    if (!url || !title || !isListingUrl(url, source)) continue;
    const price = parsePrice(title + " " + description);
    if (Number.isFinite(maxPriceRub) && maxPriceRub > 0 && (price === null || price > maxPriceRub)) continue;
    const offer = normalizeOffer({
      id: url,
      title,
      description,
      price,
      currency: "RUB",
      availability: "unknown",
      url
    }, source);
    if (offer) offers.push(offer);
  }
  return { source, name, status: "ok", offers };
}

async function firecrawlSearch({ source, name, domain, query, location, fetchImpl, maxPriceRub }) {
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
    if (!url || !title || !isListingUrl(url, source)) continue;
    const price = parsePrice(title + " " + description);
    if (Number.isFinite(maxPriceRub) && maxPriceRub > 0 && (price === null || price > maxPriceRub)) continue;
    const offer = normalizeOffer({
      id: url,
      title,
      description,
      price,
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
    const location = plan.geography.find(item => item.tier === "nearby")?.location || "";
    const baseQueries = Array.isArray(source.queries) ? source.queries : [];
    // Keep site-scoped variants and add a plain-language fallback query so the
    // provider can discover listings that are not indexed under the canonical path.
    const fallbackQuery = [plan.phrase, "цена купить", plan.filters?.maxPriceRub ? "до " + plan.filters.maxPriceRub + " руб" : ""]
      .filter(Boolean).join(" ");
    const queries = [...new Set([...baseQueries, fallbackQuery].map(q => safeText(q, 1800)).filter(Boolean))].slice(0, 3);
    const settled = await Promise.all(queries.flatMap(query => (apiKey ? [0, 1] : [0]).map(async page => {
      try {
        const args = {
          source: source.id,
          name: source.name,
          domain: source.domain,
          query,
          location: source.id === "avito" ? location : "",
          fetchImpl,
          maxPriceRub: plan.filters?.maxPriceRub ?? null
        };
        return apiKey
          ? await tinyFishSearch({ ...args, apiKey, page })
          : await firecrawlSearch(args);
      } catch (error) {
        return {
          source: source.id,
          name: source.name,
          status: error?.name === "TimeoutError" ? "timeout" : "error",
          error: safeText(error?.message, 120),
          offers: []
        };
      }
    })));
    const unique = new Map();
    for (const result of settled) {
      for (const offer of result.offers) {
        const key = offer.url || (offer.source + ":" + offer.id);
        if (!unique.has(key)) unique.set(key, offer);
      }
    }
    const offers = [...unique.values()];
    const failures = settled.filter(result => result.status !== "ok");
    return {
      source: source.id,
      name: source.name,
      status: failures.length === 0 ? "ok" : offers.length ? "partial" : failures.length === settled.length ? failures[0].status : "partial",
      error: failures.length ? failures.map(result => result.error).filter(Boolean).join("; ").slice(0, 240) : null,
      offers
    };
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
