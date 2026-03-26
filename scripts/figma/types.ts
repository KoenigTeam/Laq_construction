export interface FigmaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface FigmaPaint {
  type: string;
  color?: FigmaColor;
  opacity?: number;
}

export interface FigmaTypeStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeightPx?: number;
  lineHeightPercent?: number;
  letterSpacing?: number;
  textCase?: string;
}

export interface FigmaEffect {
  type: string;
  visible: boolean;
  radius: number;
  color?: FigmaColor;
  offset?: { x: number; y: number };
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
  fills?: FigmaPaint[];
  strokes?: FigmaPaint[];
  style?: FigmaTypeStyle;
  effects?: FigmaEffect[];
  absoluteBoundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  characters?: string;
  styles?: Record<string, string>;
}

export interface FigmaStyle {
  key: string;
  name: string;
  styleType: "FILL" | "TEXT" | "EFFECT" | "GRID";
  description: string;
  node_id: string;
}

export interface FigmaFile {
  name: string;
  lastModified: string;
  version: string;
  document: FigmaNode;
  styles: Record<string, FigmaStyle>;
}

export interface FigmaNodesResponse {
  nodes: Record<string, { document: FigmaNode }>;
}

export interface FigmaImageResponse {
  images: Record<string, string>;
  err: string | null;
}

export interface DesignTokens {
  colors: Record<string, { hex: string; rgb: string; figmaName: string }>;
  typography: Record<
    string,
    {
      fontFamily: string;
      fontSize: number;
      fontWeight: number;
      lineHeight: number | null;
      letterSpacing: number;
      figmaName: string;
    }
  >;
  effects: Record<string, { type: string; value: string; figmaName: string }>;
  meta: {
    figmaFileId: string;
    fileName: string;
    syncedAt: string;
  };
}
