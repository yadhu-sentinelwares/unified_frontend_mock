import { isClientApi } from "../../config/clientApi";
import type { Priority } from "../../types/nav";

function Endpoint({ value }: { value: string }) {
  const [method, ...rest] = value.split(" ");
  const bad = !isClientApi(value);
  return (
    <span
      className={`ep${bad ? " ep-bad" : ""}`}
      title={bad ? "Staff or platform endpoint: not allowed in the client console" : undefined}
    >
      <b className={method}>{method}</b>
      {rest.join(" ")}
      {bad && " (NOT CLIENT)"}
    </span>
  );
}

/** Collapsed list of the client endpoints a page would use. Labels only: nothing is called. */
export function ApiPanel({ endpoints, p }: { endpoints: string[]; p: Priority }) {
  return (
    <details className="api">
      <summary>
        Client APIs this page would use <span className="cnt">{endpoints.length}</span>
      </summary>
      <div className="eps">
        {endpoints.map((e) => (
          <Endpoint key={e} value={e} />
        ))}
        <div className="note">
          Priority P{p}. Design mock: sample data, no API is called. Only client-scoped endpoints are listed.
        </div>
      </div>
    </details>
  );
}
