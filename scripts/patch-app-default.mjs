import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const j = fs.readFileSync(path.join(__dirname, "default-transactions.min.json"), "utf8");
const escaped = j.replace(/\\/g, "\\\\").replace(/`/g, "\\`");
const block = `/** Dados iniciais = fatura_categorizada.csv (modelo padrão de importação) */
const DEFAULT_TRANSACTIONS = JSON.parse(\`${escaped}\`);
`;
const appPath = path.join(root, "app.js");
let app = fs.readFileSync(appPath, "utf8");
const re = /const DEFAULT_TRANSACTIONS = \[[\s\S]*?\n\];/;
if (!re.test(app)) {
  console.error("Pattern not found");
  process.exit(1);
}
app = app.replace(re, block);
fs.writeFileSync(appPath, app, "utf8");
console.log("Patched app.js DEFAULT_TRANSACTIONS");
