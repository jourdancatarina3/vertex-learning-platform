import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const cardClassName = "flex flex-col rounded-md border border-line bg-white px-4 pt-3.5 pb-3 shadow-sm";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(cardClassName, className)} {...props} />;
}
