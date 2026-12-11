"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  ArrowUpRight,
  Circle,
  Eraser,
  Minus,
  Pen,
  Square,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tool = "pen" | "line" | "arrow" | "rect" | "ellipse" | "eraser";
type Shape = {
  tool: Exclude<Tool, "eraser">;
  color: string;
  pts: number[];
  layer: string;
};

const COLORS = [
  "#ef4444",
  "#2563eb",
  "#16a34a",
  "#eab308",
  "#f97316",
  "#a855f7",
  "#ec4899",
  "#111827",
];
const TOOLS: [Tool, typeof Pen, string][] = [
  ["pen", Pen, "Pen"],
  ["line", Minus, "Line"],
  ["arrow", ArrowUpRight, "Arrow"],
  ["rect", Square, "Rectangle"],
  ["ellipse", Circle, "Circle"],
  ["eraser", Eraser, "Eraser (click a drawing)"],
];

function ShapeEl({ s, onErase }: { s: Shape; onErase?: () => void }) {
  const [x1, y1] = s.pts;
  const [x2, y2] = s.pts.slice(-2);
  const p = {
    stroke: s.color,
    strokeWidth: 3,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    onPointerDown: onErase,
    className: onErase ? "cursor-pointer" : undefined,
    style: { pointerEvents: onErase ? ("stroke" as const) : undefined },
  };
  if (s.tool === "pen") return <polyline points={s.pts.join(" ")} {...p} />;
  if (s.tool === "rect")
    return (
      <rect
        x={Math.min(x1, x2)}
        y={Math.min(y1, y2)}
        width={Math.abs(x2 - x1)}
        height={Math.abs(y2 - y1)}
        {...p}
      />
    );
  if (s.tool === "ellipse")
    return (
      <ellipse
        cx={(x1 + x2) / 2}
        cy={(y1 + y2) / 2}
        rx={Math.abs(x2 - x1) / 2}
        ry={Math.abs(y2 - y1) / 2}
        {...p}
      />
    );
  if (s.tool === "arrow") {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = (d: number) =>
      `${x2 - 14 * Math.cos(a + d)},${y2 - 14 * Math.sin(a + d)}`;
    return (
      <polyline
        points={`${x1},${y1} ${x2},${y2} ${h(0.5)} ${x2},${y2} ${h(-0.5)}`}
        {...p}
      />
    );
  }
  return <line x1={x1} y1={y1} x2={x2} y2={y2} {...p} />;
}

const Board = createContext<{
  active: boolean;
  tool: Tool;
  color: string;
  shapes: Shape[];
  setShapes: Dispatch<SetStateAction<Shape[]>>;
} | null>(null);

/** A drawing surface over its children. Put one inside each scroll container so drawings scroll with its content. */
export function DrawLayer({
  id = "main",
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const { active, tool, color, shapes, setShapes } = useContext(Board)!;
  const svg = useRef<SVGSVGElement>(null);
  const [draft, setDraft] = useState<Shape | null>(null);

  const at = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)];
  };
  const down = (e: React.PointerEvent) => {
    if (tool === "eraser") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft({ tool, color, pts: at(e), layer: id });
  };
  const move = (e: React.PointerEvent) => {
    if (!draft) return;
    const pt = at(e);
    setDraft({
      ...draft,
      pts:
        draft.tool === "pen"
          ? [...draft.pts, ...pt]
          : [...draft.pts.slice(0, 2), ...pt],
    });
  };
  const up = () => {
    if (draft && draft.pts.length > 2) setShapes((s) => [...s, draft]);
    setDraft(null);
  };

  return (
    <div className={cn("relative", className)}>
      {children}
      <svg
        ref={svg}
        data-no-highlight
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={cn(
          "absolute inset-0 z-20 h-full w-full touch-none",
          active
            ? tool === "eraser"
              ? ""
              : "cursor-crosshair"
            : "pointer-events-none",
        )}
      >
        {shapes.map(
          (s, i) =>
            s.layer === id && (
              <ShapeEl
                key={i}
                s={s}
                onErase={
                  active && tool === "eraser"
                    ? () => setShapes((all) => all.filter((x) => x !== s))
                    : undefined
                }
              />
            ),
        )}
        {draft && <ShapeEl s={draft} />}
      </svg>
    </div>
  );
}

// shortcut: drawings live in memory only and clear on part change (keyed by part); persist them if teachers ask.
/** Holds the tools and drawings for the DrawLayers inside it, and shows the toolbar while active. */
export default function TeacherBoard({
  active,
  onClose,
  children,
}: {
  active: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0]);

  return (
    <Board.Provider value={{ active, tool, color, shapes, setShapes }}>
      {children}
      {active && (
        <div
          role="toolbar"
          aria-label="Teacher tools"
          data-no-highlight
          className="fixed bottom-24 left-1/2 z-50 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-2 shadow-xl"
        >
          <span className="px-2 text-[11px] font-black tracking-widest text-primary">
            TEACHER
          </span>
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Colour ${c}`}
              aria-pressed={color === c}
              onClick={() => {
                setColor(c);
                if (tool === "eraser") setTool("pen");
              }}
              style={{ background: c }}
              className={cn(
                "h-6 w-6 rounded-full border-2 border-white shadow ring-offset-1 dark:border-card",
                color === c && "ring-2 ring-foreground",
              )}
            />
          ))}
          <span className="mx-1 h-6 w-px bg-border" />
          {TOOLS.map(([t, Icon, label]) => (
            <button
              key={t}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={tool === t}
              onClick={() => setTool(t)}
              className={cn(
                "rounded-md p-2 hover:bg-muted",
                tool === t && "bg-primary/15 text-primary ring-1 ring-primary",
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-border" />
          <button
            type="button"
            title="Undo"
            aria-label="Undo"
            onClick={() => setShapes((s) => s.slice(0, -1))}
            className="rounded-md p-2 hover:bg-muted"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Clear drawings"
            aria-label="Clear drawings"
            onClick={() => setShapes([])}
            className="rounded-md p-2 hover:bg-muted"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Exit teacher mode"
            aria-label="Exit teacher mode"
            onClick={onClose}
            className="rounded-md p-2 hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </Board.Provider>
  );
}
