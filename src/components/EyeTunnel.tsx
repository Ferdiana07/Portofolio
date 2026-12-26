export default function EyeTunnel() {
  return (
    <div className="eye-tunnel" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => (
        <i key={i} style={{ width: `${(11 * 1.31 ** i).toFixed(3)}%` }} />
      ))}
    </div>
  );
}
