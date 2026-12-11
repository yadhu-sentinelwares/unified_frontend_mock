import type { TableData } from "../../types/nav";
import { Cell } from "./Badges";

interface Props {
  table: TableData;
  filters?: string[];
}

export function DataTable({ table, filters }: Props) {
  return (
    <div className="card">
      {filters && (
        <div className="toolbar">
          {filters.map((f) => (
            <span key={f} className="f">
              {f}
            </span>
          ))}
          <span className="spacer" />
          <button className="btn sec" type="button">
            Export
          </button>
        </div>
      )}
      <table>
        <thead>
          <tr>
            {table.cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c}>
                  <Cell value={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tfoot">
        <span>
          Showing {table.rows.length} of {table.rows.length}
        </span>
        <span>Sample data</span>
      </div>
    </div>
  );
}
