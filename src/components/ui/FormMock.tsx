export function FormMock({ fields }: { fields: [string, string][] }) {
  return (
    <div className="card">
      <div className="form">
        {fields.map(([label, value]) => (
          <div key={label}>
            <label>{label}</label>
            <div className="fld">{value}</div>
          </div>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn" type="button">
          Save
        </button>
        <button className="btn sec" type="button">
          Cancel
        </button>
      </div>
    </div>
  );
}
