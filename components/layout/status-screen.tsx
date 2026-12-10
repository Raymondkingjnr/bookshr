import { Logo } from "@/components/logo";

type StatusScreenProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** "missing": a gap on the shelf (404). "fallen": a toppled book (errors). */
  illustration: "missing" | "fallen";
  /** Show the logo above the illustration, for screens rendered without the site header. */
  withLogo?: boolean;
  children?: React.ReactNode;
};

// Shared layout for the 404 and error screens.
export function StatusScreen({ eyebrow, title, description, illustration, withLogo, children }: StatusScreenProps) {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-16 text-center sm:py-24">
      {withLogo && (
        <div className="mb-10">
          <Logo />
        </div>
      )}
      <Shelf variant={illustration} />
      <p className="mt-8 text-xs font-semibold tracking-widest text-accent-500 uppercase">{eyebrow}</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance text-gray-900 sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-gray-500">{description}</p>
      {children && <div className="mt-8 flex w-full flex-col items-center gap-6">{children}</div>}
    </section>
  );
}

// Book spines: [x, y, width, colour class]. Every book stands on the shelf at y = 118.
const BOOKS: [number, number, number, string][] = [
  [28, 42, 22, "fill-cover-teal"],
  [52, 30, 18, "fill-cover-ochre"],
  [72, 48, 26, "fill-cover-navy"],
  [142, 34, 20, "fill-cover-rust"],
  [164, 46, 24, "fill-cover-plum"],
];

function Shelf({ variant }: { variant: "missing" | "fallen" }) {
  return (
    <svg aria-hidden viewBox="0 0 240 140" className="w-56 sm:w-64">
      <ellipse cx="120" cy="128" rx="116" ry="8" className="fill-cream-100" />

      {BOOKS.map(([x, y, w, fill]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={118 - y} rx="2.5" className={fill} />
          <rect x={x + 4} y={y + 10} width={w - 8} height="3" rx="1.5" className="fill-white/40" />
          <rect x={x + 4} y={102} width={w - 8} height="3" rx="1.5" className="fill-white/40" />
        </g>
      ))}

      {/* Leaning book at the end of the row */}
      <g transform="rotate(-14 212 118)">
        <rect x="192" y="50" width="20" height="68" rx="2.5" className="fill-cover-forest" />
        <rect x="196" y="60" width="12" height="3" rx="1.5" className="fill-white/40" />
      </g>

      {variant === "missing" ? (
        <g>
          <rect
            x="104"
            y="40"
            width="34"
            height="78"
            rx="3"
            strokeWidth="2"
            strokeDasharray="5 4"
            className="fill-none stroke-gray-300"
          />
          <text x="121" y="88" textAnchor="middle" className="fill-gray-300 text-[26px] font-bold">
            ?
          </text>
        </g>
      ) : (
        <g>
          <rect x="102" y="102" width="38" height="16" rx="2.5" className="fill-accent-500" />
          <rect x="108" y="108" width="26" height="3" rx="1.5" className="fill-white/40" />
          <path
            d="M112 90l4 5M124 86v6M134 90l-4 5"
            strokeWidth="2"
            strokeLinecap="round"
            className="stroke-accent-500"
          />
        </g>
      )}

      <rect x="10" y="118" width="220" height="7" rx="2" className="fill-primary-600" />
    </svg>
  );
}
