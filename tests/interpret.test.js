import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

async function interpret(query, location = "") {
  const request = new Request("https://naytix.test/api/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, location })
  });
  const response = await worker.fetch(request, {});
  return { response, body: await response.json() };
}

test("recognizes rental, category, budget, quantity and location", async () => {
  const { response, body } = await interpret(
    "Нужна дрель в аренду на выходные до 3000 ₽ 2 шт.",
    "Краснодар"
  );
  assert.equal(response.status, 200);
  assert.equal(body.intent, "rent");
  assert.equal(body.category, "Инструменты и оборудование");
  assert.equal(body.constraints.maxPriceRub, 3000);
  assert.equal(body.constraints.quantity, "2 шт.");
  assert.equal(body.constraints.location, "Краснодар");
  assert.equal(body.searchAvailable, false);
});

test("recognizes service requests", async () => {
  const { body } = await interpret("Нужен мастер для ремонта крана");
  assert.equal(body.intent, "service");
  assert.equal(body.category, "Дом и ремонт");
});

test("recognizes alternative requests", async () => {
  const { body } = await interpret("Подбери аналог аккумулятора для Toyota");
  assert.equal(body.intent, "alternative");
  assert.equal(body.category, "Автозапчасти");
});

test("rejects empty and oversized requests", async () => {
  const empty = await interpret("   ");
  assert.equal(empty.response.status, 400);
  const oversized = await interpret("x".repeat(501));
  assert.equal(oversized.response.status, 400);
});

test("health endpoint reports test environment", async () => {
  const response = await worker.fetch(new Request("https://naytix.test/api/health"), {});
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.environment, "test");
});
