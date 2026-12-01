type ProgressBarProps = {
  value: number;
  max: number;
  label?: string;
};

export default function ProgressBar({ value, max, label }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="progress">
      {label && (
        <div className="progress-header">
          <span>{label}</span>
          <span className="muted">
            {value}/{max} · {percent}%
          </span>
        </div>
      )}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}