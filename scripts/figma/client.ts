import type {
  FigmaFile,
  FigmaNodesResponse,
  FigmaImageResponse,
} from "./types";

const BASE_URL = "https://api.figma.com/v1";

async function figmaFetch<T>(
  path: string,
  token: string
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "X-Figma-Token": token },
  });

  if (res.status === 429) {
    throw new Error("Figma API rate limit exceeded. Please wait and try again.");
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Figma API error ${res.status}: ${body}`);
  }

  return res.json() as Promise<T>;
}

function encodeNodeIds(nodeIds: string[]): string {
  return nodeIds.map((id) => encodeURIComponent(id)).join(",");
}

export async function getFile(
  fileId: string,
  token: string
): Promise<FigmaFile> {
  return figmaFetch<FigmaFile>(`/files/${fileId}`, token);
}

export async function getFileNodes(
  fileId: string,
  nodeIds: string[],
  token: string
): Promise<FigmaNodesResponse> {
  const ids = encodeNodeIds(nodeIds);
  return figmaFetch<FigmaNodesResponse>(
    `/files/${fileId}/nodes?ids=${ids}`,
    token
  );
}

export async function getImages(
  fileId: string,
  nodeIds: string[],
  token: string,
  format: "svg" | "png" | "jpg" | "pdf" = "svg",
  scale: number = 2
): Promise<FigmaImageResponse> {
  const ids = encodeNodeIds(nodeIds);
  return figmaFetch<FigmaImageResponse>(
    `/images/${fileId}?ids=${ids}&format=${format}&scale=${scale}`,
    token
  );
}
