import { STATUS_COLORS } from "../lib/demo-data";
import type { Status } from "../lib/demo-data";

export const StatusBadge = ({ status }: { status: Status }) => {
  const color = STATUS_COLORS[status];
  return (
    <span
      className="body-pill"
      style={{ color, backgroundColor: `${color}1a` }}
    >
      {status}
    </span>
  );
};
