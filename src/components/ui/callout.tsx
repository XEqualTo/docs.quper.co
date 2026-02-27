import { cn } from "@/lib/utils";
import { AlertCircle, Info, AlertTriangle, CheckCircle } from "lucide-react";

type CalloutType = "info" | "warning" | "error" | "success" | "note";

type CalloutProps = {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
  className?: string;
};

const calloutConfig: Record<CalloutType, {
  icon: React.ComponentType<{ className?: string }>;
  className: string;
  titleColor: string;
}> = {
  info: {
    icon: Info,
    className: "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300",
    titleColor: "text-blue-700 dark:text-blue-300",
  },
  note: {
    icon: Info,
    className: "bg-muted border-border text-foreground",
    titleColor: "text-foreground",
  },
  warning: {
    icon: AlertTriangle,
    className: "bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-300",
    titleColor: "text-yellow-700 dark:text-yellow-300",
  },
  error: {
    icon: AlertCircle,
    className: "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300",
    titleColor: "text-red-700 dark:text-red-300",
  },
  success: {
    icon: CheckCircle,
    className: "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-300",
    titleColor: "text-green-700 dark:text-green-300",
  },
};

export function Callout({ type = "note", title, children, className }: CalloutProps) {
  const config = calloutConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg border p-4 my-4",
        config.className,
        className
      )}
    >
      <Icon className={cn("h-5 w-5 flex-shrink-0 mt-0.5", config.titleColor)} />
      <div className="flex-1 min-w-0">
        {title && (
          <p className={cn("font-semibold mb-1", config.titleColor)}>{title}</p>
        )}
        <div className="text-sm opacity-90">{children}</div>
      </div>
    </div>
  );
}
