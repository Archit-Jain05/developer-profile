/*
 * A small, safe Markdown reader for blog posts. It turns text into a list of
 * blocks and inline pieces that React renders as elements, never as raw HTML,
 * so nothing a post contains can run script. Links and images must be http(s)
 * (or a site path), everything else is shown as plain text.
 *
 * Supports: # ## ### headings, paragraphs, **bold**, *italic*, `code`,
 * [text](url), ![alt](url) images on their own line, - and 1. lists,
 * > quotes, ``` code blocks and --- rules.
 */

const SAFE_URL = /^(https?:\/\/|\/(?!\/))\S+$/i;

/** Splits a line of text into plain, bold, italic, code and link pieces. */
export function parseInline(text) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    const t = m[0];
    if (t.startsWith("**")) out.push({ type: "bold", text: t.slice(2, -2) });
    else if (t.startsWith("`")) out.push({ type: "code", text: t.slice(1, -1) });
    else if (t.startsWith("[")) {
      const [, label, url] = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t);
      out.push(SAFE_URL.test(url) ? { type: "link", text: label, href: url } : { type: "text", text: label });
    } else out.push({ type: "italic", text: t.slice(1, -1) });
    last = m.index + t.length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

const STARTS_BLOCK = /^(#{1,3}\s|```|>|\s*[-*]\s|\s*\d+[.)]\s|!\[)/;

/** Turns Markdown text into blocks: { type, ... } (see the cases below). */
export function parseMarkdown(source) {
  const lines = String(source ?? "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      // The page title is the h1, so "#" becomes an h2.
      blocks.push({ type: "heading", level: heading[1].length + 1, inline: parseInline(heading[2].trim()) });
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push({ type: "rule" });
      i++;
      continue;
    }
    const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line.trim());
    if (image) {
      if (SAFE_URL.test(image[2])) blocks.push({ type: "image", alt: image[1], src: image[2] });
      i++;
      continue;
    }
    if (line.startsWith(">")) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith(">")) quote.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", inline: parseInline(quote.join(" ")) });
      continue;
    }
    const bullet = /^\s*[-*]\s+/;
    const numbered = /^\s*\d+[.)]\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const re = ordered ? numbered : bullet;
      const items = [];
      while (i < lines.length && re.test(lines[i])) items.push(parseInline(lines[i++].replace(re, "")));
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !STARTS_BLOCK.test(lines[i])) para.push(lines[i++].trim());
    if (!para.length) para.push(lines[i++].trim());
    blocks.push({ type: "paragraph", inline: parseInline(para.join(" ")) });
  }
  return blocks;
}

/** Whole minutes to read, at 200 words a minute (at least 1). */
export function readingMinutes(source) {
  const words = String(source ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** A web address from a title: "My first post!" becomes "my-first-post". */
export function slugify(title) {
  return String(title ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");
}
