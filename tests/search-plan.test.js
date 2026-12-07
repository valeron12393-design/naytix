import test from "node:test";
import assert from "node:assert/strict";
import { createSearchPlan } from "../src/search-plan.js";

test("plans searches across Ozon, Wildberries and Avito for purchases", () => {
  const plan = createSearchPlan({ query: "нужен перфоратор", context: { intent: "buy", item: "перфоратор", attributes: ["SDS-plus"], constraints: { maxPriceRub: 12000 } } });
  assert.deepEqual(plan.sources.map(x => x.id), ["ozon", "wildberries", "avito"]);
  assert.ok(plan.sources.every(x => x.queries.some(q => q.includes("перфоратор"))));
  assert.equal(plan.filters.maxPriceRub, 12000);
  assert.equal(plan.execution.ready, true);
});

test("prioritizes Avito for rental and service requests", () => {
  const plan = createSearchPlan({ query: "арендовать перфоратор", context: { intent: "rent" }, location: "Казань" });
  assert.deepEqual(plan.sources.map(x => x.id), ["avito"]);
  assert.equal(plan.sources[0].priority, 1);
  assert.ok(plan.sources[0].queries.some(q => q.includes("Казань")));
});

test("builds nearby, regional and Russia-wide geography expansion", () => {
  const plan = createSearchPlan({ query: "фара Volkswagen Polo", context: { intent: "buy" }, location: "Краснодар" });
  assert.deepEqual(plan.geography.map(x => x.tier), ["nearby", "region", "russia_delivery"]);
});

test("rejects empty search queries", () => {
  assert.throws(() => createSearchPlan({ query: "  " }), /query_required/);
});

\ntest("uses plain marketplace queries without brittle site path operators", () => {
  const plan = createSearchPlan({ query: "Кроссовки Adidas до 5тыс", context: { intent: "buy", item: "кроссовки Adidas", constraints: { maxPriceRub: 5000 } } });
  assert.equal(plan.filters.maxPriceRub, 5000);
  assert.ok(plan.sources.every(source => source.queries.every(query => !/\\bsite:/i.test(query))));
  assert.ok(plan.sources.every(source => source.queries.some(query => /кроссовки Adidas/i.test(query))));
});
