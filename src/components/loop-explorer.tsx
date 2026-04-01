"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LOOP_PHASES, LOOP_TERMINATIONS } from "@/lib/architecture-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Hoisted regexes to avoid re-creation per render
const RE_COMMENT_LINE = /^\s*\/\//;
const RE_TOKEN_SPLIT =
  /(\/\/.*$|"[^"]*"|'[^']*'|\b(?:if|else|for|in|return|await|async|function|continue|break|const|let|var|yield|true|false|null|undefined|import|export|new|throw|try|catch)\b)/g;
const RE_INLINE_COMMENT = /^\/\//;
const RE_STRING = /^["']/;
const RE_KEYWORD =
  /^(if|else|for|in|return|await|async|function|continue|break|const|let|var|yield|true|false|null|undefined|import|export|new|throw|try|catch)$/;

// Hoisted animation objects to avoid re-creation per render
const GLOW_ANIMATION = {
  boxShadow: [
    "0 0 0 0 rgba(139, 92, 246, 0)",
    "0 0 20px 4px rgba(139, 92, 246, 0.3)",
    "0 0 0 0 rgba(139, 92, 246, 0)",
  ],
};
const NO_GLOW_ANIMATION = { boxShadow: "0 0 0 0 rgba(139, 92, 246, 0)" };
const GLOW_TRANSITION = { duration: 2, repeat: Infinity, ease: "easeInOut" as const };
const FADE_TRANSITION = { duration: 0.3 };
const LOOP_ARROW_PULSE = { opacity: [0.5, 1, 0.5] };
const LOOP_ARROW_DIM = { opacity: 0.3 };
const LOOP_ARROW_TRANSITION = { duration: 1.5, repeat: Infinity };
const EMPTY_TRANSITION = {};

// Simple regex-based pseudocode syntax coloring
function highlightPseudocode(code: string): React.ReactNode[] {
  return code.split("\n").map((line, i) => {
    if (RE_COMMENT_LINE.test(line)) {
      return (
        <div key={i} className="text-zinc-500 italic">
          {line}
        </div>
      );
    }

    // Reset lastIndex since RE_TOKEN_SPLIT uses global flag
    RE_TOKEN_SPLIT.lastIndex = 0;
    const parts = line.split(RE_TOKEN_SPLIT);

    return (
      <div key={i}>
        {parts.map((part, j) => {
          if (!part) return null;
          if (RE_INLINE_COMMENT.test(part)) {
            return (
              <span key={j} className="text-zinc-500 italic">
                {part}
              </span>
            );
          }
          if (RE_STRING.test(part)) {
            return (
              <span key={j} className="text-emerald-400">
                {part}
              </span>
            );
          }
          if (RE_KEYWORD.test(part)) {
            return (
              <span key={j} className="text-violet-400 font-semibold">
                {part}
              </span>
            );
          }
          return <span key={j}>{part}</span>;
        })}
      </div>
    );
  });
}

const PHASE_ICONS = ["1", "2", "3", "4", "5"];

export default function LoopExplorer() {
  const [activePhase, setActivePhase] = useState(0);
  const [iterationCount, setIterationCount] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const advancePhase = useCallback(() => {
    setActivePhase((prev) => {
      if (prev === LOOP_PHASES.length - 1) {
        setIterationCount((c) => c + 1);
        return 0;
      }
      return prev + 1;
    });
  }, []);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(advancePhase, 2500);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, advancePhase]);

  const phase = LOOP_PHASES[activePhase];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-100">
            B9Y Agent Loop Explorer
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            The core <code className="text-violet-400">while(true)</code> loop
            that drives every Claude Code interaction
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-zinc-300 border-zinc-600">
            Iteration #{iterationCount}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsPlaying(false);
              setActivePhase(0);
              setIterationCount(1);
            }}
            className="text-zinc-400 border-zinc-700 hover:text-zinc-200"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Phase stepper - linear flow */}
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          {LOOP_PHASES.map((p, i) => {
            const isActive = i === activePhase;
            const isPast = i < activePhase;

            return (
              <div key={p.id} className="flex items-center flex-1 last:flex-initial">
                {/* Phase node */}
                <button
                  onClick={() => {
                    setActivePhase(i);
                    setIsPlaying(false);
                  }}
                  className="relative flex flex-col items-center gap-2 group"
                >
                  <motion.div
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold
                      border-2 transition-colors cursor-pointer
                      ${
                        isActive
                          ? "bg-violet-600 border-violet-400 text-white"
                          : isPast
                          ? "bg-zinc-700 border-zinc-500 text-zinc-300"
                          : "bg-zinc-800 border-zinc-700 text-zinc-500"
                      }
                    `}
                    animate={isActive ? GLOW_ANIMATION : NO_GLOW_ANIMATION}
                    transition={isActive ? GLOW_TRANSITION : FADE_TRANSITION}
                  >
                    {PHASE_ICONS[i]}
                  </motion.div>
                  <span
                    className={`text-xs text-center max-w-[100px] leading-tight ${
                      isActive
                        ? "text-violet-300 font-medium"
                        : "text-zinc-500 group-hover:text-zinc-400"
                    }`}
                  >
                    {p.name}
                  </span>
                </button>

                {/* Arrow connector */}
                {i < LOOP_PHASES.length - 1 && (
                  <div className="flex-1 flex items-center mx-2 mb-6">
                    <motion.div
                      className="h-0.5 flex-1 bg-zinc-700 relative"
                      initial={false}
                    >
                      {isPast && (
                        <motion.div
                          className="absolute inset-0 bg-violet-500"
                          layoutId={`connector-${i}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.4 }}
                          style={{ transformOrigin: "left" }}
                        />
                      )}
                    </motion.div>
                    <svg
                      width="8"
                      height="12"
                      viewBox="0 0 8 12"
                      className={`-ml-1 mb-0 ${
                        isPast ? "text-violet-500" : "text-zinc-700"
                      }`}
                    >
                      <path
                        d="M1 1L6 6L1 11"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Loop-back arrow */}
        <motion.div
          className="flex items-center justify-center mt-2 gap-2"
          animate={
            activePhase === LOOP_PHASES.length - 1
              ? LOOP_ARROW_PULSE
              : LOOP_ARROW_DIM
          }
          transition={
            activePhase === LOOP_PHASES.length - 1
              ? LOOP_ARROW_TRANSITION
              : EMPTY_TRANSITION
          }
        >
          <svg
            width="320"
            height="24"
            viewBox="0 0 320 24"
            className="text-amber-500/60"
          >
            <path
              d="M310 4 C310 18, 10 18, 10 4"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="4 4"
            />
            <path
              d="M10 4 L6 10 L14 10 Z"
              fill="currentColor"
            />
          </svg>
          <span className="text-xs text-amber-500/80 font-medium whitespace-nowrap">
            Loop Continues
          </span>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setActivePhase((p) => {
              if (p === 0) {
                setIterationCount((c) => Math.max(1, c - 1));
                return LOOP_PHASES.length - 1;
              }
              return p - 1;
            });
            setIsPlaying(false);
          }}
          className="text-zinc-400 border-zinc-700 hover:text-zinc-200"
        >
          Prev
        </Button>
        <Button
          variant={isPlaying ? "default" : "outline"}
          size="sm"
          onClick={() => setIsPlaying((p) => !p)}
          className={
            isPlaying
              ? "bg-violet-600 hover:bg-violet-700 text-white"
              : "text-zinc-400 border-zinc-700 hover:text-zinc-200"
          }
        >
          {isPlaying ? "Pause" : "Play"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            advancePhase();
            setIsPlaying(false);
          }}
          className="text-zinc-400 border-zinc-700 hover:text-zinc-200"
        >
          Next
        </Button>
      </div>

      {/* Active phase detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          {/* Left column: description + state changes */}
          <div className="space-y-4">
            <Card className="bg-zinc-900/80 border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-zinc-100 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">
                    {activePhase + 1}
                  </span>
                  {phase.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {phase.description}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/80 border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-zinc-300">
                  State Changes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {phase.stateChanges.map((change, i) => (
                    <motion.li
                      key={change}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.3 }}
                      className="flex items-start gap-2 text-sm"
                    >
                      <span className="text-emerald-500 mt-0.5 shrink-0">
                        &rarr;
                      </span>
                      <span className="text-zinc-400">{change}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Source references */}
            <Card className="bg-zinc-900/80 border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-zinc-300">
                  Source References
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {phase.sourceRefs.map((ref, i) => (
                    <motion.div
                      key={`${ref.mangledName}-${i}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-start gap-2 text-xs"
                    >
                      <Badge
                        variant="outline"
                        className="shrink-0 font-mono text-amber-400 border-amber-800/50 bg-amber-950/20"
                      >
                        {ref.mangledName}
                      </Badge>
                      <span className="text-zinc-500 font-mono">
                        L{ref.line}
                      </span>
                      <span className="text-zinc-400">
                        {ref.description}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: pseudocode */}
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-zinc-300 flex items-center gap-2">
                <span className="text-violet-400 font-mono text-xs">
                  {"</>"}
                </span>
                Pseudocode
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="font-mono text-xs leading-relaxed text-zinc-300 overflow-x-auto whitespace-pre">
                <code>{highlightPseudocode(phase.pseudocode)}</code>
              </pre>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Termination Reasons Table */}
      <Card className="bg-zinc-900/80 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-100">
            Termination Reasons
          </CardTitle>
          <p className="text-sm text-zinc-500">
            All conditions that cause the B9Y loop to exit
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left py-2 pr-4 text-zinc-400 font-medium">
                    Reason
                  </th>
                  <th className="text-left py-2 pr-4 text-zinc-400 font-medium">
                    Condition
                  </th>
                  <th className="text-left py-2 text-zinc-400 font-medium">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody>
                {LOOP_TERMINATIONS.map((term) => (
                  <tr
                    key={term.reason}
                    className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="py-2.5 pr-4">
                      <Badge
                        variant="outline"
                        className="font-mono text-xs text-red-400 border-red-900/50 bg-red-950/20"
                      >
                        {term.reason}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-zinc-400">
                      {term.condition}
                    </td>
                    <td className="py-2.5 text-zinc-400 text-xs">
                      {term.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
