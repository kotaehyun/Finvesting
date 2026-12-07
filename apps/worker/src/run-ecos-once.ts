import "./lib/env.js";
import { collectEcos } from "./sources/ecos.js";

try {
  console.log("ecos", await collectEcos());
} catch (e) {
  console.error("ecos", e);
  process.exit(1);
}
process.exit(0);
