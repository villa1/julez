import { cn } from "@/lib/utils";

interface SectionDividerProps {
  variant?: "leaf" | "line" | "dots";
  className?: string;
}

const SectionDivider = ({ variant = "leaf", className }: SectionDividerProps) => {
  return (
    <div className={cn("py-6 md:py-10 flex items-center justify-center", className)}>
      {variant === "leaf" && (
        <div className="flex items-center gap-3">
          <div className="w-12 md:w-20 h-px bg-gradient-to-r from-transparent to-border" />
          <div className="w-6 h-6 md:w-8 md:h-8 relative">
            {/* Leaf shape using CSS */}
            <div className="absolute inset-0 bg-primary/10 rounded-tl-full rounded-br-full rotate-45" />
            <div className="absolute inset-1 bg-primary/5 rounded-tl-full rounded-br-full rotate-45" />
          </div>
          <div className="w-12 md:w-20 h-px bg-gradient-to-l from-transparent to-border" />
        </div>
      )}

      {variant === "line" && (
        <div className="flex items-center gap-2">
          <div className="w-16 md:w-24 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary/30" />
          <div className="w-2 h-2 rounded-full bg-primary/50" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary/30" />
          <div className="w-16 md:w-24 h-px bg-gradient-to-l from-transparent via-border to-transparent" />
        </div>
      )}

      {variant === "dots" && (
        <div className="flex items-center gap-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "rounded-full bg-primary/20",
                i === 2 ? "w-2 h-2" : "w-1.5 h-1.5"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SectionDivider;
