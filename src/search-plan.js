const MARKETPLACES = [
  { id: "ozon", name: "Ozon", domain: "ozon.ru", paths: ["site:ozon.ru/product", "site:ozon.ru"] , modes: ["buy", "alternative", "availability"] },
  { id: "wildberries", name: "Wildberries", domain: "wildberries.ru", paths: ["site:wildberries.ru/catalog", "site:wildberries.ru"] , modes: ["buy", "alternative", "availability"] },
  { id: "avito", name: "Avito", domain: "avito.ru", paths: ["site:avito.ru"] , modes: ["buy", "rent", "service", "alternative", "availability"] }
];

function clean(value, max = 180) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function searchPhrase(query, context) {
  const item = clean(context?.item, 180);
  const attributes = Array.isArray(context?.attributes) ? context.attributes.filter(x => typeof x === "string").slice(0, 5) : [];
  const mustHave = Array.isArray(context?.mustHave) ? context.mustHave.filter(x => typeof x === "string").slice(0, 5) : [];
  const terms = [item || query, ...attributes, ...mustHave].map(x => clean(x, 80)).filter(Boolean);
  return [...new Set(terms)].join(" ");
}

function extractBudgetRub(query) {
  const match = String(query || "").match(/(?:до|не\\s+дороже|максимум|бюджет(?:\\s+до)?)\\s*(\\d[\\d\\s\\u00a0.,]*?)\\s*(тыс(?:яч)?|к)?(?=\\s|₽|руб|р\\.|$)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/[\\s\\u00a0]/g, "").replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return null;
  const rub = Math.round(value * (match[2] ? 1000 : 1));
  return rub > 0 && rub <= 100000000 ? rub : null;
}

export function createSearchPlan({ query, context = {}, location = "" }) {
  const cleanQuery = clean(query, 500);
  if (!cleanQuery) throw new TypeError("query_required");
  const intent = clean(context.intent, 30) || "buy";
  const phrase = searchPhrase(cleanQuery, context);
  const city = clean(location || context.constraints?.location, 100);
  const maxPrice = extractBudgetRub(cleanQuery) ?? (Number.isFinite(context.constraints?.maxPriceRub) && context.constraints.maxPriceRub > 0
    ? context.constraints.maxPriceRub : null);
  const condition = clean(context.constraints?.condition, 40);
  const suffix = [condition, maxPrice ? "до " + maxPrice + " руб" : ""].filter(Boolean).join(" ");
  const term = [phrase, suffix].filter(Boolean).join(" ");
  const sources = MARKETPLACES.filter(source => source.modes.includes(intent)).map(source => {
    const queries = [];
    if (source.id === "avito" && city) queries.push(`${source.paths[0]} ${term} ${city}`);
    queries.push(`${source.paths[0]} ${term}`);
    if (source.paths[1]) queries.push(`${source.paths[1]} ${term}`);
    return {
      id: source.id,
      name: source.name,
      domain: source.domain,
      priority: source.id === "avito" && (intent === "rent" || intent === "service") ? 1 : 0,
      queries: [...new Set(queries)]
    };
  });
  const geography = city
    ? [
        { tier: "nearby", location: city, appliesTo: ["avito"] },
        { tier: "region", location: null, appliesTo: ["avito"] },
        { tier: "russia_delivery", location: "Россия", appliesTo: ["ozon", "wildberries", "avito"] }
      ]
    : [
        { tier: "russia_delivery", location: "Россия", appliesTo: ["ozon", "wildberries", "avito"] }
      ];
  return {
    query: cleanQuery,
    intent,
    phrase,
    marketplaces: ["ozon", "wildberries", "avito"],
    sources,
    geography,
    filters: { maxPriceRub: maxPrice, condition: condition || null },
    execution: { ready: true, reason: "live_public_web_search", requiresExternalSearchProvider: false, provider: "Firecrawl keyless search" },
    generatedAt: new Date().toISOString()
  };
}
