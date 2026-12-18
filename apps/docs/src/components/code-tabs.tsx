import { useState } from "react";
import { CodeBlock } from "./code-block";

export interface CodeTab {
  label: string;
  code: string;
  filename?: string;
}

export const CodeTabs = ({ tabs }: { tabs: CodeTab[] }) => {
  const [active, setActive] = useState(0);
  const current = tabs[active] ?? tabs[0];

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Framework">
        {tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={index === active}
            className={`tab${index === active ? " active" : ""}`}
            onClick={() => setActive(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={current.label}>
        <CodeBlock code={current.code} filename={current.filename} />
      </div>
    </div>
  );
};
