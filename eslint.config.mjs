import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".artifacts/**",
    ".pnpm-store/**",
    ".pnpm-cache/**",
    ".pnpm-state/**",
    ".pnpm-home/**",
    ".npm-cache/**",
    ".localappdata/**",
    "public/ort/**",
  ]),
]);

export default eslintConfig;
