import "./lib/env.js";
import { collectUpbit } from "./sources/upbit";
import { collectYahoo } from "./sources/yahoo";

for (const [name, fn] of [["upbit", collectUpbit], ["yahoo", collectYahoo]] as const) {
  const t0 = Date.now();
  try { console.log(name, JSON.stringify(await fn()), `${Date.now() - t0}ms`); } catch (e) { console.error(name, e); }
}
process.exit(0);
