import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tone = "primary" | "outline" | "soft" | "ghost" | "dark" | "light" | "danger";
type Size = "sm" | "md" | "lg";

const tones: Record<Tone, string> = {
  primary: cn(buttonVariants({ variant: "default" }), "bg-brand text-white shadow-sm shadow-brand/25 hover:bg-brand-dark hover:shadow-md hover:shadow-brand/30"),
  outline: cn(buttonVariants({ variant: "outline" }), "border-black/15 bg-white text-black shadow-xs hover:border-brand/40 hover:bg-brand/5 hover:text-brand"),
  soft: cn(buttonVariants({ variant: "secondary" }), "bg-brand/10 text-brand hover:bg-brand/15"),
  ghost: cn(buttonVariants({ variant: "ghost" }), "text-black/70 hover:bg-black/5 hover:text-black"),
  dark: cn(buttonVariants({ variant: "default" }), "bg-black text-white shadow-sm hover:bg-black/85"),
  light: cn(buttonVariants({ variant: "outline" }), "border-white/70 bg-white/10 text-white backdrop-blur hover:bg-white hover:text-black"),
  danger: cn(buttonVariants({ variant: "destructive" })),
};

const sizes: Record<Size, string> = {
  sm: "h-8 rounded-lg px-3 text-xs font-semibold",
  md: "h-10 rounded-xl px-4 text-sm font-semibold",
  lg: "h-12 rounded-xl px-6 text-base font-bold",
};

export function btn(tone: Tone = "primary", size: Size = "md", className?: string) {
  return cn(tones[tone], sizes[size], "transition-all duration-200 active:scale-[0.98]", className);
}

export function chip(active: boolean, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200",
    active
      ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
      : "border-black/10 bg-white text-black/75 hover:border-brand/40 hover:bg-brand/5 hover:text-brand",
    className,
  );
}

export function tile(active: boolean, className?: string) {
  return cn(
    "rounded-2xl border transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40",
    active
      ? "border-brand bg-brand/10 ring-2 ring-brand/20"
      : "border-black/10 bg-white hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md hover:shadow-black/5",
    className,
  );
}

export function segment(active: boolean, className?: string) {
  return cn(
    "rounded-lg px-3 py-1.5 text-sm font-semibold transition-all duration-200",
    active ? "bg-white text-black shadow-sm" : "text-black/55 hover:text-black",
    className,
  );
}

export const segmentGroup = "inline-flex items-center gap-0.5 rounded-xl bg-black/5 p-1";
