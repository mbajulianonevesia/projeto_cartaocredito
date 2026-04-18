import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.join(__dirname, "..", "fatura_categorizada.csv");
const text = fs.readFileSync(csvPath, "utf8");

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

function brDateToIso(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s).trim());
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function parseMoney(s) {
  const t = String(s).replace(/"/g, "").trim().replace(/\./g, "").replace(",", ".");
  return Number(t);
}

const lines = text.split(/\r?\n/).filter((l) => l.trim().length);
const header = splitCsvLine(lines[0]).map((h) => h.replace(/^\ufeff/, "").toLowerCase());
const hi = (n) => header.indexOf(n);
const iDate = hi("data");
const iVal = hi("valor");
const iDesc = hi("descricao");
const iCat = hi("categoria");

const out = [];
for (let r = 1; r < lines.length; r += 1) {
  const cols = splitCsvLine(lines[r]);
  const date = brDateToIso(cols[iDate] ?? "");
  const rawVal = parseMoney(cols[iVal] ?? "");
  const description = String(cols[iDesc] ?? "").trim();
  const category = String(cols[iCat] ?? "").trim();
  if (!date || !Number.isFinite(rawVal) || !description || !category) continue;
  let value = rawVal;
  if (value > 0) value = -Math.abs(value);
  out.push({ date, value, description, category });
}

const outPath = path.join(__dirname, "default-tx.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2), "utf8");
const minPath = path.join(__dirname, "default-transactions.min.json");
fs.writeFileSync(minPath, JSON.stringify(out), "utf8");
console.log(`Wrote ${out.length} rows to ${outPath} and ${minPath}`);
