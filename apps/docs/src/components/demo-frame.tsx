import type { ReactNode } from "react";

interface DemoFrameProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export const DemoFrame = ({ title, description, children }: DemoFrameProps) => (
  <div className="demo">
    <div className="demo-head">
      <span className="demo-title">{title}</span>
      {description && <span className="demo-desc">{description}</span>}
      <span className="demo-live">Live</span>
    </div>
    <div className="demo-body">{children}</div>
  </div>
);

export const Preview = ({ children }: { children: ReactNode }) => (
  <div className="preview">{children}</div>
);
