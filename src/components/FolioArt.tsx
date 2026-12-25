// Stable coordinates across server render, hydration and changes of chapter.
function Motes({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <i key={i} style={{
      left: (i * 37.6 % 100) + "%", top: (i * 47.2 % 100) + "%",
      animationDuration: (9 + i % 7) + "s", animationDelay: -i * 3.8 + "s",
    }} />
  ));
}

export function StudioLight({ ivy = false }: { ivy?: boolean }) {
  return (
    <div className="studio-daylight" aria-hidden="true">
      <div className="sill-shadow" />
      <div className="sprig-shadow" />
      {ivy && <div className="hanging-ivy" />}
      <Motes count={ivy ? 26 : 18} />
    </div>
  );
}

export function WindowLight() {
  return (
    <div className="window-light" aria-hidden="true">
      <div><Motes count={24} /></div>
    </div>
  );
}

export function SurveyLines() {
  return (
    <svg className="survey" viewBox="-300 -300 600 600" aria-hidden="true" fill="none" stroke="currentColor">
      {Array.from({ length: 28 }, (_, i) => (
        <path key={i} strokeWidth={i % 5 ? .6 : 1.5}
          transform={`rotate(${i * 2.2}) scale(${(.56 + i * .027).toFixed(3)})`}
          d="M-220 40C-271 -10 -256 -94 -195 -123S-89 -113 -60 -170S41 -259 102 -186S146 -130 204 -94S241 26 183 64S112 115 107 170S6 250 -43 214S-67 159 -130 156S-171 91 -220 40Z" />
      ))}
    </svg>
  );
}

export function NightSky() {
  return (
    <div className="observatory" aria-hidden="true">
      <div className="night-air">
        <svg viewBox="0 0 480 300" fill="none" stroke="currentColor">
          <path d="M9 253 80 195 137 211 241 101 342 128 445 61 398 178 342 128M398 178 310 239 241 101" strokeWidth=".7" />
          {[[9,253],[80,195],[137,211],[241,101],[342,128],[445,61],[398,178],[310,239]].map(([cx,cy],i) =>
            <circle key={cx} cx={cx} cy={cy} r={i % 3 ? 2 : 4} fill="currentColor" />)}
        </svg>
        <span /><span />
        <div className="star-field">
          {Array.from({ length: 44 }, (_, i) => (
            <i key={i} style={{
              left: (i * 2317 % 100) + "%", top: ((i * i * 13 + i * 3) % 101) + "%",
              animationDelay: -i * .61 + "s",
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const dial = Array.from({ length: 180 }, (_, i) => {
  const a = i * Math.PI / 90;
  const length = i % 15 === 0 ? 23 : i % 5 === 0 ? 14 : 6;
  const point = (r: number) => [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)].join(" ");
  return `M${point(272)}L${point(272 - length)}`;
}).join("");

export function Passages() {
  return (
    <div className="passages" aria-hidden="true">
      <div className="oil-pass" hidden>
        {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
      </div>
      <div className="eclipse-pass" hidden>
        <div className="night-ground" />
        <div className="sky-window">
          <div className="brass-limb">
            <svg viewBox="-300 -300 600 600" fill="none" stroke="currentColor">
              <circle r="276" /><circle r="247" />
              <path d={dial} />
              {Array.from({length: 12}, (_, i) => (
                <g key={i} transform={`rotate(${i * 30})`}>
                  <text y="-223" fontSize="13" fill="currentColor" stroke="none" textAnchor="middle">{i * 30}°</text>
                  <path d="M0 -258l-4 10h8Z" fill="currentColor" />
                </g>
              ))}
            </svg>
          </div>
          <div className="armillary">
            <i /><i /><i />
          </div>
        </div>
        <div className="lunar-disk" />
      </div>
      <div className="paper-pass" hidden><div /></div>
    </div>
  );
}
