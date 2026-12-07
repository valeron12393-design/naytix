const AVAILABILITY = new Set(["confirmed", "seller_reported", "unknown", "unavailable"]);

export function normalizeOffer(input, source) {
  if (!input || typeof input !== "object" || typeof input.title !== "string" || !input.title.trim()) return null;
  const price = Number.isFinite(input.price) && input.price >= 0 ? input.price : null;
  const availability = AVAILABILITY.has(input.availability) ? input.availability : "unknown";
  const url = typeof input.url === "string" && /^https:\/\//i.test(input.url) ? input.url : null;
  return {
    id: String(input.id || url || input.title).slice(0, 180),
    source: String(source || "unknown").slice(0, 60),
    title: input.title.trim().slice(0, 240),
    description: typeof input.description === "string" ? input.description.slice(0, 1200) : null,
    price,
    currency: typeof input.currency === "string" ? input.currency.slice(0, 8) : "RUB",
    availability,
    availabilityCheckedAt: typeof input.availabilityCheckedAt === "string" ? input.availabilityCheckedAt : null,
    seller: typeof input.seller === "string" ? input.seller.slice(0, 160) : null,
    location: typeof input.location === "string" ? input.location.slice(0, 160) : null,
    distanceKm: Number.isFinite(input.distanceKm) && input.distanceKm >= 0 ? input.distanceKm : null,
    delivery: typeof input.delivery === "string" ? input.delivery.slice(0, 240) : null,
    condition: typeof input.condition === "string" ? input.condition.slice(0, 40) : null,
    url,
    publishedAt: typeof input.publishedAt === "string" ? input.publishedAt : null,
    fetchedAt: new Date().toISOString()
  };
}

export function rankOffers(offers) {
  const availabilityScore = { confirmed: 30, seller_reported: 18, unknown: 0, unavailable: -100 };
  return [...offers].sort((a, b) =>
    (availabilityScore[b.availability] - availabilityScore[a.availability]) ||
    ((a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER)) ||
    ((a.distanceKm ?? Number.MAX_SAFE_INTEGER) - (b.distanceKm ?? Number.MAX_SAFE_INTEGER))
  );
}

function withTimeout(promise, timeoutMs) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("source_timeout")), timeoutMs); })
  ]).finally(() => clearTimeout(timer));
}

export async function searchSources({ adapters = [], query, context = {}, timeoutMs = 8000 }) {
  const settled = await Promise.all(adapters.map(async (adapter) => {
    if (!adapter || typeof adapter.search !== "function" || !adapter.id) return { source: adapter?.id || "invalid", status: "skipped", offers: [] };
    try {
      const result = await withTimeout(Promise.resolve().then(() => adapter.search({ query, context })), timeoutMs);
      const offers = Array.isArray(result) ? result.map((item) => normalizeOffer(item, adapter.id)).filter(Boolean) : [];
      return { source: adapter.id, status: "ok", offers };
    } catch (error) {
      return { source: adapter.id, status: error?.message === "source_timeout" ? "timeout" : "error", offers: [] };
    }
  }));
  const unique = new Map();
  for (const result of settled) for (const offer of result.offers) {
    const key = offer.url || (offer.source + ":" + offer.id);
    if (!unique.has(key)) unique.set(key, offer);
  }
  return {
    offers: rankOffers([...unique.values()]),
    sources: settled.map(({ source, status, offers }) => ({ source, status, count: offers.length })),
    searchedAt: new Date().toISOString()
  };
}
