import { useCallback, useEffect, useRef, useState } from "react";
import { highlight } from "../lib/highlight";

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
  </svg>
);

interface CopyButtonProps {
  code: string;
}

export const CopyButton = ({ code }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [code]);

  return (
    <button
      type="button"
      className="code-copy"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy code"}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

interface CodeBlockProps {
  code: string;
  filename?: string;
  className?: string;
}

export const CodeBlock = ({ code, filename, className }: CodeBlockProps) => {
  const source = code.trim();
  return (
    <div className={`code${className ? ` ${className}` : ""}`}>
      <div className="code-head">
        <div className="code-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {filename && <span className="code-filename">{filename}</span>}
        <CopyButton code={source} />
      </div>
      <pre>
        <code>{highlight(source)}</code>
      </pre>
    </div>
  );
};

export const InstallCommand = ({ command }: { command: string }) => (
  <div className="inline-install">
    <code>{command}</code>
    <CopyButton code={command} />
  </div>
);
