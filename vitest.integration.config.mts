import { defineConfig } from "vitest/config";
import { loadTestEnv } from "./test/integration/testEnv.js";

// Integration tests: real HTTP requests against a real database (my_website_test).
export default defineConfig({
  test: {
    environment: "node",
    include: ["test/integration/**/*.integration.test.ts"],
    env: loadTestEnv(),
    globalSetup: ["test/integration/setup.ts"],
    // Every file empties the same database: run them one after another.
    fileParallelism: false,
  },
});
