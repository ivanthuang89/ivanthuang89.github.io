const menu=document.querySelector('#menu'),links=document.querySelector('#links')
function toggle(open){menu.setAttribute('aria-expanded',String(open));links.classList.toggle('show',open)}
menu.onclick=()=>{toggle(!links.classList.contains('show'));if(links.classList.contains('show'))links.querySelector('a').focus()}
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('show')){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))toggle(false)})
const main=document.querySelector('main'),overview=document.querySelector('#overview'),details=[...document.querySelectorAll('.detail')]
const aliases={about:'experience',publisher:'morpheus',modeling:'transformation',strategy:'transformation',growth:'pricing',ai:'ai-workflows',aiworkflows:'ai-workflows',resume:'experience'}
const title=document.title
function route(){
 const hash=location.hash.slice(1)
 const target=document.getElementById(aliases[hash]||hash)
 const section=target===main?details.find(d=>!d.hidden):target?.closest('.detail')
 overview.hidden=!!section
 for(const d of details)d.hidden=d!==section
 document.title=section?section.querySelector('h1').textContent+' | Ivan Huang':title
 for(const a of links.querySelectorAll('a')){
 if(a.hash==='#'+(section?.id||hash))a.setAttribute('aria-current','page')
 else a.removeAttribute('aria-current')
 }
 toggle(false)
 const dest=target===section||!target||hash==='home'?main:target
 if(dest===main)window.scrollTo(0,0)
 else dest.scrollIntoView({block:'start'})
 dest.setAttribute('tabindex','-1')
 dest.focus({preventScroll:true})
}
history.scrollRestoration='manual'
window.addEventListener('hashchange',route)
window.addEventListener('pageshow',route)
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.hash&&a.hash===location.hash)route()})
route()
const fields=[...document.querySelectorAll('.capacity input')]
function capacity(){
 const [a,b,c]=fields.map(f=>Math.floor(Math.min(999,Math.max(0,f.valueAsNumber||0))))
 const used=a*12+b*30,available=c*128,rem=available-used
 document.querySelector('#hours').textContent=rem===0?'At capacity':Math.abs(rem)+' hours '+(rem>0?'available':'over capacity')
 document.querySelector('#math').textContent=used+' hours needed / '+available+' hours available'
 const bar=document.querySelector('#fill')
 bar.style.width=(available?Math.min(100,used/available*100):used?100:0)+'%'
 bar.style.background=rem<0?'#ff713a':'#bbacec'
}
fields.forEach(f=>{f.oninput=capacity;f.onchange=()=>{f.value=Math.floor(Math.max(0,Math.min(999,f.valueAsNumber||0)));capacity()}})
document.querySelector('#restore').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);capacity()}
capacity()

;(()=>{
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

})();

;(()=>{
// The accessible table is the chart's single data source.
const chart = document.getElementById("plot");
const graphic = chart.querySelector("svg");
const tip = document.getElementById("tooltip");
const rows = [...document.querySelectorAll("#visits tbody tr")].map((row) =>
  [...row.cells].map((cell) => cell.textContent),
);
const names = [...document.querySelectorAll("#visits th")].slice(1).map((c) => c.textContent);
const colors = ["#46dfb4", "#5299f7", "#9fa3a9"];
const touchLayout = matchMedia("(max-width: 767px), (pointer: coarse)");
const months = document.getElementById("month-buttons");
let selected = touchLayout.matches ? 3 : -1;
const buttons = rows.map(([month], index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", month);
  button.textContent = month.replace(" 2026", "");
  button.addEventListener("click", () => select(index));
  months.append(button);
  return button;
});
touchLayout.addEventListener("change", () => {
  selected = touchLayout.matches ? 3 : -1;
  draw();
});
let left, step;
function draw() {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const compact = width < 550;
  left = compact ? 42 : 48;
  const right = width - (compact ? 10 : 24);
  step = (right - left) / (rows.length - 1);
  const x = (index) => left + step * index;
  const y = (val) =>
    height - (touchLayout.matches ? 12 : 36) - ((height - (touchLayout.matches ? 48 : 72)) * val) / 7000;
  const svg = [];
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
  for (const value of [0, 1000, 2000, 3500, 5000, 7000]) {
    const label = value ? value / 1000 + "K" : "0";
    svg.push(`<path d="M${left} ${y(value)}H${right}" stroke="#ffffff22"/>
      <text x="${left - 9}" y="${y(value) + 4}" text-anchor="end">${label}</text>`);
  }
  if (!touchLayout.matches)
    rows.forEach(([date], i) => {
      const label = compact ? date.replace(" 2026", "") : date;
      svg.push(
        `<text x="${x(i)}" y="${height - 10}" text-anchor="${i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle"}">${label}</text>`,
      );
    });
  svg.push(`<path d="M${x(2)} 30V${y(0)}" stroke="#46dfb4aa" stroke-dasharray="5 4"/>
    <text class="milestone" x="${x(2)}" y="22" text-anchor="middle">CIP launch</text>`);
  if (selected >= 0)
    svg.push(`<path d="M${x(selected)} 36V${y(0)}" stroke="#ffffff55" stroke-dasharray="4 4"/>`);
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
    svg.push(
      `<path d="${path}" fill="none" stroke="${color}" stroke-width="${series === 0 ? 2.8 : 2}"/>${dots}`,
    );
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
  if (touchLayout.matches) {
    tip.style.left = "";
    return;
  }
  const w = tip.offsetWidth;
  const position = x(selected) + (x(selected) + w + 16 > width ? -w - 16 : 16);
  tip.style.left = Math.max(0, Math.min(width - w, position)) + "px";
}
function select(index) {
  if (index === -1 && touchLayout.matches) return;
  if (index !== selected) {
    selected = index;
    draw();
  }
}
function inspect(event) {
  const offset = event.clientX - chart.getBoundingClientRect().left;
  select(Math.max(0, Math.min(rows.length - 1, Math.round((offset - left) / step))));
}
// A vertical swipe scrolls the page without changing the selected month.
chart.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse" && !touchLayout.matches) inspect(e);
});
chart.addEventListener("click", inspect);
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
window.addEventListener("hashchange",draw);window.addEventListener("pageshow",draw)
new ResizeObserver(draw).observe(chart);
draw();

})();

document.querySelectorAll('.mx').forEach(preview=>{
 const tabs=[...preview.querySelectorAll('button')]
 const views=preview.querySelectorAll('.mxview')
 tabs.forEach((button,index)=>button.addEventListener('click',()=>{
  tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-pressed',String(i===index))
   views[i].hidden=i!==index
  })
 }))
})

const mast = document.querySelector('.mast')
const workStart = document.getElementById('work')
const experienceStart = document.getElementById('experience')
function updateNavigation(){
  mast.classList.toggle('scrolled',scrollY>2)
  const edge = mast.offsetHeight + 42
  const current = overview.hidden ? details.find(section=>!section.hidden)?.id :
    experienceStart.getBoundingClientRect().top <= edge ? 'about' :
    workStart.getBoundingClientRect().top <= edge ? 'work' : ''
  for(const link of links.querySelectorAll('a')){
    if(link.hash === '#'+current) link.setAttribute('aria-current',overview.hidden?'location':'page')
    else link.removeAttribute('aria-current')
  }
}
for(const event of ['scroll','resize','hashchange','pageshow']) window.addEventListener(event,updateNavigation,{passive:true})
updateNavigation()
