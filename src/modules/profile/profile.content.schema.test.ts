import { describe, expect, it } from "vitest";

import { emptyProfileContent, profileContentSchema } from "./profile.content.schema.js";

function errorPaths(changes: object): string[] {
  const result = profileContentSchema.safeParse({ ...emptyProfileContent(), ...changes });
  return result.error?.issues.map((issue) => issue.path.join(".")) ?? [];
}

const both = (text: string) => ({ tr: text, en: text });
const ENTRY = {
  kind: "education",
  startYear: 2023,
  endYear: null,
  url: "",
  title: both("Bilgisayar Mühendisliği"),
  place: both(""),
  description: both(""),
};

describe("profileContentSchema", () => {
  it("accepts an empty profile: every part is optional", () => {
    expect(errorPaths({})).toEqual([]);
  });

  it("refuses addresses that are not https", () => {
    const links = { github: "javascript:alert(1)", linkedin: "http://linkedin.com/in/a", x: "" };

    expect(errorPaths({ links })).toEqual(["links.github", "links.linkedin"]);
    expect(errorPaths({ email: "ada@" })).toEqual(["email"]);
  });

  it("asks for a title in both languages in every entry", () => {
    expect(errorPaths({ timeline: [ENTRY] })).toEqual([]);
    expect(errorPaths({ timeline: [{ ...ENTRY, title: { tr: "Okul", en: " " } }] })).toEqual([
      "timeline.0.title.en",
    ]);
  });

  it("refuses an entry that ends before it starts", () => {
    expect(errorPaths({ timeline: [{ ...ENTRY, endYear: 2020 }] })).toEqual(["timeline.0.endYear"]);
  });
});
