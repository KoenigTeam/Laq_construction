import { GlassCard } from "@/components/ui/glass-card";

type TokenTableProps = {
  title: string;
  entries: Array<{ key: string; value: string }>;
};

export function TokenTable({ title, entries }: TokenTableProps) {
  return (
    <GlassCard className="p-5 overflow-x-auto">
      <p className="text-sm font-semibold text-foreground font-heading uppercase mb-3">
        {title}
      </p>
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="border-b border-foreground/10">
            <th className="text-left py-2 pr-4 text-foreground/50">Token</th>
            <th className="text-left py-2 text-foreground/50">Value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.key} className="border-b border-foreground/5">
              <td className="py-2 pr-4 text-foreground/70">{entry.key}</td>
              <td className="py-2 text-foreground">{entry.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}
