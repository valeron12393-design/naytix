import test from "node:test";
import assert from "node:assert/strict";
import { searchMarketplaces } from "../src/marketplace-search.js";

const listingPath = (domain) => domain === "wildberries.ru" ? "/catalog/123456/detail.aspx" : domain === "avito.ru" ? "/obyavlenie/123456789" : "/product/test";

const plan = {
  phrase: "перфоратор",
  sources: [
    { id: "ozon", name: "Ozon", domain: "ozon.ru", queries: ["перфоратор"] },
    { id: "wildberries", name: "Wildberries", domain: "wildberries.ru", queries: ["перфоратор"] },
    { id: "avito", name: "Avito", domain: "avito.ru", queries: ["перфоратор"] }
  ],
  geography: [{ tier: "nearby", location: "Казань" }],
  filters: { maxPriceRub: 10000 }
};

test("searches all three marketplaces concurrently and normalizes real result links", async () => {
  const calls = [];
  const result = await searchMarketplaces({
    plan,
    fetchImpl: async (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      const domain = body.includeDomains[0];
      return Response.json({
        success: true,
        data: { web: [{
          title: "Перфоратор SDS-plus 8 990 ₽",
          description: "Наличие уточняйте у продавца",
          url: "https://www." + domain + listingPath(domain)
        }] }
      });
    }
  });
  assert.equal(calls.length, 12);
  assert.equal(calls.every(x => ["avito.ru", "ozon.ru", "wildberries.ru"].includes(x.includeDomains[0])), true);\n  assert.deepEqual(new Set(calls.map(x => x.includeDomains[0])), new Set(["avito.ru", "ozon.ru", "wildberries.ru"]));
  assert.equal(result.offers.length, 3);
  assert.equal(result.sources.every(x => x.status === "ok"), true);
  assert.equal(result.offers.every(x => x.availability === "unknown"), true);
  assert.equal(result.offers.every(x => x.price === 8990), true);
});

test("rejects links outside the requested marketplace domains", async () => {
  const result = await searchMarketplaces({
    plan: { ...plan, sources: [plan.sources[0]] },
    fetchImpl: async () => Response.json({
      success: true,
      data: { web: [{ title: "Fake result", url: "https://example.com/item", description: "1000 ₽" }] }
    })
  });
  assert.equal(result.offers.length, 0);
  assert.equal(result.sources[0].status, "ok");
});

test("isolates a failed marketplace while returning the other sources", async () => {
  const result = await searchMarketplaces({
    plan,
    fetchImpl: async (_url, options) => {
      const domain = JSON.parse(options.body).includeDomains[0];
      if (domain === "ozon.ru") throw new Error("blocked");
      return Response.json({ success: true, data: { web: [] } });
    }
  });
  assert.equal(result.sources.find(x => x.id === "ozon").status, "error");
  assert.equal(result.sources.filter(x => x.status === "ok").length, 2);
});


test("uses TinyFish API key, domain filter and Russian search settings", async () => {
  const calls = [];
  const result = await searchMarketplaces({
    plan,
    apiKey: "test-key-not-real",
    fetchImpl: async (url, options) => {
      calls.push({ url: new URL(url), options });
      const domain = calls.at(-1).url.searchParams.get("include_domains");
      return Response.json({
        query: "перфоратор",
        results: [{
          title: "Перфоратор SDS-plus 5 616 ₽",
          snippet: "Б/у, в хорошем состоянии",
          url: "https://www." + domain + listingPath(domain)
        }]
      });
    }
  });
  assert.equal(calls.length, 12);
  assert.equal(calls.every(call => call.options.method === "GET"), true);
  assert.equal(calls.every(call => call.options.headers["X-API-Key"] === "test-key-not-real"), true);
  assert.equal(calls.every(call => ["avito.ru", "ozon.ru", "wildberries.ru"].includes(call.url.searchParams.get("include_domains"))), true);\n  assert.deepEqual(new Set(calls.map(call => call.url.searchParams.get("include_domains"))), new Set(["avito.ru", "ozon.ru", "wildberries.ru"]));
  assert.equal(calls.every(call => call.url.searchParams.get("location") === "RU"), true);
  assert.equal(calls.every(call => call.url.searchParams.get("language") === "ru"), true);\n  assert.deepEqual(new Set(calls.map(call => call.url.searchParams.get("page"))), new Set(["0", "1"]));
  assert.equal(result.provider, "TinyFish TinySearch");
  assert.equal(result.offers.length, 3);
  assert.equal(result.offers.every(offer => offer.price === 5616), true);
  assert.equal(result.offers.every(offer => offer.availability === "unknown"), true);
});

test("keeps Firecrawl as a keyless fallback when TinyFish key is absent", async () => {
  const result = await searchMarketplaces({
    plan: { ...plan, sources: [plan.sources[0]] },
    fetchImpl: async (_url, options) => Response.json({
      success: true,
      data: { web: [{ title: "Перфоратор 8 990 ₽", url: "https://www.ozon.ru/product/test" }] }
    })
  });
  assert.match(result.provider, /Firecrawl/);
  assert.equal(result.offers.length, 1);
});


test("parses dotted thousands and excludes offers above the requested budget", async () => {
  const result = await searchMarketplaces({
    plan: { ...plan, sources: [plan.sources[0]] },
    apiKey: "test-key",
    fetchImpl: async () => Response.json({
      results: [
        { title: "Перфоратор Bosch", snippet: "Цена: 3.500₽", url: "https://www.ozon.ru/product/bosch" },
        { title: "Перфоратор Makita", snippet: "Цена: 10 990 ₽", url: "https://www.ozon.ru/product/makita" },
        { title: "Перфоратор PIT", snippet: "Цена: 5 616 ₽", url: "https://www.ozon.ru/product/pit" }
      ]
    })
  });
  assert.deepEqual(result.offers.map(offer => offer.price), [3500, 5616]);
});
