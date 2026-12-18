import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  lead: ReactNode;
}

export const PageHeader = ({ eyebrow, title, lead }: PageHeaderProps) => (
  <header className="page-header">
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title}</h1>
    <p className="lead">{lead}</p>
  </header>
);
