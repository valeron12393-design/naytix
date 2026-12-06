const form = document.querySelector("#search-form");
const input = document.querySelector("#query");
const locationInput = document.querySelector("#location");
const status = document.querySelector("#status");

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
  status.classList.remove("status-attention");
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

    status.textContent = `Тип запроса: ${result.label}. ${result.searchAvailable ? "Ищем варианты…" : "Подключение торговых площадок и реальной выдачи ещё впереди."}`;
    status.classList.add("status-attention");
  } catch (error) {
    status.textContent = "Не удалось обработать запрос. Попробуйте ещё раз.";
    status.classList.add("status-attention");
  } finally {
    submit.disabled = false;
  }
});
