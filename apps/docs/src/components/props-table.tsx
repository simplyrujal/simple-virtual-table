import type { ReactNode } from "react";

export interface PropRow {
  name: string;
  type: string;
  required?: boolean;
  defaultValue?: string;
  description: ReactNode;
}

export const PropsTable = ({ rows }: { rows: PropRow[] }) => (
  <div className="table-wrap">
    <table className="props-table">
      <thead>
        <tr>
          <th scope="col">Prop</th>
          <th scope="col">Type</th>
          <th scope="col">Default</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td>
              {row.name}
              {row.required && <span className="prop-required">required</span>}
            </td>
            <td>
              <span className="prop-type">{row.type}</span>
            </td>
            <td>
              {row.defaultValue ? (
                <span className="prop-default">{row.defaultValue}</span>
              ) : (
                <span className="muted">—</span>
              )}
            </td>
            <td>{row.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
