import test from "node:test";
import assert from "node:assert/strict";
import { searchMarketplaces } from "../src/marketplace-search.js";

const plan = {
  phrase: "перфоратор",
  sources: [
    { id: "ozon", name: "Ozon", domain: "ozon.ru", queries: ["перфоратор"] },
    { id: "wildberries", name: "Wildberries", domain: "wildberries.ru", queries: ["перфоратор"] },
    { id: "avito", name: "Avito", domain: "avito.ru", queries: ["перфоратор"] }
  ],
  geography: [{ tier: "nearby", location: "Казань" }]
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
          url: "https://www." + domain + "/product/test"
        }] }
      });
    }
  });
  assert.equal(calls.length, 3);
  assert.deepEqual(calls.map(x => x.includeDomains[0]).sort(), ["avito.ru", "ozon.ru", "wildberries.ru"]);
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
