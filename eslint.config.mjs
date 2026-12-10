import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // Project rule: no `any`. Use `unknown` and narrow it.
      "@typescript-eslint/no-explicit-any": "error",
      // The API logs through pino (src/shared/logger.ts), not the console.
      "no-console": ["warn", { allow: ["warn", "error"] }],
      // A parameter named "_something" is unused on purpose (it is required by
      // a signature, or only carries a type).
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  // Turns off formatting rules that would fight with Prettier. Must stay last.
  prettier,
  globalIgnores(["dist/**", "coverage/**", "src/generated/**"]),
]);

export default eslintConfig;
