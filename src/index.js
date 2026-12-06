const RULES = [
  { intent: "rent", label: "Аренда", words: ["аренд", "напрокат", "взять на время", "прокат", "на выходные"] },
  { intent: "service", label: "Услуга", words: ["мастер", "ремонт", "установ", "почин", "услуг", "специалист", "сделать", "вызвать"] },
  { intent: "alternative", label: "Аналоги и замена", words: ["аналог", "замен", "похож", "альтернатив"] },
  { intent: "buy", label: "Покупка", words: ["купить", "продаж", "цена", "заказать", "найти", "нужен", "нужна", "ищу"] }
];

function classify(text) {
  const normalized = text.toLocaleLowerCase("ru-RU");
  const matches = RULES
    .map((rule) => ({ ...rule, score: rule.words.reduce((score, word) => score + (normalized.includes(word) ? 1 : 0), 0) }))
    .filter((rule) => rule.score > 0)
    .sort((a, b) => b.score - a.score);
  const selected = matches[0] || { intent: "unknown", label: "Уточнение запроса" };
  return {
    intent: selected.intent,
    label: selected.label,
    confidence: matches.length ? (matches.length > 1 ? "medium" : "low") : "low",
    alternatives: matches.slice(1, 3).map(({ intent, label }) => ({ intent, label }))
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        service: "naytix",
        environment: "test",
        stage: "interface-and-intent-v1"
      }, { headers: { "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/api/interpret" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
      }
      const query = typeof body.query === "string" ? body.query.trim() : "";
      if (!query || query.length > 500) {
        return Response.json({ ok: false, error: "invalid_query", message: "Запрос должен содержать от 1 до 500 символов." }, { status: 400 });
      }
      return Response.json({
        ok: true,
        query,
        location: typeof body.location === "string" ? body.location.trim().slice(0, 100) : "",
        ...classify(query),
        searchAvailable: false
      }, { headers: { "Cache-Control": "no-store" } });
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json({ ok: false, error: "not_implemented" }, { status: 501 });
    }

    return env.ASSETS.fetch(request);
  }
};
