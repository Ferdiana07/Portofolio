export function CloudPass() {
  return (
    <div className="cloud-pass" aria-hidden="true">
      <div className="cloud-bank"><i /><i /><i /></div>
      <div className="cloud-dust">
        {Array.from({ length: 96 }, (_, i) => (
          <i key={i} style={{
            left: `${(i * 61.803) % 100}%`,
            top: `${(i * 39.7 + i * i * 1.71) % 100}%`,
            width: 1 + (i * 13 % 5) * .7,
            opacity: .36 + (i % 7) * .1,
          }} />
        ))}
      </div>
    </div>
  );
}

// Position, wingspan and bank angle within the open sky above the hills.
const swallows = [
  [4, 62, 14, -14], [23, 37, 19, 9], [46, 51, 11, 18],
  [52, 16, 14, -9], [74, 31, 10, 13], [83, 5, 8, -12], [34, 78, 8, -6],
];

export function Swallows() {
  return (
    <div className="swallows" aria-hidden="true">
      {swallows.map(([x, y, width, tilt], i) => (
        <svg key={i} viewBox="0 0 100 60" style={{
          left: `${x}%`, top: `${y}%`, width: `${width}%`, rotate: `${tilt}deg`,
          animationDelay: `-${i * 1.67}s`, animationDuration: `${6 + i % 4}s`,
        }}>
          <g style={{ animationDelay: `-${i * .37}s`, animationDuration: `${2.3 + i * .21}s` }}>
            <path d="M50 34Q43 15 30 13Q14 10 0 0Q8 13 28 20L46 38ZM50 34Q61 10 76 9Q90 7 100 1Q93 11 79 16L54 38Z" />
          </g>
          <path d="M43 31Q50 26 57 31L54 38L61 48L50 41L38 49L46 37Z" />
        </svg>
      ))}
    </div>
  );
}

// Stable phases keep the same gust in view when the user changes profile tabs.
const leaves = Array.from({ length: 88 }, (_, i) => {
  const duration = 16 + (i * 7) % 15;
  const phase = (i * .618034) % 1;
  return {
    left: `${(i * 43.27) % 122}%`,
    width: `${.52 + (i * 17 % 23) / 30}em`,
    animationDuration: `${duration}s`,
    animationDelay: `-${phase * duration}s`,
  };
});

export function OliveLeaves() {
  return (
    <div className="olive-leaves" aria-hidden="true">
      {leaves.map((style, i) => <i key={i} style={style}><span style={{ rotate: `${(i * 137) % 360}deg` }} /></i>)}
    </div>
  );
}
