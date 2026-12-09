type ToggleProps = {
  checked: boolean;
  onChange: (value: boolean) => void;
};

export function ApproxToggle({ checked, onChange }: ToggleProps) {
  return (
    <label className="approx-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>Valores aproximados (estimados, no exactos)</span>
    </label>
  );
}

export function ApproxBadge() {
  return (
    <span className="approx-badge" title="Valores estimados, no exactos">
      ≈ aprox.
    </span>
  );
}