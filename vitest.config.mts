import { defineConfig } from "vitest/config";

// Unit tests: fast, no database. Integration tests use vitest.integration.config.mts.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // A valid environment, so importing src/config/env.ts never fails in a test.
    env: {
      NODE_ENV: "test",
      LOG_LEVEL: "silent",
      DATABASE_URL: "postgresql://test:test@localhost:5434/unit_tests_do_not_connect",
      FRONTEND_URL: "http://localhost:3000",
      JWT_SECRET: "unit-test-secret-that-is-at-least-32-characters",
    },
  },
});
