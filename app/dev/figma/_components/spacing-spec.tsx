import { GlassCard } from "@/components/ui/glass-card";

type EffectSpecProps = {
  name: string;
  type: string;
  value: string;
  figmaName: string;
};

export function EffectSpec({ name, type, value, figmaName }: EffectSpecProps) {
  const isShadow = type === "DROP_SHADOW" || type === "INNER_SHADOW";
  const isBlur = type === "LAYER_BLUR" || type === "BACKGROUND_BLUR";

  return (
    <GlassCard className="p-5 space-y-3">
      <div className="flex items-center gap-4">
        {isShadow && (
          <div
            className="w-16 h-16 rounded-lg bg-foreground/10"
            style={{ boxShadow: value }}
          />
        )}
        {isBlur && (
          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/40 to-secondary/40 relative overflow-hidden">
            <div
              className="absolute inset-0"
              style={{ backdropFilter: value }}
            />
          </div>
        )}
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground font-heading uppercase">
            {name}
          </p>
          <p className="text-xs text-foreground/50 font-mono">{type}</p>
          <p className="text-xs text-foreground/70 font-mono break-all">
            {value}
          </p>
          <p className="text-xs text-foreground/40">{figmaName}</p>
        </div>
      </div>
    </GlassCard>
  );
}
