import { Metadata } from "next";
import { getTokens } from "@/lib/design-tokens";
import { SectionHeading } from "@/components/section-heading";
import { ColorSwatch } from "./_components/color-swatch";
import { TypographySpec } from "./_components/typography-spec";
import { EffectSpec } from "./_components/spacing-spec";
import { TokenTable } from "./_components/token-table";

export const metadata: Metadata = {
  title: "Design System Inspector | LAQ Dev",
  robots: "noindex",
};

export default function FigmaInspectorPage() {
  const tokens = getTokens();

  const colorEntries = Object.entries(tokens.colors);
  const typographyEntries = Object.entries(tokens.typography);
  const effectEntries = Object.entries(tokens.effects);

  const rawTokenEntries = [
    ...colorEntries.map(([key, val]) => ({
      key: `color.${key}`,
      value: val.hex,
    })),
    ...typographyEntries.map(([key, val]) => ({
      key: `type.${key}`,
      value: `${val.fontFamily} ${val.fontWeight} ${val.fontSize}px`,
    })),
    ...effectEntries.map(([key, val]) => ({
      key: `effect.${key}`,
      value: val.value,
    })),
  ];

  return (
    <main className="min-h-screen px-6 py-16 max-w-7xl mx-auto space-y-20">
      <div className="space-y-2">
        <SectionHeading
          eyebrow="Dev Tools"
          title="Design System Inspector"
          subtitle={`Synced from Figma: ${tokens.meta.fileName} — ${new Date(tokens.meta.syncedAt).toLocaleDateString()}`}
        />
      </div>

      {/* Colors */}
      <section className="space-y-8">
        <SectionHeading eyebrow="Tokens" title="Colors" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {colorEntries.map(([name, color]) => (
            <ColorSwatch
              key={name}
              name={name}
              hex={color.hex}
              rgb={color.rgb}
              figmaName={color.figmaName}
            />
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-8">
        <SectionHeading eyebrow="Tokens" title="Typography" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {typographyEntries.map(([name, spec]) => (
            <TypographySpec
              key={name}
              name={name}
              fontFamily={spec.fontFamily}
              fontSize={spec.fontSize}
              fontWeight={spec.fontWeight}
              lineHeight={spec.lineHeight}
              letterSpacing={spec.letterSpacing}
              figmaName={spec.figmaName}
            />
          ))}
        </div>
      </section>

      {/* Effects */}
      {effectEntries.length > 0 && (
        <section className="space-y-8">
          <SectionHeading eyebrow="Tokens" title="Effects" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {effectEntries.map(([name, effect]) => (
              <EffectSpec
                key={name}
                name={name}
                type={effect.type}
                value={effect.value}
                figmaName={effect.figmaName}
              />
            ))}
          </div>
        </section>
      )}

      {/* Raw Token Table */}
      <section className="space-y-8">
        <SectionHeading eyebrow="Reference" title="All Tokens" />
        <TokenTable title="Design Tokens" entries={rawTokenEntries} />
      </section>

      {/* Meta */}
      <section className="text-xs text-foreground/40 space-y-1">
        <p>File ID: {tokens.meta.figmaFileId}</p>
        <p>Last synced: {tokens.meta.syncedAt}</p>
        <p>
          Run <code className="bg-foreground/5 px-1.5 py-0.5 rounded">npm run sync-tokens</code> to
          update from Figma.
        </p>
      </section>
    </main>
  );
}
