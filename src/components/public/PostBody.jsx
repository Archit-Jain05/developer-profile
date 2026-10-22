import { Link } from "react-router-dom";
import { parseMarkdown } from "../../lib/markdown.js";

function Inline({ pieces }) {
  return pieces.map((p, i) => {
    switch (p.type) {
      case "bold":
        return <strong key={i}>{p.text}</strong>;
      case "italic":
        return <em key={i}>{p.text}</em>;
      case "code":
        return <code key={i}>{p.text}</code>;
      case "link":
        return p.href.startsWith("/") ? (
          <Link key={i} to={p.href}>
            {p.text}
          </Link>
        ) : (
          <a key={i} href={p.href} target="_blank" rel="noopener noreferrer">
            {p.text}
          </a>
        );
      default:
        return p.text;
    }
  });
}

/** Renders parsed Markdown blocks as ordinary elements (never as raw HTML). */
export default function PostBody({ source }) {
  return parseMarkdown(source).map((b, i) => {
    switch (b.type) {
      case "heading": {
        const Tag = `h${b.level}`;
        return (
          <Tag key={i}>
            <Inline pieces={b.inline} />
          </Tag>
        );
      }
      case "image":
        return (
          <figure key={i} className="post__figure">
            <img src={b.src} alt={b.alt} loading="lazy" />
            {b.alt && <figcaption>{b.alt}</figcaption>}
          </figure>
        );
      case "quote":
        return (
          <blockquote key={i}>
            <Inline pieces={b.inline} />
          </blockquote>
        );
      case "list": {
        const Tag = b.ordered ? "ol" : "ul";
        return (
          <Tag key={i}>
            {b.items.map((item, k) => (
              <li key={k}>
                <Inline pieces={item} />
              </li>
            ))}
          </Tag>
        );
      }
      case "code":
        return (
          <pre key={i}>
            <code>{b.text}</code>
          </pre>
        );
      case "rule":
        return <hr key={i} />;
      default:
        return (
          <p key={i}>
            <Inline pieces={b.inline} />
          </p>
        );
    }
  });
}
