"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Map,
  RefreshCw,
  ArrowRightLeft,
  Zap,
  Brain,
  Wrench,
  Radio,
  ShieldAlert,
  Lock,
  FileText,
  Webhook,
  HardDrive,
  MessageSquare,
  OctagonX,
  Menu,
  Terminal,
} from "lucide-react";
import { motion } from "framer-motion";

import { NAV_ITEMS } from "@/lib/architecture-data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Map,
  RefreshCw,
  ArrowRightLeft,
  Zap,
  Brain,
  Wrench,
  Radio,
  ShieldAlert,
  Lock,
  FileText,
  Webhook,
  HardDrive,
  MessageSquare,
  OctagonX,
};

const overviewItems = NAV_ITEMS.slice(0, 4);
const subsystemItems = NAV_ITEMS.slice(4);

function NavLink({
  item,
  isActive,
  onClick,
}: {
  item: (typeof NAV_ITEMS)[number];
  isActive: boolean;
  onClick?: () => void;
}) {
  const Icon = iconMap[item.icon];

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-primary/10 text-primary font-medium"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      <span>{item.label}</span>
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return pathname === "/";
    return pathname === href;
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Overview
      </p>
      {overviewItems.map((item) => (
        <NavLink
          key={item.id}
          item={item}
          isActive={isActive(item.href)}
          onClick={onNavigate}
        />
      ))}

      <Separator className="my-3" />

      <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Subsystems
      </p>
      {subsystemItems.map((item) => (
        <NavLink
          key={item.id}
          item={item}
          isActive={isActive(item.href)}
          onClick={onNavigate}
        />
      ))}
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-full min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-background">
        <div className="flex items-center gap-2 px-4 py-4">
          <Terminal className="size-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">
              Claude Code Explorer
            </span>
            <span className="text-xs text-muted-foreground">
              Architecture Deep Dive
            </span>
          </div>
        </div>
        <Separator />
        <ScrollArea className="flex-1 px-2 py-3">
          <SidebarContent />
        </ScrollArea>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col">
        {/* Top header bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-sm">
          {/* Mobile menu trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                  <span className="sr-only">Toggle navigation</span>
                </Button>
              }
            />
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="px-4 py-4">
                <SheetTitle className="flex items-center gap-2">
                  <Terminal className="size-5 text-primary" />
                  Claude Code Explorer
                </SheetTitle>
              </SheetHeader>
              <Separator />
              <ScrollArea className="flex-1 px-2 py-3">
                <SidebarContent onNavigate={() => setMobileOpen(false)} />
              </ScrollArea>
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2 md:hidden">
            <Terminal className="size-5 text-primary" />
            <span className="text-sm font-semibold">Claude Code Explorer</span>
          </div>

          <div className="ml-auto">
            <a
              href="https://github.com/Abdullah-967/claude_code_explorer"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="ghost" size="icon">
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span className="sr-only">GitHub repository</span>
              </Button>
            </a>
          </div>
        </header>

        {/* Page content */}
        <motion.main
          className="flex-1 overflow-y-auto"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
