import Link from "next/link";

import { cn } from "@/shared/lib/utils";

export function Logo({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Xconnect — на главную"
      className={cn("flex items-center gap-2.5", className)}
    >
      <svg
        viewBox="0 0 28 28"
        className={cn("size-7", invert ? "text-primary" : "text-primary")}
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="0" y="10" width="4" height="8" rx="2" />
        <rect x="6" y="5" width="4" height="18" rx="2" />
        <rect x="12" y="1" width="4" height="26" rx="2" />
        <rect x="18" y="7" width="4" height="14" rx="2" />
        <rect x="24" y="11" width="4" height="6" rx="2" />
      </svg>
      <span
        className={cn(
          "text-xl font-extrabold tracking-tight",
          invert ? "text-footer-foreground" : "text-foreground",
        )}
      >
        Xconnect
      </span>
    </Link>
  );
}
