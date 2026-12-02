import { outline, wing, svgPath } from "./emblemGeometry";
import type { SceneVariant } from "./SceneSlot";

export function StaticEmblem({ variant }: { variant: SceneVariant }) {
  const metal = "emblem-metal-" + variant;
  const plate = "emblem-plate-" + variant;
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 140 120" className="h-[87%] w-[90%] max-w-[440px]" aria-hidden="true">
        <defs>
          <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#efefef" /><stop offset=".5" stopColor="#a4a4a4" /><stop offset=".75" stopColor="#e2e2e2" /><stop offset="1" stopColor="#777" />
          </linearGradient>
          <linearGradient id={plate} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#303030" /><stop offset="1" stopColor="#111" />
          </linearGradient>
        </defs>
        <rect x="6" y="9" width="128" height="105" rx="3" fill="#090909" />
        <rect x="5" y="5" width="128" height="105" rx="3" fill={`url(#${plate})`} stroke="#666" strokeWidth=".5" />
        <rect x="8" y="8" width="122" height="99" rx="2" fill="#171717" stroke="#3a3a3a" strokeWidth=".5" />
        {[12, 126].flatMap(x => [12, 103].map(y => <circle key={x + ":" + y} cx={x} cy={y} r="1.3" fill="#888" />))}
        <g transform="translate(16 7)">
          <path d={svgPath(outline)} fill="#555" transform="translate(0 3)" />
          <path d={svgPath(outline)} fill={`url(#${metal})`} stroke="#eee" strokeWidth=".55" />
          <path d={svgPath(wing)} fill="#808080" stroke="#bdbdbd" strokeWidth=".5" />
          <circle cx="79" cy="20" r="1.25" fill="#151515" />
        </g>
        <path d="M57 101H81" stroke="#999" strokeWidth=".6" />
      </svg>
    </div>
  );
}
