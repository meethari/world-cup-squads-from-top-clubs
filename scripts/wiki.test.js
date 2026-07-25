import { describe, expect, it } from "vitest";
import { extractBalancedBlocks, matchWikilink } from "./wiki.js";

describe("extractBalancedBlocks", () => {
  it("returns every top-level template", () => {
    expect(extractBalancedBlocks("a {{foo|1}} b {{bar|2}}", "{{", "}}")).toEqual(["{{foo|1}}", "{{bar|2}}"]);
  });

  it("keeps nested delimiters inside a single block", () => {
    expect(extractBalancedBlocks("{{foo|a={{bar|x}}}}", "{{", "}}")).toEqual(["{{foo|a={{bar|x}}}}"]);
  });

  it("only starts blocks at the given prefix", () => {
    const wikitext = "{{other}} {{nat fs g player|name=A}} {{nat fs g player|name=B}}";
    expect(extractBalancedBlocks(wikitext, "{{", "}}", "{{nat fs g player")).toEqual([
      "{{nat fs g player|name=A}}",
      "{{nat fs g player|name=B}}",
    ]);
  });

  it("handles wikitable delimiters, including nested tables", () => {
    expect(extractBalancedBlocks("x\n{|t1\n{|inner\n|}\n|}\n{|t2\n|}", "{|", "|}")).toEqual([
      "{|t1\n{|inner\n|}\n|}",
      "{|t2\n|}",
    ]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(extractBalancedBlocks("plain text", "{{", "}}")).toEqual([]);
  });
});

describe("matchWikilink", () => {
  it("reads target and display text", () => {
    expect(matchWikilink("[[Arsenal F.C.|Arsenal]]")).toEqual({ target: "Arsenal F.C.", display: "Arsenal" });
  });

  it("normalizes underscores in the target", () => {
    expect(matchWikilink("[[Real_Madrid]]")).toEqual({ target: "Real Madrid", display: "Real_Madrid" });
  });

  it("returns null for empty or link-free text", () => {
    expect(matchWikilink("")).toBeNull();
    expect(matchWikilink("Arsenal")).toBeNull();
  });
});
