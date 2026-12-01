type StatCardProps = {
  label: string;
  value: string | number;
  unit?: string;
};

export default function StatCard({ label, value, unit }: StatCardProps) {
  return (
    <div className="stat">
      <span className="muted">{label}</span>
      <strong>
        {value}
        {unit && <small> {unit}</small>}
      </strong>
    </div>
  );
}