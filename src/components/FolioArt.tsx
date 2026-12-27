// Stable coordinates across server render, hydration and changes of chapter.
function Motes({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <i key={i} style={{
      left: (i * 37.6 % 100) + "%", top: (i * 47.2 % 100) + "%",
      animationDuration: (9 + i % 7) + "s", animationDelay: -i * 3.8 + "s",
    }} />
  ));
}

export function StudioLight() {
  return (
    <div className="studio-daylight" aria-hidden="true">
      <div className="sill-shadow" />
      <div className="sprig-shadow" />
      <Motes count={18} />
    </div>
  );
}

// A copperplate contour repeated at different elevations. The darker lower
// edges give each ridge the depth of a separate sheet of dyed paper.
function Relief() {
  return (
    <svg viewBox="0 0 640 840" className="relief" fill="none">
      <defs>
        <path id="hill" vectorEffect="non-scaling-stroke" d="M-152 40C-147 8-123 7-117-12S-127-45-90-67Q-61-78-53-98C-40-118-27-108-9-135S48-182 79-149S69-120 106-96Q128-82 116-57C100-26 163-30 148 9S105 39 100 63C96 78 47 73 38 100S15 104-2 123C-36 161-55 111-76 109S-122 112-129 81Q-128 60-152 40Z" />
        <linearGradient id="ridge" x2=".55" y2="1">
          <stop stopColor="#d4ce92" stopOpacity=".22" />
          <stop offset=".46" stopColor="#5a8869" stopOpacity=".13" />
          <stop offset="1" stopColor="#091f1d" stopOpacity=".27" />
        </linearGradient>
        <pattern id="grid" width="70" height="70" patternUnits="userSpaceOnUse">
          <path d="M70 0H0V70M30 35H40M35 30V40" stroke="#d0d5aa" strokeWidth=".8" />
        </pattern>
        <g id="summit">
          {Array.from({ length: 22 }, (_, i) => {
            const scale = (1.12 - i * .048).toFixed(3);
            const major = i % 4 === 0;
            return (
              <g key={i} transform={`translate(${-i * 1.1} ${i * .63}) rotate(${i * 2}) scale(${scale})`}>
                {major && <use href="#hill" y="4" stroke="#091c16" strokeWidth="3" opacity=".35" />}
                <use href="#hill" fill={major ? "url(#ridge)" : "none"} stroke={major ? "#bfc39a" : "#a4bd9d"} strokeOpacity={major ? ".7" : ".44"} strokeWidth={major ? ".95" : ".65"} />
              </g>
            );
          })}
        </g>
      </defs>
      <g opacity=".65">
        <use href="#summit" transform="translate(72 642) rotate(29) scale(1.18 1.79)" />
        <use href="#summit" transform="translate(565 460) rotate(14) scale(.91 1.41)" />
        <use href="#summit" transform="translate(146 60) rotate(65) scale(.93 1.56)" />
      </g>
      <use href="#summit" transform="translate(383 192) rotate(-44) scale(1.12 1.48)" />
      <use href="#summit" transform="translate(312 597) rotate(31) scale(1.09 1.37)" />
      <path fill="url(#grid)" opacity=".24" d="M0 0h640v840H0Z" />
      <path className="trail-path" d="M422 729C430 661 332 673 351 610S411 542 339 499S177 453 202 391S357 389 385 333S267 254 371 195" stroke="#f6db9e" strokeWidth="1.7" strokeDasharray="3 6" strokeLinecap="round"/>
      {[[422,729],[351,610],[339,499],[202,391],[385,333],[371,195]].map(([x,y]) => (
        <circle key={y} cx={x} cy={y} r="4.5" fill="#284535" stroke="#f6db9e" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

const graduations = Array.from({ length: 60 }, (_, i) => {
  const angle = i * Math.PI / 30;
  const r = i % 5 ? 177 : 166;
  const at = (radius: number) => [Math.cos(angle), Math.sin(angle)].map(n => Math.round(n * radius)).join(" ");
  return `M${at(r)}L${at(184)}`;
}).join("");

function Observatory() {
  return (
    <div className="observatory">
      <svg className="meridians" viewBox="-220 -220 440 440" stroke="currentColor" fill="none">
        <circle r="188" opacity=".68" />
        <circle r="157" opacity=".45" />
        <path d={graduations} />
        {[0, 90, 180, 270].map(angle => (
          <path key={angle} transform={`rotate(${angle})`} d="M0 -204 3 -190 0 -179 -3 -190Z" fill="currentColor" />
        ))}
        <g className="lunar-hand">
          <path d="M-143 65 A157 157 0 0 1 -111 -111" strokeWidth="2" />
          <circle cx="-111" cy="-111" r="5" fill="#ffe5ad" />
          <circle cx="-111" cy="-111" r="10" opacity=".6" />
        </g>
      </svg>
      <div className="lunar-plate"><div className="terminator" /></div>
    </div>
  );
}

// One sticky backdrop across the last three chapters keeps native scrolling
// and the text's focus order intact, even during the longest transitions.
export function Landscape() {
  return (
    <div className="landscape" aria-hidden="true">
      <div className="night-paper" />
      <div className="firmament">
        <Motes count={32} />
        <div className="star-dust"><Motes count={18} /></div>
        <svg viewBox="0 0 280 150" className="constellation" fill="currentColor">
          <path d="M8 93 63 35 113 62 173 47 221 100 262 79 239 132 221 100" stroke="currentColor" strokeWidth=".8" fill="none" />
          {[[8,93],[63,35],[113,62],[173,47],[221,100],[262,79],[239,132]].map(([cx,cy], index) => (
            <circle key={cx} cx={cx} cy={cy} r={index % 3 === 1 ? 3 : 1.6} />
          ))}
        </svg>
      </div>
      <div className="map-veil">
        <div className="terrain">
          <Relief />
          <svg className="trail-mark" viewBox="-25 -25 50 50" fill="#ffe1a3">
            <circle r="24" fill="#244438" stroke="#f4d393" />
            <circle className="trail-light" r="23.5" />
            <path d="M0-20C2-5 4-2 17 0 4 2 2 5 0 20-2 5-4 2-17 0-4-2-2-5 0-20Z" />
          </svg>
        </div>
        <div className="pollen"><Motes count={17} /></div>
      </div>
      <Observatory />
      <div className="eclipse" />
      <div className="nightfall" />
    </div>
  );
}
