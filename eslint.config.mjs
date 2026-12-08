import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Installed agent skills (reference code, not part of the app).
    "agent/**",
    ".agents/**",
    ".claude/**",
    // Standalone Sanity Studio workspace (own package and checks).
    "studio/**",
  ]),
]);

export default eslintConfig;
