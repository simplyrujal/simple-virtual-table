import type { ReactNode } from "react";
import { jumpTo } from "../lib/jump-to";
import { CodeBlock } from "./code-block";
import { CodeTabs } from "./code-tabs";

export interface PropDoc {
  name: string;
  type: string;
  /** Only when it differs from React. */
  svelteType?: string;
  required?: boolean;
  defaultValue?: string;
  description: ReactNode;
  notes?: ReactNode[];
  /** One string when the code is the same in both frameworks. */
  example?: string | { react: string; svelte: string };
}

interface IProps {
  id: string;
  title: string;
  intro?: ReactNode;
  props: PropDoc[];
  children?: ReactNode;
}

const Example = ({ example }: { example: NonNullable<PropDoc["example"]> }) =>
  typeof example === "string" ? (
    <CodeBlock code={example} />
  ) : (
    <CodeTabs
      tabs={[
        { label: "React", code: example.react },
        { label: "Svelte", code: example.svelte },
      ]}
    />
  );

const PropEntry = ({ id, prop }: { id: string; prop: PropDoc }) => (
  <article className="prop-doc" id={id}>
    <h3 className="prop-doc-name">
      <code>{prop.name}</code>
      {prop.required && <span className="prop-required">required</span>}
    </h3>
    <dl className="prop-doc-meta">
      <dt>{prop.svelteType ? "React type" : "Type"}</dt>
      <dd>{prop.type}</dd>
      {prop.svelteType && (
        <>
          <dt>Svelte type</dt>
          <dd>{prop.svelteType}</dd>
        </>
      )}
      {prop.defaultValue && (
        <>
          <dt>Default</dt>
          <dd>{prop.defaultValue}</dd>
        </>
      )}
    </dl>
    <p>{prop.description}</p>
    {prop.notes && (
      <ul>
        {prop.notes.map((note, index) => (
          <li key={index}>{note}</li>
        ))}
      </ul>
    )}
    {prop.example && <Example example={prop.example} />}
  </article>
);

export const PropDocs = ({ id, title, intro, props, children }: IProps) => (
  <section className="section" id={id}>
    <h2 className="section-title">{title}</h2>
    {intro && <p className="prop-docs-intro">{intro}</p>}
    <div className="jump-nav" role="navigation" aria-label={title}>
      {props.map(({ name }) => (
        <button
          key={name}
          type="button"
          className="jump-btn prop-jump"
          onClick={() => jumpTo(`${id}-${name}`)}
        >
          {name}
        </button>
      ))}
    </div>
    {props.map((prop) => (
      <PropEntry key={prop.name} id={`${id}-${prop.name}`} prop={prop} />
    ))}
    {children}
  </section>
);
