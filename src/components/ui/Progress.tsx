export function ProgressList({ items }: { items: [string, number][] }) {
  return (
    <div className="card">
      <h4>Progress</h4>
      {items.map(([label, pct]) => (
        <div key={label} className="prog">
          <div className="prog-head">
            <span>{label}</span>
            <span>{pct}%</span>
          </div>
          <div className="bar">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
