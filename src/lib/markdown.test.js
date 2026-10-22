import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown, readingMinutes, slugify } from "./markdown.js";

describe("markdown", () => {
  it("reads headings, paragraphs, lists and quotes", () => {
    const blocks = parseMarkdown("# Title\n\nHello **world**\nsecond line\n\n- a\n- b\n\n> quoted");
    expect(blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "list", "quote"]);
    expect(blocks[0].level).toBe(2); // the page title is the h1, so # becomes h2
    expect(blocks[1].inline.map((p) => p.type)).toEqual(["text", "bold", "text"]);
    expect(blocks[2].items).toHaveLength(2);
  });

  it("only links and shows images with safe addresses", () => {
    expect(parseInline("[x](javascript:alert(1))")[0]).toEqual({ type: "text", text: "x" });
    expect(parseInline("[x](https://a.com)")[0].href).toBe("https://a.com");
    expect(parseMarkdown("![a](javascript:alert(1))").some((b) => b.type === "image")).toBe(false);
    expect(parseMarkdown("![a](data:text/html;base64,AAAA)").some((b) => b.type === "image")).toBe(false);
    expect(parseMarkdown("![a](https://a.com/i.png)")[0]).toMatchObject({ type: "image", src: "https://a.com/i.png" });
  });

  it("never turns text into HTML", () => {
    const [block] = parseMarkdown("<script>alert(1)</script>");
    expect(block.inline[0].text).toBe("<script>alert(1)</script>");
  });

  it("makes slugs and reading times", () => {
    expect(slugify("  My first post! Ünï ")).toBe("my-first-post-uni");
    expect(readingMinutes("word ".repeat(450))).toBe(2);
    expect(readingMinutes("")).toBe(1);
  });
});
