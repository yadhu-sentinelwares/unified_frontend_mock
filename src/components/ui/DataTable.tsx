import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import type { TableData } from "../../types/nav";
import { Cell } from "./Badges";
import { Icon } from "./Icon";
import { useToast } from "./Toast";

interface Props {
  table: TableData;
  /** Filter labels such as "Severity: all". A label whose name matches a column becomes a working select. */
  filters?: string[];
  /** Extra content for a row's detail panel (evidence, fix guidance). */
  extra?: (cols: string[], row: string[]) => ReactNode;
}

const PAGE_SIZE = 8;
const SEV_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3, Info: 4 };

/** Downloads the rows currently shown (after search and filters) as a CSV file. Runs in the browser only. */
function exportCsv(cols: string[], rows: string[][]) {
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const text = [cols, ...rows].map((r) => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "export.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const compare = (a: string, b: string) =>
  a in SEV_RANK && b in SEV_RANK ? SEV_RANK[a] - SEV_RANK[b] : collator.compare(a, b);

interface Select {
  name: string;
  col: number;
  options: string[];
}

/** Searchable, filterable, sortable, paged table. Click a row for its detail panel. Sample data only. */
export function DataTable({ table, filters, extra }: Props) {
  const { cols, rows } = table;
  // A chart or card can open this table already searched or filtered: ?q=text&Severity=Critical.
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [chosen, setChosen] = useState<Record<string, string>>(() =>
    Object.fromEntries(cols.filter((c) => params.get(c)).map((c) => [c, params.get(c)!])),
  );
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<number | null>(null);

  const selects = useMemo<Select[]>(() => {
    const names = (filters ?? []).map((f) => f.split(":")[0].trim());
    // Severity and status are worth filtering on any longer table, even without a declared filter.
    if (rows.length > PAGE_SIZE) for (const n of ["Severity", "Status"]) if (!names.includes(n)) names.push(n);
    // Any other column with a few distinct values (type, ownership, risk, live) filters too, up to three.
    if (rows.length >= 4) {
      for (const c of cols) {
        const vals = new Set(rows.map((r) => r[cols.indexOf(c)]));
        if (names.length < 3 && !names.includes(c) && vals.size >= 2 && vals.size <= 6 && vals.size < rows.length) names.push(c);
      }
    }
    const out: Select[] = [];
    for (const name of names) {
      const col = cols.findIndex((c) => c.toLowerCase() === name.toLowerCase());
      if (col < 0) continue;
      const options = [...new Set(rows.map((r) => r[col]))].sort(compare);
      if (options.length > 1) out.push({ name: cols[col], col, options });
    }
    return out;
  }, [filters, cols, rows]);
  const staticChips = (filters ?? []).filter((f) => !selects.some((s) => s.name.toLowerCase() === f.split(":")[0].trim().toLowerCase()));

  const view = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = rows.map((row, id) => ({ row, id }));
    for (const s of selects) {
      const v = chosen[s.name];
      if (v) list = list.filter((r) => r.row[s.col] === v);
    }
    if (needle) list = list.filter((r) => r.row.some((c) => c.toLowerCase().includes(needle)));
    if (sort) list = [...list].sort((a, b) => sort.dir * compare(a.row[sort.col], b.row[sort.col]));
    return list;
  }, [rows, q, chosen, sort, selects]);

  const pages = Math.max(1, Math.ceil(view.length / PAGE_SIZE));
  const cur = Math.min(page, pages - 1);
  const shown = view.slice(cur * PAGE_SIZE, cur * PAGE_SIZE + PAGE_SIZE);
  const active = q || Object.values(chosen).some(Boolean);

  const onSort = (col: number) => {
    setSort((s) => (s?.col !== col ? { col, dir: 1 } : s.dir === 1 ? { col, dir: -1 } : null));
    setPage(0);
  };
  const reset = () => {
    setQ("");
    setChosen({});
    setPage(0);
  };

  return (
    <div className="card tcard">
      {(
        <div className="toolbar">
          {(rows.length > 3 || q) && <label className="tfind">
            <Icon name="search" size={14} />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              placeholder="Search this table"
              aria-label="Search this table"
            />
          </label>}
          {selects.map((s) => (
            <select
              key={s.name}
              className="select"
              aria-label={`Filter by ${s.name}`}
              value={chosen[s.name] ?? ""}
              onChange={(e) => {
                setChosen((c) => ({ ...c, [s.name]: e.target.value }));
                setPage(0);
              }}
            >
              <option value="">{s.name}: all</option>
              {s.options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ))}
          {staticChips.map((f) => (
            <span key={f} className="f">{f}</span>
          ))}
          {active && (
            <button className="btn ghost" type="button" onClick={reset}>Clear</button>
          )}
          <span className="spacer" />
          <button className="btn sec" type="button" onClick={() => exportCsv(cols, view.map((v) => v.row))} title="Download the rows shown, as CSV">Export CSV</button>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="empty-state"><b>Nothing here yet</b><span>This list fills in when the product reports data for it.</span></div>
      ) : (
      <div className="tscroll">
        <table>
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={c} aria-sort={sort?.col === i ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button type="button" className="sortbtn" onClick={() => onSort(i)}>
                    {c}
                    <Icon name="sort" size={12} className={sort?.col === i ? "on" : ""} />
                  </button>
                </th>
              ))}
              <th className="actcol"><span className="sr">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ row, id }) => (
              <tr
                key={id}
                tabIndex={0}
                className={detail === id ? "sel" : ""}
                onClick={() => setDetail(id)}
                onKeyDown={(e) => e.key === "Enter" && setDetail(id)}
              >
                {row.map((cell, c) => (
                  <td key={c} data-label={cols[c]}>
                    <Cell value={cell} />
                  </td>
                ))}
                <td className="actcol">
                  <button className="btn ghost sm" type="button" tabIndex={-1} onClick={() => setDetail(id)}>
                    Details
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr className="empty">
                <td colSpan={cols.length + 1}>No rows match. <button className="link" type="button" onClick={reset}>Clear filters</button></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}

      <div className="tfoot">
        <span>
          {view.length === 0 ? "0 results" : `${cur * PAGE_SIZE + 1}–${cur * PAGE_SIZE + shown.length} of ${view.length}`}
          {active && ` (filtered from ${rows.length})`} · Sample data
        </span>
        {pages > 1 && (
          <div className="pager" role="navigation" aria-label="Pagination">
            <button className="btn sec sm" type="button" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</button>
            <span>Page {cur + 1} of {pages}</span>
            <button className="btn sec sm" type="button" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</button>
          </div>
        )}
      </div>

      {detail !== null && <DetailPanel cols={cols} row={rows[detail]} extra={extra} onClose={() => setDetail(null)} />}
    </div>
  );
}

function DetailPanel({ cols, row, extra, onClose }: { cols: string[]; row: string[]; extra?: Props["extra"]; onClose: () => void }) {
  const toast = useToast();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <>
      <div className="scrim dscrim" onClick={onClose} aria-hidden="true" />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Details: ${row[0]}`}>
        <header>
          <div>
            <small>Details</small>
            <h3>{row[0]}</h3>
          </div>
          <button ref={closeRef} className="iconbtn" type="button" onClick={onClose} aria-label="Close details">
            <Icon name="close" size={16} />
          </button>
        </header>
        <dl>
          {cols.slice(1).map((c, i) => (
            <div key={c}>
              <dt>{c}</dt>
              <dd><Cell value={row[i + 1]} /></dd>
            </div>
          ))}
        </dl>
        {extra && <div className="dextra">{extra(cols, row)}</div>}
        <footer>
          <button
            className="btn"
            type="button"
            onClick={() => {
              const text = cols.map((c, i) => `${c}: ${row[i]}`).join("\n");
              navigator.clipboard?.writeText(text).then(() => toast("Details copied."), () => toast("Could not copy.", "error"));
            }}
          >
            Copy details
          </button>
          <button className="btn sec" type="button" onClick={onClose}>Close</button>
        </footer>
      </aside>
    </>
  );
}
