"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { SEQUENCES, type Sequence, type SequenceStep } from "@/lib/architecture-data";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Color mapping for participant types
function getParticipantColor(name: string) {
  const userUi = ["User", "UI"];
  const coreLoop = ["B9Y", "Dy", "REPL", "FV8"];
  const api = ["API"];
  // Everything else: Context, Tools, Hooks, Session

  if (userUi.includes(name)) return { bg: "bg-emerald-500/20", border: "border-emerald-500/50", text: "text-emerald-400", line: "#34d399" };
  if (coreLoop.includes(name)) return { bg: "bg-amber-500/20", border: "border-amber-500/50", text: "text-amber-400", line: "#fbbf24" };
  if (api.includes(name)) return { bg: "bg-blue-500/20", border: "border-blue-500/50", text: "text-blue-400", line: "#60a5fa" };
  return { bg: "bg-zinc-500/20", border: "border-zinc-500/50", text: "text-zinc-400", line: "#a1a1aa" };
}

// Derive unique participants in order of first appearance
function getParticipants(steps: SequenceStep[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const step of steps) {
    if (!seen.has(step.from)) { seen.add(step.from); result.push(step.from); }
    if (!seen.has(step.to)) { seen.add(step.to); result.push(step.to); }
  }
  return result;
}

const COLUMN_WIDTH = 120;
const ROW_HEIGHT = 56;
const HEADER_HEIGHT = 48;
const TOP_PADDING = 16;

function SequenceDiagramView({ sequence }: { sequence: Sequence }) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const participants = useMemo(() => getParticipants(sequence.steps), [sequence.steps]);
  const totalSteps = sequence.steps.length;

  const svgWidth = participants.length * COLUMN_WIDTH;
  const svgHeight = HEADER_HEIGHT + TOP_PADDING + totalSteps * ROW_HEIGHT + 24;

  const getX = useCallback(
    (name: string) => {
      const idx = participants.indexOf(name);
      return idx * COLUMN_WIDTH + COLUMN_WIDTH / 2;
    },
    [participants]
  );

  const play = useCallback(() => {
    setVisibleCount(0);
    setIsPlaying(true);
  }, []);

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsPlaying(false);
    setVisibleCount(0);
  }, []);

  // Sequential animation driver
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleCount >= totalSteps) {
      setIsPlaying(false);
      return;
    }
    timerRef.current = setTimeout(() => {
      setVisibleCount((c) => c + 1);
    }, 400);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, visibleCount, totalSteps]);

  // Show all steps initially (no animation until Play is clicked)
  const showAll = !isPlaying && visibleCount === 0;
  const stepsToShow = showAll ? totalSteps : visibleCount;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={play} disabled={isPlaying}>
          <Play className="size-3.5" data-icon="inline-start" />
          Play
        </Button>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw className="size-3.5" data-icon="inline-start" />
          Reset
        </Button>
        <span className="text-xs text-muted-foreground ml-auto">
          {stepsToShow} / {totalSteps} steps
        </span>
      </div>

      {/* Horizontally scrollable on small screens */}
      <div className="overflow-x-auto rounded-lg border border-border bg-zinc-950/50 p-4">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="min-w-max"
          >
            <defs>
              <marker
                id="arrowhead-right"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#a1a1aa" />
              </marker>
              <marker
                id="arrowhead-left"
                markerWidth="8"
                markerHeight="6"
                refX="1"
                refY="3"
                orient="auto"
              >
                <polygon points="8 0, 0 3, 8 6" fill="#a1a1aa" />
              </marker>
            </defs>

            {/* Lifeline dashed lines */}
            {participants.map((p) => {
              const x = getX(p);
              return (
                <line
                  key={`lifeline-${p}`}
                  x1={x}
                  y1={HEADER_HEIGHT}
                  x2={x}
                  y2={svgHeight}
                  stroke="#27272a"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Participant headers */}
            {participants.map((p) => {
              const x = getX(p);
              const color = getParticipantColor(p);
              return (
                <g key={`header-${p}`}>
                  <rect
                    x={x - 48}
                    y={4}
                    width={96}
                    height={36}
                    rx={6}
                    fill="none"
                    stroke={color.line}
                    strokeWidth={1.5}
                    opacity={0.6}
                  />
                  <rect
                    x={x - 48}
                    y={4}
                    width={96}
                    height={36}
                    rx={6}
                    fill={color.line}
                    opacity={0.1}
                  />
                  <text
                    x={x}
                    y={26}
                    textAnchor="middle"
                    fill={color.line}
                    fontSize={12}
                    fontWeight={600}
                    fontFamily="var(--font-mono, monospace)"
                  >
                    {p}
                  </text>
                </g>
              );
            })}

            {/* Steps (arrows + labels) */}
            <AnimatePresence>
              {sequence.steps.slice(0, stepsToShow).map((step, i) => {
                const y = HEADER_HEIGHT + TOP_PADDING + i * ROW_HEIGHT + ROW_HEIGHT / 2;
                const fromX = getX(step.from);
                const toX = getX(step.to);
                const isSelfLoop = step.from === step.to;

                return (
                  <StepRow
                    key={`${sequence.id}-step-${i}`}
                    step={step}
                    index={i}
                    y={y}
                    fromX={fromX}
                    toX={toX}
                    isSelfLoop={isSelfLoop}
                    showAll={showAll}
                  />
                );
              })}
            </AnimatePresence>
          </svg>
      </div>

      {/* Step detail list for accessibility / mobile */}
      <div className="space-y-1.5 md:hidden">
        {sequence.steps.slice(0, stepsToShow).map((step, i) => (
          <div key={i} className="flex items-start gap-2 text-xs border-l-2 border-zinc-700 pl-3 py-1">
            <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
              {i + 1}
            </Badge>
            <div>
              <span className="text-zinc-300">
                {step.from} → {step.to}
              </span>
              <span className="text-muted-foreground"> — {step.label}</span>
              <p className="text-muted-foreground mt-0.5">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Individual step row with tooltip
function StepRow({
  step,
  index,
  y,
  fromX,
  toX,
  isSelfLoop,
  showAll,
}: {
  step: SequenceStep;
  index: number;
  y: number;
  fromX: number;
  toX: number;
  isSelfLoop: boolean;
  showAll: boolean;
}) {
  const goesRight = toX >= fromX;
  const markerId = goesRight ? "url(#arrowhead-right)" : "url(#arrowhead-left)";
  const labelX = isSelfLoop ? fromX + 60 : (fromX + toX) / 2;
  const labelY = y - 8;

  // Pad arrows so they don't overlap the lifeline center
  const pad = 4;
  const lineFromX = isSelfLoop ? fromX + pad : goesRight ? fromX + pad : fromX - pad;
  const lineToX = isSelfLoop ? fromX + pad : goesRight ? toX - pad : toX + pad;

  const [hovered, setHovered] = useState(false);

  return (
    <motion.g
      initial={showAll ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: showAll ? 0 : 0.05 }}
      className="cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Step number */}
      <text
        x={Math.min(fromX, toX) - (isSelfLoop ? 20 : Math.abs(toX - fromX) / 2 + 20)}
        y={y + 4}
        textAnchor="end"
        fill="#52525b"
        fontSize={10}
        fontFamily="var(--font-mono, monospace)"
      >
        {index + 1}
      </text>

      {isSelfLoop ? (
        <path
          d={`M ${fromX + pad} ${y} C ${fromX + 80} ${y - 16}, ${fromX + 80} ${y + 16}, ${fromX + pad} ${y}`}
          fill="none"
          stroke={hovered ? "#d4d4d8" : "#71717a"}
          strokeWidth={1.5}
          markerEnd="url(#arrowhead-left)"
        />
      ) : (
        <line
          x1={lineFromX}
          y1={y}
          x2={lineToX}
          y2={y}
          stroke={hovered ? "#d4d4d8" : "#71717a"}
          strokeWidth={1.5}
          markerEnd={markerId}
        />
      )}

      {/* Label on the arrow */}
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        fill="#d4d4d8"
        fontSize={11}
        fontWeight={500}
        fontFamily="var(--font-sans, sans-serif)"
      >
        {step.label}
      </text>

      {/* Hover tooltip (SVG foreignObject) */}
      {hovered && (
        <foreignObject
          x={labelX + 20}
          y={y - 40}
          width={240}
          height={80}
          className="pointer-events-none"
        >
          <div className="bg-zinc-900 border border-zinc-700 rounded-md p-2 shadow-lg text-left">
            <p className="font-medium text-xs text-zinc-200">{step.from} → {step.to}</p>
            <p className="text-[11px] text-zinc-400">{step.description}</p>
            {step.dataFlow && (
              <p className="text-[10px] font-mono text-blue-400">
                data: {step.dataFlow}
              </p>
            )}
          </div>
        </foreignObject>
      )}
    </motion.g>
  );
}

export default function SequenceDiagram() {
  return (
    <Card className="border-border bg-zinc-900/50">
      <CardHeader>
        <CardTitle className="text-lg">Sequence Diagrams</CardTitle>
        <p className="text-sm text-muted-foreground">
          Animated message flows through the agent architecture.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={SEQUENCES[0].id}>
          <TabsList className="mb-4">
            {SEQUENCES.map((seq) => (
              <TabsTrigger key={seq.id} value={seq.id}>
                {seq.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {SEQUENCES.map((seq) => (
            <TabsContent key={seq.id} value={seq.id}>
              <p className="text-sm text-muted-foreground mb-4">
                {seq.description}
              </p>
              <SequenceDiagramView sequence={seq} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
