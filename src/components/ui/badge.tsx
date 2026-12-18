import { cn } from "@/lib/utils";

const styles = {
  VIP: "bg-vip text-vip-foreground",
  NORMAL: "bg-tier-normal text-tier-normal-foreground",
  LOW: "bg-tier-low text-tier-low-foreground",
  neutral: "bg-muted text-muted-foreground",
  success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  danger: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
};

export function Badge({ variant = "neutral", className, children }: { variant?: keyof typeof styles; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", styles[variant], className)}>{children}</span>;
}
