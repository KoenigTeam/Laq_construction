import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs/promises";
import { getFile, getFileNodes } from "./client";
import type { FigmaColor, FigmaNode, DesignTokens } from "./types";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const token = process.env.FIGMA_API_TOKEN;
const fileId = process.env.FIGMA_FILE_ID;

if (!token || !fileId) {
  console.error("Missing FIGMA_API_TOKEN or FIGMA_FILE_ID in .env.local");
  process.exit(1);
}

function figmaColorToHex(color: FigmaColor): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`.toUpperCase();
}

function figmaColorToRgb(color: FigmaColor): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `${r}, ${g}, ${b}`;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function collectNodes(node: FigmaNode, result: FigmaNode[] = []): FigmaNode[] {
  result.push(node);
  if (node.children) {
    for (const child of node.children) {
      collectNodes(child, result);
    }
  }
  return result;
}

async function main() {
  console.log("Fetching Figma file...");
  const file = await getFile(fileId!, token!);
  console.log(`File: "${file.name}" (last modified: ${file.lastModified})`);

  const styles = file.styles;
  const styleEntries = Object.entries(styles);
  console.log(`Found ${styleEntries.length} styles`);

  const colors: DesignTokens["colors"] = {};
  const typography: DesignTokens["typography"] = {};
  const effects: DesignTokens["effects"] = {};

  if (styleEntries.length > 0) {
    // Fetch nodes for all styles to get actual values
    const nodeIds = styleEntries.map(([, style]) => style.node_id);
    console.log(`Fetching ${nodeIds.length} style nodes...`);

    const nodesResponse = await getFileNodes(fileId!, nodeIds, token!);

    for (const [styleId, style] of styleEntries) {
      const nodeData = nodesResponse.nodes[style.node_id];
      if (!nodeData) continue;
      const node = nodeData.document;
      const slug = slugify(style.name);

      switch (style.styleType) {
        case "FILL": {
          const fill = node.fills?.[0];
          if (fill?.color) {
            colors[slug] = {
              hex: figmaColorToHex(fill.color),
              rgb: figmaColorToRgb(fill.color),
              figmaName: style.name,
            };
          }
          break;
        }

        case "TEXT": {
          if (node.style) {
            typography[slug] = {
              fontFamily: node.style.fontFamily,
              fontSize: node.style.fontSize,
              fontWeight: node.style.fontWeight,
              lineHeight: node.style.lineHeightPx ?? null,
              letterSpacing: node.style.letterSpacing ?? 0,
              figmaName: style.name,
            };
          }
          break;
        }

        case "EFFECT": {
          const effect = node.effects?.[0];
          if (effect) {
            let value = "";
            if (effect.type === "DROP_SHADOW" || effect.type === "INNER_SHADOW") {
              const c = effect.color;
              const rgba = c
                ? `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${c.a.toFixed(2)})`
                : "rgba(0,0,0,0.25)";
              const ox = effect.offset?.x ?? 0;
              const oy = effect.offset?.y ?? 0;
              value = `${ox}px ${oy}px ${effect.radius}px ${rgba}`;
            } else if (effect.type === "LAYER_BLUR" || effect.type === "BACKGROUND_BLUR") {
              value = `blur(${effect.radius}px)`;
            }

            effects[slug] = {
              type: effect.type,
              value,
              figmaName: style.name,
            };
          }
          break;
        }
      }
    }
  }

  // Also scan the document tree for color rectangles and text nodes
  // (useful if styles aren't defined but design tokens exist as visible elements)
  if (Object.keys(colors).length === 0 && Object.keys(typography).length === 0) {
    console.log("No named styles found — scanning document tree for tokens...");
    const allNodes = collectNodes(file.document);

    for (const node of allNodes) {
      if (node.type === "RECTANGLE" || node.type === "ELLIPSE") {
        const fill = node.fills?.[0];
        if (fill?.color && node.name) {
          const slug = slugify(node.name);
          if (!colors[slug]) {
            colors[slug] = {
              hex: figmaColorToHex(fill.color),
              rgb: figmaColorToRgb(fill.color),
              figmaName: node.name,
            };
          }
        }
      }

      if (node.type === "TEXT" && node.style) {
        const slug = slugify(node.name);
        if (!typography[slug]) {
          typography[slug] = {
            fontFamily: node.style.fontFamily,
            fontSize: node.style.fontSize,
            fontWeight: node.style.fontWeight,
            lineHeight: node.style.lineHeightPx ?? null,
            letterSpacing: node.style.letterSpacing ?? 0,
            figmaName: node.name,
          };
        }
      }
    }
  }

  const tokens: DesignTokens = {
    colors,
    typography,
    effects,
    meta: {
      figmaFileId: fileId!,
      fileName: file.name,
      syncedAt: new Date().toISOString(),
    },
  };

  const outPath = path.resolve(process.cwd(), "design-tokens/tokens.json");
  await fs.writeFile(outPath, JSON.stringify(tokens, null, 2) + "\n");

  console.log("\n--- Sync Summary ---");
  console.log(`Colors:     ${Object.keys(colors).length}`);
  console.log(`Typography: ${Object.keys(typography).length}`);
  console.log(`Effects:    ${Object.keys(effects).length}`);
  console.log(`\nWritten to: ${outPath}`);
}

main().catch((err) => {
  console.error("Sync failed:", err.message);
  process.exit(1);
});
