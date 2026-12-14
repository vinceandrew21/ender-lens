// Builds Photo Sphere Viewer + three.js into one script the 360 web view inlines, so previews work offline.
// Run after bumping either package: pnpm build:viewer
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

const js = await build({
  stdin: { contents: 'export { Viewer } from "@photo-sphere-viewer/core";', resolveDir: process.cwd() },
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "PSV",
  write: false,
});
const css = readFileSync("node_modules/@photo-sphere-viewer/core/index.css", "utf8");
// .txt so Metro ships it as a file asset instead of parsing it as app code.
writeFileSync("assets/viewer/psv.txt", JSON.stringify({ js: js.outputFiles[0].text, css }));
console.log("assets/viewer/psv.txt", Math.round(js.outputFiles[0].text.length / 1024), "KB js");
