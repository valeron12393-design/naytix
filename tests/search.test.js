import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOffer, rankOffers, searchSources } from "../src/search.js";

test("normalizes offer fields and never upgrades unknown availability", () => {
  const offer = normalizeOffer({ title: " Перфоратор ", price: 0, availability: "in_stock", url: "http://unsafe.test", distanceKm: -1 }, "demo");
  assert.equal(offer.title, "Перфоратор");
  assert.equal(offer.price, 0);
  assert.equal(offer.availability, "unknown");
  assert.equal(offer.url, null);
  assert.equal(offer.distanceKm, null);
});

test("ranks confirmed and seller-reported availability before unknown", () => {
  const offers = [
    normalizeOffer({ title: "Неизвестно", price: 100 }, "a"),
    normalizeOffer({ title: "Подтверждено", price: 500, availability: "confirmed" }, "b"),
    normalizeOffer({ title: "Со слов продавца", price: 200, availability: "seller_reported" }, "c")
  ];
  assert.deepEqual(rankOffers(offers).map(x => x.title), ["Подтверждено", "Со слов продавца", "Неизвестно"]);
});

test("searches adapters in parallel and isolates source failures", async () => {
  const result = await searchSources({ query: "дрель", adapters: [
    { id: "one", search: async () => [{ id: "1", title: "Вариант", url: "https://shop.test/item", availability: "seller_reported" }] },
    { id: "two", search: async () => { throw new Error("offline"); } },
    { id: "three", search: async () => [{ id: "2", title: "Дубликат", url: "https://shop.test/item" }] }
  ]});
  assert.equal(result.offers.length, 1);
  assert.equal(result.sources.find(x => x.source === "two").status, "error");
  assert.equal(result.sources.find(x => x.source === "one").count, 1);
});

test("drops invalid offers and marks slow sources as timed out", async () => {
  const result = await searchSources({ query: "x", timeoutMs: 5, adapters: [
    { id: "slow", search: () => new Promise(resolve => setTimeout(() => resolve([]), 30)) },
    { id: "bad", search: async () => [{ price: 10 }] }
  ]});
  assert.equal(result.sources.find(x => x.source === "slow").status, "timeout");
  assert.equal(result.offers.length, 0);
});
