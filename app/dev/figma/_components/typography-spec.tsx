import { GlassCard } from "@/components/ui/glass-card";

type TypographySpecProps = {
  name: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number | null;
  letterSpacing: number;
  figmaName: string;
};

export function TypographySpec({
  name,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  figmaName,
}: TypographySpecProps) {
  return (
    <GlassCard className="p-5 space-y-3">
      <p
        className="text-foreground truncate"
        style={{
          fontFamily,
          fontSize: `${Math.min(fontSize, 48)}px`,
          fontWeight,
          lineHeight: lineHeight ? `${lineHeight}px` : undefined,
          letterSpacing: letterSpacing ? `${letterSpacing}px` : undefined,
        }}
      >
        Aa Bb Cc 123
      </p>
      <div className="space-y-1 border-t border-foreground/10 pt-3">
        <p className="text-sm font-semibold text-foreground font-heading uppercase">
          {name}
        </p>
        <p className="text-xs text-foreground/70 font-mono">
          {fontFamily} / {fontWeight} / {fontSize}px
        </p>
        {lineHeight && (
          <p className="text-xs text-foreground/50 font-mono">
            line-height: {lineHeight}px
          </p>
        )}
        {letterSpacing > 0 && (
          <p className="text-xs text-foreground/50 font-mono">
            letter-spacing: {letterSpacing}px
          </p>
        )}
        <p className="text-xs text-foreground/40">{figmaName}</p>
      </div>
    </GlassCard>
  );
}
