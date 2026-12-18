import type { ReactNode } from "react";

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|const|let|var|function|return|if|else|for|while|of|in|new|type|interface|extends|implements|async|await|true|false|null|undefined|typeof|as|class|this|super|try|catch|throw|readonly|satisfies|void|number|string|boolean|continue|break)\b|(<\/?[A-Za-z][\w.-]*)|(\b\d[\d_]*(?:\.\d+)?\b)/g;

const tokenClass = (match: RegExpMatchArray): string => {
  if (match[1]) return "tok-comment";
  if (match[2]) return "tok-string";
  if (match[3]) return "tok-keyword";
  if (match[4]) return "tok-tag";
  return "tok-number";
};

export const highlight = (code: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      nodes.push(code.slice(cursor, index));
    }
    nodes.push(
      <span key={key++} className={tokenClass(match)}>
        {match[0]}
      </span>
    );
    cursor = index + match[0].length;
  }

  if (cursor < code.length) {
    nodes.push(code.slice(cursor));
  }

  return nodes;
};
