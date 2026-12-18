import type { ReactNode } from "react";

type Variant = "info" | "warn" | "tip";

const InfoIcon = () => (
  <svg className="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

const WarnIcon = () => (
  <svg className="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.3 3.7 2.4 17a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
);

const TipIcon = () => (
  <svg className="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6M10 22h4" />
    <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z" />
  </svg>
);

const ICONS: Record<Variant, () => ReactNode> = {
  info: InfoIcon,
  warn: WarnIcon,
  tip: TipIcon,
};

interface CalloutProps {
  variant?: Variant;
  children: ReactNode;
}

export const Callout = ({ variant = "info", children }: CalloutProps) => {
  const Icon = ICONS[variant];
  return (
    <div className={`callout ${variant}`} role="note">
      <Icon />
      <div>{children}</div>
    </div>
  );
};
