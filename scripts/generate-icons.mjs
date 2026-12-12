// Regenerates public/icon.svg from the mark geometry. Run after changing mark-geometry.ts:
//   node scripts/generate-icons.mjs
// Needs Node 22.18+ / 24 (imports the TypeScript source directly via type stripping).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { markSvg } from "../src/components/brand/mark-geometry.ts";

const target = fileURLToPath(new URL("../public/icon.svg", import.meta.url));
writeFileSync(target, `${markSvg({ tile: true })}\n`);
console.log(`wrote ${target}`);
