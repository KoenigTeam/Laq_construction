import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs/promises";
import { getFileNodes, getImages } from "./client";
import { figmaConfig } from "./config";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const token = process.env.FIGMA_API_TOKEN;
const fileId = process.env.FIGMA_FILE_ID;

if (!token || !fileId) {
  console.error("Missing FIGMA_API_TOKEN or FIGMA_FILE_ID in .env.local");
  process.exit(1);
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseArgs(): {
  nodes: string[];
  format: "svg" | "png" | "jpg" | "pdf";
  scale: number;
} {
  const args = process.argv.slice(2);
  let nodes: string[] = [];
  let format = figmaConfig.exportDefaults.format;
  let scale = figmaConfig.exportDefaults.scale;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--nodes" && args[i + 1]) {
      nodes = args[i + 1].split(",").map((n) => n.trim());
      i++;
    } else if (args[i] === "--format" && args[i + 1]) {
      format = args[i + 1] as typeof format;
      i++;
    } else if (args[i] === "--scale" && args[i + 1]) {
      scale = Number(args[i + 1]);
      i++;
    }
  }

  if (nodes.length === 0) {
    nodes = figmaConfig.assetFrames;
  }

  return { nodes, format, scale };
}

async function downloadFile(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(dest, buffer);
}

async function main() {
  const { nodes, format, scale } = parseArgs();

  if (nodes.length === 0) {
    console.error(
      "No node IDs specified. Use --nodes 12:34,56:78 or add IDs to scripts/figma/config.ts"
    );
    process.exit(1);
  }

  console.log(`Exporting ${nodes.length} node(s) as ${format} @ ${scale}x...`);

  // Get node names for filenames
  const nodesResponse = await getFileNodes(fileId!, nodes, token!);

  // Get image URLs
  const imagesResponse = await getImages(fileId!, nodes, token!, format, scale);

  if (imagesResponse.err) {
    console.error("Figma API error:", imagesResponse.err);
    process.exit(1);
  }

  const outDir = path.resolve(process.cwd(), "public/figma");
  await fs.mkdir(outDir, { recursive: true });

  const exported: string[] = [];

  for (const [nodeId, imageUrl] of Object.entries(imagesResponse.images)) {
    if (!imageUrl) {
      console.warn(`No image URL for node ${nodeId} — skipping`);
      continue;
    }

    const nodeData = nodesResponse.nodes[nodeId];
    const name = nodeData?.document?.name ?? nodeId;
    const filename = `${sanitizeFilename(name)}.${format}`;
    const dest = path.join(outDir, filename);

    console.log(`  Downloading: ${name} → ${filename}`);
    await downloadFile(imageUrl, dest);
    exported.push(filename);
  }

  console.log(`\n--- Export Summary ---`);
  console.log(`Exported ${exported.length} asset(s) to public/figma/`);
  exported.forEach((f) => console.log(`  • ${f}`));
}

main().catch((err) => {
  console.error("Export failed:", err.message);
  process.exit(1);
});
