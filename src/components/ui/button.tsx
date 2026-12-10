import type { ComponentProps } from "react";
import { cva,type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const variants=cva("button",{variants:{variant:{default:"primary",outline:"outline",accent:"gold"}},defaultVariants:{variant:"default"}});
export function Button({className,variant,...props}:ComponentProps<"button">&VariantProps<typeof variants>) {
  return <button className={twMerge(clsx(variants({variant}),className))} {...props}/>;
}
