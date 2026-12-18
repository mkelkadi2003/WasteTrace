// Copies the ONNX Runtime WebAssembly files used by the in-browser waste classifier into
// public/ort, so they are served by this site (no CDN) and always match the installed version.
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const from = path.join("node_modules", "onnxruntime-web", "dist");
const to = path.join("public", "ort");
mkdirSync(to, { recursive: true });
for (const file of ["ort-wasm-simd-threaded.wasm", "ort-wasm-simd-threaded.mjs"]) {
  copyFileSync(path.join(from, file), path.join(to, file));
}
