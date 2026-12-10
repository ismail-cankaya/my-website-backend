import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.js";

const validSource = {
  DATABASE_URL: "postgresql://user:secret@localhost:5434/my_website",
  FRONTEND_URL: "http://localhost:3000",
  PORT: "4000",
  JWT_SECRET: "a-secret-of-at-least-thirty-two-characters",
};

describe("parseEnv", () => {
  it("parses a complete environment", () => {
    const env = parseEnv(validSource);

    expect(env.PORT).toBe(4000);
    expect(env.LOG_LEVEL).toBe("info");
    expect(env.NODE_ENV).toBe("development");
    expect(env.DATABASE_URL).toBe(validSource.DATABASE_URL);
    expect(env.FRONTEND_URL).toBe("http://localhost:3000");
  });

  it("rejects a short JWT_SECRET", () => {
    expect(() => parseEnv({ ...validSource, JWT_SECRET: "a".repeat(31) })).toThrow(/JWT_SECRET/);
  });

  it("rejects a missing DATABASE_URL", () => {
    expect(() => parseEnv({ ...validSource, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
  });

  it("rejects a FRONTEND_URL that is not a URL", () => {
    expect(() => parseEnv({ ...validSource, FRONTEND_URL: "localhost" })).toThrow(/FRONTEND_URL/);
  });

  it("rejects a FRONTEND_URL without http or https", () => {
    expect(() => parseEnv({ ...validSource, FRONTEND_URL: "localhost:3000" })).toThrow(
      /FRONTEND_URL/,
    );
  });

  it("rejects a DATABASE_URL that is not a PostgreSQL address", () => {
    expect(() => parseEnv({ ...validSource, DATABASE_URL: "localhost:5434/my_website" })).toThrow(
      /DATABASE_URL/,
    );
  });

  it("rejects a PORT that is not a number", () => {
    expect(() => parseEnv({ ...validSource, PORT: "four thousand" })).toThrow(/PORT/);
  });

  it("lists every invalid field at once", () => {
    const source = { ...validSource, DATABASE_URL: undefined, FRONTEND_URL: undefined };

    expect(() => parseEnv(source)).toThrow(/DATABASE_URL.*FRONTEND_URL|FRONTEND_URL.*DATABASE_URL/);
  });
});
