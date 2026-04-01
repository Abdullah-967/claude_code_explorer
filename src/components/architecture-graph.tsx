"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  Handle,
  Position,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { SUBSYSTEM_NODES, SUBSYSTEM_EDGES } from "@/lib/architecture-data";

// ─── Layout positions ──────────────────────────────────────────────────────────
// Hierarchical arrangement: entry at top, core-loop center, subsystems around it

const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  entry: { x: 400, y: 0 },
  "outer-loop": { x: 400, y: 120 },
  "system-prompt": { x: 100, y: 180 },
  "core-loop": { x: 400, y: 300 },
  "context-mgmt": { x: 50, y: 300 },
  streaming: { x: 50, y: 420 },
  "error-retry": { x: 50, y: 540 },
  "tool-system": { x: 750, y: 300 },
  permissions: { x: 750, y: 420 },
  hooks: { x: 750, y: 180 },
  planning: { x: 750, y: 540 },
  sessions: { x: 250, y: 520 },
  interrupts: { x: 550, y: 520 },
};

// ─── Category styling ──────────────────────────────────────────────────────────

const CATEGORY_STYLES: Record<
  string,
  { border: string; bg: string; text: string; glow?: string }
> = {
  core: {
    border: "border-amber-500/80",
    bg: "bg-amber-950/60",
    text: "text-amber-200",
    glow: "shadow-[0_0_24px_rgba(245,158,11,0.25)]",
  },
  orchestration: {
    border: "border-blue-500/70",
    bg: "bg-blue-950/50",
    text: "text-blue-200",
  },
  subsystem: {
    border: "border-zinc-500/50",
    bg: "bg-zinc-900/70",
    text: "text-zinc-200",
  },
  boundary: {
    border: "border-emerald-500/60",
    bg: "bg-emerald-950/50",
    text: "text-emerald-200",
  },
};

// ─── Custom node component ─────────────────────────────────────────────────────

type SubsystemNodeData = {
  label: string;
  description: string;
  category: string;
  isCore: boolean;
  onClick: () => void;
};

function SubsystemNode({ data }: NodeProps<Node<SubsystemNodeData>>) {
  const style = CATEGORY_STYLES[data.category] ?? CATEGORY_STYLES.subsystem;
  const truncated =
    data.description.length > 80
      ? data.description.slice(0, 77) + "..."
      : data.description;

  return (
    <>
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-zinc-500 !border-zinc-600 !w-2 !h-2"
      />
      <div
        onClick={data.onClick}
        className={`
          cursor-pointer rounded-lg border px-4 py-3 transition-all
          hover:brightness-125 hover:scale-[1.03]
          ${style.border} ${style.bg} ${style.glow ?? ""}
          ${data.isCore ? "min-w-[220px]" : "min-w-[180px]"}
        `}
      >
        <div className={`font-semibold text-sm ${style.text}`}>
          {data.label}
        </div>
        <div className="text-[11px] text-zinc-400 mt-1 leading-tight max-w-[200px]">
          {truncated}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-zinc-500 !border-zinc-600 !w-2 !h-2"
      />
    </>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────────

interface ArchitectureGraphProps {
  onNodeClick: (nodeId: string) => void;
}

const nodeTypes = { subsystem: SubsystemNode };

export default function ArchitectureGraph({
  onNodeClick,
}: ArchitectureGraphProps) {
  const nodes: Node<SubsystemNodeData>[] = useMemo(
    () =>
      SUBSYSTEM_NODES.map((n) => ({
        id: n.id,
        type: "subsystem",
        position: NODE_POSITIONS[n.id] ?? { x: 400, y: 400 },
        data: {
          label: n.label,
          description: n.description,
          category: n.category,
          isCore: n.id === "core-loop",
          onClick: () => onNodeClick(n.id),
        },
      })),
    [onNodeClick]
  );

  const edges: Edge[] = useMemo(
    () =>
      SUBSYSTEM_EDGES.map((e, i) => ({
        id: `e-${e.source}-${e.target}-${i}`,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: true,
        style: { stroke: "#71717a", strokeWidth: 1.5 },
        labelStyle: { fill: "#a1a1aa", fontSize: 10, fontWeight: 500 },
        labelBgStyle: { fill: "#18181b", fillOpacity: 0.9 },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 4,
      })),
    []
  );

  const onInit = useCallback((instance: { fitView: () => void }) => {
    setTimeout(() => instance.fitView(), 50);
  }, []);

  return (
    <div className="h-[600px] w-full rounded-xl border border-zinc-800 bg-zinc-950/80">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={onInit}
        fitView
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        className="[&_.react-flow__edge-text]:!text-zinc-400"
      >
        <Background color="#27272a" gap={20} size={1} />
        <Controls
          showInteractive={false}
          className="!bg-zinc-900 !border-zinc-700 !shadow-lg [&>button]:!bg-zinc-800 [&>button]:!border-zinc-700 [&>button]:!text-zinc-300 [&>button:hover]:!bg-zinc-700"
        />
      </ReactFlow>
    </div>
  );
}
