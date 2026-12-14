import { useId, useState } from "react";
import type { LiveFormSpec } from "../../api/live";
import { useToast } from "./Toast";

/** A form that sends its values to the backend and reports the backend's answer, error included. */
export function LiveForm({ spec }: { spec: LiveFormSpec }) {
  const id = useId();
  const toast = useToast();
  const initial = Object.fromEntries(spec.fields.map((f) => [f.label, f.value]));
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next: Record<string, string> = {};
    for (const f of spec.fields) if (!f.readOnly && !f.optional && !values[f.label].trim()) next[f.label] = `${f.label} is required`;
    setErrors(next);
    if (Object.keys(next).length) return toast("Fix the highlighted fields first.", "error");
    setBusy(true);
    try {
      toast(await spec.submit(values));
    } catch (e) {
      toast(e instanceof Error ? e.message : "That did not work.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card" noValidate onSubmit={(e) => (e.preventDefault(), submit())}>
      <div className="form">
        {spec.fields.map((f, i) => (
          <div key={f.label} className="fld-wrap">
            <label htmlFor={`${id}-${i}`}>{f.label}</label>
            <input
              id={`${id}-${i}`}
              className="input"
              style={{ width: "100%" }}
              value={values[f.label]}
              readOnly={f.readOnly}
              aria-invalid={!!errors[f.label]}
              onChange={(e) => setValues((v) => ({ ...v, [f.label]: e.target.value }))}
            />
            {errors[f.label] && <div className="err">{errors[f.label]}</div>}
          </div>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn" type="submit" disabled={busy}>{busy ? "Working…" : spec.button ?? "Save"}</button>
        <button className="btn sec" type="button" onClick={() => setValues(initial)}>Reset</button>
      </div>
    </form>
  );
}
