import { describe, expect, it } from "vitest";

import { emptyProfileContent, type ProfileContent } from "./profile.content.schema.js";
import { toLocalizedProfile } from "./profile.mapper.js";

function entry(title: string, startYear: number, endYear: number | null) {
  return {
    kind: "work",
    startYear,
    endYear,
    url: "",
    title: { tr: title, en: `${title} (en)` },
    place: { tr: "", en: "" },
    description: { tr: "", en: "" },
  } satisfies ProfileContent["timeline"][number];
}

describe("toLocalizedProfile", () => {
  it("puts what still goes on first, then the newest", () => {
    const content = emptyProfileContent();
    content.timeline = [
      entry("Eski", 2019, 2020),
      entry("Yeni", 2021, 2024),
      entry("Süren", 2020, null),
    ];

    const { timeline } = toLocalizedProfile(content, "tr");

    expect(timeline.map((item) => item.title)).toEqual(["Süren", "Yeni", "Eski"]);
  });

  it("writes everything in the asked language", () => {
    const content = emptyProfileContent();
    content.translations.en.headline = "Software developer";
    content.skills = [{ title: { tr: "Diller", en: "Languages" }, items: ["Go"] }];
    content.timeline = [entry("Okul", 2021, null)];

    const profile = toLocalizedProfile(content, "en");

    expect(profile.headline).toBe("Software developer");
    expect(profile.skills).toEqual([{ title: "Languages", items: ["Go"] }]);
    expect(profile.timeline[0]).toMatchObject({ title: "Okul (en)", startYear: 2021 });
  });
});
