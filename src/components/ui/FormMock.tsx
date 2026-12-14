import { useId, useState } from "react";
import { useToast } from "./Toast";

/**
 * Editable form with real validation. Nothing is stored: the console is a design mock, and the
 * confirmation says so instead of pretending a save happened.
 */
export function FormMock({ fields }: { fields: [string, string][] }) {
  const id = useId();
  const toast = useToast();
  const initial = Object.fromEntries(fields);
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const next: Record<string, string> = {};
    for (const [label] of fields) if (!values[label].trim()) next[label] = `${label} is required`;
    setErrors(next);
    if (Object.keys(next).length) toast("Fix the highlighted fields first.", "error");
    else toast("Checked. This design mock does not store changes.");
  };
  const reset = () => {
    setValues(initial);
    setErrors({});
  };

  return (
    <form className="card" noValidate onSubmit={(e) => (e.preventDefault(), save())}>
      <div className="form">
        {fields.map(([label], i) => (
          <div key={label} className="fld-wrap">
            <label htmlFor={`${id}-${i}`}>{label}</label>
            <input
              id={`${id}-${i}`}
              className="input"
              style={{ width: "100%" }}
              value={values[label]}
              aria-invalid={!!errors[label]}
              aria-describedby={errors[label] ? `${id}-${i}-e` : undefined}
              onChange={(e) => setValues((v) => ({ ...v, [label]: e.target.value }))}
            />
            {errors[label] && <div className="err" id={`${id}-${i}-e`}>{errors[label]}</div>}
          </div>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn" type="submit">Save</button>
        <button className="btn sec" type="button" onClick={reset}>Reset</button>
      </div>
    </form>
  );
}
