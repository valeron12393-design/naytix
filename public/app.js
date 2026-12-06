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

  // Deliberately do not simulate search results: source integrations are not live yet.
  status.textContent = "Запрос принят в тестовом интерфейсе. Реальный поиск по площадкам ещё не подключён.";
  status.classList.add("status-attention");
  const payload = { query, location: locationInput.value.trim() };
  console.info("NAYTIX test query:", payload);
});
