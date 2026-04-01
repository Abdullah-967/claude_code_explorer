"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Separator } from "@/components/ui/separator";

const AppShell = dynamic(() => import("@/components/app-shell"), { ssr: false });
const ArchitectureGraph = dynamic(() => import("@/components/architecture-graph"), { ssr: false });
const SubsystemDetailPanel = dynamic(() => import("@/components/subsystem-detail-panel"), { ssr: false });
const LoopExplorer = dynamic(() => import("@/components/loop-explorer"), { ssr: false });
const SequenceDiagram = dynamic(() => import("@/components/sequence-diagram"), { ssr: false });
const ArchitectureStrengths = dynamic(() => import("@/components/architecture-strengths"), { ssr: false });

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  return (
    <AppShell>
      {/* Hero */}
      <section className="px-6 pt-8 pb-4">
        <div className="max-w-4xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Claude Code Architecture
          </h1>
          <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
            An interactive reverse-engineering of Claude Code&apos;s agent loop
            — the runtime orchestration, subsystems, and engineering decisions
            that make it work.
          </p>
          <div className="mt-3 flex gap-2 text-xs text-muted-foreground font-mono">
            <span className="bg-muted px-2 py-0.5 rounded">v2.1.89</span>
            <span className="bg-muted px-2 py-0.5 rounded">cli.js &middot; 16,824 lines</span>
            <span className="bg-muted px-2 py-0.5 rounded">TypeScript → minified JS</span>
          </div>
        </div>
      </section>

      <Separator />

      {/* Architecture Map */}
      <section id="overview" className="px-6 py-8">
        <h2 className="text-2xl font-semibold mb-1">System Architecture Map</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Click any node to explore its internals. Edges show data flow and control dependencies.
        </p>
        <ArchitectureGraph onNodeClick={setSelectedNode} />
      </section>

      <Separator />

      {/* Master Loop Explorer */}
      <section id="loop" className="px-6 py-8">
        <h2 className="text-2xl font-semibold mb-1">Master Loop Explorer</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Step through one iteration of the B9Y while(true) loop — the heart of Claude Code.
        </p>
        <LoopExplorer />
      </section>

      <Separator />

      {/* Sequence Diagrams */}
      <section id="sequences" className="px-6 py-8">
        <h2 className="text-2xl font-semibold mb-1">Sequence Diagrams</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Animated interactions between components during key scenarios.
        </p>
        <SequenceDiagram />
      </section>

      <Separator />

      {/* Architecture Strengths */}
      <section id="strengths" className="px-6 py-8">
        <h2 className="text-2xl font-semibold mb-1">Why This Architecture Works</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Engineering strengths and tradeoffs — compared to naive agent approaches.
        </p>
        <ArchitectureStrengths />
      </section>

      {/* Detail panel */}
      <SubsystemDetailPanel
        nodeId={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </AppShell>
  );
}
