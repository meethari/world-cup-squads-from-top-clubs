import { describe, expect, it } from "vitest";
import { extractInfoboxImage, slugify } from "./download-club-logos.js";

describe("extractInfoboxImage", () => {
  it("reads the image param from the infobox", () => {
    const wikitext = "{{Infobox football club\n| name = Arsenal\n| image = Arsenal FC.svg\n}}";
    expect(extractInfoboxImage(wikitext)).toBe("Arsenal FC.svg");
  });

  it("strips a File:/Image: wikilink wrapper", () => {
    expect(extractInfoboxImage("{{Infobox football club\n| image = [[File:Chelsea FC.svg]]\n}}")).toBe(
      "Chelsea FC.svg"
    );
  });

  it("drops trailing {{!}}-separated options", () => {
    expect(extractInfoboxImage("{{Infobox football club\n| image = Logo.png{{!}}200px\n}}")).toBe("Logo.png");
  });

  it("matches the infobox case-insensitively", () => {
    expect(extractInfoboxImage("{{infobox football club\n| Image = Logo.svg\n}}")).toBe("Logo.svg");
  });

  it("returns null when there is no infobox or no image param", () => {
    expect(extractInfoboxImage("just prose")).toBeNull();
    expect(extractInfoboxImage("{{Infobox football club\n| name = Arsenal\n}}")).toBeNull();
  });

  it("ignores an image param that appears far after the infobox", () => {
    const wikitext = "{{Infobox football club\n| name = Arsenal\n}}" + "x".repeat(2100) + "\n| image = Late.svg\n";
    expect(extractInfoboxImage(wikitext)).toBeNull();
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates non-alphanumerics", () => {
    expect(slugify("Wolverhampton Wanderers F.C.")).toBe("wolverhampton-wanderers-f-c");
  });

  it("collapses runs of separators and trims edges", () => {
    expect(slugify("  A.C.  Milan!! ")).toBe("a-c-milan");
  });

  it("keeps digits", () => {
    expect(slugify("TSG 1899 Hoffenheim")).toBe("tsg-1899-hoffenheim");
  });

  it("returns an empty string when nothing is alphanumeric", () => {
    expect(slugify("---")).toBe("");
  });
});
