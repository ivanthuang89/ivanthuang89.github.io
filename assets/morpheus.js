// The accessible table is the chart's single data source.
const chart = document.getElementById("plot");
const graphic = chart.querySelector("svg");
const tip = document.getElementById("tooltip");
const rows = [...document.querySelectorAll("#visits tbody tr")].map((row) =>
  [...row.cells].map((cell) => cell.textContent),
);
const names = [...document.querySelectorAll("#visits th")].slice(1).map((c) => c.textContent);
const colors = ["#46dfb4", "#5299f7", "#9fa3a9"];
let selected = -1;
let left, step;
function draw() {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const compact = width < 550;
  left = compact ? 34 : 44;
  const right = width - (compact ? 10 : 24);
  step = (right - left) / (rows.length - 1);
  const x = (index) => left + step * index;
  const y = (val) => height - 36 - ((height - 72) * val) / 7000;
  const svg = [];
  for (const value of [0, 1000, 2000, 3500, 5000, 7000]) {
    const label = value ? value / 1000 + "K" : "0";
    svg.push(`<path d="M${left} ${y(value)}H${right}" stroke="#ffffff22"/>
      <text x="${left - 9}" y="${y(value) + 4}" text-anchor="end">${label}</text>`);
  }
  rows.forEach(([date], i) => {
    const label = compact ? date.replace(" 2026", "") : date;
    svg.push(
      `<text x="${x(i)}" y="${height - 10}" text-anchor="${i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle"}">${label}</text>`,
    );
  });
  svg.push(`<path d="M${x(2)} 30V${y(0)}" stroke="#46dfb4aa" stroke-dasharray="5 4"/>
    <text class="milestone" x="${x(2)}" y="22" text-anchor="middle">CIP productized</text>`);
  if (selected >= 0) svg.push(`<path d="M${x(selected)} 36V${y(0)}" stroke="#ffffff55" stroke-dasharray="4 4"/>`);
  colors.forEach((color, series) => {
    let path = "M" + x(0) + " " + y(rows[0][series + 1]);
    let dots = "";
    rows.forEach((row, i) => {
      let cy = y(row[series + 1]);
      if (i) {
        const center = x(i) - step / 2;
        path += ` C${center} ${y(rows[i - 1][series + 1])},${center} ${cy},${x(i)} ${cy}`;
      }
      dots += `<circle cx="${x(i)}" cy="${cy}" r="${5 - series + (i === selected ? 1 : 0)}" fill="${color}" stroke="#101317" stroke-width="${i === selected ? 2 : 0}"/>`;
    });
    svg.push(`<path d="${path}" fill="none" stroke="${color}" stroke-width="${series === 0 ? 2.8 : 2}"/>${dots}`);
  });
  graphic.innerHTML = svg.join("");
  tip.hidden = selected < 0;
  if (tip.hidden) return;
  const row = rows[selected];
  tip.innerHTML =
    '<p class="eyebrow blue">' +
    row[0] +
    "</p>" +
    names
      .map((name, i) => "<div>" + name + "<b>" + Number(row[i + 1]).toLocaleString("en-US") + "</b></div>")
      .join("");
  const w = tip.offsetWidth;
  const position = x(selected) + (x(selected) + w + 16 > width ? -w - 16 : 16);
  tip.style.left = Math.max(0, Math.min(width - w, position)) + "px";
}
function select(index) {
  if (index !== selected) {
    selected = index;
    draw();
  }
}
function inspect(event) {
  const offset = event.clientX - chart.getBoundingClientRect().left;
  select(Math.max(0, Math.min(rows.length - 1, Math.round((offset - left) / step))));
}
chart.addEventListener("pointermove", inspect);
chart.addEventListener("pointerdown", inspect);
chart.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") select(-1);
});
chart.addEventListener("blur", () => select(-1));
document.addEventListener("pointerdown", (event) => {
  if (!event.composedPath().includes(chart)) select(-1);
});
chart.addEventListener("keydown", (event) => {
  const keys = {
    ArrowLeft: Math.max(0, selected - 1),
    ArrowRight: Math.min(rows.length - 1, selected + 1),
    Home: 0,
    End: rows.length - 1,
    Escape: -1,
  };
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault();
    select(keys[event.key]);
  }
});
new ResizeObserver(draw).observe(chart);
draw();
