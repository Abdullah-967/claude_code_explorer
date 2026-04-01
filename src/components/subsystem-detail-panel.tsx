"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { SUBSYSTEM_NODES } from "@/lib/architecture-data";

const categoryColors: Record<string, string> = {
  core: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  orchestration: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  subsystem: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  boundary: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

export default function SubsystemDetailPanel({
  nodeId,
  onClose,
}: {
  nodeId: string | null;
  onClose: () => void;
}) {
  const node = nodeId
    ? SUBSYSTEM_NODES.find((n) => n.id === nodeId)
    : undefined;

  return (
    <Sheet open={!!node} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        {node && (
          <>
            <SheetHeader className="px-6 pt-6 pb-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  className={categoryColors[node.category] ?? ""}
                  variant="outline"
                >
                  {node.category}
                </Badge>
              </div>
              <SheetTitle className="text-lg">{node.label}</SheetTitle>
              <SheetDescription>{node.description}</SheetDescription>
            </SheetHeader>

            <Separator className="mt-4" />

            <ScrollArea className="flex-1 h-[calc(100vh-10rem)]">
              <div className="flex flex-col gap-6 px-6 py-5">
                {/* Pseudocode */}
                {node.pseudocode && (
                  <section>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Pseudocode
                    </h3>
                    <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-4 text-xs leading-relaxed text-zinc-300 font-mono border border-zinc-800">
                      <code>{node.pseudocode}</code>
                    </pre>
                  </section>
                )}

                {/* Key Functions */}
                {node.keyFunctions.length > 0 && (
                  <section>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Key Functions
                    </h3>
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/50">
                            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                              Mangled Name
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                              Line
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                              Description
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {node.keyFunctions.map((fn, i) => (
                            <tr
                              key={i}
                              className="border-b border-border last:border-0"
                            >
                              <td className="px-3 py-2 font-mono text-xs text-primary">
                                {fn.mangledName}
                              </td>
                              <td className="px-3 py-2 text-xs text-muted-foreground tabular-nums">
                                {fn.line}
                              </td>
                              <td className="px-3 py-2 text-xs">
                                {fn.description}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Deep Dive */}
                {node.deepDive && (
                  <section>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Deep Dive
                    </h3>
                    <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                      {node.deepDive}
                    </div>
                  </section>
                )}
              </div>
            </ScrollArea>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
