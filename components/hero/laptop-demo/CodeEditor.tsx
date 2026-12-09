import { useMemo } from "react";
import s from "./demo.module.css";

type Kind = "kw" | "str" | "tag" | "attr" | "fn" | "punc" | "plain" | "space";
type Token = { text: string; kind: Kind };

// Tiny syntax highlighter: just enough for short JSX snippets.
const RULES: [Kind, RegExp][] = [
  ["str", /^"[^"]*"/],
  ["kw", /^(export|default|function|return|const|import|from)\b/],
  ["tag", /^<\/?[A-Za-z]+/],
  ["attr", /^[A-Za-z]+(?==)/],
  ["fn", /^[A-Za-z]+(?=\()/],
  ["space", /^\s+/],
  ["punc", /^[{}()[\];,=/>.<]/],
  ["plain", /^[^\s"<{}()[\];,=/>.]+/],
];

function tokenize(line: string): Token[] {
  const out: Token[] = [];
  let rest = line;
  while (rest.length) {
    let matched = false;
    for (const [kind, re] of RULES) {
      const m = re.exec(rest);
      if (m) {
        out.push({ text: m[0], kind });
        rest = rest.slice(m[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      out.push({ text: rest[0], kind: "plain" });
      rest = rest.slice(1);
    }
  }
  return out;
}

export function countChars(code: string) {
  return code.length;
}

/** Shows `code` typed up to `typed` characters, with a blinking cursor. */
export function CodeEditor({ code, fileName, typed }: { code: string; fileName: string; typed: number }) {
  const lines = useMemo(() => code.split("\n").map(tokenize), [code]);

  // Work out how many characters of each line are typed, and where the cursor is.
  const visibleCounts: number[] = [];
  let cursorLine = lines.length - 1;
  let remaining = typed;
  lines.forEach((tokens, li) => {
    const lineLen = tokens.reduce((n, t) => n + t.text.length, 0);
    visibleCounts.push(Math.max(0, Math.min(remaining, lineLen)));
    if (remaining <= lineLen && cursorLine === lines.length - 1 && li < cursorLine) cursorLine = li;
    remaining -= lineLen + 1; // +1 for the newline
  });

  return (
    <div className={s.editor}>
      <div className={s.editorBar}>
        <span className={s.dot} style={{ background: "#ff5f57" }} />
        <span className={s.dot} style={{ background: "#febc2e" }} />
        <span className={s.dot} style={{ background: "#28c840" }} />
        <span className={s.tab}>{fileName}</span>
      </div>
      <pre className={s.code}>
        {lines.map((tokens, li) => {
          const visible = visibleCounts[li];
          const starts = tokens.map((_, ti) => tokens.slice(0, ti).reduce((n, t) => n + t.text.length, 0));
          return (
            <div key={li} className={s.line}>
              <span className={s.lineNo}>{li + 1}</span>
              <span>
                {tokens.map((t, ti) => {
                  const room = visible - starts[ti];
                  if (room <= 0) return null;
                  return (
                    <span key={ti} className={s[t.kind]}>
                      {t.text.slice(0, room)}
                    </span>
                  );
                })}
                {li === cursorLine && <span className={s.cursor} />}
              </span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
