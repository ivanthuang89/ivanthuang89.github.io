const byId = (id) => document.getElementById(id);
const structures = [
  [0.15, 0, "15% on channel network spend only"],
  [0.05, 0.05, "5% flat on all paid spend"],
  [0.1, 0.03, "10% on channel network, 3% on other paid"],
  [0.09, 0.09, "9% flat, no marketing retainer"],
];
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money = (n) => dollars.format(n);
const amount = (id) => Math.max(0, byId(id).valueAsNumber || 0);
const cells = document.querySelectorAll(".results-grid dd");
const scenarioButtons = [...document.querySelectorAll(".scenarios button")];

function calculate() {
  const goal = amount("goal");
  const spend = amount("spend");
  const share = Math.min(100, amount("share"));
  const deals = Math.floor(amount("deals"));
  const network = (spend * share) / 100;
  const other = spend - network;
  const [networkRate, otherRate, description] =
    structures[scenarioButtons.findIndex((button) => button.getAttribute("aria-pressed") === "true")];
  const fees = network * networkRate + other * otherRate;
  const gap = Math.round(fees - goal);
  const reach = deals * 3 * 10000;
  const platform = deals * 3 * 2000;

  cells[0].textContent = (gap < 0 ? "−" : "+") + money(Math.abs(gap));
  cells[0].parentElement.classList.toggle("positive", gap >= 0);
  cells[0].previousElementSibling.textContent = "vs. fee goal (" + money(goal) + ")";
  cells[1].textContent = money(fees);
  cells[2].textContent = money(fees + reach + platform);
  cells[3].textContent = share + "/" + Number((100 - share).toFixed(2));
  const prefix = document.createElement("b");
  prefix.textContent = "Structure: ";
  document
    .querySelector(".calculation")
    .replaceChildren(
      prefix,
      description +
        "\nAd network: " +
        money(network) +
        " · Other paid: " +
        money(other) +
        "\nReach (" +
        deals +
        " deals × 3mo): " +
        money(reach) +
        " · Platform: " +
        money(platform),
    );
}

document.querySelectorAll(".inputs input").forEach((input) => {
  input.addEventListener("input", calculate);
  input.addEventListener("change", () => {
    let value = amount(input.id);
    if (input.max) value = Math.min(+input.max, value);
    if (input.id === "deals") value = Math.floor(value);
    input.value = value;
    calculate();
  });
});
function toggleGroup(buttons, onChange) {
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      onChange(button);
    }),
  );
}
toggleGroup(scenarioButtons, calculate);
toggleGroup(document.querySelectorAll(".forecast-toggle button"), (button) => {
  for (const key of ["mix", "gap"]) byId(key).hidden = key !== button.getAttribute("aria-controls");
});
window.addEventListener("pageshow", calculate);
calculate();
