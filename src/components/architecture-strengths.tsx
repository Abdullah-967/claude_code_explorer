"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ARCHITECTURE_STRENGTHS } from "@/lib/architecture-data";

export default function ArchitectureStrengths() {
  const [expanded, setExpanded] = useState<number | null>(null);

  const toggle = (index: number) => {
    setExpanded((prev) => (prev === index ? null : index));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {ARCHITECTURE_STRENGTHS.map((strength, i) => {
        const isOpen = expanded === i;

        return (
          <Card
            key={i}
            className="cursor-pointer transition-colors hover:ring-amber-500/30"
            onClick={() => toggle(i)}
          >
            <CardHeader>
              <div className="flex items-start gap-3">
                <Badge className="shrink-0 bg-amber-500/20 text-amber-400 border-amber-500/30 font-mono text-xs">
                  {i + 1}
                </Badge>
                <div className="flex-1 min-w-0">
                  <CardTitle className="flex items-center justify-between gap-2">
                    <span>{strength.title}</span>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="shrink-0"
                    >
                      <ChevronDown className="size-4 text-muted-foreground" />
                    </motion.div>
                  </CardTitle>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {strength.description}
              </p>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                          Evidence
                        </p>
                        <p className="text-sm text-foreground/90 leading-relaxed">
                          {strength.evidence}
                        </p>
                      </div>

                      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                        <p className="text-xs font-medium text-amber-400 uppercase tracking-wider mb-1">
                          vs. Naive Approach
                        </p>
                        <p className="text-sm text-foreground/80 leading-relaxed">
                          {strength.comparison}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
