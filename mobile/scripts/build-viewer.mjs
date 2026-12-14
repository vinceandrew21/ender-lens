// Builds Photo Sphere Viewer + three.js into one script the 360 web view inlines, so previews work offline.
// Run after bumping either package: pnpm build:viewer
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

const js = await build({
  stdin: {
    contents: `export { Viewer } from "@photo-sphere-viewer/core";
export { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
export { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "PSV",
  write: false,
});
const css = ["core", "markers-plugin", "virtual-tour-plugin"].map((p) => readFileSync(`node_modules/@photo-sphere-viewer/${p}/index.css`, "utf8")).join("\n");
// .txt so Metro ships it as a file asset instead of parsing it as app code.
writeFileSync("assets/viewer/psv.txt", JSON.stringify({ js: js.outputFiles[0].text, css }));
console.log("assets/viewer/psv.txt", Math.round(js.outputFiles[0].text.length / 1024), "KB js");
