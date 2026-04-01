import { notFound } from "next/navigation";
import Link from "next/link";
import { SUBSYSTEM_NODES } from "@/lib/architecture-data";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import CodeBlock from "@/components/code-block";
import AppShell from "@/components/app-shell";

const CATEGORY_COLORS: Record<string, string> = {
  core: "bg-red-500/20 text-red-400 border-red-500/30",
  orchestration: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  subsystem: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  boundary: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
};

function renderDeepDive(markdown: string) {
  const lines = markdown.split("\n");
  const elements: React.ReactNode[] = [];
  let currentParagraph: string[] = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const text = currentParagraph.join("\n");
      elements.push(
        <p
          key={`p-${elements.length}`}
          className="text-muted-foreground leading-relaxed"
        >
          {renderInlineFormatting(text)}
        </p>
      );
      currentParagraph = [];
    }
  };

  for (const line of lines) {
    if (line.startsWith("### ")) {
      flushParagraph();
      elements.push(
        <h3
          key={`h3-${elements.length}`}
          className="text-lg font-semibold text-foreground mt-6 mb-2"
        >
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      flushParagraph();
      elements.push(
        <h2
          key={`h2-${elements.length}`}
          className="text-xl font-bold text-foreground mt-8 mb-3"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("- ")) {
      flushParagraph();
      elements.push(
        <li
          key={`li-${elements.length}`}
          className="text-muted-foreground leading-relaxed ml-4 list-disc"
        >
          {renderInlineFormatting(line.slice(2))}
        </li>
      );
    } else if (line.trim() === "") {
      flushParagraph();
    } else {
      currentParagraph.push(line);
    }
  }

  flushParagraph();
  return elements;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Handle **bold** and `code` inline formatting
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*(.+?)\*\*|`(.+?)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      parts.push(
        <strong key={`b-${match.index}`} className="text-foreground font-semibold">
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      parts.push(
        <code
          key={`c-${match.index}`}
          className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-amber-400"
        >
          {match[3]}
        </code>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export async function generateStaticParams() {
  return SUBSYSTEM_NODES.filter((node) => node.deepDive.length > 0).map(
    (node) => ({ id: node.id })
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const node = SUBSYSTEM_NODES.find((n) => n.id === id);
  if (!node) return { title: "Not Found" };
  return {
    title: `${node.label} — Claude Code Explorer`,
    description: node.description,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const node = SUBSYSTEM_NODES.find((n) => n.id === id);

  if (!node) {
    notFound();
  }

  return (
    <AppShell>
      <article className="mx-auto max-w-3xl px-4 py-8">
        {/* Header */}
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 inline-block"
        >
          &larr; Back to Architecture Map
        </Link>
        <div className="mb-8 mt-2">
          <Badge className={CATEGORY_COLORS[node.category] ?? ""}>
            {node.category}
          </Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
            {node.label}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
            {node.description}
          </p>
        </div>

        <Separator className="my-8" />

        {/* Key Functions */}
        {node.keyFunctions.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Key Functions
            </h2>
            <Card className="bg-zinc-950 border-zinc-800">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-left">
                        <th className="px-4 py-3 font-medium text-muted-foreground">
                          Mangled Name
                        </th>
                        <th className="px-4 py-3 font-medium text-muted-foreground">
                          Line
                        </th>
                        <th className="px-4 py-3 font-medium text-muted-foreground">
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {node.keyFunctions.map((fn, i) => (
                        <tr
                          key={i}
                          className="border-b border-zinc-800/50 last:border-0"
                        >
                          <td className="px-4 py-2.5 font-mono text-amber-400">
                            {fn.mangledName}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-muted-foreground">
                            {fn.line}
                          </td>
                          <td className="px-4 py-2.5 text-foreground/80">
                            {fn.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Pseudocode */}
        {node.pseudocode && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Pseudocode
            </h2>
            <CodeBlock code={node.pseudocode} />
          </section>
        )}

        {/* Deep Dive */}
        {node.deepDive && (
          <section className="mb-10">
            <Separator className="my-8" />
            <div className="prose-invert space-y-2">
              {renderDeepDive(node.deepDive)}
            </div>
          </section>
        )}
      </article>
    </AppShell>
  );
}
