import { GlassCard } from "@/components/ui/glass-card";

type ColorSwatchProps = {
  name: string;
  hex: string;
  rgb: string;
  figmaName: string;
};

export function ColorSwatch({ name, hex, rgb, figmaName }: ColorSwatchProps) {
  return (
    <GlassCard className="p-4 space-y-3">
      <div
        className="w-full h-16 rounded-lg border border-white/10"
        style={{ backgroundColor: hex }}
      />
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground font-heading uppercase">
          {name}
        </p>
        <p className="text-xs text-foreground/70 font-mono">{hex}</p>
        <p className="text-xs text-foreground/50 font-mono">rgb({rgb})</p>
        <p className="text-xs text-foreground/40">{figmaName}</p>
      </div>
    </GlassCard>
  );
}
