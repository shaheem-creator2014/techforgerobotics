import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/runtime", { recursive: true });
for (const name of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
])
  copyFileSync("node_modules/pyodide/" + name, "public/runtime/" + name);
copyFileSync("node_modules/@wllama/wllama/esm/wasm/wllama.wasm", "public/runtime/wllama.wasm");
