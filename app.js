/* global Chart */

const MOCK_TRANSACTIONS = [
  { date: "2026-04-01", value: -89.9, description: "Supermercado Central", category: "Alimentação" },
  { date: "2026-04-01", value: -24.5, description: "Café & Pão", category: "Alimentação" },
  { date: "2026-04-02", value: -52.0, description: "Gasolina Posto Avenida", category: "Transporte" },
  { date: "2026-04-02", value: -18.9, description: "Uber", category: "Transporte" },
  { date: "2026-04-03", value: -129.9, description: "Farmácia Saúde+", category: "Saúde" },
  { date: "2026-04-03", value: -39.9, description: "Streaming Mensal", category: "Assinaturas" },
  { date: "2026-04-04", value: -219.0, description: "Loja Online", category: "Compras" },
  { date: "2026-04-04", value: -34.0, description: "Restaurante", category: "Alimentação" },
  { date: "2026-04-05", value: -15.0, description: "Estacionamento", category: "Transporte" },
  { date: "2026-04-05", value: -79.9, description: "Academia", category: "Saúde" },
  { date: "2026-04-06", value: -49.9, description: "Cinema", category: "Lazer" },
  { date: "2026-04-06", value: -28.5, description: "Delivery", category: "Alimentação" },
  { date: "2026-04-07", value: -199.9, description: "Roupas", category: "Compras" },
  { date: "2026-04-08", value: -12.9, description: "App de Música", category: "Assinaturas" },
  { date: "2026-04-08", value: -59.0, description: "Livraria", category: "Educação" },
  { date: "2026-04-09", value: -149.9, description: "Eletrônicos", category: "Compras" },
  { date: "2026-04-10", value: -22.0, description: "Ônibus / Bilhete", category: "Transporte" },
  { date: "2026-04-10", value: -64.9, description: "Restaurante Japonês", category: "Alimentação" },
  { date: "2026-04-11", value: -39.0, description: "Curso Online", category: "Educação" },
  { date: "2026-04-12", value: -25.9, description: "Parque & Lanche", category: "Lazer" },
];

const state = {
  filterCategory: null,
  filterDate: null,
  search: "",
  sort: { key: "date", dir: "desc" },
};

const els = {
  totalInvoice: document.getElementById("totalInvoice"),
  avgTicket: document.getElementById("avgTicket"),
  txCount: document.getElementById("txCount"),
  invoiceDelta: document.getElementById("invoiceDelta"),
  tableBody: document.getElementById("txTableBody"),
  tableCount: document.getElementById("tableCount"),
  searchInput: document.getElementById("searchInput"),
  chips: document.getElementById("filterChips"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  resetCategoryBtn: document.getElementById("resetCategoryBtn"),
  resetDateBtn: document.getElementById("resetDateBtn"),
  sortDateBtn: document.getElementById("sortDateBtn"),
  sortValueBtn: document.getElementById("sortValueBtn"),
  barCanvas: document.getElementById("barChart"),
  lineCanvas: document.getElementById("lineChart"),
};

const formatBRL = (n) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function toDisplayDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function matchesSearch(tx, q) {
  if (!q) return true;
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return (
    tx.description.toLowerCase().includes(s) ||
    tx.category.toLowerCase().includes(s) ||
    tx.date.includes(s)
  );
}

function getFilteredTransactions() {
  return MOCK_TRANSACTIONS.filter((tx) => {
    if (state.filterCategory && tx.category !== state.filterCategory) return false;
    if (state.filterDate && tx.date !== state.filterDate) return false;
    if (!matchesSearch(tx, state.search)) return false;
    return true;
  });
}

function sortTransactions(list) {
  const dir = state.sort.dir === "asc" ? 1 : -1;
  const key = state.sort.key;
  return [...list].sort((a, b) => {
    if (key === "value") return (a.value - b.value) * dir;
    if (key === "date") return a.date.localeCompare(b.date) * dir;
    return 0;
  });
}

function sumInvoice(list) {
  // fatura normalmente soma gastos (negativos). Mostramos como positivo.
  const total = list.reduce((acc, tx) => acc + tx.value, 0);
  return Math.abs(total);
}

function avgTicket(list) {
  if (!list.length) return 0;
  return sumInvoice(list) / list.length;
}

function groupByCategory(list) {
  const map = new Map();
  list.forEach((tx) => {
    const v = Math.abs(tx.value);
    map.set(tx.category, (map.get(tx.category) ?? 0) + v);
  });
  return map;
}

function groupByDate(list) {
  const map = new Map();
  list.forEach((tx) => {
    const v = Math.abs(tx.value);
    map.set(tx.date, (map.get(tx.date) ?? 0) + v);
  });
  return map;
}

function setChip(type, label, value) {
  const existing = els.chips.querySelector(`[data-chip="${type}"]`);
  if (!value) {
    existing?.remove();
    return;
  }

  if (existing) {
    existing.querySelector(".chip__label").textContent = label;
    return;
  }

  const chip = document.createElement("div");
  chip.className = "chip";
  chip.dataset.chip = type;
  chip.innerHTML = `
    <span class="chip__label"></span>
    <button class="chip__x" type="button" aria-label="Remover filtro">×</button>
  `;
  chip.querySelector(".chip__label").textContent = label;
  chip.querySelector(".chip__x").addEventListener("click", () => {
    if (type === "category") state.filterCategory = null;
    if (type === "date") state.filterDate = null;
    if (type === "search") state.search = "";
    render();
  });
  els.chips.appendChild(chip);
}

function updateChipsAndButtons() {
  setChip(
    "category",
    state.filterCategory ? `Categoria: ${state.filterCategory}` : "",
    state.filterCategory
  );
  setChip(
    "date",
    state.filterDate ? `Data: ${toDisplayDate(state.filterDate)}` : "",
    state.filterDate
  );
  setChip("search", state.search ? `Busca: ${state.search}` : "", state.search);

  const hasAnyFilter = Boolean(state.filterCategory || state.filterDate || state.search);
  els.clearFiltersBtn.disabled = !hasAnyFilter;
  els.resetCategoryBtn.disabled = !state.filterCategory;
  els.resetDateBtn.disabled = !state.filterDate;
}

function renderCards(list) {
  const invoice = sumInvoice(list);
  const avg = avgTicket(list);
  els.totalInvoice.textContent = formatBRL(invoice);
  els.avgTicket.textContent = formatBRL(avg);
  els.txCount.textContent = `${list.length}`;

  // delta simples vs "período anterior" (metade inicial vs metade final do mock)
  const mid = Math.floor(MOCK_TRANSACTIONS.length / 2);
  const prev = sumInvoice(MOCK_TRANSACTIONS.slice(0, mid));
  const curr = sumInvoice(MOCK_TRANSACTIONS.slice(mid));
  const delta = prev ? ((curr - prev) / prev) * 100 : 0;
  const sign = delta >= 0 ? "+" : "";
  els.invoiceDelta.textContent = `${sign}${delta.toFixed(1)}%`;
}

function renderTable(list) {
  const rows = sortTransactions(list);
  els.tableBody.innerHTML = "";

  rows.forEach((tx) => {
    const tr = document.createElement("tr");
    const valClass = tx.value < 0 ? "value--neg" : "value--pos";

    tr.innerHTML = `
      <td>${toDisplayDate(tx.date)}</td>
      <td><span class="value ${valClass}">${formatBRL(tx.value)}</span></td>
      <td>${escapeHtml(tx.description)}</td>
      <td><span class="tag ${state.filterCategory === tx.category ? "tag--active" : ""}">${escapeHtml(
        tx.category
      )}</span></td>
    `;
    els.tableBody.appendChild(tr);
  });

  els.tableCount.textContent = `${rows.length} de ${MOCK_TRANSACTIONS.length} transações`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

let barChart = null;
let lineChart = null;

function makeGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, "rgba(15,107,69,.30)");
  g.addColorStop(1, "rgba(15,107,69,.02)");
  return g;
}

function buildBarChart(baseList) {
  const ctx = els.barCanvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 520, 0);
  g.addColorStop(0, "rgba(15,107,69,1)");
  g.addColorStop(1, "rgba(15,107,69,.35)");

  const byCat = groupByCategory(baseList);
  const labels = [...byCat.keys()];
  const data = labels.map((k) => byCat.get(k));

  if (barChart) barChart.destroy();
  barChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Gasto (R$)",
          data,
          borderRadius: 14,
          borderSkipped: false,
          backgroundColor: labels.map((c) =>
            state.filterCategory === c ? "rgba(15,107,69,1)" : g
          ),
          hoverBackgroundColor: "rgba(15,107,69,1)",
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      responsive: true,
      animation: {
        duration: 1100,
        easing: "easeOutQuart",
        delay(ctx2) {
          return ctx2.dataIndex * 55;
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (t) => `${formatBRL(t.raw)}`
          },
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(15,26,23,.06)" },
          ticks: {
            color: "rgba(15,26,23,.60)",
            callback: (v) =>
              Number(v).toLocaleString("pt-BR", { notation: "compact" }),
          },
          border: { display: false },
        },
        y: {
          grid: { display: false },
          ticks: { color: "rgba(15,26,23,.70)", font: { weight: "700" } },
          border: { display: false },
        },
      },
      onClick: (_evt, activeEls) => {
        if (!activeEls?.length) return;
        const idx = activeEls[0].index;
        const cat = labels[idx];
        state.filterCategory = state.filterCategory === cat ? null : cat;
        render();
      },
    },
  });
}

function buildLineChart(baseList) {
  const ctx = els.lineCanvas.getContext("2d");
  const byDate = groupByDate(baseList);
  const labels = [...byDate.keys()].sort((a, b) => a.localeCompare(b));
  const data = labels.map((d) => byDate.get(d));

  if (lineChart) lineChart.destroy();
  lineChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Total do dia",
          data,
          tension: 0.35,
          borderWidth: 3,
          borderColor: "rgba(15,107,69,1)",
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBorderWidth: 2,
          pointBackgroundColor: labels.map((d) =>
            state.filterDate === d ? "rgba(15,107,69,1)" : "rgba(255,255,255,1)"
          ),
          pointBorderColor: "rgba(15,107,69,1)",
          fill: true,
          backgroundColor: makeGradient(ctx),
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      animation: {
        duration: 1200,
        easing: "easeOutElastic",
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => toDisplayDate(items[0].label),
            label: (t) => `${formatBRL(t.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: "rgba(15,26,23,.60)",
            callback: (_v, i) => {
              const iso = labels[i];
              return iso ? iso.slice(8, 10) : "";
            },
          },
          border: { display: false },
        },
        y: {
          grid: { color: "rgba(15,26,23,.06)" },
          ticks: {
            color: "rgba(15,26,23,.60)",
            callback: (v) =>
              Number(v).toLocaleString("pt-BR", { notation: "compact" }),
          },
          border: { display: false },
        },
      },
      onClick: (_evt, activeEls) => {
        if (!activeEls?.length) return;
        const idx = activeEls[0].index;
        const d = labels[idx];
        state.filterDate = state.filterDate === d ? null : d;
        render();
      },
    },
  });
}

function renderCharts() {
  // Gráficos devem reagir ao filtro oposto:
  // - Barra mostra distribuição por categoria considerando filtro de data/busca.
  // - Linha mostra tendência por dia considerando filtro de categoria/busca.
  const baseForBar = MOCK_TRANSACTIONS.filter((tx) => {
    if (state.filterDate && tx.date !== state.filterDate) return false;
    if (!matchesSearch(tx, state.search)) return false;
    return true;
  });

  const baseForLine = MOCK_TRANSACTIONS.filter((tx) => {
    if (state.filterCategory && tx.category !== state.filterCategory) return false;
    if (!matchesSearch(tx, state.search)) return false;
    return true;
  });

  buildBarChart(baseForBar);
  buildLineChart(baseForLine);
}

function render() {
  const filtered = getFilteredTransactions();
  updateChipsAndButtons();
  renderCards(filtered);
  renderCharts();
  renderTable(filtered);
}

function initInteractions() {
  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });

  els.clearFiltersBtn.addEventListener("click", () => {
    state.filterCategory = null;
    state.filterDate = null;
    state.search = "";
    els.searchInput.value = "";
    render();
  });

  els.resetCategoryBtn.addEventListener("click", () => {
    state.filterCategory = null;
    render();
  });

  els.resetDateBtn.addEventListener("click", () => {
    state.filterDate = null;
    render();
  });

  els.sortDateBtn.addEventListener("click", () => {
    if (state.sort.key === "date") state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    state.sort.key = "date";
    render();
  });

  els.sortValueBtn.addEventListener("click", () => {
    if (state.sort.key === "value") state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    state.sort.key = "value";
    render();
  });

  // atalho "Ctrl+K" foca busca
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      els.searchInput.focus();
    }
  });
}

function initMotion() {
  const targets = document.querySelectorAll("[data-animate]");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  targets.forEach((t) => io.observe(t));
}

function main() {
  initInteractions();
  initMotion();
  render();
}

document.addEventListener("DOMContentLoaded", main);

