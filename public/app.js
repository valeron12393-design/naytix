const form = document.querySelector("#search-form");
const input = document.querySelector("#query");
const locationInput = document.querySelector("#location");
const status = document.querySelector("#status");
const resultPanel = document.querySelector("#interpretation");

function useExample(value) {
  input.value = value;
  input.focus();
  document.querySelector(".hero").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-example]").forEach((button) => {
  button.addEventListener("click", () => useExample(button.dataset.example));
});

const searchExamples = [
  "Найди запчасти для моей машины по хорошей цене…",
  "Нужен хороший мастер для ремонта дома…",
  "Найди, где купить нужную вещь дешевле…",
  "Ищу редкую вещь, которой нет в обычных магазинах…"
];
let exampleIndex = 0;
let exampleTimer;

function startExampleRotation() {
  if (exampleTimer || input.value.trim() || document.activeElement === input) return;
  exampleTimer = setInterval(() => {
    if (input.value.trim() || document.activeElement === input) {
      clearInterval(exampleTimer);
      exampleTimer = undefined;
      return;
    }
    input.placeholder = searchExamples[exampleIndex];
    exampleIndex = (exampleIndex + 1) % searchExamples.length;
  }, 4200);
}

function stopExampleRotation() {
  if (exampleTimer) clearInterval(exampleTimer);
  exampleTimer = undefined;
}

startExampleRotation();
input.addEventListener("focus", stopExampleRotation);
input.addEventListener("input", () => {
  if (input.value.trim()) stopExampleRotation();
});
input.addEventListener("blur", startExampleRotation);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  status.textContent = "Разбираем запрос…";
  resultPanel.hidden = true;
  const submit = form.querySelector(".search-button");
  submit.disabled = true;

  try {
    const response = await fetch("/api/interpret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, location: locationInput.value.trim() })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.message || "Не удалось разобрать запрос");

    document.querySelector("#result-intent").textContent = result.label;
    document.querySelector("#result-category").textContent = result.category;
    document.querySelector("#result-confidence").textContent = result.confidenceLabel;
    document.querySelector("#result-price").textContent = result.constraints.maxPriceRub
      ? result.constraints.maxPriceRub.toLocaleString("ru-RU") + " ₽"
      : "Не указан";
    document.querySelector("#result-quantity").textContent = result.constraints.quantity || "Не указано";
    document.querySelector("#result-location").textContent = result.constraints.location || "Не указан";
    const question = document.querySelector("#result-question");
    question.hidden = !result.clarifyingQuestion;
    question.textContent = result.clarifyingQuestion ? "Уточните: " + result.clarifyingQuestion : "";
    const details = document.querySelector("#result-details");
    const detailParts = [];
    if (result.constraints.time) detailParts.push("Срок: " + result.constraints.time);
    if (result.constraints.condition) detailParts.push("Состояние: " + result.constraints.condition);
    if (result.attributes?.length) detailParts.push("Характеристики: " + result.attributes.join(", "));
    if (result.mustHave?.length) detailParts.push("Обязательно: " + result.mustHave.join(", "));
    if (result.preferences?.length) detailParts.push("Пожелания: " + result.preferences.join(", "));
    details.hidden = detailParts.length === 0;
    details.textContent = detailParts.join(" · ");
    resultPanel.hidden = false;
    status.textContent = "Запрос разобран. Подключение реальных источников ещё впереди.";
    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch {
    status.textContent = "Не удалось обработать запрос. Попробуйте ещё раз.";
  } finally {
    submit.disabled = false;
  }
});
