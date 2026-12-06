const form = document.querySelector("#search-form");
const input = document.querySelector("#query");
const status = document.querySelector("#status");

document.querySelectorAll("[data-example]").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.example;
    input.focus();
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  status.textContent = "Интерфейс готов, но реальные поисковые источники ещё подключаются.";
  // Search orchestration will be connected here after source integrations are implemented.
});
