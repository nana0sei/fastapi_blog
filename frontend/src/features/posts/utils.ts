// One level of parentheses is allowed inside a URL (common on Wikipedia)
const IMAGE =
  /!\[([^\]]*)\]\(\s*<?(https?:\/\/(?:[^\s()<>]|\([^\s()<>]*\))+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/;
const LEAD_IMAGE = new RegExp(`^\\s*${IMAGE.source}[ \\t]*(?:\\r?\\n|$)`);
const CODE = /(```|~~~)[\s\S]*?\1|`[^`\n]*`/g;

export interface MarkdownImage {
  alt: string;
  src: string;
}

/** The first http(s) image in the markdown, ignoring code, or `null` */
export function firstMarkdownImage(markdown: string): MarkdownImage | null {
  const match = markdown.replace(CODE, " ").match(IMAGE);
  return match && { alt: match[1], src: match[2] };
}

/** Separates an image that opens the post (on its own line) from the rest */
export function splitLeadImage(markdown: string): {
  image: MarkdownImage | null;
  body: string;
} {
  const match = markdown.match(LEAD_IMAGE);
  if (!match) return { image: null, body: markdown };
  return {
    image: { alt: match[1], src: match[2] },
    body: markdown.slice(match[0].length),
  };
}

/** Estimated minutes to read, at 200 words a minute */
export function readingMinutes(markdown: string) {
  const words = markdownToPlainText(markdown).split(" ").length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Rough plain-text version of markdown content, for excerpts */
export function markdownToPlainText(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\((?:[^()]|\([^()]*\))*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
