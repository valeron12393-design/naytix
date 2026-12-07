import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

async function interpret(query, location = "", ai) {
  const request = new Request("https://naytix.test/api/interpret", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, location }) });
  const response = await worker.fetch(request, { AI: ai });
  return { response, body: await response.json() };
}

test("fallback recognizes rental, category, budget, quantity and location", async () => {
  const { response, body } = await interpret("Нужна дрель в аренду на выходные до 3000 ₽ 2 шт.", "Краснодар");
  assert.equal(response.status, 200); assert.equal(body.intent, "rent"); assert.equal(body.category, "Инструменты и оборудование");
  assert.equal(body.constraints.maxPriceRub, 3000); assert.equal(body.constraints.quantity, "2 шт."); assert.equal(body.constraints.location, "Краснодар");
  assert.equal(body.aiPowered, false); assert.equal(body.searchAvailable, false);
});

test("uses AI to understand a natural-language request beyond keyword matching", async () => {
  const fakeAI = { run: async (model, input) => {
    assert.equal(model, "@cf/zai-org/glm-4.7-flash"); assert.match(input.prompt, /Пойми реальную задачу/);
    return { response: JSON.stringify({ intent: "service", category: "Бытовая техника", item: "ремонт холодильника", confidence: "high", constraints: { maxPriceRub: 5000, time: "завтра", condition: null }, attributes: ["не морозит"], mustHave: ["выезд мастера"], preferences: [], clarifyingQuestion: null }) };
  }};
  const { body } = await interpret("Холодильник перестал морозить, можно кого-нибудь завтра?", "Таллин", fakeAI);
  assert.equal(body.aiPowered, true); assert.equal(body.intent, "service"); assert.equal(body.item, "ремонт холодильника");
  assert.equal(body.constraints.time, "завтра"); assert.equal(body.constraints.location, "Таллин"); assert.deepEqual(body.mustHave, ["выезд мастера"]);
});

test("falls back safely when the AI service fails", async () => {
  const fakeAI = { run: async () => { throw new Error("temporary model error"); } };
  const { body } = await interpret("Нужен мастер для ремонта крана", "", fakeAI);
  assert.equal(body.aiPowered, false); assert.equal(body.intent, "service");
});

test("rejects empty and oversized requests", async () => {
  assert.equal((await interpret("   ")).response.status, 400);
  assert.equal((await interpret("x".repeat(501))).response.status, 400);
});

test("health endpoint reports test environment and AI binding", async () => {
  const response = await worker.fetch(new Request("https://naytix.test/api/health"), { AI: {} });
  const body = await response.json(); assert.equal(body.ok, true); assert.equal(body.environment, "test"); assert.equal(body.aiConfigured, true);
});
