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
    resultPanel.hidden = false;
    status.textContent = "Запрос разобран. Подключение реальных источников ещё впереди.";
    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch {
    status.textContent = "Не удалось обработать запрос. Попробуйте ещё раз.";
  } finally {
    submit.disabled = false;
  }
});
