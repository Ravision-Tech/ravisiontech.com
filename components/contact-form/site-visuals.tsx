import { SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const NAVY = "#28335d";
const TEAL_DARK = "#23525e";
const BRAND = "var(--brand)";
const BRAND_LIGHT = "var(--brand-light)";

const PALETTES = [
  { sky: NAVY, hill: BRAND, sun: BRAND_LIGHT },
  { sky: TEAL_DARK, hill: BRAND, sun: BRAND_LIGHT },
  { sky: BRAND, hill: NAVY, sun: "#f5f5f5" },
  { sky: TEAL_DARK, hill: BRAND_LIGHT, sun: BRAND },
];

const Art = ({ children, background }: { children: React.ReactNode; background: string }) => (
  <svg viewBox="0 0 108 66" preserveAspectRatio="xMidYMid slice" className="h-full w-full" style={{ background }}>
    {children}
  </svg>
);

export const Landscape = ({ variant = 0 }: { variant?: number }) => {
  const { sky, hill, sun } = PALETTES[variant % PALETTES.length];
  return (
    <Art background={sky}>
      <circle cx="36" cy="19" r="8" fill={sun} />
      <path d="M0 46C11 35 23 36 40 51S84 59 108 38V66H0z" fill={hill} />
    </Art>
  );
};

// [indent, width, color] of each line
const CODE_LINES: [number, number, string][] = [
  [0, 34, BRAND],
  [6, 22, "#f5f5f5"],
  [12, 40, BRAND_LIGHT],
  [12, 26, "#6b7bb8"],
  [18, 34, "#f5f5f5"],
  [12, 18, BRAND],
  [6, 30, "#6b7bb8"],
  [0, 12, BRAND],
];

export const Code = ({ variant = 0, large = false }: { variant?: number; large?: boolean }) => {
  const lines = large ? CODE_LINES : CODE_LINES.slice(0, 5).map((_, i) => CODE_LINES[(i + variant * 2) % 8]);
  const step = large ? 6.6 : 10;
  return (
    <Art background="#18252d">
      {lines.map(([indent, width, color], i) => (
        <rect
          key={i}
          x={12 + indent}
          y={8 + i * step}
          width={width}
          height={large ? 2.6 : 4}
          rx="1.2"
          fill={color}
          className="animate-sketch"
          style={{ animationDelay: `${0.1 + i * 0.07}s` }}
        />
      ))}
    </Art>
  );
};

const PRODUCTS = [
  <g key="bag">
    <path d="M46 28v-5a8 8 0 0 1 16 0v5" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M38 27h32l2 26a2 2 0 0 1-2 2H38a2 2 0 0 1-2-2z" fill="currentColor" />
  </g>,
  <g key="mug">
    <path d="M62 26h5a7 7 0 0 1 0 14h-5" fill="none" stroke="currentColor" strokeWidth="3" />
    <rect x="38" y="20" width="26" height="30" rx="5" fill="currentColor" />
  </g>,
  <g key="lamp" fill="currentColor">
    <path d="M42 33l7-17h10l7 17z" />
    <rect x="52.5" y="33" width="3" height="16" />
    <rect x="45" y="48" width="18" height="4" rx="2" />
  </g>,
  <g key="bottle" fill="currentColor">
    <rect x="49" y="12" width="10" height="7" rx="1.5" />
    <path d="M50 21h8v5a8 8 0 0 1 5 7v18a3 3 0 0 1-3 3H48a3 3 0 0 1-3-3V33a8 8 0 0 1 5-7z" />
  </g>,
];
const PRODUCT_COLORS = [
  [NAVY, BRAND],
  [BRAND, NAVY],
  [TEAL_DARK, BRAND_LIGHT],
  [BRAND_LIGHT, TEAL_DARK],
];

export const Product = ({ variant = 0 }: { variant?: number }) => {
  const [background, color] = PRODUCT_COLORS[variant % PRODUCT_COLORS.length];
  return (
    <Art background={background}>
      <g style={{ color }}>{PRODUCTS[variant % PRODUCTS.length]}</g>
    </Art>
  );
};

const CHART_LINES = ["M0 54C20 52 30 44 46 42S76 28 108 12", "M0 50C18 54 34 36 52 38S84 20 108 16"];

export const Chart = ({ variant = 0 }: { variant?: number }) => {
  const line = CHART_LINES[variant % CHART_LINES.length];
  return (
    <Art background={variant % 2 ? TEAL_DARK : NAVY}>
      <g className="animate-sketch" style={{ animationDelay: "0.15s", animationDuration: "0.9s" }}>
        <path d={`${line}V66H0z`} fill={BRAND} opacity="0.35" />
        <path d={line} fill="none" stroke={BRAND_LIGHT} strokeWidth="3" />
      </g>
    </Art>
  );
};

const QUESTION_TILTS = [0, -10, 8, -6, 12];

export const QuestionMark = ({ variant = 0 }: { variant?: number }) => {
  const { sky, sun } = PALETTES[variant % PALETTES.length];
  return (
    <Art background={sky}>
      <text
        x="54"
        y="53"
        textAnchor="middle"
        fontSize="56"
        fontWeight="800"
        fill={sun}
        transform={`rotate(${QUESTION_TILTS[variant % QUESTION_TILTS.length]} 54 33)`}
      >
        ?
      </text>
    </Art>
  );
};

export const Blocks = () => (
  <Art background={NAVY}>
    <rect y="58" width="108" height="8" fill={TEAL_DARK} />
    <rect x="26" y="40" width="18" height="18" fill={BRAND} />
    <path d="M46 58V40h26v18h-6a7 7 0 0 0-14 0z" fill="#f5f5f5" />
    <rect x="74" y="40" width="18" height="18" fill={BRAND_LIGHT} />
    <path d="M26 38l9-15 9 15z" fill={BRAND_LIGHT} />
    <rect x="50" y="22" width="18" height="16" fill={BRAND} />
    <path d="M48 20L59 6l11 14z" fill="#f5f5f5" />
    <circle cx="83" cy="31" r="7" fill={BRAND} />
  </Art>
);

const BLOCK_SHAPES = [
  <path key="roof" d="M34 50l20-34 20 34z" />,
  <path key="arch" d="M34 50V18h40v32H64a10 10 0 0 0-20 0z" />,
  <circle key="ball" cx="54" cy="33" r="18" />,
  <path key="steps" d="M32 50V38h14V27h14V16h16v34z" />,
];

export const Block = ({ variant = 0 }: { variant?: number }) => {
  const [background, color] = PRODUCT_COLORS[variant % PRODUCT_COLORS.length];
  return (
    <Art background={background}>
      <g fill={color}>{BLOCK_SHAPES[variant % BLOCK_SHAPES.length]}</g>
    </Art>
  );
};

export const SearchResults = ({ address }: { address: string }) => (
  <div className="flex h-full flex-col gap-[0.9em] bg-surface-elevated p-[1.4em]">
    <div className="flex h-[2.4em] shrink-0 items-center gap-[0.6em] rounded-full border border-border-bolder bg-surface-page px-[1em] text-muted-foreground">
      <SearchIcon className="h-[1.1em] w-[1.1em] text-primary" />
      best near me
    </div>
    {[1, 2, 3].map((rank) => (
      <div
        key={rank}
        className={cn(
          "flex items-center gap-[0.9em] rounded-[0.6em] px-[0.9em]",
          rank === 1 ? "h-[5em] border border-primary bg-surface-page" : "h-[2.6em] opacity-50"
        )}
      >
        <span className={cn("font-bold", rank === 1 ? "text-[1.8em] text-primary" : "text-muted-foreground")}>
          {rank}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[0.5em]">
          {rank === 1 && <span className="truncate text-[1.2em] font-bold text-foreground">{address}</span>}
          <span className="h-[0.4em] w-4/5 rounded-full bg-[var(--text-muted)]" />
          {rank === 1 && <span className="h-[0.4em] w-3/5 rounded-full bg-[var(--text-muted)]" />}
        </div>
      </div>
    ))}
  </div>
);
