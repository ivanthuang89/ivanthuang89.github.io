const byId = (id) => document.getElementById(id);
const structures = [
  [0.15, 0, "15% on ad network spend only"],
  [0.05, 0.05, "5% flat on all paid spend"],
  [0.1, 0.03, "10% on ad network spend, 3% on other media"],
  [0.09, 0.09, "9% on all paid spend"],
];
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const money = (n) => dollars.format(n);
const amount = (id) => Math.max(0, byId(id).valueAsNumber || 0);
const cells = document.querySelectorAll(".results-grid dd");
const scenarioButtons = [...document.querySelectorAll(".scenarios button")];

function calculate() {
  const goal = amount("goal");
  const spend = amount("spend");
  const share = Math.min(100, Number(amount("share").toFixed(2)));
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
  const breakdown = document.querySelector(".calculation");
  const costs = [
    ["Ad network", network],
    ["Other media", other],
    ["Reach fees · 3 months", reach],
    ["Platform fees · 3 months", platform],
  ];
  const lines = costs.map(([label, value]) => {
    const line = document.createElement("div");
    const price = document.createElement("b");
    price.textContent = money(value);
    line.append(label, price);
    return line;
  });
  breakdown.replaceChildren(description, ...lines);
}

const inputs = [...document.querySelectorAll(".inputs input")];
byId("reset").addEventListener("click", () => {
  inputs.forEach((input) => {
    input.value = input.defaultValue;
  });
  scenarioButtons[0].click();
});
inputs.forEach((input, index) => {
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (index + 1 < inputs.length) inputs[index + 1].focus();
    else input.blur();
  });
  input.addEventListener("input", calculate);
  input.addEventListener("change", () => {
    let value = amount(input.id);
    if (input.max) value = Math.min(+input.max, value);
    if (input.id === "deals") value = Math.floor(value);
    input.value = Number(value.toFixed(2));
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
