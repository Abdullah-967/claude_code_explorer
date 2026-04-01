"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CodeBlockProps {
  code: string;
  title?: string;
}

interface Token {
  text: string;
  type: "keyword" | "comment" | "string" | "function" | "plain";
}

const KEYWORDS = new Set([
  "if",
  "for",
  "while",
  "return",
  "function",
  "async",
  "await",
  "const",
  "let",
  "var",
  "throw",
  "try",
  "catch",
  "else",
  "break",
  "continue",
  "yield",
  "import",
  "from",
  "new",
  "true",
  "false",
  "null",
  "undefined",
]);

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];

  // Full-line or trailing comment
  const commentIdx = line.indexOf("//");
  const textBeforeComment = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : null;

  // Tokenize the non-comment portion
  // Match strings, keywords (word boundaries), function calls (word + parens), or plain text
  const regex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\w+)(\s*\()?|(\S+|\s+)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(textBeforeComment)) !== null) {
    const [full, str, word, paren, other] = match;

    if (str) {
      tokens.push({ text: str, type: "string" });
    } else if (word) {
      if (KEYWORDS.has(word)) {
        tokens.push({ text: word, type: "keyword" });
        if (paren) tokens.push({ text: paren, type: "plain" });
      } else if (paren) {
        tokens.push({ text: word, type: "function" });
        tokens.push({ text: paren, type: "plain" });
      } else {
        tokens.push({ text: word, type: "plain" });
      }
    } else if (other) {
      tokens.push({ text: other, type: "plain" });
    }
  }

  if (commentPart) {
    tokens.push({ text: commentPart, type: "comment" });
  }

  return tokens;
}

const TOKEN_COLORS: Record<Token["type"], string> = {
  keyword: "text-blue-400",
  comment: "text-muted-foreground/70",
  string: "text-green-400",
  function: "text-amber-400",
  plain: "text-foreground",
};

export default function CodeBlock({ code, title }: CodeBlockProps) {
  const lines = useMemo(() => code.split("\n"), [code]);

  const tokenizedLines = useMemo(
    () => lines.map((line) => tokenizeLine(line)),
    [lines]
  );

  const lineNumWidth = String(lines.length).length;

  return (
    <Card className="bg-zinc-950 border-zinc-800">
      {title && (
        <CardHeader className="border-b border-zinc-800 pb-2">
          <CardTitle className="font-mono text-sm text-muted-foreground">
            {title}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <pre className="py-3 text-sm leading-relaxed">
            {tokenizedLines.map((tokens, i) => (
              <div key={i} className="flex px-4 hover:bg-zinc-900/50">
                <span
                  className="select-none text-right text-muted-foreground/40 font-mono mr-4 shrink-0"
                  style={{ width: `${lineNumWidth}ch` }}
                >
                  {i + 1}
                </span>
                <code className="font-mono whitespace-pre">
                  {tokens.map((token, j) => (
                    <span key={j} className={TOKEN_COLORS[token.type]}>
                      {token.text}
                    </span>
                  ))}
                </code>
              </div>
            ))}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
