import { cn } from "@/shared/lib/utils";

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  );
}
