"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navigation } from "@/lib/navigation";
import { ThemeToggle } from "./theme-toggle";
import { Github, ExternalLink, Menu, X } from "lucide-react";
import { useState } from "react";
import { DocsSidebar } from "./docs-sidebar";

export function DocsHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeTab =
    navigation.find((tab) => pathname.startsWith(tab.href))?.id ?? "web";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center px-4 gap-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mr-4">
            <div className="h-7 w-7 rounded-lg gradient-pill flex items-center justify-center text-white font-bold text-sm">
              Q
            </div>
            <span className="font-bold text-foreground hidden sm:block">
              Quper
            </span>
            <span className="text-muted-foreground text-sm hidden sm:block">
              Docs
            </span>
          </Link>

          {/* Tab navigation */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {navigation.map((tab) => {
              const isActive = pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={cn(
                    "px-3 py-1.5 text-sm rounded-md font-medium transition-all duration-150",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="https://staging.quper.co"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>staging.quper.co</span>
            </Link>
            <Link
              href="https://github.com/XEqualTo/docs.quper.co"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            >
              <Github className="h-4 w-4" />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile tab navigation */}
        <div className="md:hidden border-t border-border px-4 py-2 flex items-center gap-1 overflow-x-auto">
          {navigation.map((tab) => {
            const isActive = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={cn(
                  "px-3 py-1 text-sm rounded-md font-medium transition-all whitespace-nowrap",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 top-[calc(3.5rem+40px)]">
          <div
            className="absolute inset-0 bg-background/80"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 h-full bg-sidebar border-r border-sidebar-border overflow-y-auto">
            <DocsSidebar activeTab={activeTab} />
          </div>
        </div>
      )}
    </>
  );
}
