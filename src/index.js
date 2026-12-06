const INTENTS = [
  { intent: "rent", label: "Аренда", patterns: [/\\bаренд\\w*/i, /напрокат/i, /прокат/i, /взять\\s+(?:на\\s+время|в\\s+аренду)/i, /на\\s+выходные/i] },
  { intent: "service", label: "Услуга", patterns: [/\\bмастер\\w*/i, /ремонт/i, /почин\\w*/i, /установ\\w*/i, /услуг\\w*/i, /специалист\\w*/i, /вызвать/i, /сделать\\s+работу/i] },
  { intent: "alternative", label: "Аналоги и замена", patterns: [/аналог\\w*/i, /замен\\w*/i, /похож\\w*/i, /альтернатив\\w*/i] },
  { intent: "buy", label: "Покупка", patterns: [/купить/i, /приобрест\\w*/i, /заказать/i, /ищу/i, /нуж\\w*/i, /сколько\\s+стоит/i, /цена/i] }
];

const CATEGORIES = [
  ["Автозапчасти", /авто|машин|автомобил|volkswagen|ваз|toyota|bmw|шины|диск|фара|аккумулятор/i],
  ["Инструменты и оборудование", /дрел|перфоратор|шуруповерт|болгарк|инструмент|генератор|свароч/i],
  ["Электроника", /телефон|смартфон|ноутбук|компьютер|телевизор|планшет|наушник/i],
  ["Дом и ремонт", /мебел|диван|кран|смесител|ламп|краск|плитк|двер|окн/i],
  ["Продукты", /продукт|рыб|мяс|молок|хлеб|овощ|фрукт|скумбри/i],
  ["Одежда и обувь", /одежд|куртк|обув|кроссов|ботин|плать|джинс/i]
];

function interpret(query, location) {
  const text = query.toLocaleLowerCase("ru-RU");
  const scored = INTENTS.map((item) => ({
    ...item,
    score: item.patterns.reduce((sum, pattern) => sum + (pattern.test(text) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);
  const intent = scored[0].score
    ? scored[0]
    : { intent: "buy", label: "Поиск товара или решения", score: 0 };
  const category = CATEGORIES.find(([, pattern]) => pattern.test(text))?.[0] || "Общая категория";
  const price = query.match(/(?:до|не дороже|максимум)\\s*(\\d[\\d\\s]{2,})\\s*(?:₽|руб(?:лей|ля|лям)?|р\\.)?/i);
  const quantity = query.match(/(?:\\b\\d+\\s*(?:шт\\.?|штук|комплект\\w*|кг|литр\\w*|метр\\w*)\\b)/i);
  const confidence = intent.score >= 2 ? "high" : intent.score === 1 ? "medium" : "low";
  return {
    intent: intent.intent,
    label: intent.label,
    category,
    confidence,
    confidenceLabel: confidence === "high" ? "уверенно" : confidence === "medium" ? "предварительно" : "нужно уточнение",
    constraints: {
      maxPriceRub: price ? Number(price[1].replace(/\\s/g, "")) : null,
      quantity: quantity?.[0] || null,
      location: location || null
    },
    searchAvailable: false,
    nextStage: "source_connection"
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "naytix", environment: "test", stage: "search-intelligence-v2" }, {
        headers: { "Cache-Control": "no-store" }
      });
    }
    if (url.pathname === "/api/interpret" && request.method === "POST") {
      let body;
      try { body = await request.json(); }
      catch { return Response.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
      const query = typeof body.query === "string" ? body.query.trim() : "";
      if (!query || query.length > 500) {
        return Response.json({ ok: false, error: "invalid_query", message: "Запрос должен содержать от 1 до 500 символов." }, { status: 400 });
      }
      const location = typeof body.location === "string" ? body.location.trim().slice(0, 100) : "";
      return Response.json({ ok: true, query, ...interpret(query, location) }, {
        headers: { "Cache-Control": "no-store" }
      });
    }
    if (url.pathname.startsWith("/api/")) {
      return Response.json({ ok: false, error: "not_implemented" }, { status: 501 });
    }
    return env.ASSETS.fetch(request);
  }
};
