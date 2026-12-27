export default function EyeTunnel({ compact = false }: { compact?: boolean }) {
  // The return tunnel crosses a second zoom. Bound its paint surface to one
  // disc instead of compositing off-screen rings several viewports wide.
  if (compact) return (
    <div className="eye-tunnel" aria-hidden="true">
      <svg viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor" strokeWidth="1.6">
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} r={(55 * 1.31 ** i).toFixed(2)} opacity={1 - i * .085} />
        ))}
      </svg>
    </div>
  );
  return (
    <div className="eye-tunnel" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => (
        <i key={i} style={{ width: `${(11 * 1.31 ** i).toFixed(3)}%` }} />
      ))}
    </div>
  );
}
