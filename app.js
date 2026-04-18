/* global Chart, ChartDataLabels */

const LOGIN_PASSWORD = "12345";
const AUTH_KEY = "donezo_auth_v1";
const TX_KEY = "donezo_transactions_v1";
const PREFS_KEY = "donezo_prefs_v1";

/** Taxa fixa apenas para exibição: quantos BRL equivalem a 1 USD */
const BRL_PER_USD = 5.5;

const DEFAULT_TRANSACTIONS = [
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
  calMonth: new Date(2026, 3, 1),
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

function normalizeTx(t) {
  if (!t || typeof t !== "object") return null;
  const date = String(t.date ?? "").slice(0, 10);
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

function parseCsvImport(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length);
  if (!lines.length) return [];
  const sep = lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
  const header = lines[0]
    .split(sep)
    .map((s) => s.trim().replace(/^\ufeff/, "").toLowerCase());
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
    throw new Error('CSV precisa das colunas: data, valor, descricao, categoria (ou em inglês).');
  }

  const out = [];
  for (let r = 1; r < lines.length; r += 1) {
    const cols = lines[r].split(sep).map((c) => c.trim().replaceAll('"', ""));
    const date = cols[iDate]?.slice(0, 10);
    const value = Number(String(cols[iVal] ?? "").replace(",", "."));
    const description = cols[iDesc] ?? "";
    const category = cols[iCat] ?? "";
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
