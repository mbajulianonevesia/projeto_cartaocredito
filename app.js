/* global Chart, ChartDataLabels */

const LOGIN_PASSWORD = "12345";
const AUTH_KEY = "donezo_auth_v1";
const TX_KEY = "donezo_transactions_v2";
const PREFS_KEY = "donezo_prefs_v1";

/** Taxa fixa apenas para exibição: quantos BRL equivalem a 1 USD */
const BRL_PER_USD = 5.5;

/** Dados iniciais = fatura_categorizada.csv (modelo padrão de importação) */
const DEFAULT_TRANSACTIONS = JSON.parse(`[{"date":"2025-10-01","value":-408.18,"description":"NIKE STORE","category":"Vestuário"},{"date":"2025-10-01","value":-160.78,"description":"SEPHORA","category":"Beleza"},{"date":"2025-10-01","value":-176.2,"description":"HAVAIANAS","category":"Vestuário"},{"date":"2025-10-02","value":-649.07,"description":"BOOKING.COM","category":"Viagens"},{"date":"2025-10-02","value":-197.87,"description":"SUSHI KAI","category":"Alimentação"},{"date":"2025-10-03","value":-357.42,"description":"OUTBACK","category":"Alimentação"},{"date":"2025-10-03","value":-477.77,"description":"CARREFOUR","category":"Supermercado"},{"date":"2025-10-03","value":-94.91,"description":"RAPPI *PEDIDO","category":"Alimentação"},{"date":"2025-10-03","value":-237.12,"description":"OUTBACK STEAKHOUSE","category":"Alimentação"},{"date":"2025-10-04","value":-667.91,"description":"LEROY MERLIN","category":"Casa e Reforma"},{"date":"2025-10-04","value":-261.46,"description":"SERRALHERIA PROGRESSO","category":"Casa e Reforma"},{"date":"2025-10-04","value":-170.27,"description":"PICPAY *TRANSFERENCIA","category":"Transferências"},{"date":"2025-10-04","value":-1112.96,"description":"TOK STOK","category":"Móveis e Decoração"},{"date":"2025-10-04","value":-35.78,"description":"CLUB BENFEITORIA","category":"Assinaturas"},{"date":"2025-10-05","value":-64.04,"description":"APPLE.COM/BILL","category":"Assinaturas"},{"date":"2025-10-05","value":-368.88,"description":"OUTBACK","category":"Alimentação"},{"date":"2025-10-05","value":-298.14,"description":"C&A MODAS","category":"Vestuário"},{"date":"2025-10-05","value":-105.19,"description":"PICPAY *TRANSFERENCIA","category":"Transferências"},{"date":"2025-10-05","value":-448.14,"description":"OBRAMAX","category":"Casa e Reforma"},{"date":"2025-10-05","value":-36.88,"description":"CLUB BENFEITORIA","category":"Assinaturas"},{"date":"2025-10-05","value":-219.22,"description":"NATURA","category":"Beleza"},{"date":"2025-10-06","value":-47.65,"description":"GIRAFFAS","category":"Alimentação"},{"date":"2025-10-07","value":-523.47,"description":"ZARA BRASIL","category":"Vestuário"},{"date":"2025-10-07","value":-701.55,"description":"OTICA CAROL","category":"Saúde"},{"date":"2025-10-07","value":-33.9,"description":"DISNEY PLUS","category":"Assinaturas"},{"date":"2025-10-07","value":-190.42,"description":"SERRALHERIA PROGRESSO","category":"Casa e Reforma"},{"date":"2025-10-08","value":-2370.15,"description":"DECOLAR.COM","category":"Viagens"},{"date":"2025-10-08","value":-111.38,"description":"DROGARIA SAO PAULO","category":"Farmácia"},{"date":"2025-10-08","value":-1587.85,"description":"AIRBNB * RESERVA","category":"Viagens"},{"date":"2025-10-08","value":-150.02,"description":"SHOPEE *COMPRA","category":"Compras Online"},{"date":"2025-10-08","value":-267.53,"description":"BOTICARIO","category":"Beleza"},{"date":"2025-10-08","value":-343.14,"description":"ASSAI ATACADISTA","category":"Supermercado"},{"date":"2025-10-08","value":-31.74,"description":"IFOOD *RESTAURANTE","category":"Alimentação"},{"date":"2025-10-08","value":-410.7,"description":"ENEL PAGAMENTO","category":"Contas e Utilidades"},{"date":"2025-10-09","value":-43.66,"description":"99 POP *VIAGEM","category":"Transporte"},{"date":"2025-10-10","value":-320.7,"description":"PICPAY *TRANSFERENCIA","category":"Transferências"},{"date":"2025-10-10","value":-91.38,"description":"ACOUGUE BOI BRANCO","category":"Supermercado"},{"date":"2025-10-11","value":-17.32,"description":"APPLE.COM/BILL","category":"Assinaturas"},{"date":"2025-10-12","value":-46.09,"description":"SUBWAY","category":"Alimentação"},{"date":"2025-10-13","value":-543.72,"description":"NIKE STORE","category":"Vestuário"},{"date":"2025-10-13","value":-189.93,"description":"PETZ","category":"Pet"},{"date":"2025-10-13","value":-19.9,"description":"KINDLE UNLIMITED","category":"Assinaturas"},{"date":"2025-10-14","value":-99.24,"description":"POSTO IPIRANGA","category":"Combustível"},{"date":"2025-10-14","value":-93.11,"description":"LIVRARIA CULTURA","category":"Livros"},{"date":"2025-10-14","value":-80.03,"description":"DOMINOS PIZZA","category":"Alimentação"},{"date":"2025-10-14","value":-24.69,"description":"STARBUCKS","category":"Alimentação"},{"date":"2025-10-15","value":-81.41,"description":"SARAIVA MEGASTORE","category":"Livros"},{"date":"2025-10-15","value":-93.91,"description":"MADERO","category":"Alimentação"},{"date":"2025-10-16","value":-140.35,"description":"HORTIFRUTI NATURAL","category":"Supermercado"},{"date":"2025-10-17","value":-118.05,"description":"VIVO *MENSALIDADE","category":"Contas e Utilidades"},{"date":"2025-10-18","value":-145.85,"description":"HAVAIANAS","category":"Vestuário"},{"date":"2025-10-18","value":-46.78,"description":"UBER *TRIP","category":"Transporte"},{"date":"2025-10-18","value":-170.63,"description":"MADERO","category":"Alimentação"},{"date":"2025-10-18","value":-65.2,"description":"DROGASIL","category":"Farmácia"},{"date":"2025-10-19","value":-475.62,"description":"BOOKING.COM","category":"Viagens"},{"date":"2025-10-19","value":-69.52,"description":"SALON LINE","category":"Beleza"},{"date":"2025-10-20","value":-153.96,"description":"HAVAIANAS","category":"Vestuário"},{"date":"2025-10-20","value":-1109.62,"description":"AIRBNB * RESERVA","category":"Viagens"},{"date":"2025-10-21","value":-24.9,"description":"GOOGLE *YOUTUBE","category":"Assinaturas"},{"date":"2025-10-21","value":-443.03,"description":"OTICA CAROL","category":"Saúde"},{"date":"2025-10-21","value":-109.06,"description":"DROGASIL","category":"Farmácia"},{"date":"2025-10-21","value":-40,"description":"TIM *RECARGA","category":"Contas e Utilidades"},{"date":"2025-10-21","value":-20.62,"description":"PEDAGIO CCR","category":"Transporte"},{"date":"2025-10-21","value":-295.35,"description":"OBRAMAX","category":"Casa e Reforma"},{"date":"2025-10-21","value":-115.43,"description":"EXTRA SUPERMERCADO","category":"Supermercado"},{"date":"2025-10-21","value":-33.9,"description":"DISNEY PLUS","category":"Assinaturas"},{"date":"2025-10-22","value":-59.43,"description":"GIRAFFAS","category":"Alimentação"},{"date":"2025-10-22","value":-45.57,"description":"RAPPI *PEDIDO","category":"Alimentação"},{"date":"2025-10-23","value":-150.24,"description":"ASSAI ATACADISTA","category":"Supermercado"},{"date":"2025-10-23","value":-19.07,"description":"CABIFY","category":"Transporte"},{"date":"2025-10-23","value":-55.66,"description":"BURGER KING","category":"Alimentação"},{"date":"2025-10-24","value":-67.54,"description":"TIM *RECARGA","category":"Contas e Utilidades"},{"date":"2025-10-24","value":-380.15,"description":"CARREFOUR","category":"Supermercado"},{"date":"2025-10-25","value":-115.47,"description":"EXTRA SUPERMERCADO","category":"Supermercado"},{"date":"2025-10-25","value":-34.39,"description":"CABIFY","category":"Transporte"},{"date":"2025-10-25","value":-91.15,"description":"PANVEL FARMACIAS","category":"Farmácia"},{"date":"2025-10-25","value":-264.97,"description":"SERRALHERIA PROGRESSO","category":"Casa e Reforma"},{"date":"2025-10-26","value":-29.79,"description":"APPLE.COM/BILL","category":"Assinaturas"},{"date":"2025-10-27","value":-303.8,"description":"TOK STOK","category":"Móveis e Decoração"},{"date":"2025-10-27","value":-590.58,"description":"GOL LINHAS AEREAS","category":"Viagens"},{"date":"2025-10-28","value":-97.09,"description":"IFOOD *RESTAURANTE","category":"Alimentação"},{"date":"2025-10-28","value":-772.41,"description":"TOK STOK","category":"Móveis e Decoração"},{"date":"2025-10-28","value":-791.06,"description":"ZARA BRASIL","category":"Vestuário"},{"date":"2025-10-28","value":-527.93,"description":"PONTOFRIO.COM","category":"Compras Online"},{"date":"2025-10-29","value":-186.94,"description":"OTICA CAROL","category":"Saúde"},{"date":"2025-10-29","value":-356.49,"description":"POSTO IPIRANGA","category":"Combustível"},{"date":"2025-10-30","value":-55.49,"description":"PETZ","category":"Pet"}]`);


let transactions = [];

const prefs = {
  theme: "light",
  currency: "BRL",
};

const state = {
  filterCategory: null,
  filterDate: null,
  search: "",
  sort: { key: "date", dir: "desc" },
  view: "dashboard",
  calMonth: new Date(2025, 9, 1),
  calSelected: null,
};

const els = {};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p.theme === "light" || p.theme === "dark") prefs.theme = p.theme;
    if (p.currency === "BRL" || p.currency === "USD") prefs.currency = p.currency;
  } catch {
    /* ignore */
  }
}

function savePrefs() {
  localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: prefs.theme, currency: prefs.currency }));
}

function applyTheme() {
  document.documentElement.dataset.theme = prefs.theme === "dark" ? "dark" : "light";
  if (els.themeLight) els.themeLight.checked = prefs.theme === "light";
  if (els.themeDark) els.themeDark.checked = prefs.theme === "dark";
  if (els.curBrl) els.curBrl.checked = prefs.currency === "BRL";
  if (els.curUsd) els.curUsd.checked = prefs.currency === "USD";
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(TX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        transactions = parsed.map(normalizeTx).filter(Boolean);
        return;
      }
    }
  } catch {
    /* ignore */
  }
  transactions = DEFAULT_TRANSACTIONS.map((t) => ({ ...t }));
  saveTransactions();
}

function saveTransactions() {
  localStorage.setItem(TX_KEY, JSON.stringify(transactions));
}

function brDateToIso(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s ?? "").trim());
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function normalizeTx(t) {
  if (!t || typeof t !== "object") return null;
  let date = String(t.date ?? "").trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const iso = brDateToIso(t.date);
    if (iso) date = iso;
  }
  let value = Number(t.value);
  const description = String(t.description ?? "").trim();
  const category = String(t.category ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (!Number.isFinite(value) || !description || !category) return null;
  if (value > 0) value = -Math.abs(value);
  return { date, value, description, category };
}

/** Valores internos sempre em BRL */
function formatMoneyBRL(amount) {
  return amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatMoneyDisplay(amountBRL) {
  if (prefs.currency === "USD") {
    const usd = amountBRL / BRL_PER_USD;
    return usd.toLocaleString("en-US", { style: "currency", currency: "USD" });
  }
  return formatMoneyBRL(amountBRL);
}

function formatTxValue(valueBRL) {
  return formatMoneyDisplay(valueBRL);
}

function labelColor() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--chart-label").trim();
  return v || "#0f1a17";
}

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
  return transactions.filter((tx) => {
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
  els.totalInvoice.textContent = formatMoneyDisplay(invoice);
  els.avgTicket.textContent = formatMoneyDisplay(avg);
  els.txCount.textContent = `${list.length}`;

  const mid = Math.floor(transactions.length / 2);
  const prev = sumInvoice(transactions.slice(0, mid));
  const curr = sumInvoice(transactions.slice(mid));
  const delta = prev ? ((curr - prev) / prev) * 100 : 0;
  const sign = delta >= 0 ? "+" : "";
  els.invoiceDelta.textContent = `${sign}${delta.toFixed(1)}%`;
}

function renderTableInto(tbodyEl, countEl, list) {
  const rows = sortTransactions(list);
  tbodyEl.innerHTML = "";

  rows.forEach((tx) => {
    const tr = document.createElement("tr");
    const valClass = tx.value < 0 ? "value--neg" : "value--pos";

    tr.innerHTML = `
      <td>${toDisplayDate(tx.date)}</td>
      <td><span class="value ${valClass}">${formatTxValue(tx.value)}</span></td>
      <td>${escapeHtml(tx.description)}</td>
      <td><span class="tag ${state.filterCategory === tx.category ? "tag--active" : ""}">${escapeHtml(
        tx.category
      )}</span></td>
    `;
    tbodyEl.appendChild(tr);
  });

  if (countEl) countEl.textContent = `${rows.length} de ${transactions.length} transações`;
}

function renderTable(list) {
  renderTableInto(els.tableBody, els.tableCount, list);
  if (els.tableBodyLanc) renderTableInto(els.tableBodyLanc, els.tableCountLanc, list);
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
let barChartAna = null;
let lineChartAna = null;

function makeGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, "rgba(15,107,69,.30)");
  g.addColorStop(1, "rgba(15,107,69,.02)");
  return g;
}

function buildBarChart(canvas, baseList, interactive) {
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 520, 0);
  g.addColorStop(0, "rgba(15,107,69,1)");
  g.addColorStop(1, "rgba(15,107,69,.35)");

  const byCat = groupByCategory(baseList);
  const labels = [...byCat.keys()];
  const data = labels.map((k) => byCat.get(k));

  const cfg = {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Gasto",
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
        datalabels: {
          display: true,
          color: () => labelColor(),
          anchor: "end",
          align: "end",
          offset: 6,
          clip: true,
          font: { weight: "800", size: 11 },
          formatter: (v) => formatMoneyDisplay(Number(v)),
        },
        tooltip: {
          callbacks: {
            label: (t) => `${formatMoneyDisplay(Number(t.raw))}`,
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
      onClick: interactive
        ? (_evt, activeEls) => {
            if (!activeEls?.length) return;
            const idx = activeEls[0].index;
            const cat = labels[idx];
            state.filterCategory = state.filterCategory === cat ? null : cat;
            render();
          }
        : undefined,
    },
  };

  const chart = new Chart(ctx, cfg);
  return chart;
}

function buildLineChart(canvas, baseList, interactive) {
  const ctx = canvas.getContext("2d");
  const byDate = groupByDate(baseList);
  const labels = [...byDate.keys()].sort((a, b) => a.localeCompare(b));
  const data = labels.map((d) => byDate.get(d));

  const chart = new Chart(ctx, {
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
        datalabels: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => toDisplayDate(items[0].label),
            label: (t) => `${formatMoneyDisplay(Number(t.raw))}`,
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
      onClick: interactive
        ? (_evt, activeEls) => {
            if (!activeEls?.length) return;
            const idx = activeEls[0].index;
            const d = labels[idx];
            state.filterDate = state.filterDate === d ? null : d;
            render();
          }
        : undefined,
    },
  });
  return chart;
}

function renderCharts() {
  const baseForBar = transactions.filter((tx) => {
    if (state.filterDate && tx.date !== state.filterDate) return false;
    if (!matchesSearch(tx, state.search)) return false;
    return true;
  });

  const baseForLine = transactions.filter((tx) => {
    if (state.filterCategory && tx.category !== state.filterCategory) return false;
    if (!matchesSearch(tx, state.search)) return false;
    return true;
  });

  if (barChart) barChart.destroy();
  if (lineChart) lineChart.destroy();
  barChart = buildBarChart(els.barCanvas, baseForBar, true);
  lineChart = buildLineChart(els.lineCanvas, baseForLine, true);
}

function renderAnalises() {
  const all = transactions;
  const byCat = groupByCategory(all);
  let top = "—";
  let max = -1;
  byCat.forEach((sum, cat) => {
    if (sum > max) {
      max = sum;
      top = cat;
    }
  });
  if (max >= 0) els.anaTopCat.textContent = top;

  const dates = new Set(all.map((t) => t.date));
  const days = dates.size || 1;
  els.anaDaysCount.textContent = `${dates.size}`;
  els.anaAvgDaily.textContent = formatMoneyDisplay(sumInvoice(all) / days);

  if (barChartAna) barChartAna.destroy();
  if (lineChartAna) lineChartAna.destroy();
  barChartAna = buildBarChart(els.barCanvasAna, all, false);
  lineChartAna = buildLineChart(els.lineCanvasAna, all, false);
}

function renderCalendar() {
  const y = state.calMonth.getFullYear();
  const m = state.calMonth.getMonth();
  const label = state.calMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  els.calMonthLabel.textContent = label.charAt(0).toUpperCase() + label.slice(1);

  const firstDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  const totalsByDay = new Map();
  transactions.forEach((tx) => {
    const d = new Date(`${tx.date}T12:00:00`);
    if (d.getFullYear() === y && d.getMonth() === m) {
      const day = d.getDate();
      totalsByDay.set(day, (totalsByDay.get(day) ?? 0) + Math.abs(tx.value));
    }
  });

  const dow = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  els.calGrid.innerHTML = "";
  dow.forEach((d) => {
    const el = document.createElement("div");
    el.className = "cal-dow";
    el.textContent = d;
    els.calGrid.appendChild(el);
  });

  for (let i = 0; i < firstDow; i += 1) {
    const pad = document.createElement("div");
    pad.className = "cal-cell cal-cell--muted";
    els.calGrid.appendChild(pad);
  }

  const selectedIso =
    state.calSelected && state.calSelected.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`)
      ? state.calSelected
      : null;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const total = totalsByDay.get(day) ?? 0;
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-cell";
    if (selectedIso === iso) cell.classList.add("cal-cell--selected");
    cell.innerHTML = `
      <div class="cal-daynum">${day}</div>
      <div class="cal-daytotal">${total > 0 ? formatMoneyDisplay(total) : "—"}</div>
    `;
    cell.addEventListener("click", () => {
      state.calSelected = iso;
      renderCalendar();
      renderCalDayTable(iso);
    });
    els.calGrid.appendChild(cell);
  }

  if (state.calSelected && state.calSelected.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`)) {
    renderCalDayTable(state.calSelected);
  } else {
    els.calDayTitle.textContent = "Dia selecionado";
    els.calDaySub.textContent = "Clique em um dia no calendário.";
    els.calDayTable.innerHTML = "";
  }
}

function renderCalDayTable(iso) {
  els.calDayTitle.textContent = toDisplayDate(iso);
  const dayTx = transactions.filter((t) => t.date === iso).sort((a, b) => a.description.localeCompare(b.description));
  const sum = sumInvoice(dayTx);
  els.calDaySub.textContent = `${dayTx.length} lançamento(s) • Total: ${formatMoneyDisplay(sum)}`;
  renderTableInto(els.calDayTable, null, dayTx);
}

function resizeCharts() {
  requestAnimationFrame(() => {
    barChart?.resize();
    lineChart?.resize();
    barChartAna?.resize();
    lineChartAna?.resize();
  });
}

function setView(view) {
  state.view = view;
  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    const v = panel.getAttribute("data-view-panel");
    const show = v === view;
    panel.hidden = !show;
    panel.classList.toggle("view-panel--hidden", !show);
  });

  document.querySelectorAll("#navMenu .nav__item").forEach((btn) => {
    const v = btn.getAttribute("data-view");
    const active = v === view;
    btn.classList.toggle("nav__item--active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  const titles = {
    dashboard: ["Dashboard", "Visão geral de fatura, ticket, lançamentos e tendências."],
    lancamentos: ["Lançamentos", "Lista completa das suas transações."],
    calendario: ["Calendário", "Veja gastos agregados por dia no mês."],
    analises: ["Análises", "Indicadores e gráficos para leitura rápida."],
  };
  const [ti, st] = titles[view] ?? titles.dashboard;
  els.pageTitle.textContent = ti;
  els.pageSubtitle.textContent = st;

  if (els.filtersSection) {
    const hideFilters = view === "calendario";
    els.filtersSection.hidden = hideFilters;
    els.filtersSection.style.display = hideFilters ? "none" : "";
  }

  if (view === "analises") renderAnalises();
  if (view === "calendario") renderCalendar();
  resizeCharts();
}

function render() {
  const filtered = getFilteredTransactions();
  updateChipsAndButtons();
  renderCards(filtered);
  renderCharts();
  renderTable(filtered);
  if (state.view === "analises") renderAnalises();
  if (state.view === "calendario") renderCalendar();
  resizeCharts();
}

function initAuth() {
  const ok = sessionStorage.getItem(AUTH_KEY) === "1";
  if (ok) {
    els.loginGate.hidden = true;
    els.appRoot.hidden = false;
    els.appRoot.classList.remove("app--locked");
  } else {
    els.loginGate.hidden = false;
    els.appRoot.hidden = true;
    els.appRoot.classList.add("app--locked");
  }

  els.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pwd = els.loginPassword.value;
    if (pwd === LOGIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "1");
      els.loginError.hidden = true;
      els.loginGate.hidden = true;
      els.appRoot.hidden = false;
      els.appRoot.classList.remove("app--locked");
      els.loginPassword.value = "";
      setView(state.view);
      render();
    } else {
      els.loginError.hidden = false;
    }
  });
}

function openModal(el) {
  el.hidden = false;
}

function closeModal(el) {
  el.hidden = true;
}

function wireModals() {
  document.querySelectorAll("[data-close-modal]").forEach((node) => {
    node.addEventListener("click", (e) => {
      const modal = e.target.closest(".modal");
      if (modal) closeModal(modal);
    });
  });

  els.openSettingsBtn.addEventListener("click", () => openModal(els.modalSettings));
  els.openHelpBtn.addEventListener("click", () => openModal(els.modalHelp));

  els.btnNovaCompra.addEventListener("click", () => {
    els.formNovaCompra.reset();
    const today = new Date().toISOString().slice(0, 10);
    els.formNovaCompra.querySelector('input[name="date"]').value = today;
    openModal(els.modalNovaCompra);
  });

  els.btnImportar.addEventListener("click", () => els.importFileInput.click());

  els.formNovaCompra.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(els.formNovaCompra);
    const date = String(fd.get("date"));
    const amount = Number(fd.get("amount"));
    const description = String(fd.get("description")).trim();
    const category = String(fd.get("category")).trim();
    if (!date || !Number.isFinite(amount) || amount <= 0 || !description || !category) return;
    transactions.push({ date, value: -Math.abs(amount), description, category });
    saveTransactions();
    closeModal(els.modalNovaCompra);
    render();
  });

  els.importFileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const ext = file.name.toLowerCase().split(".").pop();
    let imported = [];
    try {
      if (ext === "json") imported = parseJsonImport(text);
      else imported = parseCsvImport(text);
    } catch (err) {
      alert(`Não foi possível importar: ${err.message || err}`);
      return;
    }
    const cleaned = imported.map(normalizeTx).filter(Boolean);
    if (!cleaned.length) {
      alert("Nenhuma linha válida encontrada.");
      return;
    }
    transactions = transactions.concat(cleaned);
    saveTransactions();
    render();
    alert(`${cleaned.length} lançamento(s) importado(s).`);
  });

  els.themeLight.addEventListener("change", () => {
    if (els.themeLight.checked) {
      prefs.theme = "light";
      savePrefs();
      applyTheme();
      render();
    }
  });
  els.themeDark.addEventListener("change", () => {
    if (els.themeDark.checked) {
      prefs.theme = "dark";
      savePrefs();
      applyTheme();
      render();
    }
  });
  els.curBrl.addEventListener("change", () => {
    if (els.curBrl.checked) {
      prefs.currency = "BRL";
      savePrefs();
      render();
    }
  });
  els.curUsd.addEventListener("change", () => {
    if (els.curUsd.checked) {
      prefs.currency = "USD";
      savePrefs();
      render();
    }
  });

  els.logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(AUTH_KEY);
    location.reload();
  });
}

function parseJsonImport(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error("JSON deve ser um array de objetos.");
  return data;
}

function splitCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result.map((s) => s.trim().replace(/^"|"$/g, ""));
}

function parseBrazilianNumber(cell) {
  const t = String(cell ?? "").replace(/"/g, "").trim();
  if (!t) return NaN;
  return Number(t.replace(/\./g, "").replace(",", "."));
}

function parseCsvImport(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length);
  if (!lines.length) return [];
  const sep = lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
  const header = (sep === "," ? splitCsvLine(lines[0]) : lines[0].split(sep)).map((s) =>
    s.trim().replace(/^\ufeff/, "").toLowerCase()
  );
  const idx = (name, ...alts) => {
    const all = [name, ...alts];
    for (let i = 0; i < header.length; i += 1) {
      const h = header[i].replaceAll('"', "");
      if (all.includes(h)) return i;
    }
    return -1;
  };

  const iDate = idx("data", "date");
  const iVal = idx("valor", "value");
  const iDesc = idx("descricao", "description");
  const iCat = idx("categoria", "category");
  if (iDate < 0 || iVal < 0 || iDesc < 0 || iCat < 0) {
    throw new Error(
      "CSV precisa das colunas: data, valor, descricao, categoria (modelo padrão: fatura_categorizada.csv)."
    );
  }

  const out = [];
  for (let r = 1; r < lines.length; r += 1) {
    const cols =
      sep === ";"
        ? lines[r].split(sep).map((c) => c.trim().replace(/^"|"$/g, ""))
        : splitCsvLine(lines[r]);
    let dateRaw = cols[iDate] ?? "";
    let date = brDateToIso(dateRaw);
    if (!date && /^\d{4}-\d{2}-\d{2}/.test(dateRaw)) {
      date = dateRaw.slice(0, 10);
    }
    const value = parseBrazilianNumber(cols[iVal] ?? "");
    const description = String(cols[iDesc] ?? "").trim();
    const category = String(cols[iCat] ?? "").trim();
    if (!date || !Number.isFinite(value) || !description || !category) continue;
    out.push({ date, value, description, category });
  }
  return out;
}

function wireNavigation() {
  document.querySelectorAll("#navMenu [data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.getAttribute("data-view");
      if (!v) return;
      setView(v);
      render();
    });
  });

  els.calPrev.addEventListener("click", () => {
    state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() - 1, 1);
    state.calSelected = null;
    renderCalendar();
  });
  els.calNext.addEventListener("click", () => {
    state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() + 1, 1);
    state.calSelected = null;
    renderCalendar();
  });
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

  const toggleSortDate = () => {
    if (state.sort.key === "date") state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    state.sort.key = "date";
    render();
  };
  const toggleSortValue = () => {
    if (state.sort.key === "value") state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    state.sort.key = "value";
    render();
  };

  els.sortDateBtn.addEventListener("click", toggleSortDate);
  els.sortValueBtn.addEventListener("click", toggleSortValue);
  if (els.sortDateBtnB) els.sortDateBtnB.addEventListener("click", toggleSortDate);
  if (els.sortValueBtnB) els.sortValueBtnB.addEventListener("click", toggleSortValue);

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

function cacheEls() {
  els.loginGate = document.getElementById("loginGate");
  els.loginForm = document.getElementById("loginForm");
  els.loginPassword = document.getElementById("loginPassword");
  els.loginError = document.getElementById("loginError");
  els.appRoot = document.getElementById("appRoot");

  els.totalInvoice = document.getElementById("totalInvoice");
  els.avgTicket = document.getElementById("avgTicket");
  els.txCount = document.getElementById("txCount");
  els.invoiceDelta = document.getElementById("invoiceDelta");
  els.tableBody = document.getElementById("txTableBody");
  els.tableCount = document.getElementById("tableCount");
  els.tableBodyLanc = document.getElementById("txTableBodyLanc");
  els.tableCountLanc = document.getElementById("tableCountLanc");
  els.searchInput = document.getElementById("searchInput");
  els.chips = document.getElementById("filterChips");
  els.clearFiltersBtn = document.getElementById("clearFiltersBtn");
  els.resetCategoryBtn = document.getElementById("resetCategoryBtn");
  els.resetDateBtn = document.getElementById("resetDateBtn");
  els.sortDateBtn = document.getElementById("sortDateBtn");
  els.sortValueBtn = document.getElementById("sortValueBtn");
  els.sortDateBtnB = document.getElementById("sortDateBtnB");
  els.sortValueBtnB = document.getElementById("sortValueBtnB");
  els.barCanvas = document.getElementById("barChart");
  els.lineCanvas = document.getElementById("lineChart");
  els.barCanvasAna = document.getElementById("barChartAna");
  els.lineCanvasAna = document.getElementById("lineChartAna");

  els.pageTitle = document.getElementById("pageTitle");
  els.pageSubtitle = document.getElementById("pageSubtitle");
  els.filtersSection = document.getElementById("filtersSection");

  els.btnNovaCompra = document.getElementById("btnNovaCompra");
  els.btnImportar = document.getElementById("btnImportar");
  els.importFileInput = document.getElementById("importFileInput");

  els.modalNovaCompra = document.getElementById("modalNovaCompra");
  els.formNovaCompra = document.getElementById("formNovaCompra");
  els.modalSettings = document.getElementById("modalSettings");
  els.modalHelp = document.getElementById("modalHelp");

  els.openSettingsBtn = document.getElementById("openSettingsBtn");
  els.openHelpBtn = document.getElementById("openHelpBtn");
  els.logoutBtn = document.getElementById("logoutBtn");

  els.themeLight = document.getElementById("themeLight");
  els.themeDark = document.getElementById("themeDark");
  els.curBrl = document.getElementById("curBrl");
  els.curUsd = document.getElementById("curUsd");

  els.anaTopCat = document.getElementById("anaTopCat");
  els.anaAvgDaily = document.getElementById("anaAvgDaily");
  els.anaDaysCount = document.getElementById("anaDaysCount");

  els.calGrid = document.getElementById("calGrid");
  els.calMonthLabel = document.getElementById("calMonthLabel");
  els.calPrev = document.getElementById("calPrev");
  els.calNext = document.getElementById("calNext");
  els.calDayTitle = document.getElementById("calDayTitle");
  els.calDaySub = document.getElementById("calDaySub");
  els.calDayTable = document.getElementById("calDayTable");
}

function main() {
  if (typeof ChartDataLabels !== "undefined") {
    Chart.register(ChartDataLabels);
  }
  Chart.defaults.plugins = Chart.defaults.plugins || {};
  Chart.defaults.plugins.datalabels = { ...(Chart.defaults.plugins.datalabels || {}), display: false };

  cacheEls();
  loadPrefs();
  applyTheme();
  loadTransactions();

  initAuth();
  wireModals();
  wireNavigation();
  initInteractions();
  initMotion();

  if (sessionStorage.getItem(AUTH_KEY) === "1") {
    setView("dashboard");
    render();
  }
}

document.addEventListener("DOMContentLoaded", main);
