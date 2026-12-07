import { normalizeOffer, rankOffers } from "./search.js";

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
  const match = safeText(text, 2000).match(/(?:от\s*)?(\d[\d\s\u00a0]{2,})\s*(?:₽|руб(?:\.|лей|ля)?)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/[\s\u00a0]/g, ""));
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

async function searchMarketplace({ source, name, domain, query, location, fetchImpl }) {
  const searchQuery = source === "avito" && location ? query + " " + location : query;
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
  if (!response.ok) throw new Error("search_provider_http_" + response.status);
  const payload = await response.json();
  if (payload?.success === false) throw new Error("search_provider_failed");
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

export async function searchMarketplaces({ plan, fetchImpl = fetch }) {
  const results = await Promise.all(plan.sources.map(async (source) => {
    try {
      return await searchMarketplace({
        source: source.id,
        name: source.name,
        domain: source.domain,
        query: source.queries[0] || plan.phrase,
        location: plan.geography.find(item => item.tier === "nearby")?.location || "",
        fetchImpl
      });
    } catch (error) {
      return { source: source.id, name: source.name, status: error?.name === "TimeoutError" ? "timeout" : "error", error: safeText(error?.message, 120), offers: [] };
    }
  }));
  const offers = rankOffers(results.flatMap(result => result.offers));
  return {
    offers,
    sources: results.map(({ source, name, status, error, offers: found }) => ({
      id: source, name, status, error: error || null, count: found.length
    })),
    searchedAt: new Date().toISOString(),
    provider: "Firecrawl Web Search (keyless free access)",
    note: "Результаты найдены в публичном веб-поиске. Цена извлекается только из текста результата; наличие не подтверждено."
  };
}
