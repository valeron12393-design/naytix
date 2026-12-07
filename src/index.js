import { createSearchPlan } from "./search-plan.js";
import { searchMarketplaces } from "./marketplace-search.js";
const INTENTS = [
  { intent: "rent", label: "Аренда", patterns: [/\bаренд\w*/i, /напрокат/i, /прокат/i, /взять\s+(?:на\s+время|в\s+аренду)/i, /на\s+выходные/i] },
  { intent: "service", label: "Услуга", patterns: [/\bмастер\w*/i, /ремонт/i, /почин\w*/i, /установ\w*/i, /услуг\w*/i, /специалист\w*/i, /вызвать/i, /сделать\s+работу/i] },
  { intent: "alternative", label: "Аналоги и замена", patterns: [/аналог\w*/i, /замен\w*/i, /похож\w*/i, /альтернатив\w*/i] },
  { intent: "buy", label: "Покупка", patterns: [/купить/i, /приобрест\w*/i, /заказать/i, /ищу/i, /нуж\w*/i, /сколько\s+стоит/i, /цена/i] }
];
const CATEGORIES = [
  ["Автозапчасти", /авто|машин|автомобил|volkswagen|ваз|toyota|bmw|шины|диск|фара|аккумулятор/i],
  ["Инструменты и оборудование", /дрел|перфоратор|шуруповерт|болгарк|инструмент|генератор|свароч/i],
  ["Электроника", /телефон|смартфон|ноутбук|компьютер|телевизор|планшет|наушник/i],
  ["Дом и ремонт", /мебел|диван|кран|смесител|ламп|краск|плитк|двер|окн|холодильник/i],
  ["Продукты", /продукт|рыб|мяс|молок|хлеб|овощ|фрукт|скумбри/i],
  ["Одежда и обувь", /одежд|куртк|обув|кроссов|ботин|плать|джинс/i]
];
const AI_MODEL = "@cf/zai-org/glm-4.7-flash";

function extractBudgetRub(query) {
  const match = String(query || "").match(/(?:до|не\\s+дороже|максимум|бюджет(?:\\s+до)?)\\s*(\\d[\\d\\s\\u00a0.,]*?)\\s*(тыс(?:яч)?|к)?(?=\\s|₽|руб|р\\.|$)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/[\\s\\u00a0]/g, "").replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return null;
  const rub = Math.round(value * (match[2] ? 1000 : 1));
  return rub > 0 && rub <= 100000000 ? rub : null;
}

function fallbackInterpret(query, location) {
  const text = query.toLocaleLowerCase("ru-RU");
  const scored = INTENTS.map((item) => ({ ...item, score: item.patterns.reduce((sum, pattern) => sum + (pattern.test(text) ? 1 : 0), 0) })).sort((a, b) => b.score - a.score);
  const intent = scored[0].score ? scored[0] : { intent: "buy", label: "Поиск товара или решения", score: 0 };
  const category = CATEGORIES.find(([, pattern]) => pattern.test(text))?.[0] || "Общая категория";
  const maxPriceRub = extractBudgetRub(query);
  const quantity = query.match(/(?:\b\d+\s*(?:шт\.?|штук|комплект\w*|кг|литр\w*|метр\w*))/i);
  const confidence = intent.score >= 2 ? "medium" : "low";
  return {
    intent: intent.intent, label: intent.label, category, item: query,
    confidence, confidenceLabel: confidence === "medium" ? "предварительно" : "нужно уточнение",
    constraints: { maxPriceRub, quantity: quantity?.[0] || null, location: location || null, time: null, condition: null },
    attributes: [], mustHave: [], preferences: [], clarifyingQuestion: null,
    aiPowered: false, searchAvailable: false, nextStage: "source_connection"
  };
}

function normalizeAIResult(raw, query, location) {
  const intentValues = new Set(["buy", "rent", "service", "alternative", "delivery", "availability"]);
  const intent = intentValues.has(raw.intent) ? raw.intent : "availability";
  const labels = { buy: "Покупка", rent: "Аренда", service: "Услуга", alternative: "Аналоги и замена", delivery: "Доставка", availability: "Поиск наличия" };
  const confidence = ["high", "medium", "low"].includes(raw.confidence) ? raw.confidence : "low";
  const price = extractBudgetRub(query) ?? (Number.isFinite(raw.constraints?.maxPriceRub) && raw.constraints.maxPriceRub > 0 ? Math.round(raw.constraints.maxPriceRub) : null);
  const quantity = typeof raw.constraints?.quantity === "string" ? raw.constraints.quantity.slice(0, 100) : null;
  const cleanList = (value) => Array.isArray(value) ? value.filter(x => typeof x === "string").slice(0, 10).map(x => x.slice(0, 120)) : [];
  return {
    intent, label: labels[intent],
    category: typeof raw.category === "string" ? raw.category.slice(0, 80) : "Общая категория",
    item: typeof raw.item === "string" ? raw.item.slice(0, 180) : query,
    confidence, confidenceLabel: confidence === "high" ? "уверенно" : confidence === "medium" ? "предварительно" : "нужно уточнение",
    constraints: {
      maxPriceRub: price, quantity, location: location || (typeof raw.constraints?.location === "string" ? raw.constraints.location.slice(0, 100) : null),
      time: typeof raw.constraints?.time === "string" ? raw.constraints.time.slice(0, 100) : null,
      condition: typeof raw.constraints?.condition === "string" ? raw.constraints.condition.slice(0, 80) : null
    },
    attributes: cleanList(raw.attributes), mustHave: cleanList(raw.mustHave), preferences: cleanList(raw.preferences),
    clarifyingQuestion: typeof raw.clarifyingQuestion === "string" ? raw.clarifyingQuestion.slice(0, 240) : null,
    aiPowered: true, searchAvailable: false, nextStage: "source_connection"
  };
}

async function interpretWithAI(query, location, ai) {
  const prompt = `Ты — модуль понимания запросов сервиса NAYTIX. Пользователь пишет по-русски свободным языком. Пойми реальную задачу, не додумывай неизвестные факты. Различай покупку, аренду, услугу/ремонт, поиск аналога, доставку и поиск наличия. Извлекай конкретный предмет/услугу, категорию, бюджет в рублях, количество, сроки, состояние (новое/б/у), характеристики, обязательные требования и предпочтения. Если данных достаточно, clarifyingQuestion=null. Если без уточнения нельзя качественно искать, задай один короткий вопрос. Локация пользователя: ${location || "не указана"}. Запрос: ${query}
Верни только валидный JSON без Markdown со структурой:
{"intent":"buy|rent|service|alternative|delivery|availability","category":"строка","item":"короткое название предмета или услуги","confidence":"high|medium|low","constraints":{"maxPriceRub":null,"quantity":null,"location":null,"time":null,"condition":null},"attributes":[],"mustHave":[],"preferences":[],"clarifyingQuestion":null}`;
  const result = await ai.run(AI_MODEL, { prompt, max_tokens: 700 });
  const text = typeof result === "string" ? result : (result?.response || result?.result || "");
  if (typeof text !== "string" || !text.trim()) throw new Error("Empty AI response");
  const json = text.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error("AI response is not JSON");
  return normalizeAIResult(JSON.parse(json), query, location);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "naytix", environment: "test", stage: "live-marketplace-search", aiConfigured: Boolean(env.AI), tinyfishConfigured: Boolean(env.TINYFISH_API_KEY) }, { headers: { "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/api/interpret" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return Response.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
      const query = typeof body.query === "string" ? body.query.trim() : "";
      if (!query || query.length > 500) return Response.json({ ok: false, error: "invalid_query", message: "Запрос должен содержать от 1 до 500 символов." }, { status: 400 });
      const location = typeof body.location === "string" ? body.location.trim().slice(0, 100) : "";
      if (env.AI) {
        try {
          const result = await interpretWithAI(query, location, env.AI);
          return Response.json({ ok: true, query, ...result }, { headers: { "Cache-Control": "no-store" } });
        } catch {
          // A temporary model error must not make the search form unusable.
        }
      }
      return Response.json({ ok: true, query, ...fallbackInterpret(query, location) }, { headers: { "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/api/search" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return Response.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
      const query = typeof body.query === "string" ? body.query.trim() : "";
      if (!query || query.length > 500) return Response.json({ ok: false, error: "invalid_query", message: "Запрос должен содержать от 1 до 500 символов." }, { status: 400 });
      try {
        const plan = createSearchPlan({ query, context: body.context || {}, location: typeof body.location === "string" ? body.location : "" });
        const results = await searchMarketplaces({ plan, apiKey: env.TINYFISH_API_KEY || "" });
        return Response.json({ ok: true, query, marketplaces: plan.marketplaces, ...results }, {
          headers: { "Cache-Control": "no-store" }
        });
      } catch {
        return Response.json({ ok: false, error: "marketplace_search_failed" }, { status: 502 });
      }
    }
    if (url.pathname === "/api/search-plan" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return Response.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
      const query = typeof body.query === "string" ? body.query.trim() : "";
      if (!query || query.length > 500) return Response.json({ ok: false, error: "invalid_query", message: "Запрос должен содержать от 1 до 500 символов." }, { status: 400 });
      try {
        const plan = createSearchPlan({ query, context: body.context || {}, location: typeof body.location === "string" ? body.location : "" });
        return Response.json({ ok: true, ...plan }, { headers: { "Cache-Control": "no-store" } });
      } catch {
        return Response.json({ ok: false, error: "search_plan_failed" }, { status: 400 });
      }
    }
    if (url.pathname.startsWith("/api/")) return Response.json({ ok: false, error: "not_implemented" }, { status: 501 });
    return env.ASSETS.fetch(request);
  }
};
