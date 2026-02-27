"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navigation, type NavGroup } from "@/lib/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

type DocsSidebarProps = {
  activeTab: string;
};

function NavGroupSection({
  group,
  pathname,
}: {
  group: NavGroup;
  pathname: string;
}) {
  const isAnyActive = group.items.some((item) => item.href === pathname);
  const [open, setOpen] = useState(true || isAnyActive);

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
      >
        <span>{group.title}</span>
        {open ? (
          <ChevronDown className="h-3 w-3" />
        ) : (
          <ChevronRight className="h-3 w-3" />
        )}
      </button>
      {open && (
        <ul className="mt-1 space-y-0.5">
          {group.items.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-all duration-150",
                    isActive
                      ? "sidebar-active text-foreground font-medium border border-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
                  )}
                >
                  {isActive && (
                    <span className="w-1 h-1 rounded-full gradient-pill flex-shrink-0" />
                  )}
                  <span className={cn(!isActive && "pl-3")}>{item.title}</span>
                  {item.badge && (
                    <span className="ml-auto text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function DocsSidebar({ activeTab }: DocsSidebarProps) {
  const pathname = usePathname();
  const tabConfig = navigation.find((t) => t.id === activeTab);

  if (!tabConfig) return null;

  return (
    <nav className="h-full overflow-y-auto py-6 px-2">
      {tabConfig.groups.map((group) => (
        <NavGroupSection key={group.title} group={group} pathname={pathname} />
      ))}
    </nav>
  );
}
